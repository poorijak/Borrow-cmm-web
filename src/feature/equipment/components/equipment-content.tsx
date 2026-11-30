"use client";

import { EquipmentItem } from "../types";
import { cn } from "@/lib/utils";
import React, { useState, useEffect, useRef } from "react";
import EquipmentCard from "./equipment-card";
import EquipmentAvailabilitySheet from "./equipment-availability-sheet";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { useDebounce } from "@/hooks/useDebounce";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useEquipmentSocket } from "@/feature/admin/equipment/hooks/useEquipmentSocket";
import {
  useGetEquipmentInfinite,
  useGetEquipmentCategories,
  useGetEquipmentSubCategories,
} from "../hooks/useEquipment";

interface EquipmentContentProps {
  initialMainCateId?: string;
}

const EquipmentContent = ({ initialMainCateId }: EquipmentContentProps) => {
  useEquipmentSocket();
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<
    (EquipmentItem & { month: string }) | null
  >(null);

  const sp = useSearchParams();
  const router = useRouter();
  const pathName = usePathname();

  const mainCateId = sp.get("mainCateId") || initialMainCateId;
  const selectedSub = sp.get("subCategoryId") || "all";
  const searchParam = sp.get("search") || "";
  const equipmentQuery = useGetEquipmentInfinite(
    mainCateId,
    selectedSub === "all" ? undefined : selectedSub,
    searchParam || undefined,
  );
  const categories = useGetEquipmentCategories();
  const subCategories = useGetEquipmentSubCategories(mainCateId);
  const isDataLoading = equipmentQuery.isPending;
  const filteredEquipments =
    equipmentQuery.data?.pages.flatMap((page) =>
      page.data.map((equipment) => ({
        ...equipment,
        category: equipment.mainCategory,
      })),
    ) ?? [];

  const [localSearch, setLocalSearch] = useState(searchParam);
  const [debounceValue] = useDebounce({ value: localSearch, delay: 300 });
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } =
    equipmentQuery;

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasNextPage || isFetching || isFetchNextPageError) return;
    let requested = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !requested) {
          requested = true;
          observer.disconnect();
          void fetchNextPage();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [
    hasNextPage,
    isFetching,
    isFetchNextPageError,
    fetchNextPage,
    mainCateId,
    selectedSub,
    searchParam,
  ]);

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
    if (key === "mainCateId") newParams.delete("subCategoryId");
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    router.push(
      `${key === "mainCateId" ? "/equipment" : pathName}?${newParams.toString()}`,
      { scroll: false },
    );
  };

  return (
    <div className="flex w-full flex-col space-y-5">
      <div className="flex w-full min-w-0 flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="flex w-full max-w-full min-w-0 flex-1 scrollbar-none items-center gap-2 overflow-x-auto px-1 pb-2 md:pb-0">
          {[{ id: "all", title: "ทั้งหมด" }, ...(categories.data ?? [])].map(
            (cate) => (
              <button
                key={cate.id}
                onClick={() =>
                  updateParams(
                    "mainCateId",
                    cate.id === "all" ? undefined : cate.id,
                  )
                }
                className={cn(
                  "w-auto shrink-0 rounded-full px-4 py-1 text-sm whitespace-nowrap",
                  (mainCateId ?? "all") === cate.id
                    ? "bg-primary text-white"
                    : "text-muted-foreground bg-white",
                )}
              >
                {cate.title}
              </button>
            ),
          )}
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

      {mainCateId && (
        <div className="flex flex-wrap gap-2">
          {subCategories.isError ? (
            <Button
              variant="outline"
              onClick={() => void subCategories.refetch()}
            >
              โหลดหมวดย่อยใหม่
            </Button>
          ) : subCategories.isPending ? (
            <Skeleton className="h-8 w-48" />
          ) : (
            [
              { id: "all", title: "ทั้งหมด" },
              ...(subCategories.data ?? []),
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                aria-pressed={selectedSub === sub.id}
                className={cn(
                  "w-auto shrink-0 rounded-full px-4 py-1 text-sm whitespace-nowrap",
                  selectedSub === sub.id
                    ? "bg-primary text-white"
                    : "text-muted-foreground bg-white",
                )}
                onClick={() =>
                  updateParams(
                    "subCategoryId",
                    sub.id === "all" ? undefined : sub.id,
                  )
                }
              >
                {sub.title}
              </button>
            ))
          )}
        </div>
      )}
      {categories.isError && (
        <Button variant="outline" onClick={() => void categories.refetch()}>
          โหลดหมวดหลักใหม่
        </Button>
      )}
      {equipmentQuery.isError && (
        <div role="alert">
          <Button
            variant="outline"
            onClick={() => void equipmentQuery.refetch()}
          >
            โหลดอุปกรณ์ไม่สำเร็จ ลองอีกครั้ง
          </Button>
        </div>
      )}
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

      <div ref={loadMoreRef} className="h-px" aria-hidden="true" />
      {equipmentQuery.isFetchingNextPage && (
        <p role="status" className="text-muted-foreground text-center text-sm">
          กำลังโหลด...
        </p>
      )}
      {equipmentQuery.isFetchNextPageError && (
        <Button
          variant="outline"
          disabled={equipmentQuery.isFetching}
          onClick={() => void equipmentQuery.fetchNextPage()}
        >
          โหลดไม่สำเร็จ ลองอีกครั้ง
        </Button>
      )}
      {!isDataLoading &&
        !equipmentQuery.isError &&
        filteredEquipments.length === 0 && (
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
