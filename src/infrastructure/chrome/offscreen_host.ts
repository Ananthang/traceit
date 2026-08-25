import { openDatabase, runTransaction } from '../persistence/indexeddb/database';
import { getDefaultDependencies } from '../persistence/indexeddb/default_dependencies';

let currentStream: MediaStream | null = null;
let currentRecorder: MediaRecorder | null = null;
let currentSessionId = '';
let currentProducerId = '';
let chunkSequence = 0;
let lastChunkEndTime = 0;
let saveQueue: Promise<void> = Promise.resolve();

export function initOffscreenHost(): void {
  if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.onMessage) {
    return;
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'START_OFFSCREEN_CAPTURE') {
      handleStartCapture(msg.streamId, msg.chromeMediaSource, msg.sessionId, msg.producerId)
        .then(() => sendResponse({ success: true }))
        .catch((err) => sendResponse({ success: false, error: err instanceof Error ? err.message : String(err) }));
      return true;
    }

    if (msg.type === 'TRACET_OFFSCREEN_PAUSE') {
      if (currentRecorder && currentRecorder.state === 'recording') {
        currentRecorder.pause();
      }
      sendResponse({ success: true });
      return true;
    }

    if (msg.type === 'TRACET_OFFSCREEN_RESUME') {
      if (currentRecorder && currentRecorder.state === 'paused') {
        currentRecorder.resume();
      }
      sendResponse({ success: true });
      return true;
    }

    if (msg.type === 'STOP_OFFSCREEN_CAPTURE') {
      handleStopCapture()
        .then(() => sendResponse({ success: true }))
        .catch((err) => sendResponse({ success: false, error: err instanceof Error ? err.message : String(err) }));
      return true;
    }
  });
}

// Auto-initialize when imported
initOffscreenHost();

async function handleStartCapture(
  streamId: string,
  chromeMediaSource: string,
  sessionId: string,
  producerId: string
): Promise<void> {
  await handleStopCapture(); // Ensure previous is stopped

  currentSessionId = sessionId;
  currentProducerId = producerId;
  chunkSequence = 0;
  lastChunkEndTime = performance.now();
  saveQueue = Promise.resolve();

  let audioConstraint: any = false;
  if (chromeMediaSource === 'desktop' || chromeMediaSource === 'tab') {
    audioConstraint = {
      mandatory: {
        chromeMediaSource,
        chromeMediaSourceId: streamId,
      },
    };
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: audioConstraint,
    video: {
      mandatory: {
        chromeMediaSource,
        chromeMediaSourceId: streamId,
      },
    } as any,
  });

  currentStream = stream;

  // Listen for stream end (e.g. user clicked "Stop sharing" on the browser UI)
  stream.getVideoTracks()[0]?.addEventListener('ended', async () => {
    await handleStopCapture();
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ type: 'MEDIA_STREAM_ENDED', sessionId, producerId });
    }
  });

  // Negotiate codec
  let mimeType = 'video/webm; codecs=vp9';
  if (typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function') {
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm; codecs=vp8';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }
    }
  }

  const recorder = new MediaRecorder(stream, { mimeType });
  currentRecorder = recorder;

  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      const seq = chunkSequence++;
      const start = lastChunkEndTime;
      const end = performance.now();
      lastChunkEndTime = end;

      saveQueue = saveQueue
        .then(async () => {
          await saveChunk(e.data, currentSessionId, currentProducerId, seq, start, end);
        })
        .catch((err) => {
          console.error('Failed to save media chunk', err);
        });
    }
  };

  lastChunkEndTime = performance.now();
  recorder.start(5000); // 5 second chunks
}

async function handleStopCapture(): Promise<void> {
  if (currentRecorder && currentRecorder.state !== 'inactive') {
    try {
      currentRecorder.stop();
    } catch {
      // ignore
    }
  }
  currentRecorder = null;

  if (currentStream) {
    currentStream.getTracks().forEach((t) => t.stop());
    currentStream = null;
  }

  // Await all queued chunk writes
  await saveQueue;
}

async function saveChunk(
  blob: Blob,
  sessionId: string,
  producerId: string,
  sequence: number,
  startTime: number,
  endTime: number
): Promise<void> {
  const chunkId = `${sessionId}:${producerId}:${sequence}`;

  // 1. Compute SHA-256 checksum
  let checksum = '';
  try {
    const buffer = await blob.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    checksum = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    checksum = `size_${blob.size}`;
  }

  // 2. Save binary to mediaChunks store in IndexedDB
  const db = await openDatabase({ dependencies: getDefaultDependencies() });
  try {
    await runTransaction(db, 'rw', ['mediaChunks'], async () => {
      await db.dexie.table('mediaChunks').put({
        id: chunkId,
        sessionId,
        producerId,
        sequence,
        startTime,
        endTime,
        byteLength: blob.size,
        checksum,
        data: blob,
      });
    });
  } finally {
    db.close();
  }

  // 3. Send metadata acknowledgement to coordinator
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    chrome.runtime.sendMessage({
      type: 'RECORD_MEDIA_CHUNK_METADATA',
      sessionId,
      producerId,
      metadata: {
        chunkId,
        sequence,
        startTime,
        endTime,
        byteLength: blob.size,
        checksum,
      },
    });
  }
}
