"use client";

import TabsMenu from "@/components/shared/tabsMenu";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useState } from "react";
import { useGetEquipments } from "../hooks/useEquipment";
import {
  ActiveStatus,
  EquipmentTagStatus,
  QuerySortType,
} from "@/common/types";
import {
  Equipment,
  EquipmentPagination,
  EquipmentTag,
} from "@/feature/equipment/types";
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
  FolderTree,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { getPublicUrl } from "@/lib/utils";
import DropdownStatus from "@/components/shared/dropdown-status";
import { Icon } from "@iconify/react";
import { PiCopy as CopyIcon } from "react-icons/pi";
import { toast } from "sonner";
import Pagination from "@/components/shared/pagination";
import {
  useUpdateEqupmentTagStatus,
  useUpdateStatus,
} from "../server/equipment";
import UpsetEquipmentModal from "./upsert-equipment-modal";
import DeleteEquipmentModal from "./delete-equipment-modal";
import CreateTagModal from "./create-tag-modal";
import { useGetCategories } from "../../equipmentCategory/hooks/useCategory";
import { useGetSubCategoryAll } from "../../subCategory/hooks/useSubCate";
import DataTableContent, { DataTable } from "@/components/shared/data-table";
import DataTableToolsBar from "@/components/shared/data-table-toolsbar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import DeleteEquipmentTagModal from "./delete-equipment-tag-modal";
import { useEquipmentSocket } from "../hooks/useEquipmentSocket";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EquipmentListProps {
  canManage: boolean;
  categoryId?: string;
  status: ActiveStatus;
  subCategoryId?: string;
  page: number;
  type: "equipmentWithCate" | "equipmentPage";
  totalStock?: QuerySortType;
  search?: string;
}

interface CategoriesOptions {
  label: string;
  value: string;
}

const EquipmentList = ({
  canManage,
  categoryId,
  page,
  status,
  subCategoryId,
  type,
  totalStock,
  search,
}: EquipmentListProps) => {
  // hooks
  const pathName = usePathname();
  const sp = useSearchParams();
  const router = useRouter();

  // state
  const [isOpenUpsert, setIsOpenUpsert] = useState(false);
  const [isOpenDelete, setIsOpenDelete] = useState(false);
  const [isOpenDeleteTag, setIsOpenDeleteTag] = useState(false);
  const [isSelected, setIsSelected] = useState<Equipment>();
  const [selectedTag, setSelectedTag] = useState<EquipmentTag | null>(null);
  const [selectedEquipmentForTag, setSelectedEquipmentForTag] = useState<{
    id: string;
  } | null>(null);

  // hooks
  const { data, isLoading } = useGetEquipments(
    undefined,
    page,
    categoryId,
    subCategoryId,
    status,
    totalStock,
    search,
  );

  const { data: categories } = useGetCategories();
  const { data: subCategories } = useGetSubCategoryAll();

  const { mutate: updateEquipmentStatus } = useUpdateStatus();
  const { mutate: updateEquipmentTagStatus } = useUpdateEqupmentTagStatus();
  useEquipmentSocket();

  // handle funciton
  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(sp);
    newParams.set("eqPage", newPage.toString());
    router.push(`?${newParams.toString()}`);
  };

  const handelCloseUpsert = (open: boolean) => {
    setIsOpenUpsert(open);
    if (!open) setIsSelected(undefined);
  };
  const handelCloseDelete = (open: boolean) => {
    setIsOpenDelete(open);
    if (!open) setIsSelected(undefined);
  };
  const handelCloseDeleteTag = (open: boolean) => {
    setIsOpenDeleteTag(open);
    if (!open) setSelectedTag(null);
  };

  const categoryOptions: CategoriesOptions[] =
    categories?.data.map((c) => ({
      label: c.title,
      value: c.id,
    })) ?? [];

  const subCategoryOptions: CategoriesOptions[] =
    subCategories?.map((subCate) => ({
      label: subCate.title,
      value: subCate.id,
    })) ?? [];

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

    params.set("eqPage", "1");
    router.push(`${pathName}?${params.toString()}`, { scroll: false });
  };

  const handleClearAll = () => {
    router.push(pathName, { scroll: false });
  };

  //var
  const equipments = data?.data ?? [];

  console.log(equipments);

  const totalStockOptions: { label: string; value: QuerySortType }[] = [
    { label: "น้อยไปมาก", value: "asc" },
    { label: "มากไปน้อย", value: "desc" },
  ];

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
  const columns: ColumnDef<EquipmentPagination>[] = [
    {
      id: "children",
      header: () => null,
      size: 50,
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={row.getToggleExpandedHandler()}
          className="h-auto p-1"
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
      header: () => <div className="text-center">อุปกรณ์</div>,
      size: 100,
      cell: ({ row }) => {
        const title = row.original.title;
        return (
          <div className="group relative ml-5 flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="relative size-10 shrink-0">
                <Image
                  className="rounded-sm border object-cover"
                  alt="preview image"
                  fill
                  src={getPublicUrl(row.original.mainImage)}
                />
              </div>
              {/* <span className="">{title}</span> */}
              <Tooltip>
                <TooltipTrigger>
                  <span className="max-w-[150px] truncate">{title}</span>
                </TooltipTrigger>
                <TooltipContent>{title}</TooltipContent>
              </Tooltip>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(row.original.id);
                toast.success("คัดลอก equipmentId สำเร็จ");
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
      accessorKey: "mainCategory",
      header: () => <div className="text-center">หมวดหมู่หลัก</div>,
      size: 100,
      cell: ({ row }) => {
        return (
          <div className="text-center">{row.original.mainCategory.title}</div>
        );
      },
    },
    {
      accessorKey: "subCategory",
      header: () => <div className="text-center">หมวดหมู่ย่อย</div>,
      size: 100,
      cell: ({ row }) => {
        return (
          <div className="text-center">{row.original.subCategory.title}</div>
        );
      },
    },
    {
      id: "availableQty",
      header: () => <div className="text-center">จำนวนคงเหลือให้ยืม</div>,
      size: 100,
      cell: ({ row }) => {
        const { availableQty } = row.original;

        return <div className="text-center">{availableQty}</div>;
      },
    },

    {
      accessorKey: "borrowedQty",
      header: () => <div className="text-center">จำนวนที่ถูกยืมทั้งหมด</div>,
      size: 100,
      cell: ({ row }) => {
        return <div className="text-center">{row.original.borrowedQty}</div>;
      },
    },
    {
      accessorKey: "totalStock",
      header: () => <div className="text-center">สต๊อกทั้งหมด</div>,
      size: 100,
      cell: ({ row }) => {
        return <div className="text-center">{row.original.totalStock}</div>;
      },
    },
    {
      accessorKey: "status",
      header: "สถานะ",
      size: 100,
      cell: ({ row }) => {
        const value = row.original.status;

        return (
          <DropdownStatus
            readOnly={!canManage}
            value={value}
            onStatusChange={(setNewStatus) => {
              updateEquipmentStatus({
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
    },
    {
      id: "actions",
      size: 60,
      cell: ({ row }) => (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Action Button">
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setIsOpenUpsert(true);
                  setIsSelected(row.original);
                }}
              >
                <Pencil />
                แก้ไข
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  setIsOpenDelete(true);
                  setIsSelected(row.original);
                }}
              >
                <Trash2 className="text-destructive" />
                ลบ
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ),
    },
  ];

  const filterConfig = [
    {
      key: "mainCategory",
      title: "หมวดหมู่หลัก",
      icon: <FolderTree />,
      option: categoryOptions,
    },
    {
      key: "subCategory",
      title: "หมวดหมู่ย่อย",
      icon: <FolderTree />,
      option: subCategoryOptions,
    },
    {
      key: "totalStock",
      title: "สต๊อกทั้งหมด",
      icon: <FolderTree />,
      option: totalStockOptions,
      type: "radio" as const,
    },
  ];

  return (
    <div className="space-y-5">
      <TabsMenu tabItems={tabs} />
      <DataTable>
        <DataTableToolsBar
          pageParams="eqPage"
          filterConfig={filterConfig}
          sp={sp}
          handelFillter={handelFillter}
          handleClearAll={handleClearAll}
          searchbarPlacehodler="เช่น กล้อง sony R3"
        />
        <DataTableContent
          data={equipments}
          columns={
            canManage
              ? columns
              : columns.filter((column) => column.id !== "actions")
          }
          isLoading={isLoading}
          renderSubComponent={({ row }) => (
            <div className="space-y-4 p-4">
              <div className="flex items-center justify-between">
                <p className="text-lg font-bold">รหัสประจำอุปกรณ์</p>
                {canManage && (
                  <Button
                    size="sm"
                    icon={<Plus />}
                    onClick={() =>
                      setSelectedEquipmentForTag({
                        id: row.original.id,
                      })
                    }
                  >
                    เพิ่มรหัสอุปกรณ์ใหม่
                  </Button>
                )}
              </div>
              <div>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-muted-foreground">
                        รหัสอุปกรณ์
                      </TableHead>
                      <TableHead className="text-muted-foreground text-center">
                        สถานะ
                      </TableHead>
                      <TableHead className="text-muted-foreground text-right" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {row.original.equipmentTags?.map((tag) => {
                      const match = tag.tagCode.match(/^(.*)[#-](\d+)$/);
                      const prefix = match ? match[1] : tag.tagCode;
                      const number = match ? match[2] : "";

                      return (
                        <TableRow key={tag.id}>
                          <TableCell>
                            <p>
                              {prefix}
                              <span className="text-primary">#{number}</span>
                            </p>
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownStatus
                              readOnly={!canManage}
                              value={tag.status}
                              onStatusChange={(newStatus) =>
                                updateEquipmentTagStatus({
                                  id: tag.id,
                                  newStatus: newStatus as EquipmentTagStatus,
                                })
                              }
                              option={[
                                {
                                  value: "available",
                                  label: "พร้อมใช้งาน",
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
                                  value: "borrowed",
                                  label: "กำลังใช้งาน",
                                  icon: (
                                    <Icon
                                      icon="ph:clock-user-duotone"
                                      className="text-[#5F16BC]"
                                    />
                                  ),
                                  style: {
                                    bgColor: "#EEE6FF",
                                    textColor: "#5F16BC",
                                  },
                                },
                                {
                                  value: "maintenance",
                                  label: "ซ่อมบำรุง",
                                  icon: (
                                    <Icon
                                      icon="mdi:cog-sync-outline"
                                      className="text-amber-600"
                                    />
                                  ),
                                  style: {
                                    bgColor: "#fef3c7",
                                    textColor: "#d97706",
                                  },
                                },
                                {
                                  value: "lost",
                                  label: "สูญหาย",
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
                                {
                                  value: "retired",
                                  label: "เลิกใช้งาน / ชำรุด",
                                  icon: (
                                    <Icon
                                      icon="ph:archive-box-fill"
                                      className="text-slate-600"
                                    />
                                  ),
                                  style: {
                                    bgColor: "#f1f5f9",
                                    textColor: "#475569",
                                  },
                                },
                              ]}
                            />
                          </TableCell>
                          {canManage && (
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Action Button"
                                  >
                                    <EllipsisVertical />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => {
                                      setSelectedTag(tag);
                                      setIsOpenDeleteTag(true);
                                    }}
                                  >
                                    <Trash2 className="text-destructive" />
                                    ลบ
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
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
      <UpsetEquipmentModal
        open={isOpenUpsert}
        onOpenChange={handelCloseUpsert}
        type={type}
        data={isSelected}
      />
      <DeleteEquipmentModal
        open={isOpenDelete}
        onOpenChange={handelCloseDelete}
        data={isSelected}
      />
      <DeleteEquipmentTagModal
        open={isOpenDeleteTag}
        onOpenChange={handelCloseDeleteTag}
        tagId={selectedTag?.id}
        tagCode={selectedTag?.tagCode}
      />

      <CreateTagModal
        open={Boolean(selectedEquipmentForTag)}
        onOpenChange={(open) => {
          if (!open) setSelectedEquipmentForTag(null);
        }}
        equipmentId={selectedEquipmentForTag?.id || ""}
      />
    </div>
  );
};

export default EquipmentList;
