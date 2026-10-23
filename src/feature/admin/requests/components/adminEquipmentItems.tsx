import { ScrollArea } from "@/components/ui/scroll-area";
import type { ApprovalEquipmentEntity } from "@/types";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import React from "react";
import CustomImage from "@/components/custom/image";
import { CalendarIcon, ChevronDown, Minus, Plus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface AdminEquipmentItemsProps {
  detail: ApprovalEquipmentEntity[];
}

const AdminEquipmentItems = ({ detail }: AdminEquipmentItemsProps) => {
  return (
    <>
      <ScrollArea fadeEdges className="h-[400px] pr-4">
        <div className="mb-5 flex flex-col gap-6 pt-5">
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

            console.log(equipment);

            return (
              <div
                key={`${item.type}-${item.id}`}
                className="flex flex-col gap-3"
              >
                <Collapsible className="flex w-full flex-col gap-2.5">
                  <CollapsibleTrigger asChild>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`แสดงหรือซ่อนรายละเอียด ${equipment.title}`}
                      className="group focus-visible:ring-ring flex cursor-pointer gap-2.5 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
                      onKeyDown={(event) => {
                        if (event.target !== event.currentTarget) return;
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          event.currentTarget.click();
                        }
                      }}
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center">
                        <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                      </div>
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
                                  {item.equipmentSet.equipmentSetItems
                                    ?.length ?? 0}{" "}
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
                              // onClick={handleDecrementCount}
                              variant="outline"
                              size="icon-xs"
                              // disabled={
                              //   isPending || (equipmentEntity.itemCount ?? 0) <= 1
                              // }
                            >
                              <Minus />
                            </Button>
                            <div className="text-xs md:text-sm">
                              {item.quantity}
                            </div>
                            <Button
                              // onClick={handleIncrementCount}
                              variant="outline"
                              size="icon-xs"
                              // disabled={
                              //   isPending ||
                              //   equipmentEntity.itemCount >= equipment.totalStock
                              // }
                            >
                              <Plus />
                            </Button>
                            <Button variant="outline">แก้ไข</Button>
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
                  </CollapsibleTrigger>

                  <CollapsibleContent className="pt-3 pl-12">
                    {tagRows.length ? (
                      <div className="divide-border divide-y">
                        {tagRows.map(({ tag, equipment: tagEquipment }) => (
                          <div
                            key={`${tagEquipment.id}-${tag.id}`}
                            className="flex items-center justify-between py-3"
                          >
                            <div className="flex gap-3">
                              <div className="bg-muted relative size-12 shrink-0 overflow-hidden rounded-md">
                                <CustomImage
                                  src={tagEquipment.mainImage}
                                  alt={tagEquipment.title || "อุปกรณ์"}
                                  fill
                                  sizes="48px"
                                  className="object-contain"
                                />
                              </div>
                              <div className="min-w-0 space-y-1">
                                <p className="text-sm font-medium break-words">
                                  {tagEquipment.title || "อุปกรณ์"}
                                </p>
                                <p className="text-primary text-sm font-semibold break-all">
                                  {tag.tagCode}
                                </p>
                              </div>
                            </div>

                            <p>1 ชิ้น</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground py-3 text-sm">
                        ยังไม่มี tag อุปกรณ์ที่ผูกกับการจอง
                      </p>
                    )}
                  </CollapsibleContent>

                  <Separator />
                </Collapsible>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </>
  );
};

export default AdminEquipmentItems;
