"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "@/components/shared/modal";
import InputForm from "@/components/shared/form-input";
import SelectedInput from "@/components/shared/selected-input";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { File as FileIcon, Trash, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { documentFormSchema, type DocumentFormValue } from "@/schemas";
import { useGetEquipmentsInfinite } from "../../equipment/hooks/useEquipment";
import { useCreateDocument } from "../hooks/use-documents";
import {
  DOCUMENT_TYPES,
  DEFAULT_EMBEDDING_MODEL,
  EMBEDDING_MODELS,
  type DocumentType,
  type EmbeddingModel,
} from "../types";
import { Separator } from "@/components/ui/separator";

interface CreateDocumentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const documentTypeOptions = (Object.keys(DOCUMENT_TYPES) as DocumentType[]).map(
  (value) => ({
    value,
    label: DOCUMENT_TYPES[value],
  }),
);

const embeddingModelOptions = (
  Object.keys(EMBEDDING_MODELS) as EmbeddingModel[]
).map((value) => ({ value, label: EMBEDDING_MODELS[value] }));

export default function CreateDocumentModal({
  open,
  onOpenChange,
}: CreateDocumentModalProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [progress, setProgress] = useState(0);
  const equipment = useGetEquipmentsInfinite({ limit: 100 });
  const createDocument = useCreateDocument(setProgress);
  const form = useForm<DocumentFormValue>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: {
      title: "",
      equipmentId: "",
      documentType: "MANUFACTURER_MANUAL",
      embeddingModel: DEFAULT_EMBEDDING_MODEL,
    },
  });
  const equipmentOptions = [
    { id: "none", title: "ไม่ผูกอุปกรณ์" },
    ...(equipment.data?.pages.flatMap((page) =>
      page.data.map((item) => ({ id: item.id, title: item.title })),
    ) ?? []),
  ];

  const selectFile = (next?: File) => {
    if (!next || createDocument.isPending) return;
    if (!next.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setProgress(0);
      setFileError("กรุณาเลือกไฟล์ PDF");
      return;
    }
    if (!next.size || next.size > 50 * 1024 * 1024) {
      setFile(null);
      setProgress(0);
      setFileError("ไฟล์ต้องมีข้อมูลและมีขนาดไม่เกิน 50 MiB");
      return;
    }
    setFile(next);
    setFileError("");
    setProgress(0);
    if (!form.getValues("title").trim()) {
      form.setValue("title", next.name.replace(/\.pdf$/i, "").slice(0, 180));
    }
  };

  const reset = () => {
    form.reset();
    setFile(null);
    setFileError("");
    setProgress(0);
  };
  const handleOpenChange = (next: boolean) => {
    if (createDocument.isPending) return;
    if (!next) reset();
    onOpenChange(next);
  };
  const handleSubmit = (values: DocumentFormValue) => {
    if (createDocument.isPending) return;
    if (!file) {
      setFileError("กรุณาเลือกไฟล์ PDF");
      return;
    }
    setProgress(0);
    createDocument.mutate(
      { ...values, equipmentId: values.equipmentId || undefined, file },
      {
        onSuccess: () => {
          toast.success("เพิ่มเอกสารสำเร็จ ระบบจะประมวลผลต่อ");
          reset();
          onOpenChange(false);
        },
        onError: (error) =>
          toast.error(error.message || "อัปโหลดเอกสารไม่สำเร็จ"),
      },
    );
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title="เพิ่มเอกสาร"
      className="w-full sm:max-w-[50%]"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
          <fieldset
            disabled={createDocument.isPending}
            className="flex min-w-0 flex-col gap-5"
          >
            <div className="flex min-w-0 flex-col gap-2.5">
              <input
                ref={fileInput}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(event) => {
                  selectFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              {file ? (
                <div className="border-border relative flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-8">
                  <button
                    onClick={() => setFile(null)}
                    className="absolute top-3 right-3 rounded-full hover:cursor-pointer"
                    type="button"
                  >
                    <Trash size={17} className="text-destructive" />
                  </button>
                  <div className="flex items-center justify-center rounded-full">
                    <Icon
                      className="size-14"
                      icon="flat-color-icons:document"
                    />
                  </div>
                  <div className="flex flex-col items-center justify-center gap-1">
                    <span className="w-full px-3 text-center text-sm break-all whitespace-normal">
                      {file.name}
                    </span>
                    <p className="text-muted-foreground text-xs">
                      {file.size >= 1_000_000
                        ? `${(file.size / 1_000_000).toFixed(2)} MB`
                        : `${(file.size / 1_000).toFixed(2)} KB`}
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    selectFile(event.dataTransfer.files[0]);
                  }}
                  className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-8 hover:cursor-pointer disabled:cursor-not-allowed"
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex items-center justify-center rounded-full">
                      <Icon
                        className="size-20"
                        icon="material-icon-theme:folder-pdf"
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-center text-xs">
                      <p className="text-blue-800">
                        ลากไฟล์มาที่นี่ หรือ{" "}
                        <span className="text-primary font-bold">
                          เลือกไฟล์
                        </span>
                      </p>
                      <span className="text-muted-foreground text-xs">
                        PDF ขนาดไม่เกิน 50 MiB
                      </span>
                    </div>
                  </div>
                </button>
              )}
              {fileError && (
                <p role="alert" className="text-destructive text-sm">
                  {fileError}
                </p>
              )}
            </div>
            <Separator />
            <div className="border-border flex min-w-0 flex-col gap-4">
              <InputForm
                control={form.control}
                name="title"
                label="ชื่อเอกสาร"
                placeholder="กรอกชื่อเอกสาร"
                required
              />
              <FormField
                control={form.control}
                name="equipmentId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <SelectedInput
                      data={equipmentOptions}
                      selected={equipmentOptions.find(
                        (item) => item.id === (field.value || "none"),
                      )}
                      onSelected={(item) =>
                        field.onChange(item.id === "none" ? "" : item.id)
                      }
                      getUniqueKey={(item) => item.id}
                      renderLabel={(item) => item.title}
                      label="อุปกรณ์"
                      placeholder="เลือกอุปกรณ์"
                      error={fieldState.error}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              {equipment.isPending && (
                <p role="status" className="text-muted-foreground text-sm">
                  กำลังโหลดอุปกรณ์...
                </p>
              )}
              {equipment.isError && (
                <Button
                  type="button"
                  variant="link"
                  onClick={() => equipment.refetch()}
                >
                  โหลดอุปกรณ์ไม่สำเร็จ ลองใหม่
                </Button>
              )}
              {equipment.hasNextPage && (
                <Button
                  type="button"
                  variant="link"
                  disabled={equipment.isFetchingNextPage}
                  onClick={() => equipment.fetchNextPage()}
                >
                  {equipment.isFetchingNextPage
                    ? "กำลังโหลด..."
                    : "โหลดอุปกรณ์เพิ่มเติม"}
                </Button>
              )}
              <FormField
                control={form.control}
                name="documentType"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <SelectedInput
                      data={documentTypeOptions}
                      selected={documentTypeOptions.find(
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
              <FormField
                control={form.control}
                name="embeddingModel"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <SelectedInput
                      data={embeddingModelOptions}
                      selected={embeddingModelOptions.find(
                        (item) => item.value === field.value,
                      )}
                      onSelected={(item) => field.onChange(item.value)}
                      getUniqueKey={(item) => item.value}
                      renderLabel={(item) => item.label}
                      label="โมเดล Embedding"
                      placeholder="เลือกโมเดล Embedding"
                      require
                      error={fieldState.error}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </fieldset>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={createDocument.isPending}
              onClick={() => handleOpenChange(false)}
            >
              ยกเลิก
            </Button>
            <Button type="submit" disabled={createDocument.isPending || !file}>
              <Upload />
              {createDocument.isPending ? "กำลังอัปโหลด..." : "เพิ่มเอกสาร"}
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  );
}
