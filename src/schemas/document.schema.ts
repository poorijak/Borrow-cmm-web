import { z } from "zod";

export const documentFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "กรุณากรอกชื่อเอกสาร")
    .max(180, "ชื่อเอกสารต้องไม่เกิน 180 ตัวอักษร"),
  equipmentId: z.union([
    z.string().uuid("รหัสอุปกรณ์ไม่ถูกต้อง"),
    z.literal(""),
  ]),
  documentType: z.enum(["MANUFACTURER_MANUAL", "ADMIN_NOTE"]),
  embeddingModel: z.enum(["JINA_CLIP_V2", "JINA_EMBEDDINGS_V4"]),
});

export type DocumentFormValue = z.infer<typeof documentFormSchema>;

export const documentEditSchema = documentFormSchema
  .omit({ embeddingModel: true })
  .extend({
    laboratoryId: z.union([
      z.string().uuid("รหัสห้องไม่ถูกต้อง"),
      z.literal(""),
    ]),
  })
  .refine((value) => !(value.equipmentId && value.laboratoryId), {
    message: "เลือกผูกอุปกรณ์หรือห้องได้อย่างเดียว",
    path: ["laboratoryId"],
  });

export type DocumentEditValue = z.infer<typeof documentEditSchema>;
