"use client";

import { useRequestSocket } from "@/feature/admin/requests/hooks/useRequestSocket";

import React, { useState } from "react";
import RequestDetailDialog from "./request-detail-dialog";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, ChevronsUpDown } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { BorrowRequestTableItem } from "../types";
import { useGetMyRequests } from "../hooks/useMyRequest";
import DataTableContent, { DataTable } from "@/components/shared/data-table";
import TabsMenu from "@/components/shared/tabsMenu";
import Pagination from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";

interface OrderTableProps {
  page: number;
  status?: string;
}

const OrderTable = ({ page, status }: OrderTableProps) => {
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  );

  const handleSelectedRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
  };
  const sp = useSearchParams();
  const router = useRouter();

  const { data, isLoading } = useGetMyRequests({
    page,
    status: status === "all" ? undefined : status,
    limit: 5, // Home page show less
  });
  useRequestSocket();

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(sp);
    newParams.set("page", newPage.toString());
    router.push(`?${newParams.toString()}`, { scroll: false });
  };

  const sortableHeader = (
    label: string,
  ): ColumnDef<BorrowRequestTableItem>["header"] =>
    function SortableHeader({ column }) {
      return (
        <Button
          variant="ghost"
          className="-ml-3 font-normal whitespace-nowrap"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          aria-label={`เรียงตาม${label}`}
        >
          {label}
          <ChevronsUpDown className="ml-3 size-4" aria-hidden="true" />
        </Button>
      );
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
      accessorKey: "requestCode",
      header: sortableHeader("หมายเลข"),
      size: 200,
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          {row.original.requestCode || "-"}{" "}
          <Button
            onClick={() => handleSelectedRequest(row.original.id)}
            size="sm"
            variant="outline"
          >
            เปิด
          </Button>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "สถานะ",
      size: 160,
      enableSorting: false,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "requestType",
      header: sortableHeader("คำขอประเภท"),
      size: 220,
    },
    {
      accessorKey: "email",
      header: sortableHeader("อีเมล์"),
      size: 240,
      cell: ({ row }) => row.original.email || "-",
    },
    {
      accessorKey: "phone",
      header: sortableHeader("เบอร์โทรศัพท์"),
      size: 180,
      cell: ({ row }) => row.original.phone || "-",
    },
    {
      id: "createdAt",
      accessorFn: (row) => row.createdAtTimestamp,
      header: sortableHeader("สร้างเมื่อ"),
      size: 180,
      cell: ({ row }) => row.original.createdAt || "-",
    },
    {
      accessorKey: "updatedAt",
      header: sortableHeader("แก้ไขล่าสุด"),
      size: 180,
      cell: ({ row }) =>
        row.original.updatedAt
          ? new Intl.DateTimeFormat("th-TH", {
              dateStyle: "short",
              timeStyle: "short",
              timeZone: "Asia/Bangkok",
            }).format(new Date(row.original.updatedAt))
          : "-",
    },
  ];

  const tabItems = [
    { name: "ทั้งหมด", value: "all", key: "status", href: "?status=all" },
    {
      name: "รอดำเนินการ",
      value: "pending",
      key: "status",
      href: "?status=pending",
    },
    {
      name: "อนุมัติ",
      value: "approved",
      key: "status",
      href: "?status=approved",
    },
    {
      name: "ไม่อนุมัติ",
      value: "rejected",
      key: "status",
      href: "?status=rejected",
    },
    {
      name: "คืนเรียบร้อย",
      value: "returned",
      key: "status",
      href: "?status=returned",
    },
  ];

  return (
    <div className="container mx-auto space-y-6 py-10">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">รายการคำขอของคุณ</h2>
        <p className="text-muted-foreground text-sm">
          ตรวจสอบสถานะการยืมอุปกรณ์และการจองห้องแล็บของคุณ
        </p>
      </div>

      <TabsMenu tabItems={tabItems} defaultValue={status || "all"} />

      <DataTable>
        <DataTableContent
          data={data?.data ?? []}
          columns={columns}
          isLoading={isLoading}
          getRowCanExpand={(row) =>
            !!(row.original.equipmentDetail || row.original.labDetail)
          }
          expandOnRowClick={false}
          renderSubComponent={({ row }) => {
            const request = row.original;
            const details = [
              ...(request.equipmentDetail
                ? [
                    {
                      ...request.equipmentDetail,
                      type: "ยืมอุปกรณ์",
                      purpose: request.equipmentDetail.purpose,
                    },
                  ]
                : []),
              ...(request.labDetail
                ? [
                    {
                      ...request.labDetail,
                      type: "จองห้องปฏิบัติการ",
                      purpose: request.labDetail.usageDetails,
                    },
                  ]
                : []),
            ];
            return (
              <Card className="my-3 gap-0 overflow-hidden py-0 shadow-none">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40">
                        {[
                          "สถานะ",
                          "ประเภทคำขอ",
                          "สำหรับวิชา",
                          "อาจารย์ที่มอบหมาย",
                          "เพื่อใช้ในสำหรับ",
                          "สร้างเมื่อ",
                          "แก้ไขเมื่อ",
                        ].map((label) => (
                          <TableHead key={label} className="whitespace-nowrap">
                            {label}
                          </TableHead>
                        ))}
                        <TableHead>
                          <span className="sr-only">ดูรายละเอียด</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {details.map((detail) => (
                        <TableRow key={detail.id}>
                          <TableCell>
                            <StatusBadge status={detail.status} />
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {detail.type}
                          </TableCell>
                          <TableCell>
                            {detail.subject?.sujectCode || "-"}
                          </TableCell>
                          <TableCell>
                            {detail.teacher?.teacherName || "-"}
                          </TableCell>
                          <TableCell className="max-w-96 min-w-48 break-words whitespace-normal">
                            {detail.purpose || "-"}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {detail.createdAt || "-"}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {detail.updatedAt || "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            );
          }}
        />
      </DataTable>

      <RequestDetailDialog
        requestId={selectedRequestId}
        onClose={() => setSelectedRequestId(null)}
      />

      <Pagination
        page={page}
        totalPages={data?.meta.totalPage ?? 1}
        total={data?.meta.totalCount}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default OrderTable;
