import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { HealthApi } from '../../items/services/health.api';
import { Task } from '../models/task.model';
import { TasksApi } from './tasks.api';
import { TasksStore } from './tasks.store';

const mockTask: Task = {
  id: 1,
  title: 'Configurar staging',
  description: 'Preparar entorno',
  priority: 'high',
  status: 'todo',
  dueDate: '2027-01-15',
  createdAt: '2026-12-31T14:00:00.000Z',
  updatedAt: '2026-12-31T14:00:00.000Z',
};

describe('TasksStore', () => {
  let store: TasksStore;
  let tasksApiMock: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let healthApiMock: { checkHealth: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    tasksApiMock = {
      getAll: vi.fn().mockReturnValue(of([])),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    healthApiMock = {
      checkHealth: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        TasksStore,
        { provide: TasksApi, useValue: tasksApiMock },
        { provide: HealthApi, useValue: healthApiMock },
      ],
    });

    store = TestBed.inject(TasksStore);
  });

  it('loads tasks and derives status counts', async () => {
    tasksApiMock.getAll.mockReturnValue(
      of([
        mockTask,
        { ...mockTask, id: 2, status: 'in_progress' },
        { ...mockTask, id: 3, status: 'done' },
      ]),
    );

    await store.loadTasks();

    expect(store.totalCount()).toBe(3);
    expect(store.todoCount()).toBe(1);
    expect(store.inProgressCount()).toBe(1);
    expect(store.doneCount()).toBe(1);
  });

  it('updates filters and reloads tasks from the API', async () => {
    tasksApiMock.getAll.mockReturnValue(of([mockTask]));

    await store.setFilters({ status: 'todo', priority: 'high', search: 'staging' });

    expect(store.hasActiveFilters()).toBe(true);
    expect(tasksApiMock.getAll).toHaveBeenCalledWith({
      status: 'todo',
      priority: 'high',
      search: 'staging',
    });
  });

  it('creates a task and reloads the list', async () => {
    tasksApiMock.create.mockReturnValue(of(mockTask));
    tasksApiMock.getAll.mockReturnValue(of([mockTask]));

    const ok = await store.saveTask({
      title: mockTask.title,
      description: mockTask.description,
      priority: mockTask.priority,
      status: mockTask.status,
      dueDate: mockTask.dueDate,
    });

    expect(ok).toBe(true);
    expect(tasksApiMock.create).toHaveBeenCalledTimes(1);
    expect(tasksApiMock.getAll).toHaveBeenCalledTimes(1);
  });

  it('records error message when loading tasks fails', async () => {
    tasksApiMock.getAll.mockReturnValue(throwError(() => new Error('API caída')));

    await store.loadTasks();

    expect(store.error()).toBe('API caída');
    expect(store.loading()).toBe(false);
  });
});
