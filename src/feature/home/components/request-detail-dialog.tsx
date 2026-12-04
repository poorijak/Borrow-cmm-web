"use client";

import { useRequestSocket } from "@/feature/admin/requests/hooks/useRequestSocket";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useRequestDetail } from "../hooks/useMyRequest";
import BorrowRequestInfoSkeleton from "@/components/shared/borrow-request/request-info-skeleton";
import BorrowRequestInfo from "@/components/shared/borrow-request/request-info";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";

interface RequestDetailDialogProps {
  requestId: string | null;
  onClose: () => void;
}

export default function RequestDetailDialog({
  requestId,
  onClose,
}: RequestDetailDialogProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { data, isPending, isError, refetch } = useRequestDetail(requestId);
  useRequestSocket();

  const onOpenChange = (open: boolean) => {
    if (!open) onClose();
  };
  const content = isPending ? (
    <BorrowRequestInfoSkeleton />
  ) : isError ? (
    <div role="alert" className="space-y-4 p-8 text-center">
      <p>ไม่สามารถโหลดรายละเอียดคำขอได้</p>
      <Button variant="outline" onClick={() => void refetch()}>
        ลองใหม่
      </Button>
    </div>
  ) : data ? (
    <BorrowRequestInfo
      data={data}
      className={isDesktop ? "[--request-inset:1.5rem]" : undefined}
    />
  ) : null;

  if (isDesktop) {
    return (
      <Dialog open={!!requestId} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto bg-white sm:max-w-[min(90vw,80rem)]">
          <DialogTitle className="sr-only">รายละเอียดคำขอ</DialogTitle>
          <DialogDescription className="sr-only">
            ข้อมูลผู้ยืมและรายการในคำขอที่เลือก
          </DialogDescription>
          {content}
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <Drawer open={!!requestId} onOpenChange={onOpenChange}>
      <DrawerContent className="bg-white">
        <div className="flex items-center justify-between gap-4 px-5 pb-3">
          <DrawerTitle className="font-semibold">รายละเอียดคำขอ</DrawerTitle>
          <DrawerClose asChild>
            <Button variant="outline" size="sm">
              ปิด
            </Button>
          </DrawerClose>
        </div>
        <DrawerDescription className="sr-only">
          ข้อมูลผู้ยืมและรายการในคำขอที่เลือก
        </DrawerDescription>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {content}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
