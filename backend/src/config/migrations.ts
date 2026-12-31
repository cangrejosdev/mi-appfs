import crypto from 'crypto';
import fs from 'fs';
import sql, { ConnectionPool } from 'mssql';
import path from 'path';
import { env } from './env';
import { logger } from './logger';

export interface MigrationReport {
  applied: string[];
  skipped: string[];
}

const CREATE_SCHEMA_MIGRATIONS_SQL = `
IF OBJECT_ID(N'dbo.SchemaMigrations', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.SchemaMigrations (
        Version NVARCHAR(255) NOT NULL PRIMARY KEY,
        Checksum NVARCHAR(64) NOT NULL,
        AppliedAt DATETIME2 NOT NULL
            CONSTRAINT DF_SchemaMigrations_AppliedAt DEFAULT (SYSUTCDATETIME())
    );
END;
`;

export function splitSqlBatches(sqlText: string): string[] {
  return sqlText
    .split(/^\s*GO\s*$/gim)
    .map((batch) => batch.trim())
    .filter((batch) => batch.length > 0);
}

function computeChecksum(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

export async function runMigrations(
  pool: ConnectionPool,
  migrationsDir: string = env.migrationsDir
): Promise<MigrationReport> {
  await pool.request().query(CREATE_SCHEMA_MIGRATIONS_SQL);

  if (!fs.existsSync(migrationsDir)) {
    logger.warn({ migrationsDir }, 'Migrations directory not found; skipping migrations.');
    return { applied: [], skipped: [] };
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.toLowerCase().endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b));

  const appliedResult = await pool
    .request()
    .query<{ Version: string }>('SELECT Version FROM dbo.SchemaMigrations;');
  const appliedVersions = new Set(appliedResult.recordset.map((row) => row.Version));

  const report: MigrationReport = { applied: [], skipped: [] };

  for (const file of files) {
    if (appliedVersions.has(file)) {
      report.skipped.push(file);
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    const checksum = computeChecksum(content);
    const batches = splitSqlBatches(content);

    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    try {
      for (const batch of batches) {
        await transaction.request().query(batch);
      }

      await transaction
        .request()
        .input('version', sql.NVarChar(255), file)
        .input('checksum', sql.NVarChar(64), checksum)
        .query(
          `INSERT INTO dbo.SchemaMigrations (Version, Checksum)
           VALUES (@version, @checksum);`
        );

      await transaction.commit();
      report.applied.push(file);
      logger.info({ version: file, batches: batches.length }, 'SQL migration applied');
    } catch (error) {
      await transaction.rollback().catch((rollbackError: unknown) => {
        logger.error({ err: rollbackError, version: file }, 'Failed to rollback migration');
      });
      throw error;
    }
  }

  return report;
}
