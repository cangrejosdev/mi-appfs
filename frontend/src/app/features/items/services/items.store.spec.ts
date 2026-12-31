import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Item } from '../models/item.model';
import { HealthApi } from './health.api';
import { ItemsApi } from './items.api';
import { ItemsStore } from './items.store';

const mockItem: Item = {
  id: 1,
  name: 'Elemento inicial',
  description: 'Descripción',
  status: 'active',
  createdAt: '2026-12-30T15:00:00.000Z',
  updatedAt: '2026-12-30T15:00:00.000Z',
};

describe('ItemsStore', () => {
  let store: ItemsStore;
  let itemsApiMock: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let healthApiMock: { checkHealth: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    itemsApiMock = {
      getAll: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    healthApiMock = {
      checkHealth: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ItemsStore,
        { provide: ItemsApi, useValue: itemsApiMock },
        { provide: HealthApi, useValue: healthApiMock },
      ],
    });

    store = TestBed.inject(ItemsStore);
  });

  it('loads items and derives total and active counts', async () => {
    itemsApiMock.getAll.mockReturnValue(
      of([mockItem, { ...mockItem, id: 2, status: 'inactive' }]),
    );

    await store.loadItems();

    expect(store.items()).toHaveLength(2);
    expect(store.totalCount()).toBe(2);
    expect(store.activeCount()).toBe(1);
    expect(store.error()).toBeNull();
  });

  it('creates an item and prepends it to the list', async () => {
    itemsApiMock.create.mockReturnValue(of(mockItem));

    const ok = await store.saveItem({
      name: mockItem.name,
      description: mockItem.description,
      status: mockItem.status,
    });

    expect(ok).toBe(true);
    expect(store.items()).toEqual([mockItem]);
  });

  it('records error message when loading items fails', async () => {
    itemsApiMock.getAll.mockReturnValue(throwError(() => new Error('API caída')));

    await store.loadItems();

    expect(store.error()).toBe('API caída');
    expect(store.loading()).toBe(false);
  });
});
