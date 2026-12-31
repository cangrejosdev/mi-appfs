export type ItemStatus = 'active' | 'inactive';

export interface Item {
  id: number;
  name: string;
  description: string | null;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemDto {
  name: string;
  description?: string | null;
  status?: ItemStatus;
}

export interface UpdateItemDto {
  name?: string;
  description?: string | null;
  status?: ItemStatus;
}
