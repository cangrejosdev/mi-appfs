import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { TaskService } from '../services/task.service';
import { okResponse } from '../types/api-response';
import { AppError } from '../types/app-error';
import { TaskFilters } from '../types/task.types';

const createTaskSchema = z.object({
  title: z.string({ required_error: 'title is required' }).trim().min(1).max(150),
  description: z.string().trim().max(1000).nullable().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  dueDate: z.string().trim().nullable().optional()
});

const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(150).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
    dueDate: z.string().trim().nullable().optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided'
  });

const listQuerySchema = z.object({
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  search: z.string().trim().max(150).optional()
});

function parseIdParam(rawId: string): number {
  if (!/^\d+$/.test(rawId)) {
    throw AppError.badRequest('Task id must be a positive integer');
  }
  const id = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw AppError.badRequest('Task id must be a positive integer');
  }
  return id;
}

export function createTaskRouter(taskService: TaskService): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedQuery = listQuerySchema.parse({
        status: typeof req.query.status === 'string' && req.query.status ? req.query.status : undefined,
        priority:
          typeof req.query.priority === 'string' && req.query.priority
            ? req.query.priority
            : undefined,
        search: typeof req.query.search === 'string' ? req.query.search : undefined
      });

      const filters: TaskFilters = parsedQuery;
      const tasks = await taskService.listTasks(filters);
      res.status(200).json(okResponse(tasks));
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);
      const task = await taskService.getTaskById(id);
      res.status(200).json(okResponse(task));
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = createTaskSchema.parse(req.body);
      const created = await taskService.createTask(payload);
      res.status(201).json(okResponse(created));
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);
      const payload = updateTaskSchema.parse(req.body);
      const updated = await taskService.updateTask(id, payload);
      res.status(200).json(okResponse(updated));
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);
      const result = await taskService.deleteTask(id);
      res.status(200).json(okResponse(result));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
