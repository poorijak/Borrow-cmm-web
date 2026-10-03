import { ActiveStatus } from "@/common/types";

export interface EquipmentAvailableItem {
  id: string;
  title: string;
  mainImage: string;
  status: ActiveStatus | string;
}

export interface EquipmentSetItemAvailable {
  equipmentId: string;
  quantity: number;
  availableQty?: number | null;
  isItemAvailable?: boolean | null;
  equipment: EquipmentAvailableItem;
}

export interface EquipmentSetAvailable {
  id: string;
  title: string;
  description: string | null;
  mainImage: string;
  status: ActiveStatus | string;
  isAvailable?: boolean | null;
  equipmentSetItems: EquipmentSetItemAvailable[];
}

export interface GetEquipmentSetAvailableParams {
  bookingDate?: string;
  returnDate?: string;
}
