"use client";

import { useEffect, useRef } from "react";

import { useRequestSocket } from "../hooks/useRequestSocket";
import {
  useGetRequestById,
  useMarkRequestRead,
  useUpdateRequestStatus,
  useUpdateUsageStatus,
} from "@/feature/admin/requests/hooks/useRequest";
import BorrowRequestInfo from "@/components/shared/borrow-request/request-info";
import RequestInfoSkeleton from "@/components/shared/borrow-request/request-info-skeleton";
import { Button } from "@/components/ui/button";
import BreadcrumLink from "@/components/shared/breadcrumb-link";
import AdminEquipmentItems from "./adminEquipmentItems";
import type {
  HandleUpdateStatusDetail,
  RequestUsageUStatus,
} from "@/components/shared/borrow-request/types";
import { toast } from "sonner";

interface RequestWrapperProps {
  id: string;
  canManage: boolean;
  canUpdateRequest: boolean;
}

const RequestWrapper = ({
  id,
  canManage,
  canUpdateRequest,
}: RequestWrapperProps) => {
  const { data: request, isLoading, isError, refetch } = useGetRequestById(id);
  useRequestSocket();
  const { mutate: markRead } = useMarkRequestRead();
  const markedRequest = useRef<string | null>(null);
  const isRead = request?.request?.isRead;
  useEffect(() => {
    if (!canUpdateRequest || isRead !== false || markedRequest.current === id)
      return;
    markedRequest.current = id;
    markRead(id);
  }, [id, isRead, markRead, canUpdateRequest]);
  const updateStatus = useUpdateRequestStatus();
  const updateUsageStatus = useUpdateUsageStatus();

  const handleUsage = async ({
    action,
    type,
  }: Omit<RequestUsageUStatus, "id">) => {
    try {
      await updateUsageStatus.mutateAsync({ id, action, type });
      const isEquipment = type === "equipment";
      toast.success(
        action === "start"
          ? isEquipment
            ? "บันทึกรับอุปกรณ์ไปใช้แล้ว"
            : "เริ่มใช้ห้องแล้ว"
          : isEquipment
            ? "รับคืนอุปกรณ์แล้ว"
            : "ใช้ห้องเสร็จแล้ว",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถเปลี่ยนสถานะคำขอได้",
      );
    }
  };
  const handleUpdateStatus: HandleUpdateStatusDetail = async (action) => {
    try {
      await updateStatus.mutateAsync({ id, ...action });
      toast.success(
        action.status === "approved"
          ? "อนุมัติคำขอเรียบร้อยแล้ว"
          : "ปฏิเสธคำขอเรียบร้อยแล้ว",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถเปลี่ยนสถานะคำขอได้",
      );
      throw error;
    }
  };

  if (isLoading) return <RequestInfoSkeleton />;

  if (isError) {
    return (
      <div role="alert" className="space-y-4 p-10 text-center">
        <p>ไม่สามารถโหลดรายละเอียดคำขอได้</p>
        <Button variant="outline" onClick={() => void refetch()}>
          ลองใหม่
        </Button>
      </div>
    );
  }

  if (!request?.request) {
    return (
      <div className="text-muted-foreground p-10 text-center">
        ไม่พบข้อมูลคำขอ
      </div>
    );
  }

  const breadcrumb = [
    {
      label: "คำขอทั้งหมด",
      href: "/admin/requests",
    },
  ];

  const equipmentStatus = request.equipmentDetail?.status;
  const isStarting = equipmentStatus === "approved";
  const canReturn =
    equipmentStatus === "picked_up" || equipmentStatus === "overDue";
  const isBusy = updateStatus.isPending || updateUsageStatus.isPending;
  const equipmentActions =
    isStarting || canReturn ? (
      <Button
        size="lg"
        className="w-full"
        disabled={isBusy}
        onClick={async () => {
          await handleUsage({
            type: "equipment",
            action: isStarting ? "start" : "complete",
          });
        }}
      >
        {updateUsageStatus.isPending
          ? "กำลังบันทึก..."
          : isStarting
            ? "รับอุปกรณ์ไปใช้"
            : "รับคืนอุปกรณ์"}
      </Button>
    ) : undefined;

  const labStatus = request.labDetail?.status;
  const canStartLab = labStatus === "approved";
  const canCompleteLab = labStatus === "used";
  const laboratoryActions =
    canStartLab || canCompleteLab ? (
      <Button
        size="lg"
        className="w-full"
        disabled={isBusy}
        onClick={async () => {
          await handleUsage({
            type: "laboratory",
            action: canStartLab ? "start" : "complete",
          });
        }}
      >
        {updateUsageStatus.isPending
          ? "กำลังบันทึก..."
          : canStartLab
            ? "เริ่มใช้ห้อง"
            : "ใช้ห้องเสร็จ"}
      </Button>
    ) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumLink items={breadcrumb} page={request.request.requestCode} />
      <BorrowRequestInfo
        data={request}
        handleUpdateStatusDetail={
          canUpdateRequest ? handleUpdateStatus : undefined
        }
        isUpdating={isBusy}
        equipmentActions={canUpdateRequest ? equipmentActions : undefined}
        laboratoryActions={canUpdateRequest ? laboratoryActions : undefined}
        equipmentItem={
          <AdminEquipmentItems
            requestId={id}
            detailStatus={equipmentStatus}
            canEdit={
              canManage &&
              !isBusy &&
              (equipmentStatus === "pending_staff" ||
                equipmentStatus === "approved")
            }
            detail={request.equipmentDetail?.equipmentEntity ?? []}
          />
        }
      />
    </div>
  );
};

export default RequestWrapper;
