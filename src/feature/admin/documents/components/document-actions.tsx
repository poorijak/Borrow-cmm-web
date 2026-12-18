"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import Modal from "@/components/shared/modal";
import InputForm from "@/components/shared/form-input";
import SelectedInput from "@/components/shared/selected-input";
import { documentEditSchema, type DocumentEditValue } from "@/schemas";
import { DOCUMENT_TYPES, type DocumentRow, type DocumentType } from "../types";
import {
  useDeleteDocument,
  useUpdateDocument,
  useDocumentLaboratories,
} from "../hooks/use-documents";
import { useGetEquipmentsInfinite } from "../../equipment/hooks/useEquipment";

const options = (Object.keys(DOCUMENT_TYPES) as DocumentType[]).map(
  (value) => ({ value, label: DOCUMENT_TYPES[value] }),
);

export default function DocumentActions({
  document,
}: {
  document: DocumentRow;
}) {
  const [action, setAction] = useState<"edit" | "delete" | null>(null);
  const deletion = useDeleteDocument();
  const update = useUpdateDocument();
  const equipment = useGetEquipmentsInfinite({ limit: 100 });
  const laboratories = useDocumentLaboratories(action === "edit");
  const form = useForm<DocumentEditValue>({
    resolver: zodResolver(documentEditSchema),
    defaultValues: {
      title: document.title,
      documentType: document.documentType,
      equipmentId: document.equipmentId ?? "",
      laboratoryId: document.labId ?? "",
    },
  });
  const pending = deletion.isPending || update.isPending;
  const equipmentOptions =
    equipment.data?.pages.flatMap((page) =>
      page.data.map((item) => ({ id: item.id, label: item.title })),
    ) ?? [];
  const laboratoryOptions =
    laboratories.data?.pages.flatMap((page) =>
      page.data.map((item) => ({ id: item.id, label: item.name })),
    ) ?? [];
  if (
    document.equipmentId &&
    !equipmentOptions.some((item) => item.id === document.equipmentId)
  ) {
    equipmentOptions.push({
      id: document.equipmentId,
      label: document.equipment?.title ?? "อุปกรณ์เดิม",
    });
  }
  if (
    document.labId &&
    !laboratoryOptions.some((item) => item.id === document.labId)
  ) {
    laboratoryOptions.push({
      id: document.labId,
      label: document.laboratory?.name ?? "ห้องเดิม",
    });
  }
  const relations = [
    {
      name: "equipmentId",
      other: "laboratoryId",
      label: "อุปกรณ์",
      options: equipmentOptions,
      query: equipment,
    },
    {
      name: "laboratoryId",
      other: "equipmentId",
      label: "ห้องปฏิบัติการ",
      options: laboratoryOptions,
      query: laboratories,
    },
  ] as const;
  const changeOpen = (open: boolean) => {
    if (!open && !pending) setAction(null);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`จัดการเอกสาร ${document.title}`}
          >
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() => {
              form.reset({
                title: document.title,
                documentType: document.documentType,
                equipmentId: document.equipmentId ?? "",
                laboratoryId: document.labId ?? "",
              });
              setAction("edit");
            }}
          >
            <Pencil />
            แก้ไข
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setAction("delete")}
          >
            <Trash2 />
            ลบเอกสาร
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Modal
        open={action === "delete"}
        onOpenChange={changeOpen}
        size="sm"
        title="ลบเอกสาร"
        desc={`ต้องการลบ “${document.title}” หรือไม่? ไฟล์ PDF และข้อมูลที่ประมวลผลแล้วจะถูกลบถาวร`}
      >
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => setAction(null)}
          >
            ยกเลิก
          </Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() =>
              deletion.mutate(document.id, {
                onSuccess: () => {
                  toast.success("ลบเอกสารสำเร็จ");
                  setAction(null);
                },
                onError: (error) => toast.error(error.message),
              })
            }
          >
            {deletion.isPending ? "กำลังลบ..." : "ลบเอกสาร"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={action === "edit"}
        onOpenChange={changeOpen}
        title="แก้ไขเอกสาร"
        desc="แก้ไขชื่อ ประเภท และอุปกรณ์หรือห้องที่ผูกกับเอกสาร"
      >
        <Form {...form}>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit((values) =>
              update.mutate(
                {
                  id: document.id,
                  ...values,
                  equipmentId: values.equipmentId || null,
                  laboratoryId: values.laboratoryId || null,
                },
                {
                  onSuccess: () => {
                    toast.success("แก้ไขเอกสารสำเร็จ");
                    setAction(null);
                  },
                  onError: (error) => toast.error(error.message),
                },
              ),
            )}
          >
            <fieldset disabled={pending} className="space-y-4">
              <InputForm
                control={form.control}
                name="title"
                label="ชื่อเอกสาร"
                required
              />
              <FormField
                control={form.control}
                name="documentType"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <SelectedInput
                      data={options}
                      selected={options.find(
                        (item) => item.value === field.value,
                      )}
                      onSelected={(item) => field.onChange(item.value)}
                      getUniqueKey={(item) => item.value}
                      renderLabel={(item) => item.label}
                      label="ประเภทเอกสาร"
                      require
                      error={fieldState.error}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              {relations.map((relation) => {
                const items = [
                  { id: "none", label: "ไม่ผูก" },
                  ...relation.options,
                ];
                return (
                  <div key={relation.name} className="space-y-1">
                    <FormField
                      control={form.control}
                      name={relation.name}
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <SelectedInput
                            data={items}
                            selected={items.find(
                              (item) => item.id === (field.value || "none"),
                            )}
                            onSelected={(item) => {
                              field.onChange(item.id === "none" ? "" : item.id);
                              if (item.id !== "none")
                                form.setValue(relation.other, "", {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });
                            }}
                            getUniqueKey={(item) => item.id}
                            renderLabel={(item) => item.label}
                            label={relation.label}
                            error={fieldState.error}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {relation.query.isFetching && (
                      <p
                        role="status"
                        className="text-muted-foreground text-xs"
                      >
                        กำลังโหลด{relation.label}...
                      </p>
                    )}
                    {relation.query.isError && (
                      <Button
                        type="button"
                        variant="link"
                        onClick={() => relation.query.refetch()}
                      >
                        โหลด{relation.label}ไม่สำเร็จ ลองใหม่
                      </Button>
                    )}
                    {relation.query.hasNextPage && (
                      <Button
                        type="button"
                        variant="link"
                        disabled={relation.query.isFetchingNextPage}
                        onClick={() => relation.query.fetchNextPage()}
                      >
                        โหลด{relation.label}เพิ่มเติม
                      </Button>
                    )}
                  </div>
                );
              })}
            </fieldset>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setAction(null)}
              >
                ยกเลิก
              </Button>
              <Button type="submit" disabled={pending}>
                {update.isPending ? "กำลังบันทึก..." : "บันทึก"}
              </Button>
            </div>
          </form>
        </Form>
      </Modal>
    </>
  );
}
