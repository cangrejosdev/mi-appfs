import { Request, Response, Router } from 'express';
import { checkDatabaseHealth } from '../config/database';
import { errorResponse, okResponse } from '../types/api-response';

export interface HealthPayload {
  status: 'ok' | 'degraded';
  service: string;
  database: 'connected' | 'disconnected';
  timestamp: string;
}

export function createHealthRouter(
  dbHealthCheck: () => Promise<boolean> = checkDatabaseHealth
): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response): Promise<void> => {
    const isDbConnected = await dbHealthCheck();
    const payload: HealthPayload = {
      status: isDbConnected ? 'ok' : 'degraded',
      service: 'software-factory-backend',
      database: isDbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString()
    };

    if (isDbConnected) {
      res.status(200).json(okResponse(payload));
      return;
    }

    res.status(503).json(errorResponse('Database connection unavailable', payload));
  });

  return router;
}
