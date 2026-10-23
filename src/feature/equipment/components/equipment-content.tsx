"use client";

import { CategoryDetailResponse, EquipmentItem } from "../types";
import { cn } from "@/lib/utils";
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
import { format, parseISO, sub } from "date-fns";
import { th } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DateRange } from "react-day-picker";
import { addDays, startOfToday, isBefore, isAfter } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useDebounce } from "@/hooks/useDebounce";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface EquipmentContentProps {
  data: CategoryDetailResponse | undefined;
  isLoading?: boolean;
  userId: string;
}

const EquipmentContent = ({
  data,
  isLoading,
  userId,
}: EquipmentContentProps) => {
  const isDataLoading = isLoading ?? !data;

  const subCate = useMemo(
    () => data?.category?.equipmentSubCategories ?? [],
    [data?.category?.equipmentSubCategories],
  );

  console.log(
    "Content",
    subCate.map((s) => s.equipment),
  );

  const sp = useSearchParams();
  const router = useRouter();
  const pathName = usePathname();

  const selectedSub = sp.get("category") || "all";
  const searchParam = sp.get("search") || "";

  const bookingDate = sp.get("bookingDate") || sp.get("startDate");
  const returnDate = sp.get("returnDate") || sp.get("endDate");

  const [localSearch, setLocalSearch] = useState(searchParam);
  const [debounceValue] = useDebounce({ value: localSearch, delay: 300 });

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

  console.log(
    date?.from?.toISOString(),
    date?.from ? format(date.from, "yyyy-MM-dd") : undefined,
  );

  useEffect(() => {
    setLocalSearch(searchParam);
  }, [searchParam]);

  const updateParams = (key: string, value: string | undefined) => {
    const newParams = new URLSearchParams(sp.toString());
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    router.push(`${pathName}?${newParams.toString()}`, { scroll: false });
  };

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

  const filteredEquipments = useMemo(() => {
    let equipments: EquipmentItem[] = [];
    if (selectedSub === "all") {
      equipments = subCate.flatMap((s) => s.equipment);
    } else {
      const targetSub = subCate.find((s) => s.id === selectedSub);
      equipments = targetSub ? targetSub.equipment : [];
    }

    if (searchParam) {
      equipments = equipments.filter((e) =>
        e.title.toLowerCase().includes(searchParam.toLowerCase()),
      );
    }

    return equipments;
  }, [subCate, selectedSub, searchParam]);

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

  return (
    <div className="flex w-full flex-col space-y-5">
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-7">
          <h1 className="text-lg font-bold">
            วันที่เริ่มใช้ - วันที่คืน{" "}
            <span className="text-destructive">*</span>
          </h1>
          <Popover>
            <PopoverTrigger asChild>
              <div className="relative w-max">
                <Button variant="outline" size="lg">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {getFormattedDate()}
                </Button>
                <Badge className="pointer-events-none absolute -top-4 -left-1 z-10 -rotate-3 px-2 py-0.5 text-xs">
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
        </div>

        <Separator />
      </div>

      <div className="flex w-full min-w-0 flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="flex w-full max-w-full min-w-0 flex-1 scrollbar-none items-center gap-2 overflow-x-auto px-1 pb-2 md:pb-0">
          {[{ id: "all", title: "ทั้งหมด" }, ...subCate].map((cate) => (
            <button
              key={cate.id}
              onClick={() =>
                updateParams(
                  "category",
                  cate.id === "all" ? undefined : cate.id,
                )
              }
              className={cn(
                "w-auto shrink-0 rounded-full px-4 py-1 text-sm whitespace-nowrap",
                selectedSub === cate.id
                  ? "bg-primary text-white"
                  : "text-muted-foreground bg-white",
              )}
            >
              {cate.title}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full shrink-0 md:w-72">
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Icon
              icon="lucide:search"
              className="text-muted-foreground h-4 w-4"
            />
          </div>
          <Input
            type="text"
            placeholder="ค้นหาอุปกรณ์"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 placeholder:text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {isDataLoading
          ? Array.from({ length: 8 }).map((_, index) => (
              <Card
                key={index}
                className="relative flex h-full flex-col justify-between rounded-lg py-3 md:py-6"
              >
                <Skeleton className="-mt-3 h-45 min-w-full rounded-t-md rounded-b-none md:-mt-6 md:h-[300px]" />
                <CardContent className="flex flex-1 flex-col gap-3 px-3 pt-1 md:px-6">
                  <Skeleton className="h-5 w-3/4 md:h-6" />
                  <Skeleton className="h-3 w-1/2 md:h-4" />

                  <div className="mt-auto pt-3">
                    <Separator />
                  </div>

                  <Skeleton className="h-9 w-full rounded-sm" />
                </CardContent>
              </Card>
            ))
          : filteredEquipments.map((e) => (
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
                borrowDate={bookingDate ?? undefined}
                returnDate={returnDate ?? undefined}
              />
            ))}
      </div>

      {!isDataLoading && filteredEquipments.length === 0 && (
        <div className="text-muted-foreground py-20 text-center">
          ไม่พบอุปกรณ์ที่ค้นหา
        </div>
      )}
    </div>
  );
};

export default EquipmentContent;
