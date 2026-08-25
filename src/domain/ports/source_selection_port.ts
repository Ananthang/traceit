export type CaptureSourceType = 'active_tab' | 'display_picker';

export type SourceSelectionOutcome = 
  | 'SUCCESS'
  | 'CANCELLED'
  | 'DENIED'
  | 'EXPIRED'
  | 'ERROR';

export interface SourceSelectionResult {
  outcome: SourceSelectionOutcome;
  errorMessage?: string;
}

export interface SourceSelectionRequest {
  attemptId: string;
  sourceType: CaptureSourceType;
  consentRevision: number;
  coordinatorRevision: number;
  // Binds the selection to a specific target tab if applicable
  targetTabId?: number;
}

export interface SourceSelectionPort {
  /**
   * Invokes the browser's source selection.
   * Must be called synchronously within a user activation handler.
   */
  requestSourceSelection(request: SourceSelectionRequest): Promise<SourceSelectionResult>;
}
