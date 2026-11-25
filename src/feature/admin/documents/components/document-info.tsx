"use client";
import { useMemo } from "react";
import { CopyIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import RequestInfoSkeleton from "@/components/shared/borrow-request/request-info-skeleton";
import { cn } from "@/lib/utils";
import { useDocument, useDocumentFile } from "../hooks/use-documents";
import { useDocumentsSocket } from "../hooks/use-documents-socket";
import { DOCUMENT_TYPES, EMBEDDING_MODELS } from "../types";
import { isAxiosError } from "axios";
import PdfPreviewer from "@/components/shared/PdfPreviewer";

export default function DocumentInfo({ id }: { id: string }) {
  useDocumentsSocket();
  const document = useDocument(id);
  const pdf = useDocumentFile(id);
  const documentFile = useMemo(
    () =>
      pdf.data
        ? new File([pdf.data], "document.pdf", { type: "application/pdf" })
        : undefined,
    [pdf.data],
  );

  if (document.isPending) return <RequestInfoSkeleton />;
  if (document.isError) {
    if (
      isAxiosError(document.error) &&
      document.error.response?.status === 404
    ) {
      return (
        <div className="text-muted-foreground p-8 text-center">
          ไม่พบข้อมูลเอกสาร
        </div>
      );
    }
    return (
      <div role="alert" className="space-y-4 p-10 text-center">
        <p>ไม่สามารถโหลดรายละเอียดเอกสารได้</p>
        <Button variant="outline" onClick={() => document.refetch()}>
          ลองใหม่
        </Button>
      </div>
    );
  }

  const data = document.data;
  const formatDate = (value: string) => new Date(value).toLocaleString("th-TH");
  const details = [
    { label: "ชื่อไฟล์", value: data.originalFilename },
    { label: "ประเภทเอกสาร", value: DOCUMENT_TYPES[data.documentType] },
    { label: "โมเดล Embedding", value: EMBEDDING_MODELS[data.embeddingModel] },
    ...(data.equipment
      ? [
          {
            label: "อุปกรณ์",
            value: data.equipment?.title ?? "ไม่ได้ผูกอุปกรณ์",
          },
        ]
      : []),
    ...(data.laboratory
      ? [
          {
            label: "ห้องปฏิบัติการ",
            value: data.laboratory?.name ?? "ไม่ได้ผูกห้อง",
          },
        ]
      : []),
    {
      label: "ขนาดไฟล์",
      value:
        BigInt(data.sizeBytes) >= 1_000_000
          ? `${(parseInt(data.sizeBytes) / (1024 * 1024)).toFixed(2)} MB`
          : `${(parseInt(data.sizeBytes) / 1024).toFixed(2)} MB`,
    },
    { label: "จำนวนหน้า", value: data.pageCount ?? "ยังไม่ระบุ" },
    { label: "แก้ไขล่าสุด", value: formatDate(data.updatedAt) },
  ];
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.title);
      toast.success("คัดลอกสำเร็จ");
    } catch {
      toast.error("คัดลอกไม่สำเร็จ กรุณาลองใหม่");
    }
  };

  return (
    <div className={cn("space-y-6 [--request-inset:1.25rem]")}>
      <div
        className={cn(
          "sticky top-0 z-20 -mx-5 flex w-[calc(100%_+_2.5rem)] flex-col gap-2 bg-white px-5 pb-2 before:pointer-events-none before:absolute before:inset-x-0 before:-top-[2px] before:h-[2px] before:bg-white before:content-[''] md:relative md:top-auto md:z-auto md:mx-0 md:w-full md:px-0 md:before:hidden",
          "relative top-auto z-auto before:hidden",
        )}
      >
        <StatusBadge status={data.status} />
        <h1 className="flex items-center gap-3 text-3xl font-semibold">
          {data.title}{" "}
          <span
            onClick={handleCopy}
            className="flex cursor-pointer items-center gap-1"
          >
            <CopyIcon size={15} className="text-muted-foreground" />
            <p className="text-muted-foreground text-base font-medium">
              คัดลอก
            </p>
          </span>
        </h1>
        <p className="text-muted-foreground text-sm">
          สร้างเมื่อ : {formatDate(data.createdAt)}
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
                  รายละเอียดเอกสาร
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-5 md:flex md:flex-col md:gap-2.5">
              {details.map((detail) => (
                <div key={detail.label} className="flex flex-col gap-2.5">
                  <h3 className="text-muted-foreground text-sm font-medium">
                    {detail.label}
                  </h3>
                  <p>{detail.value}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-20 flex h-[80dvh] w-full min-w-0">
            {pdf.isPending ? (
              <div
                role="status"
                className="flex h-full w-full flex-col gap-4"
              >
                <span className="sr-only">กำลังโหลด PDF...</span>
                <Skeleton className="h-12 w-full shrink-0 motion-reduce:animate-none" />
                <Skeleton className="w-full flex-1 motion-reduce:animate-none" />
              </div>
            ) : pdf.isError ? (
              <div role="alert" className="space-y-3">
                <p>ไม่สามารถโหลด PDF ได้</p>
                <Button variant="outline" onClick={() => pdf.refetch()}>
                  ลองใหม่
                </Button>
              </div>
            ) : documentFile ? (
              <PdfPreviewer file={documentFile} />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
