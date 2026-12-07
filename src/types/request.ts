import type { EquipmentTagStatus } from "@/common/types";
import {
  EquipmentStatus,
  LabStatus,
  RequestStatus,
} from "@/feature/checkout/types";
import { Laboratory } from "@/feature/laboratory/types";
import { LaboratorySortType } from "@/common/types";

export interface SubjectDetail {
  code: string;
  label: string;
}

export interface TeacherDetail {
  id: string;
  name: string;
  email: string;
  profileImage: string | null;
  createdAt: string;
  updatedAt: string;
  borrowedQTY: number;
  overDueQTY: number;
  role: "administrater" | "moderater" | "student" | "instructor";
}

export interface BorrowRequestUserInfo {
  isRead: boolean;
  id: string;
  userId: string;
  fullName: string;
  requestCode: string;
  studentId: string;
  phone: string;
  email: string;
  educationLevel: string;
  idCardImage: string;
  status: RequestStatus | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RequestEquipmentTag {
  id: string;
  tagCode: string;
  equipmentId: string;
  status: EquipmentTagStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RequestEquipmentBooking {
  equipmentId: string;
  equipmentTagId: string;
  bookingDate: string;
  returnDate: string;
  equipmentTag: RequestEquipmentTag;
}

export interface ApprovalEquipmentItem {
  id: string;
  detailId: string;
  equipmentId: string;
  quantity: number;
  borrowDate: string;
  returnDate: string;
  isAvailable: boolean;
  availableQty?: number;
  type: "single";
  equipment: {
    id: string;
    title: string;
    mainImage: string;
    totalStock?: number;
    subCategoryId?: string;
    equipmentTags?: RequestEquipmentTag[];
  };
}

export interface ApprovalEquipmentSetItemDetail {
  quantity: number;
  equipment: {
    id: string;
    title?: string;
    mainImage?: string;
    equipmentTags?: RequestEquipmentTag[];
  };
}

export interface ApprovalEquipmentSetItem {
  id: string;
  detailId: string;
  equipmentSetId: string;
  quantity: number;
  borrowDate: string;
  returnDate: string;
  isAvailable: boolean;
  type: "set";
  equipmentSet: {
    id: string;
    title: string;
    mainImage: string;
    equipmentSetItems?: ApprovalEquipmentSetItemDetail[];
  };
}

export type ApprovalEquipmentEntity =
  ApprovalEquipmentItem | ApprovalEquipmentSetItem;

// ข้อมูลรายละเอียดการยืมอุปกรณ์
export interface EquipmentDetailApproval {
  id: string;
  subjectId: string;
  purpose: string;
  teacherId: string;
  teacherDetail: TeacherDetail;
  additionalItems: string | null;
  status: EquipmentStatus;
  subjectDetail: SubjectDetail;
  equipmentEntity: ApprovalEquipmentEntity[];
  equipmentBookings?: RequestEquipmentBooking[];
  createdAt?: string;
  updatedAt?: string;
  borrowDate?: string;
  returnDate?: string;
  actualReturnDate?: string | null;
  teacherApprovedAt?: string | null;
  teacherRejectedAt?: string | null;
  staffId?: string | null;
  staffApprovedAt?: string | null;
  staffRejectedAt?: string | null;
  rejectReason?: string | null;
}

export interface LabBookingApprovalItem {
  id: string;
  detailId?: string;
  bookingDate: string;
  slot: LaboratorySortType;
  status: LabStatus;
  laboratoryId: string;
  laboratory: Laboratory;
  expiresAt?: string;
}

export interface LabDetailApproval {
  id: string;
  requestId?: string;
  subjectId: string;
  teacherId: string;
  teacherDetail: TeacherDetail | null;
  usageDetails: string;
  memberNames: string;
  status: LabStatus;
  subjectDetail: SubjectDetail;
  labBookings: LabBookingApprovalItem[];
  teacherApprovedAt?: string | null;
  teacherRejectedAt?: string | null;
  staffId?: string | null;
  staffApprovedAt?: string | null;
  staffRejectedAt?: string | null;
  rejectReason?: string | null;
}

export interface RequestBorrowType {
  request: BorrowRequestUserInfo;
  equipmentDetail: EquipmentDetailApproval | null;
  labDetail: LabDetailApproval | null;
}

export type {
  RequestStatus,
  EquipmentStatus,
  LabStatus,
} from "@/feature/checkout/types";

export { ReqStatus, EqStatus } from "@/feature/checkout/types";

export type requestBorrowType = RequestBorrowType;
export type BorrowRequestType = RequestBorrowType;
export type BorrowRequestApproval = BorrowRequestUserInfo;
export type FindRequestApprovalResponse = RequestBorrowType;
export type subjectDetailType = SubjectDetail;
