export interface EquipmentUpsertTag {
  id: string;
  tagCode: string;
  status: string;
  available: boolean;
}

export interface EquipmentUpsertOption {
  id: string;
  title: string;
  mainImage: string;
  description: string | null;
  equipmentTags: EquipmentUpsertTag[];
  totalStock: number;
  availableQty: number;
  isAvailable: boolean;
}

export interface EquipmentUpsertQuery {
  requestId: string;
  itemId?: string;
  borrowDate: string;
  endDate: string;
  search?: string;
  categoryId?: string;
  enabled?: boolean;
}

export interface EquipmentUpsertResponse {
  data: EquipmentUpsertOption[];
  meta: { totalCount: number; page: number; totalPage: number; limit: number };
}

export interface UpsertEquipmentItemParams {
  requestId: string;
  itemId?: string;
  equipmentId: string;
  quantity: number;
  borrowDate?: string;
  returnDate?: string;
}

export interface DeleteEquipmentItemParams {
  requestId: string;
  itemId: string;
}
