import { closePool, initializeDatabase } from './database';
import { logger } from './logger';

async function main(): Promise<void> {
  try {
    const { migrations } = await initializeDatabase();
    logger.info(
      { applied: migrations.applied, skipped: migrations.skipped },
      'Database migrations completed'
    );
  } finally {
    await closePool().catch((err: unknown) => {
      logger.error({ err }, 'Error closing database pool after migrations');
    });
  }
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((err: unknown) => {
    logger.error({ err }, 'Database migrations failed');
    process.exit(1);
  });
