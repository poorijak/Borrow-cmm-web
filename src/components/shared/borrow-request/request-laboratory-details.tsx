import React from "react";
import Image from "@/components/custom/image";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { LabDetailApproval } from "@/types";
import { CalendarIcon, Sunrise, Sunset } from "lucide-react";

interface RequestLaboratoryDetailsProps {
  labDetail: LabDetailApproval | null;
}

const RequestLaboratoryDetails = ({
  labDetail,
}: RequestLaboratoryDetailsProps) => {
  if (!labDetail) {
    return (
      <p className="text-muted-foreground">ไม่มีข้อมูลการจองห้องปฏิบัติการ</p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-5 sm:flex-row">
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
        <ScrollArea className="h-[400px] pr-4">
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
                      {item.bookingDate}
                    </p>
                    <p className="flex items-center gap-2">
                      {item.slot === "afternoon" ? (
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
                      {item.slot === "afternoon" ? "ช่วงบ่าย" : "ช่วงเช้า"}
                    </p>
                  </div>
                </div>
                <Separator />
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default RequestLaboratoryDetails;
