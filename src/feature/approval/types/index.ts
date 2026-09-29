import { EquipmentStatus, LabStatus, RequestStatus } from "@/feature/checkout/types";
import { EquipmentItem } from "@/feature/equipment/types";
import { Laboratory } from "@/feature/laboratory/types";
import { LaboratorySortType } from "@/common/types";

export interface FindRequestApprovalResponse {
  request: BorrowRequestApproval;
  equipmentDetail: EquipmentDetailApproval | null;
  labDetail: LabDetailApproval | null;
}

export interface BorrowRequestApproval {
  id: string;
  userId: string;
  fullName: string;
  studentId: string;
  phone: string;
  email: string;
  educationLevel: string;
  idCardImage: string;
  status: RequestStatus;
}

export type subjectDetailType = {
  code: string;
  label: string;
};

export interface EquipmentDetailApproval {
  id: string;
  subjectDetail: subjectDetailType;
  subjectId: string;
  purpose: string;
  teacherId: string;
  additionalItems: string;
  borrowDate: string;
  returnDate: string;
  status: EquipmentStatus;
  equipmentRequestItems: EquipmentRequestItemApproval[];
}

export interface EquipmentRequestItemApproval {
  quantity: number;
  equipment: EquipmentItem;
}

export interface LabDetailApproval {
  id: string;
  subjectDetail: subjectDetailType;
  subjectId: string;
  teacherId: string;
  usageDetails: string;
  memberNames: string;
  status: LabStatus;
  labBookings: LabBookingApproval[];
}

export interface LabBookingApproval {
  id: string;
  bookingDate: string;
  slot: LaboratorySortType;
  status: string;
  laboratoryId: string;
  laboratory: Laboratory;
}
