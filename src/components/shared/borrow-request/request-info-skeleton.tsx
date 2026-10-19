import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

const RequestInfoSkeleton = () => (
  <div role="status" aria-busy="true" className="space-y-6">
    <span className="sr-only">กำลังโหลดข้อมูลคำขอยืม</span>
    <div aria-hidden="true" className="flex flex-col gap-2">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-9 w-64 max-w-full" />
      <Skeleton className="h-4 w-48" />
    </div>
    <Separator className="-mx-5 block w-[calc(100%+2.5rem)] md:hidden" />
    <div
      aria-hidden="true"
      className="flex flex-col gap-8 lg:flex-row lg:gap-10"
    >
      <div className="flex shrink-0 flex-col gap-5 lg:w-56 lg:gap-10">
        <div className="flex h-12 items-center">
          <Skeleton className="h-8 w-36" />
        </div>
        <div className="grid grid-cols-3 gap-5 md:flex md:flex-col md:gap-2.5">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="flex min-w-0 flex-col gap-2.5">
              <Skeleton className="h-4 w-20 max-w-full" />
              <Skeleton className="h-5 w-36 max-w-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-5">
        <div className="flex h-12 items-center gap-5 border-b">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-6 w-36" />
        </div>
        <div className="flex flex-wrap gap-5">
          {[0, 1].map((index) => (
            <div key={index} className="space-y-2.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-40" />
            </div>
          ))}
        </div>
        {[0, 1].map((index) => (
          <div key={index} className="space-y-2.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        ))}
        <Skeleton className="h-8 w-28" />
        <div className="space-y-6 pt-5">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="space-y-3 border-b pb-3">
              <div className="flex items-center gap-5">
                <Skeleton className="h-5 w-3 shrink-0" />
                <Skeleton className="size-12 shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-5 w-48 max-w-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-5 w-12 shrink-0" />
              </div>
              <Skeleton className="ml-8 h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default RequestInfoSkeleton;
