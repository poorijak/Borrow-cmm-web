export interface EquipmentReplacementTag {
  id: string;
  tagCode: string;
  status: string;
  available: boolean;
}

export interface EquipmentReplacementOption {
  id: string;
  title: string;
  mainImage: string;
  description: string | null;
  equipmentTags: EquipmentReplacementTag[];
  totalStock: number;
  availableQty: number;
  isAvailable: boolean;
}

export interface EquipmentReplacementQuery {
  requestId: string;
  itemId: string;
  borrowDate: string;
  endDate: string;
  search?: string;
  categoryId?: string;
  enabled?: boolean;
}

export interface EquipmentReplacementResponse {
  data: EquipmentReplacementOption[];
  meta: { totalCount: number; page: number; totalPage: number; limit: number };
}
