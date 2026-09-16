"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "@/components/shared/modal";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SubmitBtn from "@/components/shared/submit-btn";
import { createEquipmentTagSchema, CreateEquipmentTagValue } from "@/schemas";
import { useCreateEquipmentTag } from "../server/equipment";
import { Tag } from "lucide-react";

interface CreateTagModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipmentId: string;
  equipmentTitle?: string;
}

const statusOptions = [
  { value: "available", label: "พร้อมใช้งาน" },
  { value: "borrowed", label: "กำลังใช้งาน" },
  { value: "maintenance", label: "ซ่อมบำรุง" },
  { value: "lost", label: "สูญหาย" },
  { value: "retired", label: "ชำรุด / เลิกใช้" },
];

const CreateTagModal = ({
  open,
  onOpenChange,
  equipmentId,
}: CreateTagModalProps) => {
  const { mutate: createTag, isPending } = useCreateEquipmentTag();

  const form = useForm<CreateEquipmentTagValue>({
    resolver: zodResolver(createEquipmentTagSchema),
    defaultValues: {
      equipmentId: equipmentId || "",
      status: "available",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        equipmentId,
        status: "available",
      });
    }
  }, [open, equipmentId, form]);

  const onSubmit = (values: CreateEquipmentTagValue) => {
    createTag(
      {
        ...values,
        equipmentId,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title="เพิ่มรหัสประจำอุปกรณ์ใหม่"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-2">
          {/* Status Selection with Dropdown (No Icon) */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">
                  สถานะเริ่มต้นของอุปกรณ์
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="เลือกสถานะ" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {statusOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Action Buttons */}
          <div className="flex items-center justify-end">
            <SubmitBtn
              title="ยืนยันเพิ่มรหัสอุปกรณ์"
              pending={isPending}
              icon={Tag}
            />
          </div>
        </form>
      </Form>
    </Modal>
  );
};

export default CreateTagModal;
