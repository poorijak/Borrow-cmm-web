"use client";

import { CategoryDetailResponse, EquipmentItem } from "../types";
import { cn } from "@/lib/utils";
import React, { useState, useMemo, useEffect } from "react";
import EquipmentCard from "./equipment-card";
import EquipmentAvailabilitySheet from "./equipment-availability-sheet";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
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
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<
    (EquipmentItem & { month: string }) | null
  >(null);

  const subCate = useMemo(
    () => data?.category?.equipmentSubCategories ?? [],
    [data?.category?.equipmentSubCategories],
  );

  const sp = useSearchParams();
  const router = useRouter();
  const pathName = usePathname();

  const selectedSub = sp.get("category") || "all";
  const searchParam = sp.get("search") || "";

  const [localSearch, setLocalSearch] = useState(searchParam);
  const [debounceValue] = useDebounce({ value: localSearch, delay: 300 });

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

  const updateParams = (key: string, value: string | undefined) => {
    const newParams = new URLSearchParams(sp.toString());
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    router.push(`${pathName}?${newParams.toString()}`, { scroll: false });
  };

  const filteredEquipments = useMemo(() => {
    const category = data?.category;
    if (!category) return [];
    let equipments: EquipmentItem[] = subCate
      .filter((sub) => selectedSub === "all" || sub.id === selectedSub)
      .flatMap((sub) =>
        sub.equipment.map((equipment) => ({
          ...equipment,
          subCategory: { id: sub.id, title: sub.title },
          category: { id: category.id, title: category.title },
        })),
      );

    if (searchParam) {
      equipments = equipments.filter((e) =>
        e.title.toLowerCase().includes(searchParam.toLowerCase()),
      );
    }

    return equipments;
  }, [data?.category, subCate, selectedSub, searchParam]);

  return (
    <div className="flex w-full flex-col space-y-5">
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
                equipment={e}
                onOpenAvailability={(equipment) => {
                  setSelectedEquipment(equipment);
                  setAvailabilityOpen(true);
                }}
              />
            ))}
      </div>

      {!isDataLoading && filteredEquipments.length === 0 && (
        <div className="text-muted-foreground py-20 text-center">
          ไม่พบอุปกรณ์ที่ค้นหา
        </div>
      )}
      {selectedEquipment && (
        <EquipmentAvailabilitySheet
          key={`${selectedEquipment.id}-${selectedEquipment.month}`}
          equipment={selectedEquipment}
          open={availabilityOpen}
          onOpenChange={setAvailabilityOpen}
        />
      )}
    </div>
  );
};

export default EquipmentContent;
