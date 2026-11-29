import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getPublicUrl } from "@/lib/utils";
import type { EquipmentItem } from "../types";
import Image from "@/components/custom/image";
import React from "react";

interface EquipmentCardProps {
  equipment: EquipmentItem;
  onOpenAvailability: (equipment: EquipmentItem & { month: string }) => void;
}

const EquipmentCard = ({
  equipment,
  onOpenAvailability,
}: EquipmentCardProps) => {
  const { title, description, mainImage, totalStock, availableQty } = equipment;
  const handleOpenAvailability = () => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(new Date());
    const year = parts.find((part) => part.type === "year")!.value;
    const month = parts.find((part) => part.type === "month")!.value;
    onOpenAvailability({ ...equipment, month: `${year}-${month}` });
  };
  return (
    <Card className="relative flex h-full flex-col justify-between rounded-lg py-3 shadow-none md:py-6">
      <Badge className="absolute top-3 right-3 z-10 rounded-full px-3 py-1">
        <label className="flex items-center gap-2 text-xs text-white">
          {availableQty}/{totalStock}
        </label>
      </Badge>
      <CardContent className="flex flex-1 flex-col gap-3 px-3 pt-1 md:px-6">
        <div className="flex w-full items-center justify-center rounded-md p-5 md:mb-3">
          <div className="relative aspect-square size-36 md:size-40">
            <Image
              src={getPublicUrl(mainImage)}
              fill
              alt="Preview Equipment"
              className="object-contain"
              sizes="(max-width: 768px) 60vw, (max-width: 1024px) 25vw, 20vw"
            />
          </div>
        </div>
        <div className="mb-2.5 flex flex-col gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            <Badge
              variant="secondary"
              className="max-w-full break-words whitespace-normal"
            >
              {equipment.category.title}
            </Badge>
            <Badge
              variant="outline"
              className="line-clamp-1 max-w-full truncate break-words whitespace-normal"
            >
              {equipment.subCategory.title}
            </Badge>
          </div>
        </div>
        <h1 className="text-base font-bold md:text-xl">{title}</h1>
        <div className="mt-auto flex flex-col gap-2.5">
          <Separator />
          <Button
            type="button"
            className="mt-auto w-full rounded-sm"
            onClick={handleOpenAvailability}
          >
            เลือก
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default EquipmentCard;
