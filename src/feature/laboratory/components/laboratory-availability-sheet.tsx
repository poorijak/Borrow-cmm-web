"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useGetMonthlyLaboratoryAvailability } from "../hooks/useLaboratory";
import CustomImage from "@/components/custom/image";
import { getPublicUrl } from "@/lib/utils";
import type { Laboratory } from "../types";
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
import { useAddToBag } from "@/feature/bag/hooks/useMyBag";
import { cn } from "cn";
import { th } from "date-fns/locale";
import { Sun, Sunrise, Sunset } from "lucide-react";

export default function LaboratoryAvailabilitySheet({
  laboratory,
  open,
  onOpenChange,
}: {
  laboratory: Laboratory & { month: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const [calendarMonth, setCalendarMonth] = useState(() =>
    parseISO(`${laboratory.month}-01`),
  );
  const month = format(calendarMonth, "yyyy-MM");
  const [date, setDate] = useState<Date>();
  const [selectedSlot, setSelectedSlot] = useState<
    "morning" | "afternoon" | "full_day"
  >();
  const slots: Array<"morning" | "afternoon"> = selectedSlot
    ? selectedSlot === "full_day"
      ? ["morning", "afternoon"]
      : [selectedSlot]
    : [];
  const addToBag = useAddToBag();
  const today = startOfToday();
  const selectedDayKey = date ? format(date, "yyyy-MM-dd") : undefined;
  const { data, isPending, isError, refetch } =
    useGetMonthlyLaboratoryAvailability(laboratory.id, month);
  const handleMonthChange = (date: Date) => {
    setCalendarMonth(date);
  };
  const selectedDay = data?.days.find((day) => day.date === selectedDayKey);
  const validDate = Boolean(
    date &&
    !isBefore(date, today) &&
    !isAfter(date, addDays(today, 7)) &&
    slots.length > 0 &&
    slots.every((slot) => selectedDay?.availableSlots.includes(slot)),
  );

  const handleAddToBag = () => {
    if (!validDate || !date || !slots.length || addToBag.isPending) return;
    addToBag.mutate(
      {
        labId: laboratory.id,
        startDate: format(date, "yyyy-MM-dd"),
        slots,
      },
      {
        onSuccess: () => {
          setDate(undefined);
          setSelectedSlot(undefined);
          onOpenChange(false);
        },
      },
    );
  };

  const content = (
    <div className="space-y-4 px-4 pb-4">
      <Separator />
      <span className="mb-2 block text-xl font-bold">
        เลือกวันที่ต้องการใช้
      </span>

      {isPending && (
        <div role="status" className="space-y-4">
          <span className="sr-only">กำลังโหลด ช่วงเวลาที่ว่าง...</span>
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
        <div className="flex flex-col gap-[24px]">
          <Calendar
            locale={th}
            month={calendarMonth}
            onMonthChange={handleMonthChange}
            mode="single"
            selected={date}
            onSelect={(date) => {
              setDate(date);
              setSelectedSlot(undefined);
            }}
            disabled={(day) =>
              addToBag.isPending ||
              isBefore(day, today) ||
              isAfter(day, addDays(today, 7)) ||
              data?.days.find((item) => item.date === format(day, "yyyy-MM-dd"))
                ?.availableQty === 0
            }
            numberOfMonths={1}
            captionLayout="dropdown"
            formatters={{
              formatMonthDropdown: (date) => {
                return format(date, "LLLL", { locale: th });
              },
            }}
            className="w-full p-1 md:p-3"
            classNames={{
              month_grid: "block w-full [&_thead]:block",
              weeks: "block",
              weekdays: "grid w-full grid-cols-7",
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
                    {...props}
                    day={day}
                    modifiers={modifiers}
                    className={cn(
                      props.className,
                      "aspect-auto h-auto min-h-12 min-w-0",
                    )}
                  >
                    {children}
                    {!modifiers.outside && availability && (
                      <span
                        className={cn(
                          "flex flex-wrap justify-center gap-0.5 md:gap-1",
                          modifiers.selected
                            ? "text-xs text-inherit"
                            : "text-primary text-xs",
                        )}
                      >
                        {availability.availableSlots.length > 0 ? (
                          (["morning", "afternoon"] as const).map((value) => (
                            <span
                              key={value}
                              className={
                                availability.availableSlots.includes(value)
                                  ? "text-inherit"
                                  : "text-inherit line-through opacity-50"
                              }
                            >
                              {value === "morning" ? "เช้า" : "บ่าย"}
                            </span>
                          ))
                        ) : (
                          <span>เต็ม</span>
                        )}
                      </span>
                    )}
                  </CalendarDayButton>
                );
              },
            }}
          />
          <Separator />
          <div
            className="flex flex-col"
            role="group"
            aria-label="เลือกช่วงเวลา"
          >
            <h1 className="mb-2 text-lg font-bold">
              ตั้งแต่เวลา - ถึงเวลา <span className="text-destructive">*</span>
            </h1>
            <p className="text-muted-foreground mb-[12px] text-xs">
              ครึ่งเช้า 08:00 น. - 12:00 น. | ครึ่งบ่าย 13:00 น. - 16:30 น.
            </p>
            <Tabs
              value={selectedSlot ?? ""}
              onValueChange={(value) =>
                setSelectedSlot(value as typeof selectedSlot)
              }
            >
              <TabsList className="w-full">
                {(["morning", "afternoon", "full_day"] as const).map(
                  (value) => (
                    <TabsTrigger
                      key={value}
                      value={value}
                      className="flex items-center gap-2.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                      disabled={
                        addToBag.isPending ||
                        (value === "full_day"
                          ? !selectedDay?.availableSlots.includes("morning") ||
                            !selectedDay?.availableSlots.includes("afternoon")
                          : !selectedDay?.availableSlots.includes(value))
                      }
                    >
                      <span className="text-muted-foreground">
                        {value === "morning" ? (
                          <Sunrise className="size-4" />
                        ) : value === "afternoon" ? (
                          <Sunset />
                        ) : (
                          <Sun />
                        )}
                      </span>
                      {value === "morning"
                        ? "ช่วงเช้า"
                        : value === "afternoon"
                          ? "ช่วงบ่าย"
                          : "ทั้งวัน"}
                    </TabsTrigger>
                  ),
                )}
              </TabsList>
            </Tabs>
          </div>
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

  const Title = isMobile ? DrawerTitle : SheetTitle;
  const header = (
    <>
      <div className="relative h-[300px] w-full shrink-0 px-4">
        <CustomImage
          src={getPublicUrl(laboratory.image)}
          alt={laboratory.name}
          fill
          className="rounded-lg border object-cover"
        />
      </div>
      <div className="flex flex-col gap-2.5 p-4">
        <Title className="text-2xl font-semibold">{laboratory.name}</Title>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <div className="min-h-0 overflow-y-auto">
            {header}
            {content}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-none sm:max-w-md"
      >
        {header}
        {content}
      </SheetContent>
    </Sheet>
  );
}
