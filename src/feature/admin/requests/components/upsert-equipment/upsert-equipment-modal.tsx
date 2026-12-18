"use client";

import { useEffect, useState } from "react";
import { format, isValid } from "date-fns";
import { th } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { CalendarIcon, ChevronDown, Minus, Plus } from "lucide-react";
import CustomImage from "@/components/custom/image";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import { Calendar } from "@/components/ui/calendar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import UpsertEquipmentSkeleton from "@/feature/admin/requests/components/upsert-equipment/upsert-equipment-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useGetEquipmentOptionsForUpsert,
  useUpsertEquipmentItem,
} from "@/feature/admin/requests/hooks/useRequest";
import { toast } from "sonner";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { useGetAllCategories } from "@/feature/admin/equipmentCategory/hooks/useCategory";
import { useCategorySocket } from "@/feature/admin/equipmentCategory/hooks/useCategorySocket";
import { useRequestSocket } from "../../hooks/useRequestSocket";
import { useEquipmentSocket } from "@/feature/admin/equipment/hooks/useEquipmentSocket";

import { type RequestEquipmentTag } from "@/types/request";

interface UpsertEquipmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string;
  itemId?: string;
  borrowDate: string;
  returnDate: string;
  equipmentTags?: RequestEquipmentTag[];
}

export default function UpsertEquipmentModal({
  open,
  onOpenChange,
  requestId,
  itemId,
  borrowDate,
  returnDate,
  equipmentTags = [],
}: UpsertEquipmentModalProps) {
  const isMobile = useIsMobile();
  const upsertEquipment = useUpsertEquipmentItem();
  const currentTagIds = new Set(equipmentTags.map((tag) => tag.id));
  const currentEquipmentIds = new Set(
    equipmentTags.map((tag) => tag.equipmentId),
  );
  const [search, setSearch] = useState("");
  const [loadMoreElement, setLoadMoreElement] = useState<HTMLDivElement | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] = useState("all");
  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useGetAllCategories(open);
  useCategorySocket();
  useEquipmentSocket();
  const [debouncedSearch] = useDebounce({ value: search, delay: 300 });
  const [quntity, setQuntity] = useState<number>(1);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(
    null,
  );
  const handleSelectEquipment = (equipmentId: string) => {
    setSelectedEquipment((previous) =>
      previous === equipmentId ? "" : equipmentId,
    );
    setQuntity(1);
  };

  const handleUpsertEquipment = async () => {
    if (upsertEquipment.isPending) return;
    if (!selectedEquipment) {
      toast.error("กรุณาเลือกอุปกรณ์");
      return;
    }
    if (!Number.isInteger(quntity) || quntity < 1) {
      toast.error("จำนวนอุปกรณ์ต้องเป็นจำนวนเต็มอย่างน้อย 1 ชิ้น");
      return;
    }

    if (!validRange) {
      toast.error("กรุณาเลือกวันที่ยืมและคืนให้ถูกต้อง");
      return;
    }

    try {
      await upsertEquipment.mutateAsync({
        requestId,
        itemId,
        equipmentId: selectedEquipment,
        quantity: quntity,
        borrowDate: startDate,
        returnDate: endDate,
      });
      toast.success(
        itemId ? "เปลี่ยนอุปกรณ์เรียบร้อยแล้ว" : "เพิ่มอุปกรณ์เรียบร้อยแล้ว",
      );
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ไม่สามารถบันทึกอุปกรณ์ได้ กรุณาลองใหม่",
      );
    }
  };

  const [date, setDate] = useState<DateRange | undefined>(() => {
    console.log(borrowDate, returnDate);

    const from = new Date(borrowDate ?? "");
    const to = new Date(returnDate ?? "");
    return isValid(from) && isValid(to) ? { from, to } : undefined;
  });
  const startDate =
    date?.from && isValid(date.from) ? format(date.from, "yyyy-MM-dd") : "";
  const endDate =
    date?.to && isValid(date.to) ? format(date.to, "yyyy-MM-dd") : "";
  const validRange = !!startDate && !!endDate && startDate <= endDate;
  const {
    data: pages,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetEquipmentOptionsForUpsert({
    requestId,
    itemId,
    borrowDate: startDate,
    endDate,
    search: debouncedSearch,
    categoryId: selectedCategory === "all" ? undefined : selectedCategory,
    enabled: open && validRange,
  });
  useRequestSocket();

  useEffect(() => {
    if (
      !open ||
      !validRange ||
      !loadMoreElement ||
      !hasNextPage ||
      isFetching ||
      isError
    )
      return;
    const viewport = loadMoreElement.closest(
      '[data-slot="scroll-area-viewport"]',
    );
    if (!viewport) return;
    let active = true;
    let requested = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (active && entry.isIntersecting && !requested) {
          requested = true;
          await fetchNextPage({ cancelRefetch: false });
        }
      },
      { root: viewport, rootMargin: "0px 0px 150px 0px" },
    );
    observer.observe(loadMoreElement);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [
    open,
    validRange,
    loadMoreElement,
    hasNextPage,
    isFetching,
    isError,
    fetchNextPage,
  ]);

  const data = pages?.pages.flatMap((page) => page.data) ?? [];

  const selectedEquipmentData = data.find(
    (item) => item.id === selectedEquipment,
  );

  const disablePlusButton =
    upsertEquipment.isPending ||
    !selectedEquipmentData ||
    quntity >= selectedEquipmentData.availableQty;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!upsertEquipment.isPending) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {itemId ? "แก้ไขอุปกรณ์" : "เพิ่มอุปกรณ์ใหม่"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            เลือกอุปกรณ์และจำนวน ตามช่วงวันที่ยืมและคืน
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-5">
          <div className="flex shrink-0 flex-col gap-7 pt-4">
            <Popover>
              <div className="relative w-max max-w-full">
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="lg"
                    className="whitespace-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                    {date?.from ? (
                      date.to ? (
                        `${format(date.from, "PPP", { locale: th })} - ${format(date.to, "PPP", { locale: th })}`
                      ) : (
                        format(date.from, "PPP", { locale: th })
                      )
                    ) : (
                      <span className="text-muted-foreground">
                        เลือกวันยืมและคืน
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <Badge className="pointer-events-none absolute -top-4 -left-1 z-10 -rotate-3 px-2 py-0.5 text-xs">
                  ช่วงเวลาที่ต้องการใช้งาน
                </Badge>
              </div>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={isMobile ? 1 : 2}
                  locale={th}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <Icon
                icon="lucide:search"
                className="text-muted-foreground h-4 w-4"
              />
            </div>
            <Input
              aria-label="ค้นหาอุปกรณ์หรือรหัส tag"
              placeholder="ค้นหาอุปกรณ์"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9 placeholder:text-xs"
            />
          </div>
          <div
            className="flex w-full min-w-0 shrink-0 scrollbar-none items-center gap-2 overflow-x-auto"
            aria-label="หมวดหมู่อุปกรณ์"
          >
            {[{ id: "all", title: "ทั้งหมด" }, ...categories].map(
              (category) => (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={selectedCategory === category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    "focus-visible:outline-primary w-auto shrink-0 rounded-full px-4 py-1 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2",
                    selectedCategory === category.id
                      ? "bg-primary text-white"
                      : "text-muted-foreground bg-white",
                  )}
                >
                  {category.title}
                </button>
              ),
            )}
            {categoriesLoading && (
              <div role="status" className="flex shrink-0 items-center gap-2">
                <span className="sr-only">กำลังโหลดหมวดหมู่</span>
                <Skeleton
                  aria-hidden="true"
                  className="h-7 w-16 shrink-0 rounded-full"
                />
                <Skeleton
                  aria-hidden="true"
                  className="h-7 w-24 shrink-0 rounded-full"
                />
                <Skeleton
                  aria-hidden="true"
                  className="h-7 w-20 shrink-0 rounded-full"
                />
                <Skeleton
                  aria-hidden="true"
                  className="h-7 w-24 shrink-0 rounded-full"
                />
              </div>
            )}
          </div>
          {categoriesError && (
            <div role="alert" className="flex items-center gap-2 text-sm">
              <span className="text-destructive">โหลดหมวดหมู่ไม่สำเร็จ</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void refetchCategories()}
              >
                ลองใหม่
              </Button>
            </div>
          )}
          <ScrollArea className="h-[400px]" aria-label="รายการอุปกรณ์ทดแทน">
            <div className="pr-3 pb-3" aria-busy={isFetching}>
              {!validRange ? (
                <p
                  role="status"
                  className="text-muted-foreground py-10 text-center text-sm"
                >
                  เลือกวันที่ยืมและวันที่คืนเพื่อค้นหาอุปกรณ์
                </p>
              ) : isLoading ? (
                <div role="status">
                  <span className="sr-only">กำลังค้นหาอุปกรณ์</span>
                  {[1, 2, 3].map((id) => (
                    <UpsertEquipmentSkeleton key={id} showTags={id === 1} />
                  ))}
                </div>
              ) : isError && !isFetchNextPageError ? (
                <div role="alert" className="space-y-4 py-10 text-center">
                  <p className="text-destructive text-sm">
                    {error instanceof Error
                      ? error.message
                      : "โหลดรายการอุปกรณ์ไม่สำเร็จ"}
                  </p>
                  <Button variant="outline" onClick={() => void refetch()}>
                    ลองใหม่
                  </Button>
                </div>
              ) : !data?.length ? (
                <p
                  role="status"
                  className="text-muted-foreground py-10 text-center text-sm"
                >
                  ไม่พบอุปกรณ์ ลองเปลี่ยนคำค้นหา
                </p>
              ) : (
                data.map((equipment) => (
                  <Collapsible
                    key={equipment.id}
                    defaultOpen={false}
                    className="border-border border-b py-4 last:border-b-0"
                  >
                    <div className="flex items-center gap-3 sm:gap-5">
                      <CollapsibleTrigger className="group focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-visible:ring-2 focus-visible:outline-none sm:gap-5">
                        <ChevronDown
                          aria-hidden="true"
                          className="text-muted-foreground size-5 shrink-0 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                        />
                        <div className="relative size-12 rounded-sm border md:size-15">
                          <CustomImage
                            src={equipment.mainImage}
                            alt={equipment.title}
                            fill
                            className="object-contain"
                          />
                        </div>
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="line-clamp-2 text-sm font-bold">
                            {equipment.title}{" "}
                            <span className="text-muted-foreground font-medium">
                              {currentEquipmentIds.has(equipment.id) &&
                                "(ปัจจุบัน)"}
                            </span>
                          </span>
                          <span className="text-muted-foreground block text-sm">
                            คงเหลือ{" "}
                            <span className="text-primary">
                              {equipment.availableQty}
                            </span>{" "}
                            จาก
                            <span className="text-primary">
                              {" "}
                              {equipment.totalStock}
                            </span>
                          </span>
                        </span>
                      </CollapsibleTrigger>

                      <Button
                        className="w-20"
                        variant={
                          selectedEquipment === equipment.id
                            ? "default"
                            : "outline"
                        }
                        aria-pressed={selectedEquipment === equipment.id}
                        onClick={() => handleSelectEquipment(equipment.id)}
                        disabled={
                          upsertEquipment.isPending ||
                          currentEquipmentIds.has(equipment.id) ||
                          (!!selectedEquipment &&
                            selectedEquipment !== equipment.id)
                        }
                      >
                        {selectedEquipment === equipment.id
                          ? "เลือกแล้ว"
                          : "เลือก"}
                      </Button>
                    </div>
                    <CollapsibleContent className="pl-7">
                      <div className="divide-border flex flex-col divide-y">
                        {equipment.equipmentTags.map((tag) => (
                          <div
                            key={tag.id}
                            className="flex items-center justify-between py-3 pl-2"
                          >
                            <div className="flex flex-col gap-2">
                              <span key={tag.id} className="text-sm font-bold">
                                {tag.tagCode.slice(tag.tagCode.indexOf("#"))}
                              </span>
                              <p className="text-muted-foreground text-sm">
                                สถานะ :{" "}
                                <span
                                  className={cn(
                                    currentTagIds.has(tag.id)
                                      ? "text-muted-foreground"
                                      : tag.available
                                        ? "text-primary"
                                        : "text-destructive",
                                  )}
                                >
                                  {currentTagIds.has(tag.id)
                                    ? "ปัจจุบัน"
                                    : tag.available
                                      ? "พร้อมใช้งาน"
                                      : "ไม่พร้อมใช้งาน"}
                                </span>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      {!equipment.equipmentTags.length && (
                        <p className="text-muted-foreground py-5 text-sm">
                          ไม่มี tag อุปกรณ์
                        </p>
                      )}
                    </CollapsibleContent>
                  </Collapsible>
                ))
              )}
            </div>
            {isFetchingNextPage && (
              <div role="status" className="pr-3">
                <span className="sr-only">กำลังโหลดอุปกรณ์เพิ่มเติม</span>
                <UpsertEquipmentSkeleton />
                <UpsertEquipmentSkeleton />
              </div>
            )}
            {isFetchNextPageError && (
              <div role="alert" className="space-y-3 py-4 text-center">
                <p className="text-destructive text-sm">
                  โหลดอุปกรณ์เพิ่มเติมไม่สำเร็จ
                </p>
                <Button
                  variant="outline"
                  disabled={isFetching}
                  onClick={async () => {
                    await fetchNextPage({ cancelRefetch: false });
                  }}
                >
                  ลองใหม่
                </Button>
              </div>
            )}
            {validRange && hasNextPage && (
              <div
                ref={setLoadMoreElement}
                aria-hidden="true"
                className="h-1 w-full"
              />
            )}
          </ScrollArea>
        </div>
        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-1.5">
            <p className="text-muted-foreground text-xs font-medium">
              จำนวนอุปกรณ์
            </p>
            <ButtonGroup aria-label="จำนวนอุปกรณ์" className="shrink-0">
              <Button
                type="button"
                aria-label="ลดจำนวนอุปกรณ์"
                onClick={() => setQuntity((prev) => Math.max(1, prev - 1))}
                disabled={
                  upsertEquipment.isPending ||
                  quntity <= 1 ||
                  !selectedEquipment
                }
                variant="outline"
                size="icon-sm"
                className="shrink-0"
              >
                <Minus aria-hidden="true" />
              </Button>
              <Input
                aria-label="จำนวนอุปกรณ์"
                aria-invalid={!Number.isInteger(quntity) || quntity < 1}
                inputMode="numeric"
                value={quntity}
                disabled={upsertEquipment.isPending || !selectedEquipment}
                type="number"
                step={1}
                onChange={(e) => {
                  if (!Number.isNaN(e.target.valueAsNumber))
                    setQuntity(e.target.valueAsNumber);
                }}
                min={1}
                className="h-8 w-14 [appearance:textfield] px-1 text-center [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <Button
                type="button"
                aria-label="เพิ่มจำนวนอุปกรณ์"
                onClick={() => setQuntity((prev) => prev + 1)}
                disabled={disablePlusButton}
                variant="outline"
                size="icon-sm"
                className="shrink-0"
              >
                <Plus aria-hidden="true" />
              </Button>
            </ButtonGroup>
          </div>
          <div className="bg-background flex shrink-0 justify-end">
            <Button
              className="w-30"
              loading={upsertEquipment.isPending}
              disabled={
                !selectedEquipment ||
                !validRange ||
                !Number.isInteger(quntity) ||
                quntity < 1 ||
                upsertEquipment.isPending
              }
              onClick={handleUpsertEquipment}
            >
              ยืนยัน
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
