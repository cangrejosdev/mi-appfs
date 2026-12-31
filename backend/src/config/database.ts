import sql, { ConnectionPool, config as SqlConfig } from 'mssql';
import { env } from './env';
import { logger } from './logger';
import { MigrationReport, runMigrations } from './migrations';

const VALID_DB_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

let poolInstance: ConnectionPool | null = null;
let connectingPromise: Promise<ConnectionPool> | null = null;

function assertDatabaseEnv(): void {
  const missing: string[] = [];
  if (!env.db.name.trim()) missing.push('DB_NAME');
  if (!env.db.user.trim()) missing.push('DB_USER');
  if (!env.db.password) missing.push('DB_PASSWORD');

  if (missing.length > 0) {
    throw new Error(`Missing required database environment variables: ${missing.join(', ')}`);
  }

  if (!VALID_DB_NAME_PATTERN.test(env.db.name)) {
    throw new Error(
      `Invalid DB_NAME "${env.db.name}". Only letters, numbers, and underscores are allowed.`
    );
  }
}

function buildSqlConfig(database: string): SqlConfig {
  return {
    server: env.db.host,
    port: env.db.port,
    database,
    user: env.db.user,
    password: env.db.password,
    connectionTimeout: 10000,
    requestTimeout: 15000,
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000
    },
    options: {
      encrypt: env.db.encrypt,
      trustServerCertificate: env.db.trustServerCertificate
    }
  };
}

export interface InitializeDatabaseResult {
  pool: ConnectionPool;
  migrations: MigrationReport;
}

export async function initializeDatabase(): Promise<InitializeDatabaseResult> {
  assertDatabaseEnv();

  // Connect to master first to ensure target database exists (idempotent)
  const masterPool = await new sql.ConnectionPool(buildSqlConfig('master')).connect();
  try {
    await masterPool
      .request()
      .input('dbName', sql.NVarChar(128), env.db.name)
      .query(
        `IF DB_ID(@dbName) IS NULL
         BEGIN
             DECLARE @createDbSql NVARCHAR(300) = N'CREATE DATABASE ' + QUOTENAME(@dbName) + N';';
             EXEC sp_executesql @createDbSql;
         END;`
      );
  } finally {
    await masterPool.close();
  }

  const appPool = await getPool();
  const migrations = await runMigrations(appPool);
  return { pool: appPool, migrations };
}

export async function getPool(): Promise<ConnectionPool> {
  if (poolInstance && poolInstance.connected) {
    return poolInstance;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  assertDatabaseEnv();

  connectingPromise = new sql.ConnectionPool(buildSqlConfig(env.db.name))
    .connect()
    .then((pool) => {
      poolInstance = pool;
      pool.on('error', (error: unknown) => {
        logger.error({ err: error }, 'SQL Server pool error');
        poolInstance = null;
      });
      return pool;
    })
    .finally(() => {
      connectingPromise = null;
    });

  return connectingPromise;
}

export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const pool = await getPool();
    const result = await pool.request().query<{ ok: number }>('SELECT 1 AS ok');
    return result.recordset[0]?.ok === 1;
  } catch {
    return false;
  }
}

export async function closePool(): Promise<void> {
  if (poolInstance) {
    const poolToClose = poolInstance;
    poolInstance = null;
    await poolToClose.close();
  }
}
