import { z } from "zod";

export const papedAiSettingsSchema = z.object({
  embeddingModel: z.enum(["JINA_CLIP_V2", "JINA_EMBEDDINGS_V4"], {
    required_error: "กรุณาเลือกโมเดล Embedding",
    invalid_type_error: "โมเดล Embedding ไม่ถูกต้อง",
  }),
});

export type PapedAiSettingsFormValue = z.infer<typeof papedAiSettingsSchema>;
