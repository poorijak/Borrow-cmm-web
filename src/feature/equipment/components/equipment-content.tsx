"use client";

import { CategoryDetailResponse } from "@/types";
import React, { useState, useMemo, useEffect } from "react";
import EquipmentCard from "./equipment-card";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format, parseISO } from "date-fns";
import { th } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DateRange } from "react-day-picker";
import { addDays, startOfToday, isBefore, isAfter } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface EquipmentContentProps {
  data: CategoryDetailResponse | undefined;
  userId: string;
  isLoading?: boolean;
}

const EquipmentContent = ({ data, userId, isLoading }: EquipmentContentProps) => {
  const subCategories = data?.category?.subCategory ?? [];

  const sp = useSearchParams();
  const router = useRouter();
  const pathName = usePathname();

  const selectedSub = sp.get("category") || "all";
  const searchParam = sp.get("search") || "";
  
  const date: DateRange | undefined = useMemo(() => {
    const startDate = sp.get("startDate");
    const endDate = sp.get("endDate");
    if (!startDate && !endDate) return undefined;
    return {
      from: startDate ? parseISO(startDate) : undefined,
      to: endDate ? parseISO(endDate) : undefined,
    };
  }, [sp.get("startDate"), sp.get("endDate")]);

  const [localSearch, setLocalSearch] = useState(searchParam);

  const updateParams = (key: string, value: string | undefined) => {
    const newParams = new URLSearchParams(sp.toString());
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    router.push(`${pathName}?${newParams.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== searchParam) {
        updateParams("search", localSearch || undefined);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch]);

  const handlePickDate = (selectedDate: DateRange | undefined) => {
    const newParams = new URLSearchParams(sp.toString());
    if (selectedDate?.from) {
      newParams.set("startDate", format(selectedDate.from, "yyyy-MM-dd"));
    } else {
      newParams.delete("startDate");
    }
    
    if (selectedDate?.to) {
      newParams.set("endDate", format(selectedDate.to, "yyyy-MM-dd"));
    } else {
      newParams.delete("endDate");
    }
    router.push(`${pathName}?${newParams.toString()}`, { scroll: false });
  };

  const filteredEquipments = useMemo(() => {
    let equipments = [];
    if (selectedSub === "all") {
      equipments = subCategories.flatMap((s) => s.equipments);
    } else {
      const targetSub = subCategories.find((s) => s.id === selectedSub);
      equipments = targetSub ? targetSub.equipments : [];
    }

    if (searchParam) {
      equipments = equipments.filter((e) =>
        e.title.toLowerCase().includes(searchParam.toLowerCase())
      );
    }

    // Remove duplicates
    const uniqueEquipments = Array.from(new Map(equipments.map(e => [e.id, e])).values());

    return uniqueEquipments;
  }, [subCategories, selectedSub, searchParam]);

  const today = startOfToday();
  const maxAdvanceDate = addDays(today, 3);

  const disabledDates = (day: Date) => {
    // Cannot select past dates
    if (isBefore(day, today)) return true;
    
    if (date?.from) {
      // When picking end date:
      // Cannot be before start date
      if (isBefore(day, date.from)) return true;
      // Max borrow duration is 3 days (so max end date is start date + 2 days)
      if (isAfter(day, addDays(date.from, 2))) return true;
      return false;
    }

    // When picking start date:
    // Max advance booking is 3 days from today
    if (isAfter(day, maxAdvanceDate)) return true;

    return false;
  };

  return (
    <div className="w-full max-w-7xl min-w-0 overflow-x-hidden space-y-6 mt-6">
      {/* Date Picker */}
      <div className="mt-4">
        <Popover>
          <PopoverTrigger asChild>
            <div className="relative w-max">
              <Button variant="outline" size="lg" className="w-[300px] justify-start text-left font-normal border-muted-foreground/30">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, "LLL dd, y", { locale: th })} -{" "}
                      {format(date.to, "LLL dd, y", { locale: th })}
                    </>
                  ) : (
                    format(date.from, "PPP", { locale: th })
                  )
                ) : (
                  <span className="text-muted-foreground">เลือกวันยืมและคืน</span>
                )}
              </Button>
              <Badge className="absolute -top-3 -left-2 -rotate-3 px-2 py-0.5 text-xs z-10 pointer-events-none">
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
              numberOfMonths={typeof window !== "undefined" && window.innerWidth < 768 ? 1 : 2}
              locale={th}
              disabled={disabledDates}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="border-border h-px w-full rounded-md border-t" />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 w-full min-w-0">
        {/* Subcategory Tabs — always scrollable horizontally */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none w-full">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full" />
            ))
          ) : (
            <>
              <button
                onClick={() => updateParams("category", undefined)}
                className={`whitespace-nowrap px-4 py-1 rounded-full text-sm font-medium transition-colors ${selectedSub === "all"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary/50"
                  }`}
              >
                ทั้งหมด
              </button>
              {subCategories.map((s) => (
                <button
                  key={s.id}
                  onClick={() => updateParams("category", s.id)}
                  className={`whitespace-nowrap px-4 py-1 rounded-full text-sm font-medium transition-colors ${selectedSub === s.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary/50"
                    }`}
                >
                  {s.title}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Search */}
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Icon icon="lucide:search" className="text-muted-foreground w-4 h-4" />
          </div>
          <Input
            type="text"
            placeholder="ค้นหาอุปกรณ์"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 h-10 w-full rounded-md bg-background"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="relative flex h-[380px] flex-col justify-between rounded-lg">
              <Skeleton className="absolute right-3 top-3 z-10 h-6 w-20 rounded-sm" />
              <CardContent className="flex flex-1 flex-col gap-3 px-3 pt-6 md:px-6">
                <div className="mb-1 flex w-full items-center justify-center rounded-md p-5 md:mb-3">
                  <Skeleton className="w-28 md:w-40 aspect-square rounded-md" />
                </div>
                <Skeleton className="h-6 w-3/4" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                </div>
                <div className="mt-auto pt-3">
                  <Skeleton className="h-[1px] w-full" />
                </div>
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full rounded-sm" />
              </CardFooter>
            </Card>
          ))
        ) : (
          filteredEquipments.map((e) => (
            <EquipmentCard
              key={e.id}
              userId={userId}
              id={e.id}
              title={e.title}
              totalStock={e.totalStock}
              image={e.mainImage}
              availableQty={e.availableQty}
              description={e.description}
              status={e.status}
            />
          ))
        )}
      </div>

      {!isLoading && filteredEquipments.length === 0 && (
        <div className="py-20 text-center text-muted-foreground">
          ไม่พบอุปกรณ์ที่ค้นหา
        </div>
      )}
    </div>
  );
};

export default EquipmentContent;
