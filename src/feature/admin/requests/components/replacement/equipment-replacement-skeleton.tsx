import { Skeleton } from "@/components/ui/skeleton";

interface EquipmentReplacementSkeletonProps {
  showTags?: boolean;
}

export default function EquipmentReplacementSkeleton({
  showTags = false,
}: EquipmentReplacementSkeletonProps) {
  return (
    <div aria-hidden="true" className="border-border border-b py-2.5">
      <div className="flex w-full items-center gap-3 sm:gap-5">
        <Skeleton className="h-4 w-4 shrink-0" />
        <Skeleton className="size-12 shrink-0 rounded-sm md:size-15" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4 max-w-48" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="size-5 shrink-0 rounded-sm" />
      </div>
      {showTags && (
        <div className="divide-border divide-y pl-7">
          {[1, 2, 3].map((id) => (
            <div key={id} className="flex flex-col gap-2 py-3">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-4 w-32 max-w-full" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
