import cors from 'cors';
import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { checkDatabaseHealth } from './config/database';
import { env } from './config/env';
import { logger } from './config/logger';
import { buildOpenApiSpec } from './config/openapi';
import { createHealthRouter } from './controllers/health.controller';
import { createItemRouter } from './controllers/item.controller';
import { globalErrorMiddleware, notFoundMiddleware } from './middlewares/error.middleware';
import { SqlServerItemRepository } from './repositories/item.repository';
import { ItemService } from './services/item.service';

export interface AppDependencies {
  dbHealthCheck?: () => Promise<boolean>;
  itemService?: ItemService;
}

export function createApp(deps: AppDependencies = {}): Express {
  const app = express();

  const itemService = deps.itemService ?? new ItemService(new SqlServerItemRepository());
  const dbHealthCheck = deps.dbHealthCheck ?? checkDatabaseHealth;
  const apiPrefix = env.apiPrefix.replace(/\/+$/, '');
  const openApiSpec = buildOpenApiSpec(apiPrefix);

  app.use(
    helmet({
      // Disabled so Swagger UI inline assets render properly at /api/docs
      contentSecurityPolicy: false
    })
  );
  app.use(
    cors({
      origin: env.corsOrigin
    })
  );
  app.use(
    pinoHttp({
      logger,
      autoLogging: env.nodeEnv !== 'test'
    })
  );
  app.use(express.json());

  app.get(`${apiPrefix}/docs.json`, (_req: Request, res: Response) => {
    res.status(200).json(openApiSpec);
  });
  app.use(`${apiPrefix}/docs`, swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use(`${apiPrefix}/health`, createHealthRouter(dbHealthCheck));
  app.use(`${apiPrefix}/items`, createItemRouter(itemService));

  app.use(notFoundMiddleware);
  app.use(globalErrorMiddleware);

  return app;
}
