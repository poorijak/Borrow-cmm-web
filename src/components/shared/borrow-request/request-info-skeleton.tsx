import { Skeleton } from "@/components/ui/skeleton";

export default function BorrowRequestInfoSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-6">
      <span className="sr-only">กำลังโหลดรายละเอียดคำขอ</span>
      <div aria-hidden="true" className="space-y-3">
        <Skeleton className="h-7 w-24 rounded-full motion-reduce:animate-none" />
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-52 max-w-full motion-reduce:animate-none" />
          <Skeleton className="h-5 w-16 shrink-0 motion-reduce:animate-none" />
        </div>
        <Skeleton className="h-5 w-60 max-w-full motion-reduce:animate-none" />
      </div>
      <div
        aria-hidden="true"
        className="relative flex flex-col gap-8 lg:flex-row lg:gap-10"
      >
        <div className="border-border pointer-events-none absolute inset-x-0 top-12 hidden border-t lg:block" />
        <div className="flex shrink-0 flex-col gap-5 lg:w-48 lg:gap-10">
          <div className="flex h-12 items-center lg:items-end">
            <Skeleton className="relative h-8 w-40 motion-reduce:animate-none lg:translate-y-1/2" />
          </div>
          <div className="grid grid-cols-2 gap-5 md:flex md:flex-col md:gap-2.5">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="space-y-2.5">
                <Skeleton className="h-4 w-20 motion-reduce:animate-none" />
                <Skeleton className="h-5 w-36 max-w-full motion-reduce:animate-none" />
              </div>
            ))}
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-6">
          <div className="border-border flex h-12 items-center gap-6 border-b lg:border-0">
            <Skeleton className="h-5 w-28 motion-reduce:animate-none" />
            <Skeleton className="h-5 w-36 motion-reduce:animate-none" />
          </div>
          <div className="flex gap-8">
            <div className="space-y-2">
              <Skeleton className="h-4 w-16 motion-reduce:animate-none" />
              <Skeleton className="h-5 w-24 motion-reduce:animate-none" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 motion-reduce:animate-none" />
              <Skeleton className="h-5 w-32 motion-reduce:animate-none" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-36 motion-reduce:animate-none" />
            <Skeleton className="h-5 w-full motion-reduce:animate-none" />
            <Skeleton className="h-5 w-2/3 motion-reduce:animate-none" />
          </div>
          <Skeleton className="h-8 w-24 motion-reduce:animate-none" />
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="border-border flex items-center gap-4 border-b pb-5"
            >
              <Skeleton className="size-16 shrink-0 motion-reduce:animate-none" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-20 motion-reduce:animate-none" />
                <Skeleton className="h-5 w-40 max-w-full motion-reduce:animate-none" />
                <Skeleton className="h-4 w-24 motion-reduce:animate-none" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
