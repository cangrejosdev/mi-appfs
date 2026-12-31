import fs from 'fs';
import { ConnectionPool } from 'mssql';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runMigrations, splitSqlBatches } from '../../src/config/migrations';

const txMocks = {
  begin: vi.fn<() => Promise<void>>(),
  commit: vi.fn<() => Promise<void>>(),
  rollback: vi.fn<() => Promise<void>>(),
  query: vi.fn<(sqlText: string) => Promise<{ recordset: unknown[] }>>(),
  input: vi.fn()
};

vi.mock('mssql', async () => {
  const actual = await vi.importActual<typeof import('mssql')>('mssql');
  class MockTransaction {
    begin = txMocks.begin;
    commit = txMocks.commit;
    rollback = txMocks.rollback;
    request() {
      return {
        input: txMocks.input.mockReturnThis(),
        query: txMocks.query
      };
    }
  }
  return {
    ...actual,
    default: {
      ...actual,
      NVarChar: vi.fn((len?: number) => ({ type: 'NVarChar', len })),
      Transaction: MockTransaction
    },
    NVarChar: vi.fn((len?: number) => ({ type: 'NVarChar', len })),
    Transaction: MockTransaction
  };
});

describe('splitSqlBatches', () => {
  it('splits SQL scripts on GO lines regardless of case and skips empty batches', () => {
    const script = `
      CREATE TABLE dbo.A (Id INT);
      GO

      go
      INSERT INTO dbo.A VALUES (1);
      Go
    `;

    expect(splitSqlBatches(script)).toEqual([
      'CREATE TABLE dbo.A (Id INT);',
      'INSERT INTO dbo.A VALUES (1);'
    ]);
  });

  it('returns single batch when no GO separator exists', () => {
    expect(splitSqlBatches('SELECT 1;')).toEqual(['SELECT 1;']);
  });
});

describe('runMigrations', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sf-migrations-'));
    vi.clearAllMocks();
    txMocks.begin.mockResolvedValue();
    txMocks.commit.mockResolvedValue();
    txMocks.rollback.mockResolvedValue();
    txMocks.query.mockResolvedValue({ recordset: [] });
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  function createMockPool(alreadyApplied: string[]): ConnectionPool {
    const poolQuery = vi.fn((query: string) => {
      if (query.includes('SELECT Version FROM dbo.SchemaMigrations')) {
        return Promise.resolve({
          recordset: alreadyApplied.map((version) => ({ Version: version }))
        });
      }
      return Promise.resolve({ recordset: [] });
    });

    return {
      request: () => ({ query: poolQuery })
    } as unknown as ConnectionPool;
  }

  it('applies pending migrations in order and skips already applied ones', async () => {
    fs.writeFileSync(path.join(tempDir, '001_init.sql'), 'CREATE TABLE dbo.A (Id INT);\nGO');
    fs.writeFileSync(
      path.join(tempDir, '002_seed.sql'),
      'INSERT INTO dbo.A VALUES (1);\nGO\nINSERT INTO dbo.A VALUES (2);'
    );
    fs.writeFileSync(path.join(tempDir, 'README.txt'), 'ignored');

    const pool = createMockPool(['001_init.sql']);
    const report = await runMigrations(pool, tempDir);

    expect(report).toEqual({
      applied: ['002_seed.sql'],
      skipped: ['001_init.sql']
    });
    expect(txMocks.begin).toHaveBeenCalledTimes(1);
    expect(txMocks.commit).toHaveBeenCalledTimes(1);
    expect(txMocks.rollback).not.toHaveBeenCalled();
    // 2 SQL batches + 1 INSERT into SchemaMigrations
    expect(txMocks.query).toHaveBeenCalledTimes(3);
  });

  it('rolls back the transaction when a migration batch fails', async () => {
    fs.writeFileSync(path.join(tempDir, '001_bad.sql'), 'INVALID SQL;');
    txMocks.query.mockRejectedValueOnce(new Error('SQL syntax error'));

    const pool = createMockPool([]);

    await expect(runMigrations(pool, tempDir)).rejects.toThrow('SQL syntax error');
    expect(txMocks.begin).toHaveBeenCalledTimes(1);
    expect(txMocks.rollback).toHaveBeenCalledTimes(1);
    expect(txMocks.commit).not.toHaveBeenCalled();
  });
});
