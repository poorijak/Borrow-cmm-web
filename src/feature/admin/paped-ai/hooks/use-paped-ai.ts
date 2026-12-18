import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { PapedAiSettings, UpdateEmbeddingModelInput } from "../types";

const settingsKey = ["paped-ai", "embedding-model"];

export const useEmbeddingModel = () =>
  useQuery({
    queryKey: settingsKey,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<PapedAiSettings>(
        "/paped-ai/embedding-model",
        { signal },
      );
      return data;
    },
    refetchOnWindowFocus: false,
  });

export const useUpdateEmbeddingModel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateEmbeddingModelInput) => {
      const { data } = await api.patch<PapedAiSettings>(
        "/paped-ai/embedding-model",
        input,
      );
      return data;
    },
    onSuccess: (data) => queryClient.setQueryData(settingsKey, data),
  });
};
