"use client";

import { useState } from "react";
import {
  addDays,
  endOfDay,
  format,
  isAfter,
  isBefore,
  startOfDay,
  startOfToday,
} from "date-fns";
import { th } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/scrollbar";
import Image from "@/components/custom/image";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAddToBag } from "@/feature/bag/hooks/useMyBag";
import type { ChatEquipmentCard } from "../types";

function EquipmentCard({ equipment }: { equipment: ChatEquipmentCard }) {
  const addToBag = useAddToBag();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<DateRange>();
  const today = startOfToday();
  const validDate = Boolean(
    date?.from &&
    date.to &&
    !isBefore(date.from, today) &&
    !isAfter(date.from, addDays(today, 3)) &&
    !isBefore(date.to, date.from) &&
    !isAfter(date.to, addDays(date.from, 2)),
  );

  return (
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
        <h3 className="text-sm font-semibold break-words">{equipment.title}</h3>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="sm"
              className="w-full"
              disabled={addToBag.isPending}
              aria-label={`เพิ่ม ${equipment.title} ลงกระเป๋า`}
            >
              เพิ่มลงกระเป๋า
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-auto max-w-[calc(100vw-2rem)] space-y-3 p-3"
          >
            <div className="space-y-1">
              <p className="text-sm font-medium">เลือกวันยืม–คืน</p>
              <p className="text-muted-foreground max-w-64 text-xs">
                เลือกวันยืมล่วงหน้าได้ 3 วัน และวันคืนภายใน 2 วันหลังยืม
              </p>
            </div>
            <Calendar
              mode="range"
              selected={date}
              onSelect={setDate}
              defaultMonth={date?.from}
              locale={th}
              numberOfMonths={1}
              disabled={(day) =>
                isBefore(day, today) ||
                (date?.from
                  ? isBefore(day, date.from) ||
                    isAfter(day, addDays(date.from, 2))
                  : isAfter(day, addDays(today, 3)))
              }
            />
            <p className="text-muted-foreground text-xs">
              {date?.from && date.to
                ? `${format(date.from, "d MMM yyyy", { locale: th })} – ${format(date.to, "d MMM yyyy", { locale: th })}`
                : "เลือกวันยืมและวันคืนก่อนเพิ่มลงกระเป๋า"}
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={addToBag.isPending}
                onClick={() => setDate(undefined)}
              >
                เลือกใหม่
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!validDate || addToBag.isPending}
                onClick={() => {
                  if (!validDate || !date?.from || !date.to) return;
                  addToBag.mutate(
                    {
                      equipmentId: equipment.id,
                      startDate: startOfDay(date.from).toISOString(),
                      endDate: endOfDay(date.to).toISOString(),
                    },
                    { onSuccess: () => setOpen(false) },
                  );
                }}
              >
                {addToBag.isPending ? "กำลังเพิ่ม..." : "ยืนยันเพิ่มลงกระเป๋า"}
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </CardContent>
    </Card>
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
