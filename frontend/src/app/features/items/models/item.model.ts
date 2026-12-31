export type ItemStatus = 'active' | 'inactive';

export interface Item {
  id: number;
  name: string;
  description: string | null;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemPayload {
  name: string;
  description: string | null;
  status: ItemStatus;
}

export type UpdateItemPayload = Partial<CreateItemPayload>;
