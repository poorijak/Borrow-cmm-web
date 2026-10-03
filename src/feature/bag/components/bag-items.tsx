"use client";

import React from "react";
import { useGetMyBag, useSelectAllItem } from "../hooks/useMyBag";
import { useMyBagSocket } from "../hooks/useMyBagSocket";
import { Card } from "@/components/ui/card";
import BagItemCard, { BagItemCardSkeleton } from "./bag-item-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import TabsMenu, { TabItem, TabsContent } from "@/components/shared/tabsMenu";

interface BagItemsProps {
  userId?: string;
  onOpenChange?: (open: boolean) => void;
}

const BagItems = ({ userId, onOpenChange }: BagItemsProps) => {
  const { data, isLoading } = useGetMyBag();
  useMyBagSocket();

  const equipmentItems = data?.equipmentItems ?? [];
  const equipmentSetItems = data?.equipmentSetItems ?? [];
  const bagEquipmentDisplay = [...equipmentItems, ...equipmentSetItems];
  const labItems = data?.labItems ?? [];
  const isEmpty = bagEquipmentDisplay.length === 0 && labItems.length === 0;
  const { mutate: selectedAll } = useSelectAllItem();

  const handleSelectItemAll = (type: "lab" | "equipment") => {
    if (type === "equipment") {
      if (equipmentItems.length > 0) {
        selectedAll({
          bagId: data?.id,
          type: "equipment",
          userId,
        });
      }
      if (equipmentSetItems.length > 0) {
        selectedAll({
          bagId: data?.id,
          type: "equipmentSet",
          userId,
        });
      }
    } else {
      selectedAll({
        bagId: data?.id,
        type: "lab",
        userId,
      });
    }
  };

  const isAllSelected = (type: "lab" | "equipment") => {
    if (type === "equipment") {
      return (
        bagEquipmentDisplay.length > 0 &&
        bagEquipmentDisplay.every((item) => item.isSelected)
      );
    } else {
      return labItems.length > 0 && labItems.every((item) => item.isSelected);
    }
  };

  const hasEquipment = bagEquipmentDisplay.length > 0;

  const hasSelectedEquipment = bagEquipmentDisplay.filter(
    (item) => item.isSelected,
  );
  const hasSelectedLab = labItems.filter((item) => item.isSelected);

  const canNext = hasSelectedEquipment.length > 0 || hasSelectedLab.length > 0;

  const getSelectedCount = (type: "lab" | "equipment") => {
    const items = type === "equipment" ? bagEquipmentDisplay : labItems;
    const selected = items.filter((i) => i.isSelected).length;
    return `${selected}/${items.length}`;
  };

  const tabItems: TabItem[] = [
    {
      name: "อุปกรณ์",
      value: "equipment",
      badge: bagEquipmentDisplay.length,
    },
    {
      name: "ห้องปฏิบัติการ",
      value: "lab",
      badge: labItems.length,
    },
  ];

  return (
    <>
      {isLoading ? (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="flex justify-between gap-6 pt-3">
            <Skeleton className="h-6 w-7/12" />
            <Skeleton className="h-6 w-5/12" />
          </div>
          <Separator />
          <Card className="rounded-md p-5 shadow-none">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
              <ScrollArea className="h-[480px]">
                <div className="space-y-5">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="mb-5 space-y-5">
                      <BagItemCardSkeleton />
                      <Separator />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </Card>
        </div>
      ) : isEmpty ? (
        <div className="flex h-[500px] w-full items-center justify-center overflow-hidden">
          <div className="flex size-40 flex-col items-center justify-center gap-2 rounded-full bg-slate-100 p-5">
            <ShoppingBag className="text-muted-foreground" size={50} />
            <p className="text-muted-foreground text-sm font-medium">
              ไม่มีของในกระเป๋า!
            </p>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <TabsMenu
            stretch
            tabItems={tabItems}
            defaultValue={hasEquipment ? "equipment" : "lab"}
          >
            <TabsContent value="equipment" className="mt-3">
              {bagEquipmentDisplay.length >= 1 ? (
                <Card className="rounded-md p-5 shadow-none">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-primary text-lg font-bold">
                        อุปกรณ์
                      </h2>
                      <Button
                        className={cn(
                          isAllSelected("equipment")
                            ? "text-primary"
                            : "text-black",
                        )}
                        variant="link"
                        size="sm"
                        onClick={() => handleSelectItemAll("equipment")}
                      >
                        เลือกทั้งหมด {getSelectedCount("equipment")}
                      </Button>
                    </div>
                    <ScrollArea className="h-[480px]">
                      {bagEquipmentDisplay.map((item) => (
                        <div key={item.id} className="mb-5 space-y-5">
                          <BagItemCard equipmentItem={item} />
                          <Separator />
                        </div>
                      ))}
                    </ScrollArea>
                  </div>
                </Card>
              ) : (
                <div className="text-muted-foreground flex h-52 flex-col items-center justify-center text-sm">
                  ไม่มีอุปกรณ์ในกระเป๋า
                </div>
              )}
            </TabsContent>

            <TabsContent value="lab" className="mt-3">
              {labItems.length >= 1 ? (
                <Card className="rounded-md p-5 shadow-none">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-primary text-lg font-bold">
                        ห้องปฏิบัติการ
                      </h2>
                      <Button
                        className={cn(
                          isAllSelected("lab") ? "text-primary" : "text-black",
                        )}
                        variant="link"
                        size="sm"
                        onClick={() => handleSelectItemAll("lab")}
                      >
                        เลือกทั้งหมด {getSelectedCount("lab")}
                      </Button>
                    </div>
                    <ScrollArea className="h-[480px]">
                      {labItems.map((item) => (
                        <div key={item.id} className="mb-5 space-y-5">
                          <BagItemCard labItem={item} />
                          <Separator />
                        </div>
                      ))}
                    </ScrollArea>
                  </div>
                </Card>
              ) : (
                <div className="text-muted-foreground flex h-52 flex-col items-center justify-center text-sm">
                  ไม่มีห้องปฏิบัติการในกระเป๋า
                </div>
              )}
            </TabsContent>
          </TabsMenu>

          {canNext ? (
            <Button
              className="mt-auto w-full"
              asChild
              onClick={() => onOpenChange?.(false)}
            >
              <Link href="/checkout">ถัดไป</Link>
            </Button>
          ) : (
            <Button className="w-full" disabled>
              ถัดไป
            </Button>
          )}
        </div>
      )}
    </>
  );
};

export default BagItems;
