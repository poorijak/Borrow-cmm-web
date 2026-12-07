import Modal from "@/components/shared/modal";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useDebounce } from "@/hooks/useDebounce";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn, getPublicUrl } from "@/lib/utils";
import { Search, X, XIcon } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useGetEquipmentsInfinite } from "../../equipment/hooks/useEquipment";
import { useGetCategoriesInfinite } from "../../equipmentCategory/hooks/useCategory";
import CustomImage from "@/components/custom/image";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Equipment } from "@/feature/equipment/types";
import { EquipmentInSetItem } from "../types";
import { useCategorySocket } from "../../equipmentCategory/hooks/useCategorySocket";
import { useEquipmentSocket } from "../../equipment/hooks/useEquipmentSocket";

interface FindEquipmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prevEquipment: EquipmentInSetItem[];
  onSubmit: (equipment: Equipment[]) => void;
}

const FindEquipmentModal = ({
  open,
  onOpenChange,
  prevEquipment,
  onSubmit,
}: FindEquipmentModalProps) => {
  const isMobile = useIsMobile();

  const [value, setValue] = useState<string | undefined>(undefined);
  const [debouncedValue] = useDebounce({ value, delay: 300 });
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loadMoreElement, setLoadMoreElement] = useState<HTMLDivElement | null>(
    null,
  );

  const [selectedEquipmentList, setSelectedEquipmentList] = useState<
    Equipment[]
  >([]);

  const {
    data: equipmentData,
    fetchNextPage,
    isFetchingNextPage,
    isFetching,
    hasNextPage,
    isFetchNextPageError,
    isLoading,
  } = useGetEquipmentsInfinite({
    search: debouncedValue,
    categoryId: selectedCategory || undefined,
  });
  useEquipmentSocket();
  const { data: categories, isLoading: isCategoryLoading } =
    useGetCategoriesInfinite();
  useCategorySocket();


  const category = categories?.pages.flatMap((page) => page.data) ?? [];

  const handleAddEquipment = (equipment: Equipment) => {
    const isSelcted = selectedEquipmentList.some(
      (selectedEq) => selectedEq.id === equipment.id,
    );

    if (isSelcted) {
      setSelectedEquipmentList(
        selectedEquipmentList.filter(
          (selctedEq) => selctedEq.id !== equipment.id,
        ),
      );
    } else {
      setSelectedEquipmentList([...selectedEquipmentList, equipment]);
    }
  };

  const handleResetInput = () => {
    setValue("");
  };

  useEffect(() => {
    if (
      !open ||
      !loadMoreElement ||
      !hasNextPage ||
      isFetching ||
      isFetchNextPageError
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
    loadMoreElement,
    hasNextPage,
    isFetching,
    isFetchNextPageError,
    fetchNextPage,
  ]);

  const equipment = equipmentData?.pages.flatMap((page) => page.data) ?? [];

  const handleSelectedCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const findEquipmentContent = (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <div className="relative">
        <Search className="text-muted-foreground absolute top-2.5 left-3 size-4" />
        <Input
          placeholder="ค้นหาอุปกรณ์"
          value={value ?? ""}
          onChange={(e) => setValue(e.target.value)}
          className="pl-9 placeholder:text-xs"
        />
        {value && (
          <X
            onClick={handleResetInput}
            className="text-muted-foreground absolute top-2.5 right-3 size-4 hover:cursor-pointer"
          />
        )}
      </div>
      <div className="flex w-full scrollbar-none gap-2 overflow-x-scroll px-1">
        {isCategoryLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <Skeleton
                key={i}
                className={cn(
                  "h-7 shrink-0 rounded-full",
                  ["w-14", "w-20", "w-16", "w-24", "w-20"][i % 5],
                )}
              />
            ))
          : [{ id: "", title: "ทั้งหมด" }, ...category].map((cate) => (
              <button
                onClick={() => handleSelectedCategory(cate.id)}
                key={cate.id}
                className={cn(
                  "w-auto rounded-full px-4 py-1 text-sm whitespace-nowrap",
                  selectedCategory === cate.id
                    ? "bg-primary text-white"
                    : "text-muted-foreground bg-white",
                )}
              >
                {cate.title}
              </button>
            ))}
      </div>
      <ScrollArea className="h-[400px] flex-none md:min-h-0 md:flex-1">
        <div className="flex flex-col gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-2 border-b pb-5">
                <Skeleton className="size-12 rounded-sm" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))
          ) : equipment && equipment.length > 0 ? (
            <>
              {equipment.map((eq, i) => {
                const isSelected = selectedEquipmentList.some(
                  (oldEq) => oldEq.id === eq.id,
                );
                const isAlreadyInSet = prevEquipment.some(
                  (prev) => prev.id === eq.id,
                );

                return (
                  <div
                    key={i}
                    onClick={() => !isAlreadyInSet && handleAddEquipment(eq)}
                    className={cn(
                      "flex items-center gap-2 border-b pb-5",
                      isAlreadyInSet
                        ? "cursor-not-allowed opacity-50"
                        : "hover:cursor-pointer",
                    )}
                  >
                    <Checkbox
                      checked={isAlreadyInSet || isSelected}
                      disabled={isAlreadyInSet}
                      onCheckedChange={() =>
                        !isAlreadyInSet && handleAddEquipment(eq)
                      }
                    />
                    <div
                      className={cn(
                        "relative size-12 rounded-sm border",
                        isSelected || isAlreadyInSet
                          ? "border-primary"
                          : "border",
                      )}
                    >
                      <CustomImage
                        fill
                        src={getPublicUrl(eq.mainImage)}
                        alt="equipment"
                        className="object-contain"
                      />
                    </div>
                    <div className="flex flex-col justify-center">
                      <span
                        className={cn(
                          "text-sm font-medium",
                          isSelected || isAlreadyInSet
                            ? "text-primary"
                            : "text-black",
                        )}
                      >
                        {eq.title}
                        {isAlreadyInSet && (
                          <span className="text-muted-foreground ml-1 text-xs">
                            (มีในเซ็ตแล้ว)
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
              {isFetchingNextPage && (
                <div role="status" className="flex gap-2 border-b pb-5">
                  <span className="sr-only">กำลังโหลดอุปกรณ์เพิ่มเติม</span>
                  <Skeleton className="size-15 rounded-sm" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-1 items-center justify-center">
              <p className="text-muted-foreground text-center text-sm">
                ไม่พบอุปกรณ์
              </p>
            </div>
          )}
        </div>
        {isFetchNextPageError && (
          <div role="alert" className={cn("space-y-3 py-4 text-center")}>
            <p className={cn("text-destructive text-sm")}>
              โหลดอุปกรณ์เพิ่มเติมไม่สำเร็จ
            </p>
            <Button
              variant="outline"
              disabled={isFetching}
              onClick={() => void fetchNextPage({ cancelRefetch: false })}
            >
              ลองใหม่
            </Button>
          </div>
        )}
        {hasNextPage && (
          <div
            ref={setLoadMoreElement}
            aria-hidden="true"
            className={cn("h-1 w-full")}
          />
        )}
      </ScrollArea>
      <Button
        variant="outline"
        onClick={() => {
          onSubmit(selectedEquipmentList);
          setSelectedEquipmentList([]);
          onOpenChange(false);
        }}
      >
        เพิ่มอุปกรณ์ {`(${selectedEquipmentList.length})`}
      </Button>
    </div>
  );

  if (isMobile) {
    return (
      <Modal title="ค้นหาอุปกรณ์" open={open} onOpenChange={onOpenChange}>
        <div className="flex flex-col">{findEquipmentContent}</div>
      </Modal>
    );
  }

  return (
    <div
      className={cn(
        "bg-background absolute top-0 right-0 bottom-0 z-10 flex w-[400px] flex-col gap-4 rounded-lg border p-6 shadow-lg transition-all duration-200",
        open
          ? "pointer-events-auto translate-x-[105%] opacity-100"
          : "pointer-events-none translate-x-[90%] opacity-0",
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-lg leading-none font-semibold">
            ค้นหาอุปกรณ์
          </span>
          <button
            onClick={() => onOpenChange(false)}
            className="ring-offset-background focus:ring-ring absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none"
          >
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>
      </div>

      <Separator />

      {findEquipmentContent}
    </div>
  );
};

export default FindEquipmentModal;
