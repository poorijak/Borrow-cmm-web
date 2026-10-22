import { ScrollArea } from "@/components/ui/scroll-area";
import type { ApprovalEquipmentEntity } from "@/types";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import React from "react";
import CustomImage from "@/components/custom/image";
import { CalendarIcon, Minus, Plus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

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
          {detail.map((item, index) => {
            const equipment =
              item.type === "set" ? item.equipmentSet : item.equipment;
            const dateLabel =
              item.borrowDate && item.returnDate
                ? item.borrowDate === item.returnDate
                  ? format(new Date(item.borrowDate), "PPP", { locale: th })
                  : `${format(new Date(item.borrowDate), "d MMMM", { locale: th })} - ${format(new Date(item.returnDate), "PPP", { locale: th })}`
                : "-";

            return (
              <div
                key={`${item.type}-${item.id}`}
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-5">
                    <p>{index + 1}</p>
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
                  <div className="flex items-center gap-5">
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
                    <div className="text-xs md:text-sm">{item.quantity}</div>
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
                <Separator />
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </>
  );
};

export default AdminEquipmentItems;
