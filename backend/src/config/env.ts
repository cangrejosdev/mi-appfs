import dotenv from 'dotenv';
import path from 'path';

// Load root monorepo .env first, then allow backend/.env as fallback (never overriding injected env vars)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function parseBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined || value.trim() === '') {
    return defaultValue;
  }
  return ['true', '1', 'yes'].includes(value.trim().toLowerCase());
}

function parsePort(value: string | undefined, defaultValue: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535 ? parsed : defaultValue;
}

export interface EnvConfig {
  nodeEnv: string;
  logLevel: string;
  port: number;
  apiPrefix: string;
  corsOrigin: string;
  migrationsDir: string;
  db: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
    encrypt: boolean;
    trustServerCertificate: boolean;
  };
}

export const env: EnvConfig = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  logLevel: process.env.LOG_LEVEL ?? 'info',
  port: parsePort(process.env.PORT ?? process.env.BACKEND_PORT, 9000),
  apiPrefix: process.env.API_PREFIX ?? '/api',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
  migrationsDir:
    process.env.MIGRATIONS_DIR?.trim() || path.resolve(__dirname, '../../../infra/db/migrations'),
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parsePort(process.env.DB_PORT, 1433),
    name: process.env.DB_NAME ?? '',
    user: process.env.DB_USER ?? '',
    password: process.env.DB_PASSWORD ?? '',
    encrypt: parseBoolean(process.env.DB_ENCRYPT, true),
    trustServerCertificate: parseBoolean(process.env.DB_TRUST_SERVER_CERTIFICATE, true)
  }
};
