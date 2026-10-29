"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import type { ApprovalEquipmentEntity } from "@/types";
import { type EquipmentStatus } from "@/feature/checkout/types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import React, { useState } from "react";
import type {
  ApprovalEquipmentItem,
  RequestEquipmentTag,
} from "@/types/request";
import UpsertEquipmentModal from "@/feature/admin/requests/components/upsert-equipment/upsert-equipment-modal";
import CustomImage from "@/components/custom/image";
import { CalendarIcon, ChevronDown, Plus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface AdminEquipmentItemsProps {
  detail: ApprovalEquipmentEntity[];
  requestId: string;
  canEdit: boolean;
  detailStatus?: EquipmentStatus;
}

const AdminEquipmentItems = ({
  detail,
  requestId,
  canEdit,
  detailStatus,
}: AdminEquipmentItemsProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const isPendingStaff = detailStatus === "pending_staff";
  const [editingItem, setEditingItem] = useState<ApprovalEquipmentItem | null>(
    null,
  );
  const [selectedItem, setSelectedItem] = useState<RequestEquipmentTag[]>([]);

  const borrowDateInDeail = detail[0].borrowDate;
  const returnDateInDetail = detail[0].returnDate;

  console.log(borrowDateInDeail);

  return (
    <>
      <ScrollArea fadeEdges className="h-[400px] pr-4">
        <div className="flex flex-col gap-6 pt-5">
          {!detail.length && (
            <p className="text-muted-foreground">ไม่มีรายการอุปกรณ์</p>
          )}
          {detail.map((item) => {
            const equipment =
              item.type === "set" ? item.equipmentSet : item.equipment;

            const taggedEquipment =
              item.type === "single"
                ? [item.equipment]
                : (item.equipmentSet.equipmentSetItems ?? []).map(
                    (entry) => entry.equipment,
                  );
            const tagRows = taggedEquipment.flatMap((entry) =>
              (entry.equipmentTags ?? []).map((tag) => ({
                tag,
                equipment: entry,
              })),
            );
            const dateLabel =
              item.borrowDate && item.returnDate
                ? item.borrowDate === item.returnDate
                  ? format(new Date(item.borrowDate), "PPP", { locale: th })
                  : `${format(new Date(item.borrowDate), "d MMMM", { locale: th })} - ${format(new Date(item.returnDate), "PPP", { locale: th })}`
                : "-";

            const itemHeader = (
              <div
                role={isPendingStaff ? undefined : "button"}
                tabIndex={isPendingStaff ? undefined : 0}
                aria-label={
                  isPendingStaff
                    ? undefined
                    : `แสดงหรือซ่อนรายละเอียด ${equipment.title}`
                }
                className={cn(
                  "flex gap-2.5 rounded-sm",
                  !isPendingStaff &&
                    "group focus-visible:ring-ring cursor-pointer focus-visible:ring-2 focus-visible:outline-none",
                )}
                onKeyDown={(event) => {
                  if (isPendingStaff || event.target !== event.currentTarget)
                    return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.currentTarget.click();
                  }
                }}
              >
                {!isPendingStaff && (
                  <div className="flex size-9 shrink-0 items-center justify-center">
                    <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2.5 text-left">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-5">
                      <div className="relative aspect-square size-12 shrink-0 rounded-sm bg-slate-100">
                        <CustomImage
                          src={equipment.mainImage}
                          alt={equipment.title}
                          fill
                          className="rounded-sm object-cover"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-bold md:text-base">
                          {equipment.title}
                          {item.type === "set" && (
                            <span className="text-muted-foreground ml-1 text-xs">
                              (ชุด)
                            </span>
                          )}
                          {item.type === "single" && <span>{}</span>}
                        </p>
                        {item.type === "set" ? (
                          <p className="text-muted-foreground text-xs">
                            {item.equipmentSet.equipmentSetItems?.length ?? 0}{" "}
                            รายการในชุด
                          </p>
                        ) : (
                          <p className="text-sm">
                            คงเหลือ{" "}
                            <span className="text-primary">
                              {item.equipment.totalStock ?? 0}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-5"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Button
                        variant="outline"
                        disabled={!canEdit || item.type !== "single"}
                        title={
                          item.type === "set"
                            ? "ยังไม่รองรับการเปลี่ยนอุปกรณ์แบบชุด"
                            : undefined
                        }
                        onClick={() => {
                          if (item.type === "single") {
                            setEditingItem(item);
                            setSelectedItem(tagRows.map((tag) => tag.tag));
                          }
                        }}
                      >
                        แก้ไข
                      </Button>
                    </div>
                  </div>
                  <div className="ml-8 flex flex-col gap-2 text-xs md:ml-10 md:text-sm">
                    <h3 className="text-muted-foreground font-medium">
                      รายละเอียด
                    </h3>
                    <p className="flex items-center gap-2">
                      <CalendarIcon
                        size={15}
                        className="text-muted-foreground shrink-0"
                      />
                      {dateLabel}
                    </p>
                  </div>
                </div>
              </div>
            );

            return (
              <div
                key={`${item.type}-${item.id}`}
                className="flex flex-col gap-3"
              >
                {isPendingStaff ? (
                  <div className="flex w-full flex-col gap-2.5">
                    {itemHeader}
                    <Separator />
                  </div>
                ) : (
                  <Collapsible className="flex w-full flex-col gap-2.5">
                    <CollapsibleTrigger asChild>
                      {itemHeader}
                    </CollapsibleTrigger>

                    <CollapsibleContent className="pt-3 pl-12">
                      {tagRows.length ? (
                        <div className="divide-border divide-y">
                          {tagRows.map(({ tag, equipment: tagEquipment }) => (
                            <div
                              key={`${tagEquipment.id}-${tag.id}`}
                              className="flex items-center py-2.5"
                            >
                              <div className="flex gap-3">
                                <div className="bg-muted border-primary relative size-12 shrink-0 overflow-hidden rounded-md border-1">
                                  <CustomImage
                                    src={tagEquipment.mainImage}
                                    alt={tagEquipment.title || "อุปกรณ์"}
                                    fill
                                    sizes="48px"
                                    className="object-contain"
                                  />
                                  <span className="bg-primary text-primary-foreground absolute right-0 bottom-0 rounded-tl-sm px-1 text-[12px]">
                                    x1
                                  </span>
                                </div>
                                <div className="min-w-0 space-y-1">
                                  <p className="text-sm font-medium break-words">
                                    {tagEquipment.title || "อุปกรณ์"}
                                  </p>
                                  <p className="text-primary text-sm font-semibold break-all">
                                    #{tag.tagCode.split("#")[1]}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground py-3 text-sm">
                          ยังไม่มีอุปกรณ์ที่ผูกกับการจองนี้
                        </p>
                      )}
                    </CollapsibleContent>

                    <Separator />
                  </Collapsible>
                )}
              </div>
            );
          })}
        </div>
        <Button
          icon={<Plus />}
          variant="outline"
          className="border-border mt-5 mb-10 w-full border-dashed"
          disabled={!canEdit}
          onClick={() => setIsAdding(true)}
        >
          เพิ่มอุปกรณ์ใหม่
        </Button>
      </ScrollArea>
      {isAdding && (
        <UpsertEquipmentModal
          key="add-equipment"
          borrowDate={borrowDateInDeail}
          returnDate={returnDateInDetail}
          open
          onOpenChange={setIsAdding}
          requestId={requestId}
        />
      )}
      {editingItem && (
        <UpsertEquipmentModal
          key={editingItem.id}
          open
          onOpenChange={(open) => {
            if (!open) setEditingItem(null);
          }}
          requestId={requestId}
          itemId={editingItem.id}
          borrowDate={editingItem.borrowDate}
          returnDate={editingItem.returnDate}
          equipmentTags={selectedItem}
        />
      )}
    </>
  );
};

export default AdminEquipmentItems;
