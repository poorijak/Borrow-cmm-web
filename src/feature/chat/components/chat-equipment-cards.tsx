"use client";

import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/scrollbar";
import Image from "@/components/custom/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EquipmentAvailabilitySheet from "@/feature/equipment/components/equipment-availability-sheet";
import type { ChatEquipmentCard } from "../types";

function EquipmentCard({ equipment }: { equipment: ChatEquipmentCard }) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState("");
  const handleOpenAvailability = () => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(new Date());
    const year = parts.find((part) => part.type === "year")!.value;
    const month = parts.find((part) => part.type === "month")!.value;
    setMonth(`${year}-${month}`);
    setOpen(true);
  };

  return (
    <>
      <Card className="h-fit w-[150px] flex-col gap-3 p-3 shadow-none">
        <div className="bg-muted/30 relative size-30 shrink-0 rounded-lg">
          <Image
            src={equipment.mainImage}
            alt={equipment.title}
            fill
            className="object-contain p-1"
          />
        </div>
        <CardContent className="flex min-h-0 flex-1 flex-col justify-between gap-3 p-0">
          <h3 className="text-sm font-semibold break-words">
            {equipment.title}
          </h3>
          <Button
            type="button"
            size="sm"
            className="w-full"
            onClick={handleOpenAvailability}
            aria-label={`เลือกวันยืม ${equipment.title}`}
          >
            เพิ่มลงกระเป๋า
          </Button>
        </CardContent>
      </Card>
      {month && (
        <EquipmentAvailabilitySheet
          key={month}
          equipment={{ ...equipment, month }}
          open={open}
          onOpenChange={setOpen}
        />
      )}
    </>
  );
}

export default function ChatEquipmentCards({
  equipment,
}: {
  equipment: ChatEquipmentCard[];
}) {
  return (
    <Swiper
      modules={[A11y, Scrollbar]}
      slidesPerView="auto"
      spaceBetween={12}
      scrollbar={{ draggable: true }}
      watchOverflow
      className="w-full min-w-0"
      aria-label="อุปกรณ์ที่เกี่ยวข้องกับคำตอบ"
    >
      {equipment.map((item) => (
        <SwiperSlide key={item.id} className="!w-[150px]">
          <EquipmentCard equipment={item} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
