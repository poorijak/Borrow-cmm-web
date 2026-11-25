import {
  Book,
  Box,
  Briefcase,
  Building,
  Clipboard,
  LucideIcon,
  User2,
  UserMinus,
} from "lucide-react";
import CpuAi from "@/components/icons/cpu-ai";

export interface SidebarSubItem {
  title: string;
  href: string;
}

export interface SidebarItem {
  title: string;
  href: string;
  icon: LucideIcon;
  subItems?: SidebarSubItem[];
}

export interface SidebarGroup {
  label: string;
  items: SidebarItem[];
}

export const studentService: SidebarGroup[] = [
  {
    label: "บริการ",
    items: [
      {
        title: "ยืม/คืนอุปกรณ์",
        href: "/equipment",
        icon: Box,
        subItems: [
          {
            title: "อุปกรณ์",
            href: "/equipment",
          },
          {
            title: "เซ็ตอุปกรณ์",
            href: "/equipment-set",
          },
        ],
      },
      {
        title: "จองห้องปฏิบัติการ",
        href: "/laboratory",
        icon: Building,
      },
    ],
  },
];

export const adminServices: SidebarGroup[] = [
  {
    label: "บริการ",
    items: [
      {
        title: "การยืม/คืน/จอง",
        href: "/admin/requests",
        icon: Clipboard,
      },
      {
        title: "จัดการอุปกรณ์",
        href: "#",
        icon: Briefcase,
        subItems: [
          {
            title: "หมวดหมู่อุปกรณ์",
            href: "/admin/category",
          },
          {
            title: "อุปกรณ์",
            href: "/admin/equipment",
          },
          {
            title: "เซ็ตอุปกรณ์",
            href: "/admin/equipment-set",
          },
        ],
      },
      {
        title: "จัดการรายวิชา",
        href: "/admin/course",
        icon: Book,
      },
      {
        title: "จัดการห้องปฏิบัติการ",
        href: "/admin/laboratory",
        icon: Building,
      },
      {
        title: "ป้าเป็ด AI",
        href: "/admin/papedAI",
        icon: CpuAi,
        subItems: [
          {
            title: "คลังข้อมูลป้าเป็ด AI",
            href: "/admin/papedAI/documents",
          },
          {
            title: "ตั้งค่าป้าเป็ด AI",
            href: "/admin/papedAI/setting",
          },
        ],
      },
    ],
  },
  {
    label: "การจัดการผู้ใช้งาน",
    items: [
      { title: "จัดการเจ้าหน้าที่", href: "/admin/staff", icon: User2 },
      { title: "จัดการผู้ใช้ทั่วไป", href: "/admin/users", icon: UserMinus },
    ],
  },
];
