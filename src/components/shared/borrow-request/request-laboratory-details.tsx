import type { HandleUpdateStatusDetail } from "./types";
import RejectRequestModal from "./reject-request-modal";
import React, { useEffect, useRef, useState } from "react";
import Image from "@/components/custom/image";
import { StatusBadge } from "@/components/shared/status-badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { LabDetailApproval } from "@/types";
import { CalendarIcon, Sunrise, Sunset } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { usePathname } from "next/navigation";

interface RequestLaboratoryDetailsProps {
  actions?: React.ReactNode;
  handleUpdateStatusDetail?: HandleUpdateStatusDetail;
  isUpdating?: boolean;
  labDetail: LabDetailApproval | null;
}

const RequestLaboratoryDetails = ({
  handleUpdateStatusDetail,
  isUpdating = false,
  labDetail,
  actions,
}: RequestLaboratoryDetailsProps) => {
  const [rejectOpen, setRejectOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateBounds = () => {
      const { left, width } = container.getBoundingClientRect();
      container.style.setProperty("--actions-left", `${left}px`);
      container.style.setProperty("--actions-width", `${width}px`);
    };

    updateBounds();
    const observer = new ResizeObserver(updateBounds);
    for (
      let element: HTMLElement | null = container;
      element;
      element = element.parentElement
    ) {
      observer.observe(element);
    }
    window.addEventListener("resize", updateBounds);
    window.addEventListener("scroll", updateBounds, true);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateBounds);
      window.removeEventListener("scroll", updateBounds, true);
    };
  }, [labDetail]);

  if (!labDetail) {
    return (
      <p className="text-muted-foreground">ไม่มีข้อมูลการจองห้องปฏิบัติการ</p>
    );
  }

  const canUpdateStatus =
    handleUpdateStatusDetail &&
    ((labDetail.status === "pending_teacher" &&
      pathname.startsWith("/approve/")) ||
      (labDetail.status === "pending_staff" && pathname.startsWith("/admin/")));

  return (
    <div
      ref={containerRef}
      className={`relative flex min-w-0 flex-col gap-5 ${canUpdateStatus || actions ? "pb-10" : ""}`}
    >
      <div className="flex flex-col gap-2.5 md:hidden">
        <h3 className="text-muted-foreground text-sm font-medium">สถานะ</h3>
        <StatusBadge status={labDetail.status} />
      </div>
      <div className="flex gap-5">
        <div className="flex flex-col gap-2.5">
          <h3 className="text-muted-foreground text-sm font-medium">
            ใช้ในรายวิชา
          </h3>
          <p className="text-black">{labDetail.subjectDetail.code}</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <h3 className="text-muted-foreground text-sm font-medium">
            อาจารย์ประจำวิชาที่มอบหมายงาน
          </h3>
          <p>{labDetail.teacherDetail?.name ?? "ไม่พบข้อมูลอาจารย์"}</p>
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        <h3 className="text-muted-foreground text-sm font-medium">
          รายละเอียดการใช้ห้อง
        </h3>
        <p className="break-words whitespace-pre-wrap">
          {labDetail.usageDetails || "-"}
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        <h3 className="text-muted-foreground text-sm font-medium">
          รายชื่อนักศึกษาที่เข้าใช้ห้อง
        </h3>
        <p className="break-words whitespace-pre-wrap">
          {labDetail.memberNames || "-"}
        </p>
      </div>
      <div className="flex flex-col gap-5">
        <div className="border-border relative z-10 w-fit rounded-md border bg-white px-5 py-[3px] lg:translate-y-1/2">
          <span className="text-primary text-[15px] font-bold text-nowrap">
            ห้องปฏิบัติการ
          </span>
        </div>
        <ScrollArea fadeEdges className="h-[400px] pr-4">
          <div className="mb-5 flex flex-col gap-6 pt-5">
            {!labDetail.labBookings?.length && (
              <p className="text-muted-foreground">ไม่มีรายการห้องปฏิบัติการ</p>
            )}
            {(labDetail.labBookings ?? []).map((item, index) => (
              <div key={item.id} className="flex flex-col gap-3">
                <div className="flex min-w-0 items-center gap-5">
                  <p>{index + 1}</p>
                  <div className="relative aspect-square size-12 shrink-0 rounded-sm bg-slate-100">
                    <Image
                      src={item.laboratory.image}
                      alt={item.laboratory.name}
                      fill
                      className="rounded-sm object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-muted-foreground text-xs">
                      {item.laboratory.labCode}
                    </p>
                    <p className="text-sm font-bold md:text-base">
                      {item.laboratory.name}
                    </p>
                  </div>
                </div>
                <div className="ml-8 flex flex-col gap-2 text-xs md:ml-10 md:text-sm">
                  <h3 className="text-muted-foreground font-medium">
                    รายละเอียด
                  </h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="flex items-center gap-2">
                      <CalendarIcon
                        size={15}
                        className="text-muted-foreground shrink-0"
                      />
                      {format(new Date(item.bookingDate), "PPP", {
                        locale: th,
                      })}
                    </p>
                    <p className="flex items-center gap-2">
                      {item.slot === "full_day" ? (
                        <CalendarIcon
                          size={15}
                          className="text-muted-foreground shrink-0"
                        />
                      ) : item.slot === "afternoon" ? (
                        <Sunset
                          size={15}
                          className="text-muted-foreground shrink-0"
                        />
                      ) : (
                        <Sunrise
                          size={15}
                          className="text-muted-foreground shrink-0"
                        />
                      )}
                      {item.slot === "full_day"
                        ? "ทั้งวัน"
                        : item.slot === "afternoon"
                          ? "ช่วงบ่าย"
                          : "ช่วงเช้า"}
                    </p>
                  </div>
                </div>
                <Separator />
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
      {(canUpdateStatus || actions) && (
        <div className="fixed bottom-5 left-0 z-50 flex w-full gap-2.5 px-4 lg:left-[var(--actions-left)] lg:w-[var(--actions-width)]">
          {canUpdateStatus ? (
            <>
              <Button
                variant="outline"
                disabled={isUpdating}
                onClick={() => setRejectOpen(true)}
                size="lg"
                className="w-4/12 shrink-0"
                icon={
                  <Icon
                    className="text-red-500"
                    icon="ant-design:close-outlined"
                  />
                }
              >
                <span className="font-medium text-red-500">ไม่อนุมัติ</span>
              </Button>
              <Button
                disabled={isUpdating}
                onClick={async () => {
                  try {
                    await handleUpdateStatusDetail({
                      type: "laboratory",
                      status: "approved",
                    });
                  } catch {
                    // ApprovalWrapper displays the error toast.
                  }
                }}
                icon={<Icon className="text-2xl" icon="andrsrxn:check-badge" />}
                size="lg"
                className="min-w-0 flex-1"
              >
                อนุมัติการจองห้องปฏิบัติการ
              </Button>
            </>
          ) : (
            actions
          )}
        </div>
      )}
      {canUpdateStatus && (
        <RejectRequestModal
          open={rejectOpen}
          onOpenChange={setRejectOpen}
          onReject={(remark) =>
            handleUpdateStatusDetail({
              type: "laboratory",
              status: "rejected",
              remark,
            })
          }
          isPending={isUpdating}
          type="laboratory"
        />
      )}
    </div>
  );
};

export default RequestLaboratoryDetails;
