import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAddToBag } from "@/feature/bag/hooks/useMyBag";
import { getPublicUrl } from "@/lib/utils";
import { ActiveStatus } from "@/common/types";
import Image from "@/components/custom/image";
import React from "react";
import { useSearchParams } from "next/navigation";

interface EquipmentCardProps {
  title: string;
  userId: string;
  id: string;
  description: string | null;
  image: string;
  totalStock: number;
  availableQty: number;
  status: ActiveStatus;
  startDate?: string;
  endDate?: string;
  bookingDate?: string;
  returnDate?: string;
}

const EquipmentCard = ({
  userId,
  title,
  id,
  description,
  image,
  totalStock,
  availableQty,
  status,
  startDate,
  endDate,
  bookingDate,
  returnDate,
}: EquipmentCardProps) => {
  const { mutate, isPending } = useAddToBag();

  const finalStartDate = bookingDate || startDate;
  const finalEndDate = returnDate || endDate;

  const handleAddToBag = () => {
    mutate({
      userId,
      equipmentId: id,
      startDate: finalStartDate,
      endDate: finalEndDate,
    });
  };

  const isMissingDate = !finalStartDate || !finalEndDate;
  const disable =
    status === "inactive" || totalStock <= 0 || isPending || isMissingDate;

  const getButtonText = () => {
    if (status === "inactive" && totalStock <= 0) return "ไม่พร้อมใช้งาน";
    if (isMissingDate) return "กรุณาเลือกวันใช้งาน";

    return "ใส่กระเป๋า";
  };

  return (
    <Card className="relative flex h-full flex-col justify-between rounded-lg py-3 shadow-none md:py-6">
      <Badge className="absolute top-3 right-3 z-10 rounded-sm px-3 py-1">
        <label className="flex items-center gap-2 text-xs text-white">
          {availableQty}/{totalStock}
        </label>
      </Badge>
      <CardContent className="flex flex-1 flex-col gap-3 px-3 pt-1 md:px-6">
        <div className="flex w-full items-center justify-center rounded-md p-5 md:mb-3">
          <div className="relative aspect-square size-36 md:size-40">
            <Image
              src={getPublicUrl(image)}
              fill
              alt="Preview Equipment"
              className="object-contain"
              sizes="(max-width: 768px) 60vw, (max-width: 1024px) 25vw, 20vw"
            />
          </div>
        </div>
        <h1 className="text-base font-bold md:text-xl">{title}</h1>
        <p className="text-muted-foreground flex text-[10px] md:text-xs">
          {description}
        </p>

        <div className="mt-auto pt-3">
          <Separator />
        </div>

        <Button
          className="w-full rounded-sm"
          disabled={disable}
          onClick={handleAddToBag}
        >
          {getButtonText()}
        </Button>
      </CardContent>
    </Card>
  );
};

export default EquipmentCard;
