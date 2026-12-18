export const DOCUMENT_TYPES = {
  MANUFACTURER_MANUAL: "คู่มือจากโรงงาน",
  ADMIN_NOTE: "โน้ตจากแอดมิน",
} as const;

export type DocumentType = keyof typeof DOCUMENT_TYPES;
export const EMBEDDING_MODELS = {
  JINA_CLIP_V2: "jina-clip-v2",
  JINA_EMBEDDINGS_V4: "jina-embeddings-v4",
} as const;

export type EmbeddingModel = keyof typeof EMBEDDING_MODELS;
export const DEFAULT_EMBEDDING_MODEL: EmbeddingModel = "JINA_EMBEDDINGS_V4";
export type DocumentStatus =
  "UPLOADED" | "QUEUED" | "PROCESSING" | "READY" | "FAILED";

export interface DocumentRow {
  id: string;
  title: string;
  originalFilename: string;
  sizeBytes: string;
  pageCount: number | null;
  embeddingModel: EmbeddingModel;
  documentType: DocumentType;
  equipmentId: string | null;
  labId: string | null;
  status: DocumentStatus;
  createdAt: string;
  updatedAt: string;
  equipment: { id: string; title: string } | null;
  laboratory: { id: string; name: string } | null;
}

export interface DocumentsResponse {
  data: DocumentRow[];
  meta: { totalCount: number; page: number; limit: number; totalPage: number };
}

export interface DocumentsFilters {
  page?: number;
  limit?: number;
  equipmentId?: string;
  documentType?: DocumentType;
}

export interface CreateDocumentInput {
  file: File;
  title: string;
  equipmentId?: string;
  documentType: DocumentType;
  embeddingModel?: EmbeddingModel;
}

export type CreateDocumentResponse = Omit<
  DocumentRow,
  "equipment" | "laboratory"
>;

export type DocumentProgress = {
  documentId: string;
  state:
    | "active"
    | "completed"
    | "failed"
    | "delayed"
    | "waiting"
    | "waiting-children"
    | "prioritized"
    | "unknown";
  progress: number;
};
