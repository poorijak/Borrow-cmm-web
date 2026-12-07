import { ActiveStatus, EquipmentTagStatus } from "@/common/types";

export type { EquipmentTagStatus };

export interface Equipment extends EquipmentItem {
  updatedAt: string;
  mainCategory: {
    id: string;
    title: string;
  };
}

export type EquipmentTag = {
  id: string;
  tagCode: string;
  status: EquipmentTagStatus;
  equipmentId?: string;
};

export interface EquipmentPagination extends Equipment {
  equipmentTags?: EquipmentTag[];
}

export interface EquipmentResponse {
  data: EquipmentPagination[];
  meta: {
    totalCount: number;
    page: number;
    totalPage: number;
  };
}

export type EquipmentItem = {
  id: string;
  title: string;
  mainImage: string;
  description: string | null;
  totalStock: number;
  borrowedQty: number;
  availableQty: number;
  isAvailable?: boolean;
  status: ActiveStatus;
  subCategoryId?: string;
  subCategory: { id: string; title: string };
  category: { id: string; title: string };
};
