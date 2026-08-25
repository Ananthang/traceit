import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';
import { IndexedDBCalibrationRepository } from '../../src/infrastructure/persistence/indexeddb/calibration_repository';
import * as database from '../../src/infrastructure/persistence/indexeddb/database';

const originalOpenDatabase = database.openDatabase;
vi.spyOn(database, 'openDatabase').mockImplementation(async () => {
  return originalOpenDatabase({ dependencies: { indexedDB, IDBKeyRange } });
});

describe('IndexedDBCalibrationRepository', () => {
  let repository: IndexedDBCalibrationRepository;

  beforeEach(async () => {
    await database.deleteDatabase({ indexedDB, IDBKeyRange });
    repository = new IndexedDBCalibrationRepository();
  });

  afterEach(async () => {
    await database.deleteDatabase({ indexedDB, IDBKeyRange });
  });

  test('saves and retrieves calibrations ordered by monotonic time', async () => {
    await repository.saveCalibration({
      id: 'c2',
      sourceEpoch: 1000,
      monotonicTime: 500,
      sessionOffsetAtCalibration: 200
    });
    await repository.saveCalibration({
      id: 'c1',
      sourceEpoch: 500,
      monotonicTime: 100,
      sessionOffsetAtCalibration: 0
    });

    const calibrations = await repository.getCalibrations();
    expect(calibrations.length).toBe(2);
    expect(calibrations[0]!.id).toBe('c1');
    expect(calibrations[1]!.id).toBe('c2');
  });

  test('saves and retrieves pause boundaries ordered by pausedAtOffset', async () => {
    await repository.savePauseBoundary({
      id: 'p2',
      pausedAtOffset: 500,
      resumedAtOffset: 1000
    });
    await repository.savePauseBoundary({
      id: 'p1',
      pausedAtOffset: 100,
      resumedAtOffset: 200
    });
    
    // Update p1
    await repository.savePauseBoundary({
      id: 'p1',
      pausedAtOffset: 100,
      resumedAtOffset: 250
    });

    const boundaries = await repository.getPauseBoundaries();
    expect(boundaries.length).toBe(2);
    expect(boundaries[0]!.id).toBe('p1');
    expect(boundaries[0]!.resumedAtOffset).toBe(250);
    expect(boundaries[1]!.id).toBe('p2');
  });
});
