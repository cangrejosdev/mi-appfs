import { beforeEach, describe, expect, it, Mocked, vi } from 'vitest';
import { ItemRepository } from '../../src/repositories/item.repository';
import { ItemService } from '../../src/services/item.service';
import { AppError } from '../../src/types/app-error';
import { Item, ItemStatus } from '../../src/types/item.types';

function createMockItem(overrides: Partial<Item> = {}): Item {
  return {
    id: 1,
    name: 'Item de referencia',
    description: 'Descripción de ejemplo',
    status: 'active',
    createdAt: '2026-12-30T15:00:00.000Z',
    updatedAt: '2026-12-30T15:00:00.000Z',
    ...overrides
  };
}

describe('ItemService', () => {
  let repository: Mocked<ItemRepository>;
  let service: ItemService;

  beforeEach(() => {
    repository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    };
    service = new ItemService(repository);
  });

  describe('listItems', () => {
    it('returns all items from the repository', async () => {
      const items = [createMockItem({ id: 1 }), createMockItem({ id: 2, name: 'Segundo item' })];
      repository.findAll.mockResolvedValue(items);

      const result = await service.listItems();

      expect(result).toEqual(items);
      expect(repository.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('getItemById', () => {
    it('returns the item when found', async () => {
      const item = createMockItem({ id: 42 });
      repository.findById.mockResolvedValue(item);

      const result = await service.getItemById(42);

      expect(result).toEqual(item);
      expect(repository.findById).toHaveBeenCalledWith(42);
    });

    it('throws 400 AppError for non-positive or non-integer ids', async () => {
      await expect(service.getItemById(0)).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);

      await expect(service.getItemById(-3)).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);

      expect(repository.findById).not.toHaveBeenCalled();
    });

    it('throws 404 AppError when item does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.getItemById(99)).rejects.toMatchObject({
        statusCode: 404,
        message: 'Item with id 99 not found'
      } satisfies Partial<AppError>);
    });
  });

  describe('createItem', () => {
    it('trims inputs and defaults status to active', async () => {
      const created = createMockItem({ name: 'Nuevo item', description: 'Detalle', status: 'active' });
      repository.create.mockResolvedValue(created);

      const result = await service.createItem({
        name: '  Nuevo item  ',
        description: '  Detalle  '
      });

      expect(result).toEqual(created);
      expect(repository.create).toHaveBeenCalledWith({
        name: 'Nuevo item',
        description: 'Detalle',
        status: 'active'
      });
    });

    it('converts blank description to null', async () => {
      const created = createMockItem({ description: null });
      repository.create.mockResolvedValue(created);

      await service.createItem({ name: 'Sin desc', description: '   ' });

      expect(repository.create).toHaveBeenCalledWith({
        name: 'Sin desc',
        description: null,
        status: 'active'
      });
    });

    it('throws 400 AppError when name is empty after trimming', async () => {
      await expect(service.createItem({ name: '   ' })).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('throws 400 AppError when status is invalid', async () => {
      await expect(
        service.createItem({
          name: 'Valido',
          status: 'archived' as unknown as ItemStatus
        })
      ).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);
      expect(repository.create).not.toHaveBeenCalled();
    });
  });

  describe('updateItem', () => {
    it('updates provided fields and trims strings', async () => {
      const updated = createMockItem({ id: 5, name: 'Editado', status: 'inactive' });
      repository.update.mockResolvedValue(updated);

      const result = await service.updateItem(5, {
        name: '  Editado  ',
        status: 'inactive'
      });

      expect(result).toEqual(updated);
      expect(repository.update).toHaveBeenCalledWith(5, {
        name: 'Editado',
        status: 'inactive'
      });
    });

    it('throws 400 AppError when no fields are provided', async () => {
      await expect(service.updateItem(5, {})).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('throws 400 AppError for invalid id', async () => {
      await expect(service.updateItem(1.5, { name: 'X' })).rejects.toMatchObject({
        statusCode: 400
      } satisfies Partial<AppError>);
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('throws 404 AppError when item to update does not exist', async () => {
      repository.update.mockResolvedValue(null);

      await expect(service.updateItem(77, { name: 'No existe' })).rejects.toMatchObject({
        statusCode: 404
      } satisfies Partial<AppError>);
    });
  });

  describe('deleteItem', () => {
    it('returns deleted confirmation when repository deletes the row', async () => {
      repository.delete.mockResolvedValue(true);

      const result = await service.deleteItem(10);

      expect(result).toEqual({ deleted: true, id: 10 });
      expect(repository.delete).toHaveBeenCalledWith(10);
    });

    it('throws 404 AppError when item to delete does not exist', async () => {
      repository.delete.mockResolvedValue(false);

      await expect(service.deleteItem(10)).rejects.toMatchObject({
        statusCode: 404
      } satisfies Partial<AppError>);
    });
  });
});
