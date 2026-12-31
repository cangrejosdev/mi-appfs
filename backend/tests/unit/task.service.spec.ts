import { beforeEach, describe, expect, it, Mocked, vi } from 'vitest';
import { TaskRepository } from '../../src/repositories/task.repository';
import { TaskService } from '../../src/services/task.service';
import { AppError } from '../../src/types/app-error';
import { Task, TaskPriority, TaskStatus } from '../../src/types/task.types';

function createMockTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    title: 'Definir arquitectura',
    description: 'Revisar capas y contratos',
    priority: 'medium',
    status: 'todo',
    dueDate: '2027-01-15',
    createdAt: '2026-12-31T14:00:00.000Z',
    updatedAt: '2026-12-31T14:00:00.000Z',
    ...overrides
  };
}

describe('TaskService', () => {
  let repository: Mocked<TaskRepository>;
  let service: TaskService;

  beforeEach(() => {
    repository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    };
    service = new TaskService(repository);
  });

  describe('listTasks', () => {
    it('returns tasks without filters', async () => {
      const tasks = [createMockTask({ id: 1 }), createMockTask({ id: 2, priority: 'high' })];
      repository.findAll.mockResolvedValue(tasks);

      const result = await service.listTasks();

      expect(result).toEqual(tasks);
      expect(repository.findAll).toHaveBeenCalledWith({});
    });

    it('passes normalized filters to the repository', async () => {
      repository.findAll.mockResolvedValue([]);

      await service.listTasks({ status: 'in_progress', priority: 'high', search: '  CI  ' });

      expect(repository.findAll).toHaveBeenCalledWith({
        status: 'in_progress',
        priority: 'high',
        search: 'CI'
      });
    });

    it('throws 400 AppError for invalid filter status', async () => {
      await expect(
        service.listTasks({ status: 'blocked' as unknown as TaskStatus })
      ).rejects.toMatchObject({ statusCode: 400 } satisfies Partial<AppError>);
      expect(repository.findAll).not.toHaveBeenCalled();
    });
  });

  describe('getTaskById', () => {
    it('returns the task when found', async () => {
      const task = createMockTask({ id: 7 });
      repository.findById.mockResolvedValue(task);

      await expect(service.getTaskById(7)).resolves.toEqual(task);
    });

    it('throws 400 AppError for invalid id', async () => {
      await expect(service.getTaskById(0)).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);
    });

    it('throws 404 AppError when task does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.getTaskById(404)).rejects.toMatchObject({
        statusCode: 404,
        message: 'Task with id 404 not found'
      } satisfies Partial<AppError>);
    });
  });

  describe('createTask', () => {
    it('trims fields and applies default priority and status', async () => {
      const created = createMockTask({ title: 'Nueva tarea', description: 'Detalle', dueDate: null });
      repository.create.mockResolvedValue(created);

      await service.createTask({
        title: '  Nueva tarea  ',
        description: '  Detalle  '
      });

      expect(repository.create).toHaveBeenCalledWith({
        title: 'Nueva tarea',
        description: 'Detalle',
        priority: 'medium',
        status: 'todo',
        dueDate: null
      });
    });

    it('accepts a valid YYYY-MM-DD dueDate', async () => {
      repository.create.mockResolvedValue(createMockTask({ dueDate: '2027-02-28' }));

      await service.createTask({ title: 'Entrega', dueDate: '2027-02-28' });

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({ dueDate: '2027-02-28' })
      );
    });

    it('rejects impossible calendar dates such as 2026-02-30', async () => {
      await expect(
        service.createTask({ title: 'Fecha mala', dueDate: '2026-02-30' })
      ).rejects.toMatchObject({ statusCode: 400 } satisfies Partial<AppError>);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('rejects blank title or invalid priority/status', async () => {
      await expect(service.createTask({ title: '   ' })).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);

      await expect(
        service.createTask({ title: 'Ok', priority: 'urgent' as unknown as TaskPriority })
      ).rejects.toMatchObject({ statusCode: 400 } satisfies Partial<AppError>);

      await expect(
        service.createTask({ title: 'Ok', status: 'archived' as unknown as TaskStatus })
      ).rejects.toMatchObject({ statusCode: 400 } satisfies Partial<AppError>);
    });
  });

  describe('updateTask', () => {
    it('updates provided fields partially', async () => {
      const updated = createMockTask({ id: 3, status: 'done' });
      repository.update.mockResolvedValue(updated);

      const result = await service.updateTask(3, { status: 'done' });

      expect(result).toEqual(updated);
      expect(repository.update).toHaveBeenCalledWith(3, { status: 'done' });
    });

    it('throws 400 AppError when update payload is empty', async () => {
      await expect(service.updateTask(3, {})).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);
    });

    it('throws 404 AppError when task to update does not exist', async () => {
      repository.update.mockResolvedValue(null);

      await expect(service.updateTask(88, { status: 'done' })).rejects.toMatchObject({
        statusCode: 404
      } satisfies Partial<AppError>);
    });
  });

  describe('deleteTask', () => {
    it('returns deleted confirmation', async () => {
      repository.delete.mockResolvedValue(true);

      await expect(service.deleteTask(5)).resolves.toEqual({ deleted: true, id: 5 });
    });

    it('throws 404 AppError when task does not exist', async () => {
      repository.delete.mockResolvedValue(false);

      await expect(service.deleteTask(5)).rejects.toMatchObject({
        statusCode: 404
      } satisfies Partial<AppError>);
    });
  });
});
