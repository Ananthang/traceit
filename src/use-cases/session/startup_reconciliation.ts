export interface SessionRecord {
  id: string;
  status: string;
  revision?: number;
  stopReason?: string;
  [key: string]: any;
}

export interface SessionTombstone {
  sessionId: string;
  status: 'deleting' | 'deleted';
  progress?: number;
  createdAt: number;
  updatedAt: number;
  revision: number;
}

export interface SessionRepository {
  createSession?(session: any): Promise<void>;
  getActiveSession?(): Promise<SessionRecord | null>;
  getSession(id: string): Promise<SessionRecord | null>;
  updateSessionStatus(id: string, status: string, reason?: string): Promise<void>;
  listByStatus?(status: string): Promise<SessionRecord[]>;
  clearActiveSession?(): Promise<void>;
  saveTombstone?(tombstone: SessionTombstone): Promise<void>;
  getTombstones?(): Promise<SessionTombstone[]>;
  deleteSessionRecords?(sessionId: string): Promise<void>;
}

export interface UncleanSession {
  id: string;
  status: 'recording' | 'paused' | 'stopping' | 'finalize_failed' | 'deleting' | string;
  revision: number;
  intent: 'recover' | 'finalize' | 'delete' | 'resume';
}

export type ReconciliationOutcome = 'OK' | 'STALE' | 'CONFLICT' | 'NOT_FOUND';

export interface ReconciliationResult {
  status: ReconciliationOutcome;
  success: boolean;
  finalStatus?: 'ready' | 'partial' | 'deleted' | 'failed';
  error?: string;
}

export class StartupReconciliationUseCase {
  constructor(
    private sessionRepo: SessionRepository,
    private reconstructUseCase?: any,
    private finalizer?: (sessionId: string) => Promise<'ready' | 'partial'>
  ) {}

  async findUncleanSessions(): Promise<UncleanSession[]> {
    const uncleanStatuses = ['recording', 'paused', 'stopping', 'finalize_failed', 'deleting'];
    const results: UncleanSession[] = [];

    if (typeof this.sessionRepo.listByStatus === 'function') {
      for (const status of uncleanStatuses) {
        const sessions = await this.sessionRepo.listByStatus(status);
        if (Array.isArray(sessions)) {
          for (const s of sessions) {
            let intent: 'recover' | 'finalize' | 'delete' | 'resume' = 'recover';
            if (s.status === 'stopping') intent = 'finalize';
            else if (s.status === 'deleting') intent = 'delete';
            else if (s.status === 'recording' || s.status === 'paused') intent = 'resume';

            results.push({
              id: s.id,
              status: s.status,
              revision: s.revision ?? 1,
              intent,
            });
          }
        }
      }
    } else if (typeof this.sessionRepo.getActiveSession === 'function') {
      const active = await this.sessionRepo.getActiveSession();
      if (active && uncleanStatuses.includes(active.status)) {
        let intent: 'recover' | 'finalize' | 'delete' | 'resume' = 'recover';
        if (active.status === 'stopping') intent = 'finalize';
        else if (active.status === 'deleting') intent = 'delete';
        else if (active.status === 'recording' || active.status === 'paused') intent = 'resume';

        results.push({
          id: active.id,
          status: active.status,
          revision: active.revision ?? 1,
          intent,
        });
      }
    }

    return results;
  }

  async recover(sessionId: string, expectedRevision?: number): Promise<boolean | ReconciliationResult> {
    const session = await this.sessionRepo.getSession(sessionId);
    if (!session && expectedRevision !== undefined) {
      return { status: 'NOT_FOUND', success: false };
    }

    if (expectedRevision !== undefined && session?.revision !== undefined && session.revision !== expectedRevision) {
      return { status: 'STALE', success: false };
    }

    // Attempt reconstruction if reconstructUseCase provided
    if (this.reconstructUseCase && typeof this.reconstructUseCase.execute === 'function') {
      try {
        await this.reconstructUseCase.execute();
      } catch {
        // Proceed to finalize partial on error
      }
    }

    let finalStatus: 'ready' | 'partial' = 'partial';
    if (this.finalizer) {
      try {
        finalStatus = await this.finalizer(sessionId);
      } catch {
        finalStatus = 'partial';
      }
    }

    await this.sessionRepo.updateSessionStatus(sessionId, finalStatus, 'Recovered from unclean state');

    if (expectedRevision !== undefined) {
      return { status: 'OK', success: true, finalStatus };
    }
    return true;
  }

  async delete(sessionId: string, expectedRevision?: number, _confirmedSessionName?: string): Promise<boolean | ReconciliationResult> {
    const session = await this.sessionRepo.getSession(sessionId);
    if (!session && expectedRevision !== undefined) {
      return { status: 'NOT_FOUND', success: false };
    }

    if (expectedRevision !== undefined && session?.revision !== undefined && session.revision !== expectedRevision) {
      return { status: 'STALE', success: false };
    }

    // Write durable tombstone before cleanup
    const tombstone: SessionTombstone = {
      sessionId,
      status: 'deleting',
      progress: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      revision: (session?.revision ?? 0) + 1,
    };

    if (typeof this.sessionRepo.saveTombstone === 'function') {
      await this.sessionRepo.saveTombstone(tombstone);
    }

    await this.sessionRepo.updateSessionStatus(sessionId, 'deleting');

    // Perform cleanup / sweep if repo supports it
    if (typeof this.sessionRepo.deleteSessionRecords === 'function') {
      await this.sessionRepo.deleteSessionRecords(sessionId);
    }

    await this.sessionRepo.updateSessionStatus(sessionId, 'deleted');

    if (typeof this.sessionRepo.saveTombstone === 'function') {
      await this.sessionRepo.saveTombstone({
        ...tombstone,
        status: 'deleted',
        progress: 100,
        updatedAt: Date.now(),
      });
    }

    if (expectedRevision !== undefined) {
      return { status: 'OK', success: true, finalStatus: 'deleted' };
    }
    return true;
  }
}

