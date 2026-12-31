import { createApp } from './app';
import { closePool, initializeDatabase } from './config/database';
import { env } from './config/env';
import { logger } from './config/logger';

async function bootstrap(): Promise<void> {
  try {
    const { migrations } = await initializeDatabase();
    logger.info(
      { applied: migrations.applied, skipped: migrations.skipped },
      'SQL Server connection initialized and migrations verified'
    );
  } catch (error) {
    logger.warn(
      { err: error },
      'Could not initialize SQL Server at startup. Service will report degraded status on /api/health until DB is available.'
    );
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info(
      { port: env.port, apiPrefix: env.apiPrefix, docs: `${env.apiPrefix}/docs` },
      'Backend server listening'
    );
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info({ signal }, 'Shutting down server gracefully');
    server.close(async () => {
      await closePool().catch((err: unknown) => {
        logger.error({ err }, 'Error closing database pool');
      });
      process.exit(0);
    });
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

void bootstrap();
