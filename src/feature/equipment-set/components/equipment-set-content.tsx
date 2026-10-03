"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  format,
  parseISO,
  addDays,
  startOfToday,
  isBefore,
  isAfter,
} from "date-fns";
import { th } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { CalendarIcon, Search, PackageOpen } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useGetEquipmentSetsAvailable,
  useEquipmentSetAvailableSocket,
} from "../hooks/useEquipmentSetAvailable";
import EquipmentSetCard from "./equipment-set-card";

interface EquipmentSetContentProps {
  userId: string;
}

const EquipmentSetContent = ({ userId }: EquipmentSetContentProps) => {
  const sp = useSearchParams();
  const router = useRouter();
  const pathName = usePathname();

  const bookingDate = sp.get("bookingDate") || sp.get("startDate");
  const returnDate = sp.get("returnDate") || sp.get("endDate");
  const searchParam = sp.get("search") || "";

  const [localSearch, setLocalSearch] = useState(searchParam);
  const [debounceValue] = useDebounce({ value: localSearch, delay: 300 });

  useEquipmentSetAvailableSocket();

  const { data: equipmentSets, isLoading } = useGetEquipmentSetsAvailable({
    bookingDate: bookingDate || undefined,
    returnDate: returnDate || undefined,
  });

  const date: DateRange | undefined = useMemo(() => {
    if (!bookingDate && !returnDate) return undefined;
    return {
      from: bookingDate ? parseISO(bookingDate) : undefined,
      to: returnDate ? parseISO(returnDate) : undefined,
    };
  }, [bookingDate, returnDate]);

  useEffect(() => {
    if (debounceValue === searchParam) return;

    const newParams = new URLSearchParams(sp.toString());
    if (debounceValue) {
      newParams.set("search", debounceValue);
    } else {
      newParams.delete("search");
    }

    router.push(`${pathName}?${newParams.toString()}`, { scroll: false });
  }, [debounceValue, searchParam, pathName, router, sp]);

  useEffect(() => {
    setLocalSearch(searchParam);
  }, [searchParam]);

  const handlePickDate = (selectedDate: DateRange | undefined) => {
    const newParams = new URLSearchParams(sp.toString());
    if (selectedDate?.from) {
      newParams.set("bookingDate", format(selectedDate.from, "yyyy-MM-dd"));
    } else {
      newParams.delete("bookingDate");
    }

    if (selectedDate?.to) {
      newParams.set("returnDate", format(selectedDate.to, "yyyy-MM-dd"));
    } else {
      newParams.delete("returnDate");
    }

    newParams.delete("startDate");
    newParams.delete("endDate");
    router.push(`${pathName}?${newParams.toString()}`, { scroll: false });
  };

  const today = startOfToday();
  const maxAdvanceDate = addDays(today, 3);

  const disabledDates = (day: Date) => {
    if (isBefore(day, today)) return true;

    if (date?.from) {
      if (isBefore(day, date.from)) return true;
      if (isAfter(day, addDays(date.from, 2))) return true;
      return false;
    }

    if (isAfter(day, maxAdvanceDate)) return true;

    return false;
  };

  const getFormattedDate = () => {
    if (date?.from) {
      if (date.to) {
        return (
          <>
            {format(date.from, "PPP", { locale: th })} -{" "}
            {format(date.to, "PPP", { locale: th })}
          </>
        );
      } else {
        return format(date.from, "PPP", { locale: th });
      }
    }

    return <span className="text-muted-foreground">เลือกวันยืมและคืน</span>;
  };

  const filteredSets = useMemo(() => {
    const list = equipmentSets ?? [];
    if (!searchParam.trim()) return list;

    const query = searchParam.toLowerCase();
    return list.filter(
      (set) =>
        set.title.toLowerCase().includes(query) ||
        (set.description && set.description.toLowerCase().includes(query)) ||
        set.equipmentSetItems.some((item) =>
          item.equipment.title.toLowerCase().includes(query),
        ),
    );
  }, [equipmentSets, searchParam]);

  return (
    <div className="flex w-full flex-col space-y-6">
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-7">
          <h2 className="text-foreground text-lg font-semibold">
            วันที่เริ่มใช้ - วันที่คืน{" "}
            <span className="text-destructive">*</span>
          </h2>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <Popover>
              <PopoverTrigger asChild>
                <div className="relative w-max">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-10 text-xs sm:text-sm"
                  >
                    <CalendarIcon className="text-primary mr-2 h-4 w-4" />
                    {getFormattedDate()}
                  </Button>
                  <Badge className="pointer-events-none absolute -top-3.5 -left-1 z-10 -rotate-3 px-2 py-0.5 text-[10px]">
                    ช่วงเวลาที่ต้องการใช้งาน
                  </Badge>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={handlePickDate}
                  numberOfMonths={2}
                  locale={th}
                  disabled={disabledDates}
                />
              </PopoverContent>
            </Popover>

            <div className="relative w-full sm:w-72">
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                <Search className="text-muted-foreground h-4 w-4" />
              </div>
              <Input
                type="text"
                placeholder="ค้นหาเซ็ตอุปกรณ์..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="h-10 pl-9 text-xs placeholder:text-xs sm:text-sm"
              />
            </div>
          </div>
        </div>

        <Separator />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <Card
                key={index}
                className="relative flex h-full flex-col justify-between space-y-4 overflow-hidden rounded-xl p-4"
              >
                <Skeleton className="aspect-video w-full rounded-lg" />
                <CardContent className="space-y-3 p-0">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-14 w-full rounded-md" />
                  <div className="pt-2">
                    <Skeleton className="h-9 w-full rounded-md" />
                  </div>
                </CardContent>
              </Card>
            ))
          : filteredSets.map((set) => (
              <EquipmentSetCard
                key={set.id}
                set={set}
                userId={userId}
                bookingDate={
                  date?.from ? format(date.from, "yyyy-MM-dd") : undefined
                }
                returnDate={
                  date?.to ? format(date.to, "yyyy-MM-dd") : undefined
                }
              />
            ))}
      </div>

      {!isLoading && filteredSets.length === 0 && (
        <div className="text-muted-foreground flex flex-col items-center justify-center space-y-3 py-20 text-center">
          <PackageOpen className="text-muted-foreground/60 size-12 stroke-[1.5]" />
          <p className="text-sm">ไม่พบเซ็ตอุปกรณ์ที่ค้นหา</p>
        </div>
      )}
    </div>
  );
};

export default EquipmentSetContent;
