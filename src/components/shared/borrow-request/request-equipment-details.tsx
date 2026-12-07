import type { HandleUpdateStatusDetail } from "./types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StatusBadge } from "@/components/shared/status-badge";
import { EquipmentDetailApproval } from "@/types";
import React, { useEffect, useRef, useState } from "react";
import Image from "@/components/custom/image";
import { Separator } from "@/components/ui/separator";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import RejectRequestModal from "./reject-request-modal";
import { usePathname } from "next/navigation";

interface RequestEquipmentDetailsProps {
  actions?: React.ReactNode;
  handleUpdateStatusDetail?: HandleUpdateStatusDetail;
  isUpdating?: boolean;
  equipmentDetail: EquipmentDetailApproval | null;
  equipmentItem?: React.ReactNode;
}

const RequestEquipmentDetails = ({
  handleUpdateStatusDetail,
  isUpdating = false,
  equipmentDetail,
  equipmentItem,
  actions,
}: RequestEquipmentDetailsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const pathName = usePathname();

  const isApprovePage = pathName.includes("/approve");
  const isAdminPage = pathName.includes("/admin");

  console.log(isAdminPage, isApprovePage);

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
  }, []);

  const canUpdateStatus =
    handleUpdateStatusDetail &&
    ((equipmentDetail?.status === "pending_teacher" && isApprovePage) ||
      (equipmentDetail?.status === "pending_staff" && isAdminPage));

  return (
    <div
      ref={containerRef}
      className={`relative min-w-0 ${canUpdateStatus || actions ? "pb-10" : ""}`}
    >
      <div className="flex flex-col gap-5">
        {equipmentDetail && (
          <div className="flex flex-col gap-2.5 md:hidden">
            <h3 className="text-muted-foreground text-sm font-medium">สถานะ</h3>
            <StatusBadge status={equipmentDetail.status} />
          </div>
        )}
        <div className="flex flex-row gap-5">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-muted-foreground text-sm font-medium">
              ใช้ในรายวิชา
            </h3>
            <p className="text-black">{equipmentDetail?.subjectDetail.code}</p>
          </div>
          <div className="flex flex-col gap-2.5">
            <h3 className="text-muted-foreground text-sm font-medium">
              อาจารย์ที่รับผิดชอบ
            </h3>
            <p>
              {equipmentDetail?.teacherDetail?.name ?? "ไม่พบข้อมูลอาจารย์"}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <h3 className="text-muted-foreground text-sm font-medium">
            เพื่อยืมอุปกรณ์ใช้สำหรับ
          </h3>
          <p>{equipmentDetail?.purpose}</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <h3 className="text-muted-foreground text-sm font-medium">
            ถ้าไม่มีในรายการโปรดระบุ
          </h3>
          <p>{equipmentDetail?.additionalItems || "-"}</p>
        </div>
        <div className="flex flex-col gap-5">
          <div className="border-border relative z-10 w-fit rounded-md border bg-white px-5 py-[3px] lg:translate-y-1/2">
            <span className="text-primary text-[15px] font-bold text-nowrap">
              อุปกรณ์
            </span>
          </div>

          {equipmentItem !== undefined ? (
            equipmentItem
          ) : (
            <ScrollArea fadeEdges className="h-[400px] pr-4">
              <div className="mb-5 flex flex-col gap-6 pt-5">
                {!equipmentDetail?.equipmentEntity?.length && (
                  <p className="text-muted-foreground">ไม่มีรายการอุปกรณ์</p>
                )}
                {(equipmentDetail?.equipmentEntity ?? []).map((item, index) => {
                  const equipment =
                    item.type === "set" ? item.equipmentSet : item.equipment;
                  const dateLabel =
                    item.borrowDate && item.returnDate
                      ? item.borrowDate === item.returnDate
                        ? format(new Date(item.borrowDate), "PPP", {
                            locale: th,
                          })
                        : `${format(new Date(item.borrowDate), "d MMMM", { locale: th })} - ${format(new Date(item.returnDate), "PPP", { locale: th })}`
                      : "-";

                  return (
                    <div
                      key={`${item.type}-${item.id}`}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-5">
                          <p>{index + 1}</p>
                          <div className="relative aspect-square size-12 shrink-0 rounded-sm bg-slate-100">
                            <Image
                              src={equipment.mainImage}
                              alt={equipment.title}
                              fill
                              className="rounded-sm object-cover"
                            />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-bold md:text-base">
                              {equipment.title}
                              {item.type === "set" && (
                                <span className="text-muted-foreground ml-1 text-xs">
                                  (ชุด)
                                </span>
                              )}
                            </p>
                            {item.type === "set" ? (
                              <p className="text-muted-foreground text-xs">
                                {item.equipmentSet.equipmentSetItems?.length ??
                                  0}{" "}
                                รายการในชุด
                              </p>
                            ) : (
                              <p className="text-sm">
                                คงเหลือ{" "}
                                <span className="text-primary">
                                  {item.equipment.totalStock ?? 0}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="mr-10 shrink-0">
                          {item.quantity} {item.type === "set" ? "ชุด" : "ชิ้น"}
                        </p>
                      </div>
                      <div className="ml-8 flex flex-col gap-2 text-xs md:ml-10 md:text-sm">
                        <h3 className="text-muted-foreground font-medium">
                          รายละเอียด
                        </h3>
                        <p className="flex items-center gap-2">
                          <CalendarIcon
                            size={15}
                            className="text-muted-foreground shrink-0"
                          />
                          {dateLabel}
                        </p>
                      </div>
                      <Separator />
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>

      {(canUpdateStatus || actions) && (
        <div className="fixed bottom-5 left-0 z-50 flex w-full gap-2.5 px-4 lg:left-[var(--actions-left)] lg:w-[var(--actions-width)]">
          {canUpdateStatus ? (
            <>
              <Button
                variant="outline"
                disabled={isUpdating}
                onClick={() => {
                  setRejectOpen(true);
                }}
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
                      type: "equipment",
                      status: "approved",
                    });
                  } catch {}
                }}
                icon={<Icon className="text-2xl" icon="andrsrxn:check-badge" />}
                size="lg"
                className="min-w-0 flex-1"
              >
                อนุมัติการยืมอุปกรณ์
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
              type: "equipment",
              status: "rejected",
              remark,
            })
          }
          isPending={isUpdating}
          type="equipment"
        />
      )}
    </div>
  );
};

export default RequestEquipmentDetails;
