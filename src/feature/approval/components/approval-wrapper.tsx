"use client";

import React, { useState } from "react";
import { useGetRequest } from "../hooks/useApproval";
import { AxiosError } from "axios";
import ForbiddenErrorPage from "@/components/error/components/403-error";
import NotFoundErrorPage from "@/components/error/components/404-error";
import Loading from "@/components/shared/loading";
import BorrowRequestInfo from "@/components/shared/borrow-request/request-info";
import { Button } from "@/components/ui/button";
import { Check, XCircle } from "lucide-react";
import { ApproveRequest } from "@/common/types";

interface ApprovalWrapperProps {
  token: string;
}

const ApprovalWrapper = ({ token }: ApprovalWrapperProps) => {
  const { data, isLoading, error } = useGetRequest(token);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<
    "equipment" | "laboratory"
  >();
  const [selectedStatus, setSelectedStatus] = useState<ApproveRequest>();

  const handleSelectAction = (
    type: "equipment" | "laboratory",
    status: ApproveRequest,
  ) => {
    setSelectedType(type);
    setSelectedStatus(status);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[65vh] w-full items-center justify-center">
        <Loading />
      </div>
    );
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

  const isEquipmentPending = data.equipmentDetail?.status === "pending_teacher";
  const isLabPending = data.labDetail?.status === "pending_teacher";

  return <BorrowRequestInfo data={data} />;
};

export default ApprovalWrapper;
