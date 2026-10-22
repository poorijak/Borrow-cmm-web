"use client";

import React from "react";
import { useApprovalSocket } from "../hooks/useApprovalSocket";
import { useGetRequest, useUpdateRequest } from "../hooks/useApproval";
import { AxiosError } from "axios";
import ForbiddenErrorPage from "@/components/error/components/403-error";
import NotFoundErrorPage from "@/components/error/components/404-error";
import RequestInfoSkeleton from "@/components/shared/borrow-request/request-info-skeleton";
import BorrowRequestInfo from "@/components/shared/borrow-request/request-info";
import type { HandleUpdateStatusDetail } from "@/components/shared/borrow-request/types";
import { toast } from "sonner";

interface ApprovalWrapperProps {
  token: string;
}

const ApprovalWrapper = ({ token }: ApprovalWrapperProps) => {
  const { data, isLoading, error } = useGetRequest(token);
  useApprovalSocket();

  const updateRequest = useUpdateRequest();
  const handleUpdateStatusDetail: HandleUpdateStatusDetail = async (action) => {
    try {
      await updateRequest.mutateAsync({ token, ...action });
      toast.success(
        action.status === "approved"
          ? "อนุมัติคำขอเรียบร้อยแล้ว"
          : "ไม่อนุมัติคำขอเรียบร้อยแล้ว",
      );
    } catch (error) {
      if (action.status === "approved")
        toast.error("ไม่สามารถอนุมัติคำขอได้ กรุณาลองใหม่");
      throw error;
    }
  };

  if (isLoading) {
    return <RequestInfoSkeleton />;
  }

  if (error) {
    const axiosError = error as AxiosError;
    const statusCode = axiosError.response?.status;

    if (statusCode === 403) {
      return (
        <div className="flex min-h-[65vh] w-full items-center justify-center">
          <ForbiddenErrorPage />
        </div>
      );
    }

    if (statusCode === 404) {
      return (
        <div className="flex min-h-[65vh] w-full items-center justify-center">
          <NotFoundErrorPage />
        </div>
      );
    }

    return (
      <div className="p-10 text-center text-red-500">
        Error: {axiosError.message || "เกิดข้อผิดพลาดในการโหลดข้อมูล"}
      </div>
    );
  }

  if (!data?.request) {
    return (
      <div className="flex min-h-[65vh] w-full items-center justify-center">
        <NotFoundErrorPage />
      </div>
    );
  }

  return (
    <BorrowRequestInfo
      data={data}
      className="[--request-sticky-top:4rem]"
      handleUpdateStatusDetail={handleUpdateStatusDetail}
      isUpdating={updateRequest.isPending}
    />
  );
};

export default ApprovalWrapper;
