import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { LaboratoryResponse } from "@/feature/laboratory/types";
import api from "@/lib/axios";
import { isAxiosError } from "axios";
import { DEFAULT_EMBEDDING_MODEL } from "../types";
import type {
  DocumentRow,
  DocumentsFilters,
  DocumentsResponse,
  CreateDocumentInput,
  CreateDocumentResponse,
  DocumentProgress,
  DocumentType,
} from "../types";

export const useDocuments = (filters: DocumentsFilters) =>
  useQuery({
    queryKey: ["documents", filters],
    queryFn: async () => {
      const { data } = await api.get<DocumentsResponse>("/documents", {
        params: filters,
      });
      return data;
    },
  });

export const useCreateDocument = (onProgress: (progress: number) => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateDocumentInput) => {
      const body = new FormData();
      body.append("file", input.file);
      body.append("title", input.title);
      body.append("documentType", input.documentType);
      body.append("embeddingModel", input.embeddingModel ?? DEFAULT_EMBEDDING_MODEL);
      if (input.equipmentId) body.append("equipmentId", input.equipmentId);

      const { data } = await api.post<CreateDocumentResponse>(
        "/documents",
        body,
        {
          onUploadProgress: ({ loaded, total }) => {
            if (total)
              onProgress(Math.min(100, Math.round((loaded / total) * 100)));
          },
        },
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });
};

export const useRetryDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (documentId: string) => {
      const { data } = await api.post<{
        status: "success";
        documentId: string;
      }>(`/documents/${documentId}/retry`);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });
};

export const useDeleteDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/documents/${id}`);
      return id;
    },
    onSuccess: async (id) => {
      queryClient.removeQueries({ queryKey: ["documents", id, "progress"] });
      queryClient.removeQueries({ queryKey: ["documents", "detail", id] });
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });
};

export const useUpdateDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...body
    }: {
      id: string;
      title: string;
      documentType: DocumentType;
      equipmentId?: string | null;
      laboratoryId?: string | null;
    }) => {
      const { data } = await api.patch<DocumentRow>(`/documents/${id}`, body, {
        timeout: 120_000,
      });
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });
};

export const useDocument = (id: string) =>
  useQuery({
    queryKey: ["documents", "detail", id],
    queryFn: async () => {
      const { data } = await api.get<DocumentRow>(`/documents/${id}`);
      return data;
    },
    retry: (failureCount, error) =>
      !(isAxiosError(error) && error.response?.status === 404) &&
      failureCount < 2,
  });

export const useDocumentLaboratories = (enabled: boolean) =>
  useInfiniteQuery({
    queryKey: ["laboratory", "document-options"],
    enabled,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<LaboratoryResponse>("/laboratory/admin", {
        params: { page: pageParam, limit: 100 },
      });
      return data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.meta.page < lastPage.meta.totalPage
        ? lastPage.meta.page + 1
        : undefined,
  });

export const useDocumentProgress = (documentId: string, enabled = true) =>
  useQuery({
    queryKey: ["documents", documentId, "progress"],
    enabled: Boolean(documentId) && enabled,
    queryFn: async () => {
      const { data } = await api.get<DocumentProgress>(
        `/documents/${documentId}/progress`,
      );
      return data;
    },
    refetchInterval(query) {
      const state = query.state.data?.state;
      if (
        state === "completed" ||
        state === "failed" ||
        query.state.status === "error"
      )
        return false;

      return 2000;
    },
    retry: (failureCount, error) =>
      !(
        isAxiosError(error) &&
        [401, 403, 404].includes(error.response?.status ?? 0)
      ) && failureCount < 2,
  });
export const useDocumentFile = (documentId: string, enabled = true) =>
  useQuery({
    queryKey: ["documents", documentId, "file"],
    enabled: Boolean(documentId) && enabled,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Blob>(`/documents/${documentId}/file`, {
        responseType: "blob",
        signal,
        timeout: 120_000,
      });
      return data;
    },
    refetchOnWindowFocus: false,
    retry: (failureCount, error) =>
      !(
        isAxiosError(error) &&
        [401, 403, 404].includes(error.response?.status ?? 0)
      ) && failureCount < 2,
  });
