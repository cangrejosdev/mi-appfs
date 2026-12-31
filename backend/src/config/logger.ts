import pino from 'pino';
import { env } from './env';

export const logger = pino({
  level: env.logLevel,
  enabled: env.nodeEnv !== 'test',
  base: {
    service: 'software-factory-backend'
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'password',
      'DB_PASSWORD',
      'MSSQL_SA_PASSWORD'
    ],
    censor: '[REDACTED]'
  }
});
