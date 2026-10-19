import { ScrollArea } from "@/components/ui/scroll-area";
import { EquipmentDetailApproval } from "@/types";
import React from "react";
import Image from "@/components/custom/image";
import { Separator } from "@/components/ui/separator";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";

interface RequestEquipmentDetailsProps {
  equipmentDetail: EquipmentDetailApproval | null;
}

const RequestEquipmentDetails = ({
  equipmentDetail,
}: RequestEquipmentDetailsProps) => {
  return (
    <div className="flex flex-col gap-5">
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
          <p>{equipmentDetail?.teacherDetail?.name ?? "ไม่พบข้อมูลอาจารย์"}</p>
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
        <p>{equipmentDetail?.additionalItems}</p>
      </div>
      <div className="flex flex-col gap-5">
        <div className="border-border relative z-10 w-fit rounded-md border bg-white px-5 py-[3px] lg:translate-y-1/2">
          <span className="text-primary text-[15px] font-bold text-nowrap">
            อุปกรณ์
          </span>
        </div>

        <ScrollArea className="h-[400px] pr-4">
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
                    ? format(new Date(item.borrowDate), "PPP", { locale: th })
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
                            {item.equipmentSet.equipmentSetItems?.length ?? 0}{" "}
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
                      {item.itemCount} {item.type === "set" ? "ชุด" : "ชิ้น"}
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
      </div>
    </div>
  );
};

export default RequestEquipmentDetails;
