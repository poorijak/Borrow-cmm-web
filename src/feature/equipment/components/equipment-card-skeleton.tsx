import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export default function EquipmentCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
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
  );
}
