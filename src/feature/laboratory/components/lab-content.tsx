"use client";

import { LaboratorySortType } from "@/common/types";
import { User } from "@/feature/users/types";
import React, { useState } from "react";
import type { Laboratory } from "../types";
import LaboratoryAvailabilitySheet from "./laboratory-availability-sheet";
import { useGetLaboratory } from "../hooks/useLaboratory";
import Image from "@/components/custom/image";
import { cn, getPublicUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLaboratorySocket } from "@/feature/admin/laboratory/hooks/useLaboratorySocket";
import { Separator } from "@/components/ui/separator";

interface LabContentProps {
  bookingDate?: string;
  slot?: LaboratorySortType;
  user: User | null;
}

const LabContent = ({ bookingDate, slot, user }: LabContentProps) => {
  const { data } = useGetLaboratory(bookingDate, slot);
  const [selectedLab, setSelectedLab] = useState<
    (Laboratory & { month: string }) | null
  >(null);
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  useLaboratorySocket();

  const handleOpenAvailability = (lab: Laboratory) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(new Date());
    const year = parts.find((part) => part.type === "year")!.value;
    const month = parts.find((part) => part.type === "month")!.value;
    setSelectedLab({ ...lab, month: `${year}-${month}` });
    setAvailabilityOpen(true);
  };

  return (
    <div>
      <Separator className="my-5" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {data && data.length > 0
          ? data?.map((lab) => {
              const isInactive = lab.status === "inactive";
              const isDisabled = isInactive;

              return (
                <div
                  key={lab.id}
                  className="border-border col-span-1 space-y-5 rounded-md border"
                >
                  <div className="relative h-52 min-w-full md:h-[400px]">
                    <Image
                      src={getPublicUrl(lab.image)}
                      fill
                      alt="lab preview"
                      className={cn(
                        "rounded-t-md object-cover",
                        isDisabled && "grayscale-80",
                      )}
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-col gap-3 px-3 pb-5">
                    <div>
                      <h3 className="text-lg font-bold">{lab.labCode}</h3>
                      <label className="text-muted-foreground line-clamp-1 text-sm">
                        {lab.name}
                      </label>
                    </div>
                    <Button
                      className="rounded-sm"
                      onClick={() => handleOpenAvailability(lab)}
                      disabled={isDisabled}
                    >
                      {isInactive ? "ปิดปรับปรุง" : "เลือกวันและเวลา"}
                    </Button>
                  </div>
                </div>
              );
            })
          : Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="border-border col-span-1 space-y-5 rounded-md border"
              >
                <Skeleton className="h-52 min-w-full rounded-t-md rounded-b-none md:h-[400px]" />
                <div className="flex flex-col gap-3 px-3 pb-5">
                  <div>
                    <Skeleton className="mb-2 h-6 w-24" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                  <Skeleton className="h-9 w-full rounded-sm" />
                </div>
              </div>
            ))}
      </div>
      {selectedLab && (
        <LaboratoryAvailabilitySheet
          key={`${selectedLab.id}-${selectedLab.month}`}
          laboratory={selectedLab}
          open={availabilityOpen}
          onOpenChange={setAvailabilityOpen}
        />
      )}
    </div>
  );
};

export default LabContent;
