import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { requestBorrowType } from "@/types";
import { BorrowRequestResponse, RequestQueryType } from "../types";

export const useGetMyRequests = (params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: RequestQueryType;
}) => {
  return useQuery({
    queryKey: ["my-requests", params],
    queryFn: async () => {
      const { data } = await api.get<BorrowRequestResponse>("/request/me", {
        params,
      });
      return data;
    },
  });
};

export const useRequestDetail = (requestId?: string | null) => {
  return useQuery({
    queryKey: ["request-detail", requestId],
    enabled: !!requestId,
    queryFn: async ({ signal }) => {
      if (!requestId) throw new Error("Request ID is required");

      const { data } = await api.get<requestBorrowType>(
        `/request/me/${encodeURIComponent(requestId)}`,
        { signal },
      );
      return data;
    },
  });
};
