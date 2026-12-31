import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { ItemService } from '../services/item.service';
import { okResponse } from '../types/api-response';
import { AppError } from '../types/app-error';

const createItemSchema = z.object({
  name: z.string({ required_error: 'name is required' }).trim().min(1).max(120),
  description: z.string().trim().max(500).nullable().optional(),
  status: z.enum(['active', 'inactive']).optional()
});

const updateItemSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    status: z.enum(['active', 'inactive']).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided'
  });

function parseIdParam(rawId: string): number {
  if (!/^\d+$/.test(rawId)) {
    throw AppError.badRequest('Item id must be a positive integer');
  }
  const id = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw AppError.badRequest('Item id must be a positive integer');
  }
  return id;
}

export function createItemRouter(itemService: ItemService): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const items = await itemService.listItems();
      res.status(200).json(okResponse(items));
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);
      const item = await itemService.getItemById(id);
      res.status(200).json(okResponse(item));
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = createItemSchema.parse(req.body);
      const created = await itemService.createItem(payload);
      res.status(201).json(okResponse(created));
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);
      const payload = updateItemSchema.parse(req.body);
      const updated = await itemService.updateItem(id, payload);
      res.status(200).json(okResponse(updated));
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);
      const result = await itemService.deleteItem(id);
      res.status(200).json(okResponse(result));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
