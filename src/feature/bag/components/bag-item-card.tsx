import { Button } from "@/components/ui/button";
import { cn, getPublicUrl } from "@/lib/utils";
import {
  BagEquipmentItem,
  BagEquipmentSetItem,
  BagLabItem,
  EquipmentEntityItem,
} from "../types";
import { Calendar, Minus, Plus, Sunrise, Sunset, Trash2 } from "lucide-react";
import Image from "@/components/custom/image";
import { format } from "date-fns";
import React, { useRef } from "react";
import { th } from "date-fns/locale";
import {
  useDeleteBagItem,
  useSelectItem,
  useUpdateItemCount,
} from "../hooks/useMyBag";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";

interface BagItemCardProps {
  equipmentEntity?: EquipmentEntityItem;
  labItem?: BagLabItem;
  userId?: string;
}

const BagItemCard = ({
  equipmentEntity,
  labItem,
  userId,
}: BagItemCardProps) => {
  const isSet = equipmentEntity?.type === "set";
  const equipmentSet = isSet ? equipmentEntity.equipmentSet : undefined;
  const equipment = !isSet ? equipmentEntity?.equipment : undefined;
  const lab = labItem?.laboratory;

  const { mutate } = useUpdateItemCount();
  const { mutate: deleteBagItem, isPending } = useDeleteBagItem();
  const { mutate: selectedItem } = useSelectItem();
  const deletingRef = useRef(false);

  const handleIncrementCount = () => {
    if (!equipmentEntity || isSet || deletingRef.current) return;
    mutate({
      itemId: equipmentEntity.id,
      action: "inc",
      userId,
    });
  };

  const handleDecrementCount = () => {
    if (!equipmentEntity || isSet || deletingRef.current) return;
    mutate({
      itemId: equipmentEntity.id,
      action: "dec",
      userId,
    });
  };

  const itemType: "lab" | "equipment" | "equipmentSet" = isSet
    ? "equipmentSet"
    : equipmentEntity
      ? "equipment"
      : "lab";

  const handleSelectedItem = () => {
    if (isPending || deletingRef.current) return;

    const itemId = equipmentEntity?.id || labItem?.id;

    if (!itemId) return;

    selectedItem({
      itemId,
      type: itemType,
      userId,
    });
  };

  const handleDeleteBagItem = () => {
    const itemId = equipmentEntity?.id || labItem?.id;
    if (!itemId || isPending || deletingRef.current) return;

    deletingRef.current = true;
    deleteBagItem(
      { userId, type: itemType, itemId },
      {
        onError: () => {
          deletingRef.current = false;
        },
      },
    );
  };

  const isUnavailable = isSet ? !equipmentEntity.isAvailable : false;

  const getFormattedDate = () => {
    if (labItem?.date) {
      return format(labItem.date, "PPP", { locale: th });
    }

    if (equipmentEntity?.borrowDate && equipmentEntity?.returnDate) {
      if (equipmentEntity.borrowDate === equipmentEntity.returnDate) {
        return format(equipmentEntity.borrowDate, "PPP", { locale: th });
      }
      return `${format(equipmentEntity.borrowDate, "d MMMM", { locale: th })} - ${format(equipmentEntity.returnDate, "PPP", { locale: th })}`;
    }

    return "-";
  };

  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-3 pr-4 hover:cursor-pointer",
        isPending && "cursor-not-allowed",
      )}
      onClick={handleSelectedItem}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 md:gap-5">
          <Checkbox
            disabled={isUnavailable || isPending}
            className="size-5"
            checked={
              equipmentEntity ? equipmentEntity.isSelected : labItem?.isSelected
            }
            onCheckedChange={handleSelectedItem}
            onClick={(event) => event.stopPropagation()}
          />
          <div className="relative aspect-square size-12 rounded-sm bg-slate-100 md:size-16">
            <Image
              src={getPublicUrl(
                equipment?.mainImage || equipmentSet?.mainImage || lab?.image,
              )}
              alt="Item preview"
              fill
              className={cn(
                "rounded-sm object-contain",
                isUnavailable && "opacity-40",
              )}
            />
          </div>
          <div className="space-y-1">
            <p className="text-muted-foreground text-xs">{lab?.labCode}</p>
            <div className="flex items-center gap-2">
              <p
                className={cn(
                  "text-xs font-bold md:text-base",
                  isUnavailable ? "text-black/50" : "text-black",
                )}
              >
                {equipment?.title || equipmentSet?.title || lab?.name}
              </p>
            </div>

            {isSet ? (
              <p className="text-xs md:text-sm">
                <span
                  className={cn(
                    "text-xs md:text-sm",
                    equipmentEntity.isAvailable
                      ? "text-primary"
                      : "text-destructive",
                  )}
                >
                  {isUnavailable && "ไม่พร้อมให้ยืม (อุปกรณ์ในเซ็ตไม่ว่าง)"}
                </span>
              </p>
            ) : equipment ? (
              <p className="text-xs md:text-sm">
                คงเหลือ{" "}
                <span className="text-primary">{equipment?.totalStock}</span>
              </p>
            ) : (
              <p className="text-xs md:text-sm">
                <span
                  className={cn(
                    "text-xs md:text-sm",
                    lab?.status ? "text-destructive" : "text-primary",
                  )}
                >
                  {lab?.status ? "ห้องนี้ไม่ว่างแล้ว" : "ห้องยังว่างอยู่"}
                </span>
              </p>
            )}
          </div>
        </div>
        <div
          className="flex items-center gap-3"
          onClick={(event) => event.stopPropagation()}
        >
          {!isSet && equipmentEntity && equipment && (
            <>
              <Button
                onClick={handleDecrementCount}
                variant="outline"
                size="icon-xs"
                disabled={isPending || (equipmentEntity.itemCount ?? 0) <= 1}
              >
                <Minus />
              </Button>
              <div className="text-xs md:text-sm">
                {equipmentEntity.itemCount}
              </div>
              <Button
                onClick={handleIncrementCount}
                variant="outline"
                size="icon-xs"
                disabled={
                  isPending || equipmentEntity.itemCount >= equipment.totalStock
                }
              >
                <Plus />
              </Button>
            </>
          )}

          <Button
            variant="outline"
            size="icon-xs"
            className="border-destructive text-destructive"
            onClick={handleDeleteBagItem}
            disabled={isPending}
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "ml-8 flex flex-col gap-2 text-xs md:ml-10 md:text-sm",
          isUnavailable ? "text-black/50" : "text-black",
        )}
      >
        <h3 className="font-bold">รายละเอียด</h3>
        <div className="flex items-center gap-3">
          <p className="flex items-center gap-2">
            <Calendar size={15} className="text-muted-foreground" />
            {getFormattedDate()}
          </p>
          {labItem && (
            <div>
              {labItem.slot === "full_day" ? (
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-muted-foreground" />
                  <span>ทั้งวัน</span>
                </div>
              ) : labItem.slot === "afternoon" ? (
                <div className="flex items-center gap-2">
                  <Sunset size={15} className="text-muted-foreground" />
                  <span>ช่วงบ่าย</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Sunrise size={15} className="text-muted-foreground" />
                  <span>ช่วงเช้า</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const BagItemCardSkeleton = () => {
  return (
    <div className="flex flex-col justify-between gap-3 pr-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 md:gap-5">
          <Skeleton className="size-5 shrink-0 rounded-sm" />
          <Skeleton className="size-12 shrink-0 rounded-sm md:size-16" />
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-28 md:h-5 md:w-40" />
            <Skeleton className="h-3 w-20 md:w-24" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="size-7 rounded-sm" />
          <Skeleton className="size-7 rounded-sm" />
        </div>
      </div>

      <div className="ml-8 flex flex-col gap-2 md:ml-10">
        <Skeleton className="h-3.5 w-16" />
        <div className="flex items-center gap-3">
          <Skeleton className="h-3.5 w-32 md:w-44" />
        </div>
      </div>
    </div>
  );
};

export default BagItemCard;
