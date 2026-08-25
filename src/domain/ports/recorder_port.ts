export interface SourceBinding {
  streamId: string;
  sourceType: string;
}

export interface RecorderResult {
  success: boolean;
  error?: string;
  cause?: 'inactive_source' | 'unauthorized' | 'encoder_failed';
}

export interface RecorderPort {
  start(sessionId: string, producerId: string, streamId: string, chromeMediaSource: string): Promise<RecorderResult>;
  stop(): Promise<RecorderResult>;
  attachSource?(attemptId: string, binding: SourceBinding): Promise<RecorderResult>;
}
