import { EquipmentStatus, LabStatus, RequestStatus } from "@/feature/checkout/types";

export const formatEqupmentStatus = (status: EquipmentStatus) => {
  switch (status) {
    case "pending_teacher":
      return "รออาจารย์อนุมัติ";
    case "pending_staff":
      return "รอเจ้าหน้าที่อนุมัติ";
    case "approved":
      return "อนุมัติ";
    case "picked_up":
      return "รับไปแล้ว";
    case "returned":
      return "คืนแล้ว";
    case "rejected":
      return "ไม่อนุมัติ";
    case "overDue":
      return "เกินกำหนด";
    case "expired":
      return "หมดอายุ";
    default:
      return "ไม่ทราบสถานะ";
  }
};

export const formatLabStatus = (status: LabStatus) => {
  switch (status) {
    case LabStatus.PENDING_TEACHER:
      return "รออาจารย์อนุมัติ";
    case LabStatus.PENDING_STAFF:
      return "รอเจ้าหน้าที่ตรวจสอบ";
    case LabStatus.APPROVED:
      return "อนุมัติแล้ว";
    case LabStatus.REJECTED:
      return "ปฏิเสธการเข้าใช้";
    case LabStatus.USED:
      return "เข้าใช้บริการแล้ว";
    case LabStatus.COMPLETED:
      return "ใช้ห้องเสร็จสิ้น";
    case LabStatus.NO_SHOW:
      return "ไม่ได้เข้าใช้ตามนัด";
    default:
      return "ไม่ทราบสถานะ";
  }
};

export const formatRequestStatus = (status: RequestStatus) => {
  switch (status) {
    case "pending_teacher":
      return "รออาจารย์อนุมัติ";
    case "pending_staff":
      return "รอเจ้าหน้าที่อนุมัติ";
    case "approved":
      return "อนุมัติแล้ว";
    case "in_progress":
      return "กำลังใช้งาน";
    case "completed":
      return "เสร็จสิ้น";
    case "rejected":
      return "ปฏิเสธคำขอ";
    case "partially_approved":
      return "อนุมัติบางส่วน";
    case "canceled":
      return "ยกเลิกคำขอ";
    default:
      return "ไม่ทราบสถานะ";
  }
};

