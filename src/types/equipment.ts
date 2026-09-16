import { ActiveStatus, EquipmentTagStatus } from "./status";

export type { EquipmentTagStatus };

export interface Equipment extends EquipmentItem {
  updatedAt: string;
  subCategory: {
    id: string;
    title: string;
  };
  mainCategory: {
    id: string;
    title: string;
  };
}

export type EquipmentTag = {
  id: string;
  tagCode: string;
  status: EquipmentTagStatus;
  createdAt?: string;
  updatedAt?: string;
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
  status: ActiveStatus;
  subCategoryId?: string;
};
