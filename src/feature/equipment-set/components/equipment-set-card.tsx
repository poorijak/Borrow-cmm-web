"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  useAddToBag,
  useAddEquipmentSetItemsToBag,
} from "@/feature/bag/hooks/useMyBag";
import { cn, getPublicUrl } from "@/lib/utils";
import Image from "@/components/custom/image";
import React, { useState } from "react";
import { EquipmentSetAvailable } from "../types";
import { CheckCircle2, XCircle, Loader2, Package } from "lucide-react";
import { Icon } from "@iconify/react";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EquipmentSetCardProps {
  set: EquipmentSetAvailable;
  userId: string;
  bookingDate?: string;
  returnDate?: string;
}

const EquipmentSetCard = ({
  set,
  userId,
  bookingDate,
  returnDate,
}: EquipmentSetCardProps) => {
  const { mutateAsync: addToBag } = useAddToBag();
  const { mutate: addEquipmentSetItemsToBag, isPending: isAddingItems } =
    useAddEquipmentSetItemsToBag();

  const hasSelectedDates = Boolean(bookingDate && returnDate);
  const isInactive = set.status === "inactive";

  const handleAddSetToBag = async (equipmentSetId: string) => {
    if (!hasSelectedDates || !set.isAvailable || isInactive) return;

    await addToBag({
      userId,
      equipmentSetId,
      startDate: bookingDate,
      endDate: returnDate,
    });
  };

  const handleAddEquipmentSetItemsToBag = (equipmentSetId: string) => {
    if (
      !bookingDate ||
      !returnDate ||
      isInactive ||
      !set.isAvailable ||
      isAddingItems
    )
      return;

    addEquipmentSetItemsToBag({
      equipmentSetId,
      userId,
      startDate: bookingDate,
      endDate: returnDate,
    });
  };

  const getButtonText = () => {
    if (isInactive) return "ไม่พร้อมใช้งาน";
    if (!hasSelectedDates) return "กรุณาเลือกวันใช้งาน";
    if (!set.isAvailable) return "อุปกรณ์ในเซ็ตไม่พอ";
    return "ใส่กระเป๋าทั้งเซ็ต";
  };

  const isButtonDisabled = isInactive || !hasSelectedDates || !set.isAvailable;

  return (
    <Card className="group border-border/60 bg-card relative flex h-full flex-col justify-between overflow-hidden rounded-xl border transition-all duration-300">
      <div className="absolute top-3 right-3 z-10">
        {isInactive ? (
          <Badge
            style={{ backgroundColor: "#ffe9e6" }}
            className="flex items-center gap-1.5 rounded-md border-none px-2.5 py-1 text-[11px] font-medium shadow-none md:text-xs"
          >
            <Icon
              icon="icon-park-solid:close-one"
              className="text-destructive text-xs md:text-sm"
            />
            <span style={{ color: "#c72d22" }}>ไม่พร้อมใช้งาน</span>
          </Badge>
        ) : hasSelectedDates ? (
          set.isAvailable ? (
            <Badge
              style={{ backgroundColor: "#dcfae9" }}
              className="flex items-center gap-1.5 rounded-md border-none px-2.5 py-1 text-[11px] font-medium shadow-none md:text-xs"
            >
              <Icon
                icon="icon-park-solid:check-one"
                className="text-xs text-green-600 md:text-sm"
              />
              <span style={{ color: "#1b8c42" }}>พร้อมใช้งาน</span>
            </Badge>
          ) : (
            <Badge
              style={{ backgroundColor: "#ffe9e6" }}
              className="flex items-center gap-1.5 rounded-md border-none px-2.5 py-1 text-[11px] font-medium shadow-none md:text-xs"
            >
              <Icon
                icon="icon-park-solid:close-one"
                className="text-destructive text-xs md:text-sm"
              />
              <span style={{ color: "#c72d22" }}>อุปกรณ์ไม่พอ</span>
            </Badge>
          )
        ) : (
          <Badge
            style={{ backgroundColor: "#f1f5f9" }}
            className="flex items-center gap-1.5 rounded-md border-none px-2.5 py-1 text-[11px] font-medium shadow-none md:text-xs"
          >
            <Package className="text-muted-foreground size-3 md:size-3.5" />
            <span style={{ color: "#475569" }}>
              {set.equipmentSetItems.length} ชิ้นในเซ็ต
            </span>
          </Badge>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 px-4">
        {/* Main Image */}
        <div className="relative aspect-video w-full">
          <Image
            src={getPublicUrl(set.mainImage)}
            fill
            alt={set.title}
            className="object-contain transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>

        <div className="space-y-1">
          <h2 className="text-foreground text-base font-bold md:text-lg">
            {set.title}
          </h2>
          <p className="text-muted-foreground line-clamp-2 min-h-[2rem] text-xs">
            {set.description || "ชุดอุปกรณ์สำหรับยืมใช้งาน"}
          </p>
        </div>

        <div className="bg-muted/20 space-y-2 rounded-lg border p-2.5">
          <div className="text-muted-foreground flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 font-medium">
              อุปกรณ์ในเซ็ต
            </span>
          </div>

          <ScrollArea className="h-[200px] md:h-[150px]">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
              {set.equipmentSetItems.map((item) => (
                <div key={item.equipmentId} className="flex items-center gap-3">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          "bg-background relative size-10 shrink-0 overflow-hidden rounded-md",
                          item.isItemAvailable === false
                            ? "border border-red-500"
                            : "border",
                        )}
                        title={`${item.equipment.title} (จำนวน ${item.quantity})`}
                      >
                        <Image
                          src={getPublicUrl(item.equipment.mainImage)}
                          alt={item.equipment.title}
                          fill
                          className={cn(
                            "object-contain p-0.5",
                            (item.isItemAvailable === false ||
                              !hasSelectedDates) &&
                              "grayscale-50",
                          )}
                        />
                        <span
                          className={cn(
                            "text-primary-foreground absolute right-0 bottom-0 rounded-tl-sm px-1 text-[9px] font-semibold",
                            item.isItemAvailable === false
                              ? "bg-red-500/90"
                              : "bg-primary/90",
                          )}
                        >
                          x{item.quantity}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent className="hidden md:block">
                      {item.equipment.title}
                    </TooltipContent>
                  </Tooltip>

                  <div className="flex md:hidden">
                    <p className="text-sm">{item.equipment.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="mt-auto pt-2">
          <Separator />
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            onClick={() => handleAddSetToBag(set.id)}
            className="h-9 w-9/12 gap-1.5 rounded-md text-sm"
            disabled={isButtonDisabled}
          >
            {getButtonText()}
          </Button>
          <Button
            disabled={isButtonDisabled || isAddingItems}
            onClick={() => handleAddEquipmentSetItemsToBag(set.id)}
            className="w-3/12 text-sm"
            variant="outline"
          >
            {isAddingItems ? "กำลังเพิ่ม..." : "เพิ่มรายชิ้น"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default EquipmentSetCard;
