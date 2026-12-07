import {
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  Timer,
  AlertCircle,
  CircleCheck,
  Ban,
  CalendarX,
  Hourglass,
  AlertTriangle,
} from "lucide-react";

export const getStatusConfig = (status: string) => {
  switch (status) {
    case "UPLOADED":
      return {
        label: "อัปโหลดแล้ว",
        color: "bg-[#E8F2FC] text-[#055EBD] border-[#055EBD]/20",
        icon: <CheckCircle2 size={14} className="text-[#055EBD]" />,
      };
    case "QUEUED":
    case "PROCESSING":
      return {
        label: status === "QUEUED" ? "รอประมวลผล" : "กำลังประมวลผล",
        color: "bg-[#FFF4E3] text-[#FFA100] border-[#FFA100]/20",
        icon: <Clock size={14} className="text-[#FFA100]" />,
      };
    case "READY":
      return {
        label: "พร้อมใช้งาน",
        color: "bg-[#DCFAE9] text-[#209A4A] border-[#209A4A]/20",
        icon: <CheckCircle2 size={14} className="text-[#209A4A]" />,
      };
    case "FAILED":
      return {
        label: "ประมวลผลไม่สำเร็จ",
        color: "bg-[#FFE9E5] text-[#FF4E3E] border-[#FF4E3E]/20",
        icon: <XCircle size={14} className="text-[#FF4E3E]" />,
      };
    // 🟡 รออนุมัติ / รอตรวจสอบ
    case "pending":
    case "pending_teacher":
    case "pending_staff":
    case "processing":
      return {
        label:
          status === "pending_teacher"
            ? "รออาจารย์อนุมัติ"
            : status === "pending_staff"
              ? "รอเจ้าหน้าที่อนุมัติ"
              : "รออนุมัติ",
        color: "bg-[#FFF4E3] text-[#FFA100] border-[#FFA100]/20",
        icon: <Clock size={14} className="text-[#FFA100]" />,
      };

    // 🟢 อนุมัติแล้ว
    case "approved":
      return {
        label: "อนุมัติ",
        color: "bg-[#DCFAE9] text-[#209A4A] border-[#209A4A]/20",
        icon: <CheckCircle2 size={14} className="text-[#209A4A]" />,
      };

    // 🔵 คืนของเรียบร้อย
    case "returned":
    case "completed":
      return {
        label: status === "returned" ? "คืนอุปกรณ์แล้ว" : "เสร็จสิ้น",
        color: "bg-[#E8F2FC] text-[#055EBD] border-[#055EBD]/20",
        icon: <ShieldCheck size={14} className="text-[#055EBD]" />,
      };

    // 🟣 กำลังใช้ของ / รับของไปแล้ว
    case "picked_up":
    case "used":
    case "in_progress":
      return {
        label:
          status === "picked_up"
            ? "รับอุปกรณ์แล้ว"
            : status === "used"
              ? "ใช้ห้องแล้ว"
              : "กำลังดำเนินการ",
        color: "bg-[#EEE6FF] text-[#5F16BC] border-[#5F16BC]/20",
        icon: <Timer size={14} className="text-[#5F16BC]" />,
      };

    case "partially_approved":
      return {
        label: "อนุมัติบางส่วน",
        color: "bg-[#FFF4E3] text-[#FFA100] border-[#FFA100]/20",
        icon: <CircleCheck size={14} className="text-[#FFA100]" />,
      };

    case "expired":
      return {
        label: "หมดอายุ",
        color: "bg-slate-100 text-slate-600 border-slate-300",
        icon: <Hourglass size={14} />,
      };

    case "overDue":
      return {
        label: "เกินกำหนดคืน",
        color: "bg-[#FFE9E5] text-[#FF4E3E] border-[#FF4E3E]/20",
        icon: <AlertTriangle size={14} className="text-[#FF4E3E]" />,
      };

    case "canceled":
      return {
        label: "ยกเลิกแล้ว",
        color: "bg-slate-100 text-slate-600 border-slate-300",
        icon: <Ban size={14} />,
      };

    case "no_show":
      return {
        label: "ไม่มาใช้ห้อง",
        color: "bg-[#FFE9E5] text-[#FF4E3E] border-[#FF4E3E]/20",
        icon: <CalendarX size={14} className="text-[#FF4E3E]" />,
      };

    // 🔴 ไม่อนุมัติ
    case "rejected":
      return {
        label: "ไม่อนุมัติ",
        color: "bg-[#FFE9E5] text-[#FF4E3E] border-[#FF4E3E]/20",
        icon: <XCircle size={14} className="text-[#FF4E3E]" />,
      };

    default:
      return {
        label: status,
        color: "bg-slate-50 text-slate-500 border-slate-200",
        icon: <AlertCircle size={14} />,
      };
  }
};
