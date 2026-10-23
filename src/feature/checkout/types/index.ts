import { EquipmentItem } from "@/feature/equipment/types";
import { Laboratory } from "@/feature/laboratory/types";
import { LaboratorySortType } from "@/common/types";

export const LabStatus = {
  PENDING_TEACHER: "pending_teacher",
  PENDING_STAFF: "pending_staff",
  APPROVED: "approved",
  REJECTED: "rejected",
  USED: "used",
  COMPLETED: "completed",
  NO_SHOW: "no_show",
  EXPIRED: "expired",
} as const;

export const ReqStatus = {
  PENDING_TEACHER: "pending_teacher",
  PENDING_STAFF: "pending_staff",
  APPROVED: "approved",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  REJECTED: "rejected",
  PARTIALLY_APPROVED: "partially_approved",
  CANCELED: "canceled",
} as const;

export const EqStatus = {
  PENDING_TEACHER: "pending_teacher",
  PENDING_STAFF: "pending_staff",
  APPROVED: "approved",
  REJECTED: "rejected",
  EXPIRED: "expired",
  PICKED_UP: "picked_up",
  OVERDUE: "overDue",
  RETURNED: "returned",
} as const;

export type RequestStatus = (typeof ReqStatus)[keyof typeof ReqStatus];
export type LabStatus = (typeof LabStatus)[keyof typeof LabStatus];
export type EquipmentStatus = (typeof EqStatus)[keyof typeof EqStatus];

export interface borrowRequest {
  id: string;
  userId: string;
  fullName: string;
  studentId: string;
  phone: string;
  email: string;
  educationLevel: string;
  idCardImage: string;
  status: RequestStatus;
  equipmentDetail: equipmentItemDetail | null;
  labBookingDetails: LabBookingDetail | null;
}

export interface equipmentItemDetail {
  id: string;
  status: EquipmentStatus;
  subjectId: string;
  teacherId: string;
  purpose: string;
  additionalItems: string | null;
  borrowDate?: string | Date;
  returnDate?: string | Date;
  actualReturnDate?: string | Date | null;
  teacherApprovedAt?: string | Date | null;
  teacherRejectedAt?: string | Date | null;
  staffId?: string | null;
  staffApprovedAt?: string | Date | null;
  staffRejectedAt?: string | Date | null;
  rejectReason?: string | null;
  equipmentRequestItems: EquipmentRequestItem[];
}

export interface EquipmentRequestItem {
  id: string;
  quantity: number;
  equipmentId: string;
  equipment: EquipmentItem;
}

export interface LabBookingDetail {
  id: string;
  status: LabStatus;
  subjectId: string;
  teacherId: string;
  usageDetails: string;
  memberNames: string;
  teacherApprovedAt?: string | Date | null;
  teacherRejectedAt?: string | Date | null;
  staffId?: string | null;
  staffApprovedAt?: string | Date | null;
  staffRejectedAt?: string | Date | null;
  rejectReason?: string | null;
  labBookings: LabBooking[];
}

export interface LabBooking {
  id: string;
  laboratoryId: string;
  detailId: string;
  bookingDate: string | Date;
  slot: LaboratorySortType;
  status: LabStatus;
  reservedAt?: string | Date;
  expiresAt: string | Date;
  laboratory?: Laboratory;
}

export interface UserProfile {
  id: string;
  userId: string;
  fullName?: string | null;
  studentId?: string | null;
  phone?: string | null;
  email?: string | null;
  educationLevel?: string | null;
  idCardImage?: string | null;
  createdAt: string;
  updatedAt: string;
}
