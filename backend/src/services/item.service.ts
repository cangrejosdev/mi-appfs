import { ItemRepository, UpdateItemData } from '../repositories/item.repository';
import { AppError } from '../types/app-error';
import { CreateItemDto, Item, ItemStatus, UpdateItemDto } from '../types/item.types';

const VALID_STATUSES: ReadonlySet<string> = new Set<ItemStatus>(['active', 'inactive']);
const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 500;

export class ItemService {
  constructor(private readonly itemRepository: ItemRepository) {}

  async listItems(): Promise<Item[]> {
    return this.itemRepository.findAll();
  }

  async getItemById(id: number): Promise<Item> {
    this.assertValidId(id);
    const item = await this.itemRepository.findById(id);
    if (!item) {
      throw AppError.notFound(`Item with id ${id} not found`);
    }
    return item;
  }

  async createItem(dto: CreateItemDto): Promise<Item> {
    const name = this.normalizeName(dto.name);
    const description = this.normalizeDescription(dto.description);
    const status = this.normalizeStatus(dto.status ?? 'active');

    return this.itemRepository.create({
      name,
      description,
      status
    });
  }

  async updateItem(id: number, dto: UpdateItemDto): Promise<Item> {
    this.assertValidId(id);

    const payload: UpdateItemData = {};

    if (dto.name !== undefined) {
      payload.name = this.normalizeName(dto.name);
    }

    if (dto.description !== undefined) {
      payload.description = this.normalizeDescription(dto.description);
    }

    if (dto.status !== undefined) {
      payload.status = this.normalizeStatus(dto.status);
    }

    if (Object.keys(payload).length === 0) {
      throw AppError.badRequest('At least one field must be provided to update an item');
    }

    const updated = await this.itemRepository.update(id, payload);
    if (!updated) {
      throw AppError.notFound(`Item with id ${id} not found`);
    }

    return updated;
  }

  async deleteItem(id: number): Promise<{ deleted: true; id: number }> {
    this.assertValidId(id);
    const deleted = await this.itemRepository.delete(id);
    if (!deleted) {
      throw AppError.notFound(`Item with id ${id} not found`);
    }
    return { deleted: true, id };
  }

  private assertValidId(id: number): void {
    if (!Number.isInteger(id) || id <= 0) {
      throw AppError.badRequest('Item id must be a positive integer');
    }
  }

  private normalizeName(rawName: string): string {
    const trimmed = typeof rawName === 'string' ? rawName.trim() : '';
    if (trimmed.length === 0) {
      throw AppError.badRequest('Item name is required');
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
      throw AppError.badRequest(`Item name must not exceed ${MAX_NAME_LENGTH} characters`);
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
        `Item description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`
      );
    }
    return trimmed;
  }

  private normalizeStatus(rawStatus: string): ItemStatus {
    if (!VALID_STATUSES.has(rawStatus)) {
      throw AppError.badRequest("Item status must be 'active' or 'inactive'");
    }
    return rawStatus as ItemStatus;
  }
}
