import { TaskRepository, UpdateTaskData } from '../repositories/task.repository';
import { AppError } from '../types/app-error';
import {
  CreateTaskDto,
  Task,
  TaskFilters,
  TaskPriority,
  TaskStatus,
  UpdateTaskDto
} from '../types/task.types';

const VALID_PRIORITIES: ReadonlySet<string> = new Set<TaskPriority>(['low', 'medium', 'high']);
const VALID_STATUSES: ReadonlySet<string> = new Set<TaskStatus>(['todo', 'in_progress', 'done']);
const MAX_TITLE_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 1000;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export class TaskService {
  constructor(private readonly taskRepository: TaskRepository) {}

  async listTasks(filters: TaskFilters = {}): Promise<Task[]> {
    const normalized: TaskFilters = {};

    if (filters.status !== undefined) {
      normalized.status = this.normalizeStatus(filters.status);
    }

    if (filters.priority !== undefined) {
      normalized.priority = this.normalizePriority(filters.priority);
    }

    if (filters.search !== undefined) {
      const trimmed = filters.search.trim();
      if (trimmed.length > 0) {
        normalized.search = trimmed.slice(0, MAX_TITLE_LENGTH);
      }
    }

    return this.taskRepository.findAll(normalized);
  }

  async getTaskById(id: number): Promise<Task> {
    this.assertValidId(id);
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw AppError.notFound(`Task with id ${id} not found`);
    }
    return task;
  }

  async createTask(dto: CreateTaskDto): Promise<Task> {
    return this.taskRepository.create({
      title: this.normalizeTitle(dto.title),
      description: this.normalizeDescription(dto.description),
      priority: this.normalizePriority(dto.priority ?? 'medium'),
      status: this.normalizeStatus(dto.status ?? 'todo'),
      dueDate: this.normalizeDueDate(dto.dueDate)
    });
  }

  async updateTask(id: number, dto: UpdateTaskDto): Promise<Task> {
    this.assertValidId(id);

    const payload: UpdateTaskData = {};

    if (dto.title !== undefined) {
      payload.title = this.normalizeTitle(dto.title);
    }

    if (dto.description !== undefined) {
      payload.description = this.normalizeDescription(dto.description);
    }

    if (dto.priority !== undefined) {
      payload.priority = this.normalizePriority(dto.priority);
    }

    if (dto.status !== undefined) {
      payload.status = this.normalizeStatus(dto.status);
    }

    if (dto.dueDate !== undefined) {
      payload.dueDate = this.normalizeDueDate(dto.dueDate);
    }

    if (Object.keys(payload).length === 0) {
      throw AppError.badRequest('At least one field must be provided to update a task');
    }

    const updated = await this.taskRepository.update(id, payload);
    if (!updated) {
      throw AppError.notFound(`Task with id ${id} not found`);
    }

    return updated;
  }

  async deleteTask(id: number): Promise<{ deleted: true; id: number }> {
    this.assertValidId(id);
    const deleted = await this.taskRepository.delete(id);
    if (!deleted) {
      throw AppError.notFound(`Task with id ${id} not found`);
    }
    return { deleted: true, id };
  }

  private assertValidId(id: number): void {
    if (!Number.isInteger(id) || id <= 0) {
      throw AppError.badRequest('Task id must be a positive integer');
    }
  }

  private normalizeTitle(rawTitle: string): string {
    const trimmed = typeof rawTitle === 'string' ? rawTitle.trim() : '';
    if (trimmed.length === 0) {
      throw AppError.badRequest('Task title is required');
    }
    if (trimmed.length > MAX_TITLE_LENGTH) {
      throw AppError.badRequest(`Task title must not exceed ${MAX_TITLE_LENGTH} characters`);
    }
    return trimmed;
  }

  private normalizeDescription(rawDescription: string | null | undefined): string | null {
    if (rawDescription === null || rawDescription === undefined) {
      return null;
    }
    const trimmed = rawDescription.trim();
    if (trimmed.length === 0) {
      return null;
    }
    if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
      throw AppError.badRequest(
        `Task description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`
      );
    }
    return trimmed;
  }

  private normalizePriority(rawPriority: string): TaskPriority {
    if (!VALID_PRIORITIES.has(rawPriority)) {
      throw AppError.badRequest("Task priority must be 'low', 'medium', or 'high'");
    }
    return rawPriority as TaskPriority;
  }

  private normalizeStatus(rawStatus: string): TaskStatus {
    if (!VALID_STATUSES.has(rawStatus)) {
      throw AppError.badRequest("Task status must be 'todo', 'in_progress', or 'done'");
    }
    return rawStatus as TaskStatus;
  }

  private normalizeDueDate(rawDate: string | null | undefined): string | null {
    if (rawDate === null || rawDate === undefined) {
      return null;
    }

    const trimmed = rawDate.trim();
    if (trimmed.length === 0) {
      return null;
    }

    const match = DATE_PATTERN.exec(trimmed);
    if (!match) {
      throw AppError.badRequest('Task dueDate must use YYYY-MM-DD format');
    }

    const year = Number.parseInt(match[1], 10);
    const month = Number.parseInt(match[2], 10);
    const day = Number.parseInt(match[3], 10);

    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() + 1 !== month ||
      parsed.getUTCDate() !== day
    ) {
      throw AppError.badRequest('Task dueDate is not a valid calendar date');
    }

    return trimmed;
  }
}
