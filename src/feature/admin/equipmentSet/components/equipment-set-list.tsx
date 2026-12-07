"use client";

import TabsMenu from "@/components/shared/tabsMenu";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useState } from "react";
import {
  useGetEquipmentSets,
  useUpdateEquipmentSetStatus,
} from "../hooks/useEquipmentSet";
import DropdownStatus from "@/components/shared/dropdown-status";
import UpsertEquipmentSetModal from "./upsert-equipment-set-modal";
import DeleteEquipmentSetModal from "./delete-equipment-set-modal";
import { ActiveStatus } from "@/common/types";
import {
  EquipmentInSetItem,
  EquipmentSet,
  EquipmentSetItemDetail,
} from "../types";
import { ColumnDef } from "@tanstack/react-table";
import Image from "@/components/custom/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  EllipsisVertical,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { getPublicUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { PiCopy as CopyIcon } from "react-icons/pi";
import { toast } from "sonner";
import Pagination from "@/components/shared/pagination";
import DataTableContent, { DataTable } from "@/components/shared/data-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEquipmentSetSocket } from "../hooks/useEquipmentSetSocket";
import AddEquipmentInSetModal from "./addEquipmentInSet-modal";
import { useIsMobile } from "@/hooks/use-mobile";

interface EquipmentSetListProps {
  canManage: boolean;
  status?: ActiveStatus;
  page: number;
  search?: string;
}

const EquipmentSetList = ({
  page,
  status,
  search,
  canManage,
}: EquipmentSetListProps) => {
  const pathName = usePathname();
  const sp = useSearchParams();
  const router = useRouter();

  const { data, isLoading } = useGetEquipmentSets(page, status, search);
  const [selectedEquipmentSet, setSelectedEquipmentSet] =
    useState<EquipmentSet | null>(null);
  const equipmentSets = data?.data ?? [];

  const [isOpenAddEquipment, setIsOpenAddEquipment] = useState(false);
  const [isOpenUpsert, setIsOpenUpsert] = useState(false);
  const [selectedUpsertEquipmentSet, setSelectedUpsertEquipmentSet] =
    useState<EquipmentSet | null>(null);
  const [isOpenDelete, setIsOpenDelete] = useState(false);
  const [selectedDeleteEquipmentSet, setSelectedDeleteEquipmentSet] =
    useState<EquipmentSet | null>(null);

  const { mutate: updateStatus } = useUpdateEquipmentSetStatus();

  useEquipmentSetSocket();

  const handleEdit = (eqSet: EquipmentSet) => {
    setSelectedUpsertEquipmentSet(eqSet);
    setIsOpenUpsert(true);
  };

  const handleDelete = (eqSet: EquipmentSet) => {
    setSelectedDeleteEquipmentSet(eqSet);
    setIsOpenDelete(true);
  };

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(sp);
    newParams.set("eqSetPage", newPage.toString());
    router.push(`?${newParams.toString()}`);
  };

  const handleOpenAddEquipmentInSet = (equipmentSet: EquipmentSet) => {
    setSelectedEquipmentSet(equipmentSet);
    setIsOpenAddEquipment(true);
  };

  const tabs = [
    {
      name: "ทั้งหมด",
      key: "All",
      value: "all",
      defaultValue: true,
      href: `${pathName}`,
    },
    {
      name: "เปิดใช้งาน",
      key: "Active",
      value: "Active",
      href: `${pathName}?status=active`,
    },
    {
      name: "ปิดใช้งาน",
      key: "Inactive",
      value: "Inactive",
      href: `${pathName}?status=inactive`,
    },
  ];

  const columns: ColumnDef<EquipmentSet>[] = [
    {
      id: "children",
      header: () => null,
      size: 50,
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={row.getToggleExpandedHandler()}
          className="h-auto p-1 hover:cursor-pointer"
        >
          {row.getIsExpanded() ? (
            <ChevronUp className="text-muted-foreground size-5" />
          ) : (
            <ChevronDown className="text-muted-foreground size-5" />
          )}
        </Button>
      ),
    },
    {
      accessorKey: "title",
      header: () => <div className="text-center">เซ็ตอุปกรณ์</div>,
      size: 150,
      cell: ({ row }) => {
        const title = row.original.title;
        return (
          <div className="group relative ml-2 flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="relative size-10 shrink-0">
                <Image
                  className="rounded-sm border object-cover"
                  alt={title}
                  fill
                  src={getPublicUrl(row.original.mainImage)}
                />
              </div>
              <span className="font-medium">{title}</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(row.original.id);
                toast.success("คัดลอก equipmentSetId สำเร็จ");
              }}
              title="คัดลอก ID แล้ว"
              className="shrink-0 cursor-pointer border-0 bg-transparent p-0 text-black transition-opacity hover:opacity-70"
            >
              <CopyIcon size={16} />
            </button>
          </div>
        );
      },
    },
    {
      accessorKey: "description",
      header: () => <div className="text-center">คำอธิบาย</div>,
      cell: ({ row }) => {
        return (
          <div className="text-muted-foreground mx-auto line-clamp-1 max-w-[250px] truncate text-center">
            {row.original.description || "-"}
          </div>
        );
      },
    },
    {
      id: "itemCount",
      header: () => <div className="text-center">จำนวนอุปกรณ์ในชุด</div>,
      size: 100,
      cell: ({ row }) => {
        const count = row.original.equipmentSetItems?.length || 0;
        return <div className="text-center">{count} รายการ</div>;
      },
    },
    {
      id: "totalQuantity",
      header: () => <div className="text-center">จำนวนชิ้นรวม</div>,
      size: 100,
      cell: ({ row }) => {
        const total =
          row.original.totalQuantity ??
          row.original.equipmentSetItems?.reduce(
            (acc, item) => acc + item.quantity,
            0,
          ) ??
          0;
        return <div className="text-center">{total} ชิ้น</div>;
      },
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">สถานะ</div>,
      size: 100,
      cell: ({ row }) => {
        const value = row.original.status;

        return (
          <div className="flex justify-center">
            <DropdownStatus
              readOnly={!canManage}
              value={value}
              onStatusChange={(setNewStatus) => {
                updateStatus({
                  id: row.original.id,
                  newStatus: setNewStatus,
                });
              }}
              option={[
                {
                  value: "active",
                  label: "เปิดใช้งาน",
                  icon: (
                    <Icon
                      icon="icon-park-solid:check-one"
                      className="text-green-600"
                    />
                  ),
                  style: {
                    bgColor: "#dcfae9",
                    textColor: "#1b8c42",
                  },
                },
                {
                  value: "inactive",
                  label: "ปิดใช้งาน",
                  icon: (
                    <Icon
                      icon="icon-park-solid:close-one"
                      className="text-destructive"
                    />
                  ),
                  style: {
                    bgColor: "#ffe9e6",
                    textColor: "#c72d22",
                  },
                },
              ]}
            />
          </div>
        );
      },
    },
    {
      accessorKey: "updatedAt",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="hover:cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          วันที่แก้ไข
          <ChevronsUpDown className="text-sm" />
        </Button>
      ),
      cell: ({ row }) => {
        return <div className="text-center">{row.original.updatedAt}</div>;
      },
    },
    {
      id: "actions",
      size: 60,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Action Button">
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleEdit(row.original)}>
              <Pencil />
              แก้ไข
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => handleDelete(row.original)}
            >
              <Trash2 className="text-destructive" />
              ลบ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <TabsMenu tabItems={tabs} />
      <DataTable>
        <DataTableContent
          data={equipmentSets}
          columns={
            canManage
              ? columns
              : columns.filter((column) => column.id !== "actions")
          }
          isLoading={isLoading}
          renderSubComponent={({ row }) => (
            <div className="m-2 space-y-4 p-4">
              <div className="flex items-center justify-between">
                <p className="text-base font-semibold">
                  รายการอุปกรณ์ในชุด (
                  {row.original.equipmentSetItems?.length || 0} รายการ)
                </p>

                {canManage && (
                  <Button
                    variant="outline"
                    onClick={() => handleOpenAddEquipmentInSet(row.original)}
                  >
                    <Pencil />
                    แก้ไขอุปกรณ์
                  </Button>
                )}
              </div>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-muted-foreground">
                      อุปกรณ์
                    </TableHead>
                    <TableHead className="text-muted-foreground text-center">
                      หมวดหมู่หลัก
                    </TableHead>
                    <TableHead className="text-muted-foreground text-center">
                      หมวดหมู่ย่อย
                    </TableHead>
                    <TableHead className="text-muted-foreground text-center">
                      จำนวนในชุด
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {row.original.equipmentSetItems &&
                  row.original.equipmentSetItems.length > 0 ? (
                    row.original.equipmentSetItems.map((item) => (
                      <TableRow key={item.id} className="hover:bg-transparent">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="relative size-9 shrink-0 overflow-hidden rounded border">
                              <Image
                                className="object-cover"
                                alt={item.equipment?.title || "อุปกรณ์"}
                                fill
                                src={getPublicUrl(item.equipment?.mainImage)}
                              />
                            </div>
                            <span className="font-medium">
                              {item.equipment?.title}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.equipment?.mainCategory?.title || "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.equipment?.subCategory?.title || "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.quantity} ชิ้น
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow className="hover:bg-transparent">
                      <TableCell
                        colSpan={4}
                        className="text-muted-foreground py-4 text-center"
                      >
                        ไม่มีรายการอุปกรณ์ในชุดนี้
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        />
      </DataTable>
      <Pagination
        page={page}
        totalPages={data?.meta.totalPage ?? 1}
        total={data?.meta.totalCount}
        onPageChange={handlePageChange}
      />
      <AddEquipmentInSetModal
        equipmentSet={selectedEquipmentSet}
        open={isOpenAddEquipment}
        onOpenChange={setIsOpenAddEquipment}
      />
      <UpsertEquipmentSetModal
        data={selectedUpsertEquipmentSet}
        open={isOpenUpsert}
        onOpenChange={setIsOpenUpsert}
      />
      <DeleteEquipmentSetModal
        data={selectedDeleteEquipmentSet}
        open={isOpenDelete}
        onOpenChange={(open) => {
          setIsOpenDelete(open);
          if (!open) setSelectedDeleteEquipmentSet(null);
        }}
      />
    </div>
  );
};

export default EquipmentSetList;
