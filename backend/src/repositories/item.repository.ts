import sql from 'mssql';
import { getPool } from '../config/database';
import { Item, ItemStatus } from '../types/item.types';

export interface CreateItemData {
  name: string;
  description: string | null;
  status: ItemStatus;
}

export interface UpdateItemData {
  name?: string;
  description?: string | null;
  status?: ItemStatus;
}

export interface ItemRepository {
  findAll(): Promise<Item[]>;
  findById(id: number): Promise<Item | null>;
  create(data: CreateItemData): Promise<Item>;
  update(id: number, data: UpdateItemData): Promise<Item | null>;
  delete(id: number): Promise<boolean>;
}

interface ItemRow {
  Id: number;
  Name: string;
  Description: string | null;
  Status: string;
  CreatedAt: Date;
  UpdatedAt: Date;
}

function mapRowToItem(row: ItemRow): Item {
  return {
    id: row.Id,
    name: row.Name,
    description: row.Description ?? null,
    status: row.Status === 'inactive' ? 'inactive' : 'active',
    createdAt: row.CreatedAt instanceof Date ? row.CreatedAt.toISOString() : String(row.CreatedAt),
    updatedAt: row.UpdatedAt instanceof Date ? row.UpdatedAt.toISOString() : String(row.UpdatedAt)
  };
}

export class SqlServerItemRepository implements ItemRepository {
  async findAll(): Promise<Item[]> {
    const pool = await getPool();
    const result = await pool.request().query<ItemRow>(
      `SELECT Id, Name, Description, Status, CreatedAt, UpdatedAt
       FROM dbo.Items
       ORDER BY Id DESC;`
    );
    return result.recordset.map(mapRowToItem);
  }

  async findById(id: number): Promise<Item | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .query<ItemRow>(
        `SELECT Id, Name, Description, Status, CreatedAt, UpdatedAt
         FROM dbo.Items
         WHERE Id = @id;`
      );
    const row = result.recordset[0];
    return row ? mapRowToItem(row) : null;
  }

  async create(data: CreateItemData): Promise<Item> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('name', sql.NVarChar(120), data.name)
      .input('description', sql.NVarChar(500), data.description)
      .input('status', sql.NVarChar(20), data.status)
      .query<ItemRow>(
        `INSERT INTO dbo.Items (Name, Description, Status)
         OUTPUT INSERTED.Id, INSERTED.Name, INSERTED.Description, INSERTED.Status, INSERTED.CreatedAt, INSERTED.UpdatedAt
         VALUES (@name, @description, @status);`
      );
    return mapRowToItem(result.recordset[0]);
  }

  async update(id: number, data: UpdateItemData): Promise<Item | null> {
    const pool = await getPool();
    const request = pool.request().input('id', sql.Int, id);
    const setClauses: string[] = [];

    if (data.name !== undefined) {
      request.input('name', sql.NVarChar(120), data.name);
      setClauses.push('Name = @name');
    }

    if (data.description !== undefined) {
      request.input('description', sql.NVarChar(500), data.description);
      setClauses.push('Description = @description');
    }

    if (data.status !== undefined) {
      request.input('status', sql.NVarChar(20), data.status);
      setClauses.push('Status = @status');
    }

    if (setClauses.length === 0) {
      return this.findById(id);
    }

    setClauses.push('UpdatedAt = SYSUTCDATETIME()');

    const result = await request.query<ItemRow>(
      `UPDATE dbo.Items
       SET ${setClauses.join(', ')}
       OUTPUT INSERTED.Id, INSERTED.Name, INSERTED.Description, INSERTED.Status, INSERTED.CreatedAt, INSERTED.UpdatedAt
       WHERE Id = @id;`
    );

    const row = result.recordset[0];
    return row ? mapRowToItem(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .query('DELETE FROM dbo.Items WHERE Id = @id;');
    return (result.rowsAffected[0] ?? 0) > 0;
  }
}
