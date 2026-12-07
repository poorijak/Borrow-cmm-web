"use client";

import React, { useState } from "react";
import type { requestBorrowType } from "@/types";
import type { EquipmentStatus, LabStatus } from "@/feature/checkout/types";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StatusBadge } from "@/components/shared/status-badge";
import Image from "@/components/custom/image";
import { getPublicUrl, cn } from "@/lib/utils";
import { Icon } from "@iconify/react";
import { CopyIcon } from "@phosphor-icons/react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import PreviewImageModal from "@/components/shared/preview-image-modal";
import { toast } from "sonner";
import { Check } from "lucide-react";
import RequestEquipmentDetails from "./request-equipment-details";
import RequestLaboratoryDetails from "./request-laboratory-details";

import type { HandleUpdateStatusDetail } from "./types";

export interface TabItem {
  name: string;
  value: string;
  key?: string;
  href?: string;
  status: EquipmentStatus | LabStatus;
}

export interface BorrowRequestInfoProps {
  equipmentActions?: React.ReactNode;
  laboratoryActions?: React.ReactNode;
  handleUpdateStatusDetail?: HandleUpdateStatusDetail;
  isUpdating?: boolean;
  data?: requestBorrowType;
  borrowRequest?: requestBorrowType;
  actions?: React.ReactNode;
  className?: string;
  equipmentItem?: React.ReactNode;
}

const BorrowRequestInfo = ({
  handleUpdateStatusDetail,
  isUpdating,
  data,
  borrowRequest,
  actions,
  className,
  equipmentItem,
  equipmentActions,
  laboratoryActions,
}: BorrowRequestInfoProps) => {
  const pathname = usePathname();
  const isAdminRequest = pathname.startsWith("/admin/requests");
  const isApproval = pathname.startsWith("/approve");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewImageKey, setPreviewImageKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const requestData = data || borrowRequest;

  if (!requestData) {
    return (
      <div className="text-muted-foreground p-8 text-center">
        ไม่พบข้อมูลคำขอ
      </div>
    );
  }

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("คัดลอกสำเร็จ");
    } catch (err) {
      setCopied(false);
      toast.error("คัดลอกไม่สำเร็จ กรุณาลองใหม่");
    }
  };

  const reqeustInfo = requestData.request;

  const tabs: TabItem[] = [
    ...(requestData.equipmentDetail
      ? [
          {
            name: "ยืมอุปกรณ์",
            key: "equipment",
            value: "equipment",
            status: requestData.equipmentDetail.status,
          },
        ]
      : []),
    ...(requestData.labDetail
      ? [
          {
            name: "จองห้องปฏิบัติการ",
            key: "laboratory",
            value: "laboratory",
            status: requestData.labDetail.status,
          },
        ]
      : []),
  ];

  return (
    <div className={cn("space-y-6 [--request-inset:1.25rem]", className)}>
      <div
        className={cn(
          "sticky top-0 z-20 -mx-5 flex w-[calc(100%_+_2.5rem)] flex-col gap-2 bg-white px-5 pb-2 before:pointer-events-none before:absolute before:inset-x-0 before:-top-[2px] before:h-[2px] before:bg-white before:content-[''] md:relative md:top-auto md:z-auto md:mx-0 md:w-full md:px-0 md:before:hidden",
          isApproval && "top-16 pt-3",
          isAdminRequest && "relative top-auto z-auto before:hidden",
        )}
      >
        <StatusBadge status={reqeustInfo.status} />
        <h1 className="flex items-center gap-3 text-3xl font-semibold">
          {reqeustInfo.requestCode}{" "}
          <span
            onClick={() => {
              handleCopy(reqeustInfo.requestCode);
            }}
            className="flex cursor-pointer items-center gap-1"
          >
            <CopyIcon size={15} className="text-muted-foreground" />
            <p className="text-muted-foreground text-base font-medium">
              คัดลอก
            </p>
          </span>
        </h1>
        <p className="text-muted-foreground text-sm">
          สร้างเมื่อ : {reqeustInfo.createdAt ?? "11/08/2026 15:13:52"}
        </p>
      </div>

      <Separator className="-mx-5 block w-[calc(100%_+_2.5rem)] md:hidden" />

      <div className="w-full">
        <div className="relative flex flex-col gap-8 lg:flex-row lg:gap-17">
          <Separator className="pointer-events-none absolute top-12 -right-[var(--request-inset)] -left-[var(--request-inset)] hidden w-auto lg:block" />
          <div className="relative flex shrink-0 flex-col gap-5 lg:gap-10">
            <div className="flex h-12 items-center lg:items-end">
              <div className="bg-primary relative z-10 w-fit rounded-md px-5 py-[3px] lg:translate-y-1/2">
                <span className="text-[15px] font-medium text-nowrap text-white">
                  รายละเอียดผู้ยืม
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-5 md:flex md:flex-col md:gap-2.5">
              <div className="flex flex-col gap-2.5">
                <h3 className="text-muted-foreground text-sm font-medium">
                  ชื่อ - นามสกุล
                </h3>
                <p className="text-black">{reqeustInfo.fullName}</p>
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="text-muted-foreground text-sm font-medium">
                  รหัสนักศึกษา
                </h3>
                <p>{reqeustInfo.studentId}</p>
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="text-muted-foreground text-sm font-medium">
                  อีเมล
                </h3>
                <p
                  onClick={() => {
                    handleCopy(reqeustInfo.email);
                  }}
                  className="text-primary truncate underline hover:cursor-pointer"
                >
                  {reqeustInfo.email}
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="text-muted-foreground text-sm font-medium">
                  เบอร์โทรศัพท์
                </h3>
                <p className="text-primary">{reqeustInfo.phone}</p>
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="text-muted-foreground text-sm font-medium">
                  บัตรนักศึกษา
                </h3>
                {reqeustInfo.idCardImage ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewImageKey(reqeustInfo.idCardImage);
                      setIsPreviewOpen(true);
                    }}
                    className="text-primary w-fit cursor-pointer underline"
                  >
                    คลิ๊กเพื่อดู
                  </button>
                ) : (
                  <p>ไม่มีรูปบัตรนักศึกษา</p>
                )}
              </div>
            </div>
          </div>
          <Tabs defaultValue={tabs[0]?.value} className="flex w-full min-w-0">
            <div
              className={cn(
                "sticky top-26 z-20 w-full bg-white md:relative md:top-auto md:z-auto",
                isAdminRequest && "relative top-auto z-auto",
                isApproval && "top-47"
              )}
            >
              <TabsList className="relative z-10 flex h-12 w-fit justify-start rounded-none bg-transparent p-0">
                {tabs.map((tab) => {
                  const content = (
                    <span className="flex items-center gap-2 bg-white">
                      {tab.name}
                      <span className="hidden md:inline-flex">
                        <StatusBadge status={tab.status} />
                      </span>
                    </span>
                  );

                  if (tab.href) {
                    return (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="data-[state=active]:border-b-primary data-[state=active]:text-primary relative flex-none rounded-none border-b-2 border-transparent bg-white px-5 py-3 text-sm font-medium text-slate-500 shadow-none transition-none data-[state=active]:bg-white data-[state=active]:shadow-none dark:data-[state=active]:bg-white"
                        asChild
                      >
                        <Link href={tab.href}>{content}</Link>
                      </TabsTrigger>
                    );
                  }

                  return (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="data-[state=active]:border-b-primary data-[state=active]:text-primary relative flex-none rounded-none border-b-2 border-transparent bg-white px-5 py-3 text-sm font-medium text-slate-500 shadow-none transition-none data-[state=active]:bg-white data-[state=active]:shadow-none dark:data-[state=active]:bg-white"
                    >
                      {content}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
              <Separator className="absolute inset-x-0 bottom-0 lg:hidden" />
            </div>

            <TabsContent value="equipment" className="mt-4">
              <RequestEquipmentDetails
                actions={equipmentActions}
                handleUpdateStatusDetail={handleUpdateStatusDetail}
                isUpdating={isUpdating}
                equipmentDetail={requestData.equipmentDetail}
                equipmentItem={equipmentItem}
              />
            </TabsContent>
            <TabsContent value="laboratory" className="mt-4">
              <RequestLaboratoryDetails
                actions={laboratoryActions}
                handleUpdateStatusDetail={handleUpdateStatusDetail}
                isUpdating={isUpdating}
                labDetail={requestData.labDetail}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <PreviewImageModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        previewImageUrl={previewImageKey}
      />
    </div>
  );
};

export { TabsContent };
export default BorrowRequestInfo;
