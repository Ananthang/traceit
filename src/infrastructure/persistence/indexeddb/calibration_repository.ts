import type { CalibrationRepository } from '../../../use-cases/evidence/session_clock';
import type { ClockCalibration, SessionPauseBoundary } from '../../../domain/evidence/clock/model';
import { openDatabase, type DatabaseDependencies } from './database';
import { getDefaultDependencies } from './default_dependencies';

export class IndexedDBCalibrationRepository implements CalibrationRepository {
  private dependencies: DatabaseDependencies;

  constructor(dependencies?: DatabaseDependencies) {
    this.dependencies = dependencies ?? getDefaultDependencies();
  }

  async saveCalibration(calibration: ClockCalibration): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.table('clock_calibrations').put(calibration);
    } finally {
      db.close();
    }
  }

  async getCalibrations(): Promise<ClockCalibration[]> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      // Return in insertion order which should match monotonicTime order natively since they append, 
      // but let's sort by monotonicTime just in case.
      const records = await db.dexie.table('clock_calibrations').orderBy('monotonicTime').toArray();
      return records as ClockCalibration[];
    } finally {
      db.close();
    }
  }

  async savePauseBoundary(boundary: SessionPauseBoundary): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.table('session_pause_boundaries').put(boundary);
    } finally {
      db.close();
    }
  }

  async getPauseBoundaries(): Promise<SessionPauseBoundary[]> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      // Ordered by pausedAtOffset to replay chronological order
      const records = await db.dexie.table('session_pause_boundaries').orderBy('pausedAtOffset').toArray();
      return records as SessionPauseBoundary[];
    } finally {
      db.close();
    }
  }
}

