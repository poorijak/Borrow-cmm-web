import type { EmbeddingModel } from "../../documents/types";

export interface PapedAiSettings {
  id: string;
  activeEmbedding: EmbeddingModel;
  updatedAt: string;
}

export interface UpdateEmbeddingModelInput {
  embeddingModel: EmbeddingModel;
}
