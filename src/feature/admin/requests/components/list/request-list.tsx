"use client";

import { useRequestSocket } from "@/feature/admin/requests/hooks/useRequestSocket";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { BorrowRequestTableItem, RequestQueryType } from "../../types";
import { EqStatus, EquipmentStatus, LabStatus } from "@/feature/checkout/types";
import {
  useGetAllCourse,
  useGetInstructors,
  useGetRequests,
} from "../../hooks/useRequest";
import DataTableContent, { DataTable } from "@/components/shared/data-table";
import DataTableToolsBar from "@/components/shared/data-table-toolsbar";
import Pagination from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  LayoutList,
  Activity,
  BookOpen,
  GraduationCap,
  ChevronDown,
  ChevronRight,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getStatusConfig } from "@/lib/format/getStatusConfig";
import RequestSubContent from "@/components/shared/borrow-request/request-sub-content";

const requestStatuses = [
  ...new Set([...Object.values(EqStatus), ...Object.values(LabStatus)]),
];

interface RequestListProps {
  page: number;
  search?: string;
  type?: RequestQueryType;
  status?: string;
  limit?: number;
  subjectId?: string[];
  teacherId?: string[];
}

const RequestList = ({
  page,
  search,
  type,
  status,
  limit = 10,
  subjectId,
  teacherId,
}: RequestListProps) => {
  const pathName = usePathname();
  const sp = useSearchParams();
  const router = useRouter();

  const { data, isLoading } = useGetRequests({
    page,
    limit,
    search,
    type,
    status: status as EquipmentStatus | LabStatus | undefined,
    subjectId,
    teacherId,
    orderByDate: "desc",
  });
  useRequestSocket();

  const { data: allCourses } = useGetAllCourse();
  const { data: allTeachers } = useGetInstructors();

  console.log(allCourses);

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(sp);
    newParams.set("page", newPage.toString());
    router.push(`?${newParams.toString()}`);
  };

  const handelFillter = (
    key: string,
    val: string,
    isSingle: boolean = false,
  ) => {
    const params = new URLSearchParams(sp.toString());

    if (isSingle) {
      const currentValue = params.get(key);
      if (currentValue === val) {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    } else {
      const currentValues = params.get(key)?.split(",") || [];
      let newValues;
      if (currentValues.includes(val)) {
        newValues = currentValues.filter((v) => v !== val);
      } else {
        newValues = [...currentValues, val];
      }

      if (newValues.length > 0) {
        params.set(key, newValues.join(","));
      } else {
        params.delete(key);
      }
    }

    params.set("page", "1");
    router.push(`${pathName}?${params.toString()}`, { scroll: false });
  };

  const handleClearAll = () => {
    router.push(pathName, { scroll: false });
  };

  const columns: ColumnDef<BorrowRequestTableItem>[] = [
    {
      id: "expand",
      size: 44,
      enableSorting: false,
      header: () => null,
      cell: ({ row }) =>
        row.getCanExpand() ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={row.getToggleExpandedHandler()}
            aria-expanded={row.getIsExpanded()}
            aria-label={
              row.getIsExpanded() ? "ซ่อนรายละเอียดคำขอ" : "แสดงรายละเอียดคำขอ"
            }
          >
            {row.getIsExpanded() ? <ChevronDown /> : <ChevronRight />}
          </Button>
        ) : null,
    },
    {
      accessorKey: "status",
      header: "สถานะ",
      size: 160,
      enableSorting: false,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "requestCode",
      header: "หมายเลข",
      size: 180,
      cell: ({ row }) => (
        <div className={cn("flex items-center gap-2")}>
          <span>{row.original.requestCode || "ดูรายละเอียด"}</span>
          {row.original.isRead === false && <Badge>ใหม่</Badge>}
        </div>
      ),
    },
    {
      accessorKey: "borrower",
      header: "ชื่อ- นามสกุล",
      size: 220,
    },
    {
      accessorKey: "requestType",
      header: "คำขอประเภท",
      size: 200,
    },
    {
      accessorKey: "email",
      header: "อีเมล์",
      size: 240,
      cell: ({ row }) => (
        <p className="text-primary underline">{row.original.email || "-"}</p>
      ),
    },
    {
      accessorKey: "phone",
      header: "เบอร์โทรศัพท์",
      size: 180,
      cell: ({ row }) => (
        <p className="text-primary">{row.original.phone || "-"}</p>
      ),
    },
    {
      id: "createdAt",
      accessorFn: (row) => row.createdAtTimestamp,
      header: "สร้างเมื่อ",
      size: 180,
      cell: ({ row }) => row.original.createdAt || "-",
    },
    {
      accessorKey: "updatedAt",
      header: "แก้ไขล่าสุด",
      size: 180,
      cell: ({ row }) => {
        if (!row.original.updatedAt) return "-";
        const date = new Date(row.original.updatedAt);
        return Number.isNaN(date.getTime())
          ? row.original.updatedAt
          : new Intl.DateTimeFormat("th-TH", {
              dateStyle: "short",
              timeStyle: "short",
              timeZone: "Asia/Bangkok",
            }).format(date);
      },
    },
    {
      id: "other",
      accessorFn: (row) => row.createdAtTimestamp,
      header: "แก้ไข",
      size: 180,
      cell: ({ row }) => (
        <Link
          className="text-primary underline-offset-4 hover:underline"
          href={`/admin/requests/${row.original.id}`}
        >
          รายละเอียด
        </Link>
      ),
    },
  ];

  const filterConfig = [
    {
      key: "status",
      title: "สถานะ",
      icon: <Activity size={16} />,
      type: "radio" as const,
      option: requestStatuses.map((status) => ({
        label: getStatusConfig(status).label,
        value: status,
      })),
    },
    {
      key: "type",
      title: "ประเภท",
      icon: <LayoutList size={16} />,
      type: "radio" as const,
      option: [
        { label: "ยืมอุปกรณ์", value: "equipment" },
        { label: "จองห้องแล็บ", value: "lab" },
      ],
    },
    {
      key: "subjectId",
      title: "วิชา",
      icon: <BookOpen size={16} />,
      option:
        allCourses?.map((course) => ({
          label: course.code,
          value: course.id,
        })) || [],
    },
    {
      key: "teacherId",
      title: "อาจารย์",
      icon: <GraduationCap size={16} />,
      option:
        allTeachers?.map((teacher) => ({
          label: teacher.name,
          value: teacher.id,
        })) || [],
    },
    {
      key: "orderByDate",
      title: "วันที่",
      type: "radio" as const,
      icon: <ArrowUpDown size={16} />,
      option: [
        { label: "มากไปน้อย", value: "asc" },
        { label: "น้อยไปมาก", value: "desc" },
      ],
    },
  ];

  return (
    <div className="space-y-5">
      <DataTable>
        <DataTableToolsBar
          pageParams="page"
          filterConfig={filterConfig}
          sp={sp}
          handelFillter={handelFillter}
          handleClearAll={handleClearAll}
          searchbarPlacehodler="ค้นหาจากชื่อผู้ยืม หรือรหัสนักศึกษา"
        />
        <DataTableContent
          data={data?.data ?? []}
          columns={columns}
          isLoading={isLoading}
          expandOnRowClick={false}
          getRowCanExpand={(row) =>
            !!(row.original.equipmentDetail || row.original.labDetail)
          }
          renderSubComponent={({ row }) => (
            <RequestSubContent request={row.original} />
          )}
        />
      </DataTable>
      <Pagination
        page={page}
        totalPages={data?.meta.totalPage ?? 1}
        total={data?.meta.totalCount}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default RequestList;
