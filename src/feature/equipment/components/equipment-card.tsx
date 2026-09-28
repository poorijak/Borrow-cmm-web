import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAddToBag } from "@/feature/bag/hooks/useMyBag";
import { getPublicUrl } from "@/lib/utils";
import { ActiveStatus } from "@/types";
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
}: EquipmentCardProps) => {
  const { mutate, isPending } = useAddToBag();
  const sp = useSearchParams();
  const startDate = sp.get("startDate");
  const endDate = sp.get("endDate");

  const handleAddToBag = () => {
    mutate({
      userId,
      equipmentId: id,
    });
  };

  const isMissingDate = !startDate || !endDate;
  const disable = status === "inactive" || totalStock <= 0 || isPending || isMissingDate;

  return (
    <Card className="relative flex h-full flex-col justify-between rounded-lg">
      <Badge className="absolute right-3 top-3 z-10 rounded-sm px-3 py-1">
        <label className="flex items-center gap-2 text-xs text-white">
          <span className="hidden text-white/85 md:flex">จำนวนคงเหลือ</span>{" "}
          {availableQty}/{totalStock}
        </label>
      </Badge>
      <CardContent className="flex flex-1 flex-col gap-3 px-3 pt-1 md:px-6">
        <div className="bg-primary/5 mb-1 flex w-full items-center justify-center rounded-md p-5 md:mb-3">
          <div className="relative aspect-square size-28 md:size-40">
            <Image
              src={getPublicUrl(image)}
              fill
              alt="Preview Equipment"
              className="object-cover"
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 20vw"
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
      </CardContent>

      <CardFooter>
        <Button
          className="w-full rounded-sm"
          disabled={disable}
          onClick={handleAddToBag}
        >
          {status === "inactive" || totalStock <= 0
            ? "ไม่พร้อมใช้งาน"
            : isMissingDate
            ? "กรุณาเลือกวันใช้งาน"
            : "ใส่กระเป๋า"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default EquipmentCard;
