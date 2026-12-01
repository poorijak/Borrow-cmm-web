"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useGetEquipmentTagAvailability } from "../hooks/useEquipment";
import CustomImage from "@/components/custom/image";
import { getPublicUrl } from "@/lib/utils";
import { EquipmentItem } from "../types";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import {
  addDays,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfToday,
} from "date-fns";
import type { DateRange } from "react-day-picker";
import { useAddToBag } from "@/feature/bag/hooks/useMyBag";
import { cn } from "cn";
import { th } from "date-fns/locale";

export default function EquipmentAvailabilitySheet({
  equipment,
  open,
  onOpenChange,
}: {
  equipment: Pick<
    EquipmentItem,
    "id" | "title" | "mainImage" | "category" | "subCategory"
  > & { month: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const [calendarMonth, setCalendarMonth] = useState(() =>
    parseISO(`${equipment.month}-01`),
  );
  const month = format(calendarMonth, "yyyy-MM");
  const [date, setDate] = useState<DateRange>();
  const addToBag = useAddToBag();
  const today = startOfToday();
  const validDate = Boolean(
    date?.from &&
    date.to &&
    !isBefore(date.from, today) &&
    !isAfter(date.from, addDays(today, 3)) &&
    !isBefore(date.to, date.from) &&
    !isAfter(date.to, addDays(date.from, 2)),
  );
  const { data, isPending, isError, refetch } = useGetEquipmentTagAvailability(
    equipment.id,
    month,
  );
  const handleMonthChange = (date: Date) => {
    setCalendarMonth(date);
  };
  const handleAddToBag = () => {
    if (!validDate || !date?.from || !date.to || addToBag.isPending) return;
    addToBag.mutate(
      {
        equipmentId: equipment.id,
        startDate: format(date.from, "yyyy-MM-dd"),
        endDate: format(date.to, "yyyy-MM-dd"),
      },
      {
        onSuccess: () => {
          setDate(undefined);
          onOpenChange(false);
        },
      },
    );
  };

  const content = (
    <div className="space-y-4 px-4 pb-4">
      <Separator />
      <span className="block pb-2.5 text-xl font-bold">
        เลือกวันที่ต้องการใช้
      </span>

      {isPending && (
        <div role="status" className="space-y-4">
          <span className="sr-only">กำลังโหลด tag ที่ว่าง...</span>
          <div aria-hidden="true" className="space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="size-8 motion-reduce:animate-none" />
              <Skeleton className="h-8 w-36 motion-reduce:animate-none" />
              <Skeleton className="size-8 motion-reduce:animate-none" />
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }, (_, index) => (
                <Skeleton
                  key={index}
                  className="h-4 motion-reduce:animate-none"
                />
              ))}
              {Array.from({ length: 35 }, (_, index) => (
                <Skeleton
                  key={`day-${index}`}
                  className="aspect-square motion-reduce:animate-none"
                />
              ))}
            </div>
            <Skeleton className="h-9 w-full motion-reduce:animate-none" />
          </div>
        </div>
      )}
      {isError && (
        <div role="alert" className="space-y-2">
          <p>โหลดข้อมูลไม่สำเร็จ</p>
          <Button variant="outline" onClick={() => void refetch()}>
            ลองอีกครั้ง
          </Button>
        </div>
      )}
      {!isPending && !isError && (
        <div className="flex flex-col gap-2.5">
          <Calendar
            locale={th}
            month={calendarMonth}
            onMonthChange={handleMonthChange}
            mode="range"
            selected={date}
            onSelect={setDate}
            disabled={(day) =>
              addToBag.isPending ||
              isBefore(day, today) ||
              (date?.from
                ? isBefore(day, date.from) ||
                  isAfter(day, addDays(date.from, 2))
                : isAfter(day, addDays(today, 3)))
            }
            showOutsideDays={false}
            numberOfMonths={1}
            captionLayout="dropdown"
            formatters={{
              formatMonthDropdown: (date) => {
                return format(date, "LLLL", { locale: th });
              },
            }}
            className="relative w-full p-0 text-center"
            classNames={{
              month_grid: "block w-full [&_thead]:block",
              weeks: "block",
              weekdays: "w-full grid grid-cols-7",
              week: "mt-2 grid w-full grid-cols-7",
              day: "relative block h-auto min-w-0 p-0 text-center",
            }}
            components={{
              DayButton: ({ children, modifiers, day, ...props }) => {
                const date = format(day.date, "yyyy-MM-dd");
                const availability = data?.days.find(
                  (item) => item.date === date,
                );

                return (
                  <CalendarDayButton
                    className="aspect-auto min-h-12"
                    day={day}
                    modifiers={modifiers}
                    {...props}
                  >
                    {children}
                    {!modifiers.outside && availability && (
                      <span
                        className={cn(
                          modifiers.selected
                            ? "text-xs text-inherit"
                            : "text-primary text-xs",
                        )}
                      >
                        ว่าง {availability.availableQty}
                      </span>
                    )}
                  </CalendarDayButton>
                );
              },
            }}
          />

          <Button
            className="w-full"
            disabled={!validDate || addToBag.isPending}
            onClick={handleAddToBag}
          >
            {addToBag.isPending ? "กำลังเพิ่ม..." : "ใส่กระเป๋า"}
          </Button>
        </div>
      )}
    </div>
  );

  const description = `เลือกวันเพื่อดู tag ที่ว่าง เดือน ${month}`;
  const Title = isMobile ? DrawerTitle : SheetTitle;
  const header = (
    <>
      <div className="relative h-[300px] w-full shrink-0">
        <CustomImage
          src={getPublicUrl(equipment.mainImage)}
          alt={equipment.title}
          fill
          className="rounded-md bg-[#D9D9D9]/20 object-contain p-4"
        />
      </div>
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {equipment.category && <Badge>{equipment.category.title}</Badge>}
          {equipment.subCategory && (
            <Badge>{equipment.subCategory.title}</Badge>
          )}
        </div>
        <Title className="text-2xl font-semibold">{equipment.title}</Title>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <div className="min-h-0 overflow-y-auto">
            <div className="flex flex-col gap-5 px-4 pt-4 pb-2.5">
              {header}
              <DrawerDescription className="sr-only">
                {description}
              </DrawerDescription>
            </div>
            {content}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="flex flex-col gap-5">
          {header}
          <SheetDescription className="sr-only">{description}</SheetDescription>
        </SheetHeader>
        {content}
      </SheetContent>
    </Sheet>
  );
}
