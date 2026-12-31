import sql from 'mssql';
import { getPool } from '../config/database';
import { Task, TaskFilters, TaskPriority, TaskStatus } from '../types/task.types';

export interface CreateTaskData {
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
}

export interface UpdateTaskData {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
}

export interface TaskRepository {
  findAll(filters?: TaskFilters): Promise<Task[]>;
  findById(id: number): Promise<Task | null>;
  create(data: CreateTaskData): Promise<Task>;
  update(id: number, data: UpdateTaskData): Promise<Task | null>;
  delete(id: number): Promise<boolean>;
}

interface TaskRow {
  Id: number;
  Title: string;
  Description: string | null;
  Priority: string;
  Status: string;
  DueDate: Date | string | null;
  CreatedAt: Date;
  UpdatedAt: Date;
}

function formatDueDate(value: Date | string | null): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

function mapPriority(value: string): TaskPriority {
  if (value === 'high' || value === 'low') {
    return value;
  }
  return 'medium';
}

function mapStatus(value: string): TaskStatus {
  if (value === 'in_progress' || value === 'done') {
    return value;
  }
  return 'todo';
}

function mapRowToTask(row: TaskRow): Task {
  return {
    id: row.Id,
    title: row.Title,
    description: row.Description ?? null,
    priority: mapPriority(row.Priority),
    status: mapStatus(row.Status),
    dueDate: formatDueDate(row.DueDate),
    createdAt: row.CreatedAt instanceof Date ? row.CreatedAt.toISOString() : String(row.CreatedAt),
    updatedAt: row.UpdatedAt instanceof Date ? row.UpdatedAt.toISOString() : String(row.UpdatedAt)
  };
}

export class SqlServerTaskRepository implements TaskRepository {
  async findAll(filters: TaskFilters = {}): Promise<Task[]> {
    const pool = await getPool();
    const request = pool.request();
    const whereClauses: string[] = [];

    if (filters.status) {
      request.input('status', sql.NVarChar(20), filters.status);
      whereClauses.push('Status = @status');
    }

    if (filters.priority) {
      request.input('priority', sql.NVarChar(20), filters.priority);
      whereClauses.push('Priority = @priority');
    }

    if (filters.search) {
      request.input('search', sql.NVarChar(152), `%${filters.search}%`);
      whereClauses.push('(Title LIKE @search OR Description LIKE @search)');
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const result = await request.query<TaskRow>(
      `SELECT Id, Title, Description, Priority, Status, DueDate, CreatedAt, UpdatedAt
       FROM dbo.Tasks
       ${whereSql}
       ORDER BY
         CASE Priority
           WHEN N'high' THEN 1
           WHEN N'medium' THEN 2
           ELSE 3
         END ASC,
         CASE WHEN DueDate IS NULL THEN 1 ELSE 0 END ASC,
         DueDate ASC,
         Id DESC;`
    );

    return result.recordset.map(mapRowToTask);
  }

  async findById(id: number): Promise<Task | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .query<TaskRow>(
        `SELECT Id, Title, Description, Priority, Status, DueDate, CreatedAt, UpdatedAt
         FROM dbo.Tasks
         WHERE Id = @id;`
      );
    const row = result.recordset[0];
    return row ? mapRowToTask(row) : null;
  }

  async create(data: CreateTaskData): Promise<Task> {
    const pool = await getPool();
    const dueDateValue = data.dueDate ? new Date(`${data.dueDate}T00:00:00.000Z`) : null;
    const result = await pool
      .request()
      .input('title', sql.NVarChar(150), data.title)
      .input('description', sql.NVarChar(1000), data.description)
      .input('priority', sql.NVarChar(20), data.priority)
      .input('status', sql.NVarChar(20), data.status)
      .input('dueDate', sql.Date, dueDateValue)
      .query<TaskRow>(
        `INSERT INTO dbo.Tasks (Title, Description, Priority, Status, DueDate)
         OUTPUT
           INSERTED.Id, INSERTED.Title, INSERTED.Description,
           INSERTED.Priority, INSERTED.Status, INSERTED.DueDate,
           INSERTED.CreatedAt, INSERTED.UpdatedAt
         VALUES (@title, @description, @priority, @status, @dueDate);`
      );
    return mapRowToTask(result.recordset[0]);
  }

  async update(id: number, data: UpdateTaskData): Promise<Task | null> {
    const pool = await getPool();
    const request = pool.request().input('id', sql.Int, id);
    const setClauses: string[] = [];

    if (data.title !== undefined) {
      request.input('title', sql.NVarChar(150), data.title);
      setClauses.push('Title = @title');
    }

    if (data.description !== undefined) {
      request.input('description', sql.NVarChar(1000), data.description);
      setClauses.push('Description = @description');
    }

    if (data.priority !== undefined) {
      request.input('priority', sql.NVarChar(20), data.priority);
      setClauses.push('Priority = @priority');
    }

    if (data.status !== undefined) {
      request.input('status', sql.NVarChar(20), data.status);
      setClauses.push('Status = @status');
    }

    if (data.dueDate !== undefined) {
      const dueDateValue = data.dueDate ? new Date(`${data.dueDate}T00:00:00.000Z`) : null;
      request.input('dueDate', sql.Date, dueDateValue);
      setClauses.push('DueDate = @dueDate');
    }

    if (setClauses.length === 0) {
      return this.findById(id);
    }

    setClauses.push('UpdatedAt = SYSUTCDATETIME()');

    const result = await request.query<TaskRow>(
      `UPDATE dbo.Tasks
       SET ${setClauses.join(', ')}
       OUTPUT
         INSERTED.Id, INSERTED.Title, INSERTED.Description,
         INSERTED.Priority, INSERTED.Status, INSERTED.DueDate,
         INSERTED.CreatedAt, INSERTED.UpdatedAt
       WHERE Id = @id;`
    );

    const row = result.recordset[0];
    return row ? mapRowToTask(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .query('DELETE FROM dbo.Tasks WHERE Id = @id;');
    return (result.rowsAffected[0] ?? 0) > 0;
  }
}
