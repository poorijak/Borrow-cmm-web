"use client";

import { useRequestSocket } from "../hooks/useRequestSocket";
import { useGetRequestById } from "../hooks/useRequest";
import BorrowRequestInfo from "@/components/shared/borrow-request/request-info";
import RequestInfoSkeleton from "@/components/shared/borrow-request/request-info-skeleton";
import { Button } from "@/components/ui/button";
import BreadcrumLink from "@/components/shared/breadcrumb-link";
import AdminEquipmentItems from "./adminEquipmentItems";

interface RequestWrapperProps {
  id: string;
}

const RequestWrapper = ({ id }: RequestWrapperProps) => {
  const { data: request, isLoading, isError, refetch } = useGetRequestById(id);
  useRequestSocket();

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

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumLink items={breadcrumb} page={request.request.requestCode} />
      <BorrowRequestInfo
        data={request}
        className="[--request-sticky-top:4rem]"
        equipmentItem={
          <AdminEquipmentItems
            detail={request.equipmentDetail?.equipmentEntity ?? []}
          />
        }
      />
    </div>
  );
};

export default RequestWrapper;
