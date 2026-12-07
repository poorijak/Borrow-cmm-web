import api from "@/lib/axios";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  ConversationResponse,
  ConversationsPage,
  MessageResponse,
  SendMessage,
  SendMessageResponse,
} from "../types";

export const useConversationList = (userId: string) => {
  return useInfiniteQuery({
    queryKey: ["conversation", userId, "infinite"],
    enabled: Boolean(userId),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<ConversationsPage>("conversation", {
        params: { page: pageParam, limit: 5 },
      });
      return data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined,
  });
};

export const useMutationConversation = (userId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<ConversationResponse>("conversation");
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["conversation", userId],
      }),
  });
};

export const useMessagesList = (conversationId: string | null | undefined) => {
  return useQuery({
    queryKey: ["message", conversationId],
    enabled: !!conversationId,
    queryFn: async () => {
      if (!conversationId) throw new Error("ยังไม่ได้เลือกห้องสนทนา");
      const { data } = await api.get<MessageResponse[]>(
        `conversation/${conversationId}/messages`,
      );
      return data;
    },
  });
};

export const useMutaionSend = (conversationId: string | null | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SendMessage) => {
      if (!conversationId) throw new Error("ยังไม่ได้เลือกห้องสนทนา");
      const { data } = await api.post<SendMessageResponse>(
        `conversation/${conversationId}/messages`,
        input,
      );
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["message", conversationId],
      }),
  });
};
