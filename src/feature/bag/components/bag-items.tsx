"use client";

import React from "react";
import { useGetMyBag, useSelectAllItem } from "../hooks/useMyBag";
import { useMyBagSocket } from "../hooks/useMyBagSocket";
import { Card } from "@/components/ui/card";
import BagItemCard from "./bag-item-card";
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
  const { data } = useGetMyBag(userId);
  useMyBagSocket(userId);

  const equipmentItems = data?.equipmentItems ?? [];
  const labItems = data?.labItems ?? [];
  const isEmpty = equipmentItems.length === 0 && labItems.length === 0;
  const { mutate: selectedAll } = useSelectAllItem();

  const handleSelectItemAll = (type: "lab" | "equipment") => {
    selectedAll({
      bagId: data?.id,
      type,
      userId,
    });
  };

  const isAllSelected = (type: "lab" | "equipment") => {
    if (type === "equipment") {
      return equipmentItems.every((item) => item.isSelected);
    } else {
      return labItems.every((item) => item.isSelected);
    }
  };

  const hasEquipment = equipmentItems.length > 0;
  const hasLab = labItems.length > 0;

  const hasSelectedEquipment = equipmentItems.filter((item) => item.isSelected);
  const hasSelectedLab = labItems.filter((item) => item.isSelected);

  const canNext = hasSelectedEquipment.length > 0 || hasSelectedLab.length > 0;

  const getSelectedCount = (type: "lab" | "equipment") => {
    const items = type === "equipment" ? equipmentItems : labItems;
    const selected = items.filter((i) => i.isSelected).length;
    return `${selected}/${items.length}`;
  };

  const tabItems: TabItem[] = [
    {
      name: "อุปกรณ์",
      value: "equipment",
      badge: equipmentItems.length,
    },
    {
      name: "ห้องปฏิบัติการ",
      value: "lab",
      badge: labItems.length,
    },
  ];

  return (
    <>
      {isEmpty ? (
        <div className="mt-24 flex h-full w-full items-center justify-center overflow-hidden md:-mt-24">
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
            tabItems={tabItems}
            defaultValue={hasEquipment ? "equipment" : "lab"}
          >
            <TabsContent value="equipment" className="mt-3">
              {equipmentItems.length >= 1 ? (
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
                      {equipmentItems.map((item) => (
                        <div key={item.id} className="mb-5 space-y-5">
                          <BagItemCard equipmentItem={item} userId={userId} />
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
                          <BagItemCard labItem={item} userId={userId} />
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
              className="w-full mt-auto"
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
