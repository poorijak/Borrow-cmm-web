"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import SelectedInput from "@/components/shared/selected-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import {
  papedAiSettingsSchema,
  type PapedAiSettingsFormValue,
} from "@/schemas/paped-ai.schema";
import { EMBEDDING_MODELS, type EmbeddingModel } from "../../documents/types";
import {
  useEmbeddingModel,
  useUpdateEmbeddingModel,
} from "../hooks/use-paped-ai";
import type { PapedAiSettings } from "../types";

const modelOptions = (Object.keys(EMBEDDING_MODELS) as EmbeddingModel[]).map(
  (value) => ({ value, label: EMBEDDING_MODELS[value] }),
);

function EmbeddingModelForm({ settings }: { settings: PapedAiSettings }) {
  const [selectedEmbedding, setSelectedEmbedding] = useState(
    settings.activeEmbedding,
  );
  const update = useUpdateEmbeddingModel();
  const form = useForm<PapedAiSettingsFormValue>({
    resolver: zodResolver(papedAiSettingsSchema),
    defaultValues: { embeddingModel: settings.activeEmbedding },
  });

  const handleSelect = (item: (typeof modelOptions)[number]) => {
    setSelectedEmbedding(item.value);
    form.setValue("embeddingModel", item.value, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleSubmit = (values: PapedAiSettingsFormValue) => {
    if (update.isPending) return;
    update.mutate(values, {
      onSuccess: (data) => {
        setSelectedEmbedding(data.activeEmbedding);
        form.reset({ embeddingModel: data.activeEmbedding });
        toast.success("บันทึกโมเดล Embedding แล้ว");
      },
      onError: (error) =>
        toast.error(error.message || "บันทึกการตั้งค่าไม่สำเร็จ"),
    });
  };

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>โมเดลสำหรับค้นหาเอกสาร</CardTitle>
        <CardDescription>
          ระบบจะใช้โมเดลที่เลือกกับคำถามใหม่หลังบันทึก
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-5"
          >
            <fieldset disabled={update.isPending} className="min-w-0 space-y-5">
              <FormField
                control={form.control}
                name="embeddingModel"
                render={({ fieldState }) => (
                  <FormItem>
                    <SelectedInput
                      data={modelOptions}
                      selected={modelOptions.find(
                        (item) => item.value === selectedEmbedding,
                      )}
                      onSelected={handleSelect}
                      getUniqueKey={(item) => item.value}
                      renderLabel={(item) => item.label}
                      label="embeddingModel"
                      placeholder="เลือกโมเดล Embedding"
                      require
                      error={fieldState.error}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={update.isPending || !form.formState.isDirty}
                >
                  {update.isPending ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
                </Button>
              </div>
            </fieldset>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function SettingContent({ canManage }: { canManage: boolean }) {
  const settings = useEmbeddingModel();

  if (settings.isPending) {
    return (
      <div
        role="status"
        className="w-full max-w-xl space-y-5 rounded-xl border p-6"
      >
        <span className="sr-only">กำลังโหลดการตั้งค่า...</span>
        <Skeleton className="h-5 w-48 motion-reduce:animate-none" />
        <Skeleton className="h-10 w-full motion-reduce:animate-none" />
        <Skeleton className="ml-auto h-9 w-36 motion-reduce:animate-none" />
      </div>
    );
  }

  if (settings.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>โหลดการตั้งค่าไม่สำเร็จ กรุณาลองอีกครั้ง</p>
        <Button
          variant="outline"
          disabled={settings.isFetching}
          onClick={() => settings.refetch()}
        >
          ลองใหม่
        </Button>
      </div>
    );
  }

  if (!canManage)
    return (
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>โมเดลสำหรับค้นหาเอกสาร</CardTitle>
        </CardHeader>
        <CardContent>
          {EMBEDDING_MODELS[settings.data.activeEmbedding]}
        </CardContent>
      </Card>
    );

  return (
    <EmbeddingModelForm
      key={settings.data.activeEmbedding}
      settings={settings.data}
    />
  );
}
