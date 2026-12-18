"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import DataTableContent, { DataTable } from "@/components/shared/data-table";
import Pagination from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import FilterInput from "@/components/shared/filter-input";
import DocumentActions from "./document-actions";
import { useDocumentsSocket } from "../hooks/use-documents-socket";
import { useGetEquipmentsInfinite } from "../../equipment/hooks/useEquipment";
import {
  useDocuments,
  useDocumentProgress,
  useRetryDocument,
} from "../hooks/use-documents";
import {
  DOCUMENT_TYPES,
  EMBEDDING_MODELS,
  type DocumentRow,
  type DocumentStatus,
  type DocumentsFilters,
} from "../types";
import { RotateCw } from "lucide-react";
import { toast } from "sonner";

const statuses: Record<DocumentStatus, string> = {
  UPLOADED: "อัปโหลดแล้ว",
  QUEUED: "รอประมวลผล",
  PROCESSING: "กำลังประมวลผล",
  READY: "พร้อมใช้งาน",
  FAILED: "ประมวลผลไม่สำเร็จ",
};

function DocumentStatusCell({
  document,
  canManage,
}: {
  document: DocumentRow;
  canManage: boolean;
}) {
  const retry = useRetryDocument();
  const handleRetry = () => {
    retry.mutate(document.id, {
      onSuccess: () => toast.success("ส่งงานประมวลผลใหม่แล้ว"),
      onError: (error) => toast.error(error.message),
    });
  };
  const pending = ["UPLOADED", "QUEUED", "PROCESSING"].includes(
    document.status,
  );
  const processing = useDocumentProgress(document.id, pending);
  const state = pending ? processing.data?.state : undefined;
  const status =
    state === "completed"
      ? "READY"
      : state === "failed"
        ? "FAILED"
        : state === "active"
          ? "PROCESSING"
          : document.status;
  const progress =
    typeof processing.data?.progress === "number" &&
    Number.isFinite(processing.data.progress)
      ? Math.min(100, Math.max(0, processing.data.progress))
      : 0;

  return (
    <div className="min-w-36 space-y-1">
      {status === "PROCESSING" ? (
        <div className="space-y-1">
          <div className="text-muted-foreground flex justify-between gap-2 text-xs">
            <span>{statuses.PROCESSING}</span>
            <span>{progress}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`ประมวลผล ${document.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="bg-muted h-1.5 overflow-hidden rounded-full"
          >
            <div
              className="bg-primary h-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Badge variant={status === "FAILED" ? "destructive" : "secondary"}>
            {statuses[status]}
            {canManage && status === "FAILED" && (
              <button
                type="button"
                disabled={retry.isPending}
                aria-label={`ประมวลผล ${document.title} ใหม่`}
                onClick={handleRetry}
                className="flex items-center gap-1 border-l pl-1 text-xs hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCw
                  size={12}
                  className={
                    retry.isPending
                      ? "animate-spin motion-reduce:animate-none"
                      : undefined
                  }
                />
                {retry.isPending ? "กำลังส่ง..." : "ลองอีกครั้ง"}
              </button>
            )}
          </Badge>
        </div>
      )}
      {pending && processing.isError && (
        <button
          type="button"
          onClick={() => processing.refetch()}
          className="text-destructive text-xs underline underline-offset-4"
        >
          โหลดความคืบหน้าไม่สำเร็จ ลองใหม่
        </button>
      )}
    </div>
  );
}

const columns = (canManage: boolean): ColumnDef<DocumentRow>[] => [
  {
    accessorKey: "title",
    header: "เอกสาร",
    size: 260,
    cell: ({ row }) => (
      <div className="max-w-sm space-y-1 break-words whitespace-normal">
        <Link
          className="hover:text-primary font-medium underline-offset-4 hover:underline"
          href={`/admin/papedAI/documents/${row.original.id}`}
        >
          {row.original.title}
        </Link>
      </div>
    ),
  },
  {
    accessorKey: "documentType",
    header: "ประเภท",
    cell: ({ row }) => DOCUMENT_TYPES[row.original.documentType],
  },
  {
    id: "equipment",
    header: "อุปกรณ์ / ห้อง",
    cell: ({ row }) =>
      row.original.equipment?.title ??
      row.original.laboratory?.name ??
      "ข้อมูลทั่วไป",
  },
  {
    accessorKey: "embeddingModel",
    header: "โมเดล Embedding",
    cell: ({ row }) => EMBEDDING_MODELS[row.original.embeddingModel],
  },
  {
    accessorKey: "pageCount",
    header: "จำนวนหน้า",
    cell: ({ row }) => row.original.pageCount ?? "—",
  },
  {
    accessorKey: "status",
    header: "สถานะ",
    cell: ({ row }) => (
      <DocumentStatusCell document={row.original} canManage={canManage} />
    ),
  },
  {
    accessorKey: "createdAt",
    header: "วันที่เพิ่ม",
    cell: ({ row }) =>
      new Date(row.original.createdAt).toLocaleDateString("th-TH"),
  },
  {
    id: "actions",
    header: "",
    size: 60,
    enableSorting: false,
    cell: ({ row }) => <DocumentActions document={row.original} />,
  },
];

export default function DocumentsTable({
  filters,
  canManage,
}: {
  filters: DocumentsFilters;
  canManage: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const documents = useDocuments(filters);
  useDocumentsSocket();
  const equipment = useGetEquipmentsInfinite({ limit: 100 });
  const equipmentOptions =
    equipment.data?.pages.flatMap((page) =>
      page.data.map((item) => ({ label: item.title, value: item.id })),
    ) ?? [];
  if (
    filters.equipmentId &&
    !equipmentOptions.some((item) => item.value === filters.equipmentId)
  ) {
    equipmentOptions.push({
      value: filters.equipmentId,
      label: documents.data?.data[0]?.equipment?.title ?? "อุปกรณ์ที่เลือก",
    });
  }
  const updateFilters = (values: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <DataTable>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex flex-col gap-2">
          <p>กรอง</p>

          <div className="flex gap-2">
            <FilterInput
              title="อุปกรณ์"
              type="radio"
              filterOptions={[
                { label: "อุปกรณ์ทั้งหมด", value: "all" },
                ...equipmentOptions,
              ]}
              seletedValue={[filters.equipmentId ?? "all"]}
              onFilterChange={(value) =>
                updateFilters({
                  equipmentId: value === "all" ? undefined : value,
                  page: "1",
                })
              }
            />
            {equipment.isPending && (
              <p role="status" className="text-muted-foreground text-sm">
                กำลังโหลดอุปกรณ์...
              </p>
            )}
            {equipment.isError && (
              <Button variant="link" onClick={() => equipment.refetch()}>
                โหลดอุปกรณ์ไม่สำเร็จ ลองใหม่
              </Button>
            )}
            {equipment.hasNextPage && (
              <Button
                variant="ghost"
                disabled={equipment.isFetchingNextPage}
                onClick={() => equipment.fetchNextPage()}
              >
                {equipment.isFetchingNextPage
                  ? "กำลังโหลด..."
                  : "โหลดอุปกรณ์เพิ่มเติม"}
              </Button>
            )}
            <FilterInput
              title="ประเภทเอกสาร"
              type="radio"
              filterOptions={[
                { label: "ทุกประเภท", value: "all" },
                ...Object.entries(DOCUMENT_TYPES).map(([value, label]) => ({
                  value,
                  label,
                })),
              ]}
              seletedValue={[filters.documentType ?? "all"]}
              onFilterChange={(value) =>
                updateFilters({
                  documentType: value === "all" ? undefined : value,
                  page: "1",
                })
              }
            />
          </div>
        </div>
        {(filters.equipmentId || filters.documentType) && (
          <Button
            variant="ghost"
            onClick={() =>
              updateFilters({
                equipmentId: undefined,
                documentType: undefined,
                page: "1",
              })
            }
          >
            ล้างตัวกรอง
          </Button>
        )}
      </div>
      {documents.isError ? (
        <div role="alert" className="space-y-2 py-6">
          <p>โหลดเอกสารไม่สำเร็จ กรุณาลองใหม่ หรือล้างตัวกรอง</p>
          <Button variant="outline" onClick={() => documents.refetch()}>
            ลองใหม่
          </Button>
        </div>
      ) : (
        <>
          <DataTableContent
            data={documents.data?.data ?? []}
            columns={columns(canManage).filter(
              (column) => canManage || column.id !== "actions",
            )}
            isLoading={documents.isPending}
          />
          <Pagination
            page={filters.page ?? 1}
            total={documents.data?.meta.totalCount ?? 0}
            totalPages={documents.data?.meta.totalPage ?? 0}
            onPageChange={(page) => updateFilters({ page: String(page) })}
          />
        </>
      )}
    </DataTable>
  );
}
