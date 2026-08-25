import type { EventMetadata } from './events/model';

export interface MediaChunkMetadata {
  chunkId: string;
  sequence: number; // 0-indexed contiguous per producer
  startTime: number;
  endTime: number;
  byteLength: number;
  checksum: string;
}

export interface MediaChunkEvent {
  id: string;
  type: 'media_chunk';
  metadata: EventMetadata;
  payload: MediaChunkMetadata; // Note: actual binary data is in mediaChunks store
}

export interface MediaChunk {
  id: string; // chunkId
  sessionId: string;
  producerId: string;
  data: Blob; 
}
