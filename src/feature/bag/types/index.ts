import { LaboratorySortType } from "@/common/types";

export interface EquipmentInBag {
  id: string;
  mainImage: string;
  title: string;
  totalStock: number;
  subCategoryId: string;
}

export interface LaboratoryInBag {
  id: string;
  name: string;
  labCode: string;
  image: string;
  status: boolean;
}

export interface BagEquipmentItem {
  id: string;
  itemCount: number;
  bagId: string;
  equipmentId: string;
  isSelected: boolean;
  borrowDate: string;
  returnDate: string;
  equipment: EquipmentInBag;
}

export interface BagLabItem {
  id: string;
  bagId: string;
  labId: string;
  date: string;
  slot: LaboratorySortType;
  isSelected: boolean;
  laboratory: LaboratoryInBag;
}

export interface EquipmentSetInBag {
  id: string;
  title: string;
  description?: string;
  mainImage: string;
  equipmentSetItems: {
    id: string;
    quantity: number;
    equipment: {
      id: string;
      title: string;
      mainImage: string;
    };
  }[];
}

export interface BagEquipmentSetItem {
  id: string;
  itemCount: number;
  bagId: string;
  equipmentSetId: string;
  isSelected: boolean;
  isAvailable: boolean;
  borrowDate: string;
  returnDate: string;
  equipmentSet: EquipmentSetInBag;
}

export interface BorrowBag {
  id: string;
  itemCount: number;
  totalQty: number;
  createdAt: string;
  updatedAt: string;
  userId: string;
  equipmentCount: number;
  equipmentItems: BagEquipmentItem[];
  equipmentSetItems: BagEquipmentSetItem[];
  labItems: BagLabItem[];
}
