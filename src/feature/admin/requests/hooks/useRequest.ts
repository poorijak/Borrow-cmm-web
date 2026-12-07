"use client";

import type {
  RequestApprovalAction,
  RequestUsageUStatus,
} from "@/components/shared/borrow-request/types";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/lib/axios";
import {
  type UpsertEquipmentItemParams,
  type DeleteEquipmentItemParams,
} from "@/types/upsert-equipment";
import type {
  EquipmentUpsertResponse,
  EquipmentUpsertQuery,
} from "@/types/upsert-equipment";
import { toast } from "sonner";
import type { requestBorrowType } from "@/types";
import { BorrowRequestResponse, RequestQueryType } from "../types";
import { EquipmentStatus, LabStatus } from "@/feature/checkout/types";
import { Course } from "@/feature/admin/course/types";
import { User } from "@/feature/users/types";

export const useGetRequests = (params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: EquipmentStatus | LabStatus;
  type?: RequestQueryType;
  subjectId?: string[];
  teacherId?: string[];
  orderByDate?: "asc" | "desc";
}) => {
  return useQuery({
    queryKey: ["requests", params],
    queryFn: async () => {
      const { data } = await api.get<BorrowRequestResponse>("/request/admin", {
        params: {
          ...params,
          subjectId: params.subjectId?.join(","),
          teacherId: params.teacherId?.join(","),
        },
      });
      return data;
    },
  });
};

export const useGetRequestById = (id: string) => {
  return useQuery({
    queryKey: ["request", id],
    queryFn: async () => {
      const { data } = await api.get<requestBorrowType>(`/request/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useGetAllCourse = () => {
  return useQuery({
    queryKey: ["course-all"],
    queryFn: async () => {
      const { data } = await api.get<Course[]>("/course/list");
      return data;
    },
  });
};

export const useGetInstructors = () => {
  return useQuery({
    queryKey: ["instructors-all"],
    queryFn: async () => {
      const { data } = await api.get<User[]>("/user/instrutor"); // Match the 'instrutor' typo in the controller
      return data;
    },
  });
};

export const useUpdateRequestStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...body
    }: RequestApprovalAction & { id: string }) => {
      const { data } = await api.patch<unknown>(
        `/request/${encodeURIComponent(id)}/approve`,
        body,
      );
      return data;
    },
    onSuccess: async (_, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["request", id],
          exact: true,
        }),
        queryClient.invalidateQueries({
          queryKey: ["request-detail", id],
          exact: true,
        }),
        queryClient.invalidateQueries({ queryKey: ["requests"] }),
        queryClient.invalidateQueries({ queryKey: ["my-requests"] }),
      ]);
    },
  });
};

export const useUpdateUsageStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: RequestUsageUStatus) => {
      const { data } = await api.patch<unknown>(
        `/request/${encodeURIComponent(id)}/usage`,
        body,
      );

      return data;
    },
    onSuccess: async (_, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["request", id],
          exact: true,
        }),
        queryClient.invalidateQueries({
          queryKey: ["request-detail", id],
          exact: true,
        }),
        queryClient.invalidateQueries({ queryKey: ["requests"] }),
        queryClient.invalidateQueries({ queryKey: ["my-requests"] }),
      ]);
    },
  });
};

export const useMarkRequestRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: string) => {
      const { data } = await api.patch<{ id: string; isRead: boolean }>(
        `/request/${encodeURIComponent(requestId)}/read`,
      );
      return data;
    },
    onSuccess: async (_, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["requests"] }),
        queryClient.invalidateQueries({
          queryKey: ["request", id],
          exact: true,
        }),
      ]);
    },
    onError: () =>
      toast.error("บันทึกว่าอ่านคำขอแล้วไม่สำเร็จ กรุณาเปิดคำขออีกครั้ง"),
  });
};

export const useGetEquipmentOptionsForUpsert = ({
  requestId,
  itemId,
  borrowDate,
  endDate,
  search,
  categoryId,
  enabled = true,
}: EquipmentUpsertQuery) => {
  const trimmedSearch = search?.trim() || undefined;
  const start = new Date(borrowDate).getTime();
  const end = new Date(endDate).getTime();

  return useInfiniteQuery({
    queryKey: [
      "request",
      requestId,
      "equipment-items",
      itemId,
      "upsert-equipment-detail-item",
      { borrowDate, endDate, search: trimmedSearch, categoryId },
    ],
    initialPageParam: 1,
    getNextPageParam: (lastPage: EquipmentUpsertResponse) =>
      lastPage.meta.page < lastPage.meta.totalPage
        ? lastPage.meta.page + 1
        : undefined,
    queryFn: async ({ signal, pageParam }) => {
      const { data } = await api.get<EquipmentUpsertResponse>(
        itemId
          ? `/request/${encodeURIComponent(requestId)}/equipment-items/${encodeURIComponent(itemId)}/upsert-equipment-detail-item`
          : `/request/${encodeURIComponent(requestId)}/equipment-items/upsert-equipment-detail-item`,
        {
          params: {
            borrowDate,
            endDate,
            search: trimmedSearch,
            categoryId,
            page: pageParam,
          },
          signal,
        },
      );
      return data;
    },
    enabled:
      enabled &&
      !!requestId &&
      Number.isFinite(start) &&
      Number.isFinite(end) &&
      start <= end,
  });
};

export const useUpsertEquipmentItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      requestId,
      itemId,
      equipmentId,
      quantity,
      borrowDate,
      returnDate,
    }: UpsertEquipmentItemParams) => {
      const url = `/request/${encodeURIComponent(requestId)}/equipment-items`;
      if (itemId) {
        const { data } = await api.patch<unknown>(
          `${url}/${encodeURIComponent(itemId)}`,
          { equipmentId, quantity },
        );
        return data;
      }
      const start = new Date(borrowDate ?? "").getTime();
      const end = new Date(returnDate ?? "").getTime();
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
        throw new Error("กรุณาเลือกวันที่ยืมและคืนให้ถูกต้อง");
      }
      const { data } = await api.post<unknown>(url, {
        equipmentId,
        quantity,
        borrowDate,
        returnDate,
      });
      return data;
    },
    onSuccess: async (_, { requestId }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["request", requestId] }),
        queryClient.invalidateQueries({
          queryKey: ["request-detail", requestId],
        }),
        queryClient.invalidateQueries({ queryKey: ["requests"] }),
        queryClient.invalidateQueries({ queryKey: ["my-requests"] }),
        queryClient.invalidateQueries({ queryKey: ["equipment"] }),
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
      ]);
    },
  });
};

export const useDeleteEquipmentItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ requestId, itemId }: DeleteEquipmentItemParams) => {
      const { data } = await api.delete<{
        id: string;
        requestId: string;
        deleted: boolean;
      }>(
        `/request/${encodeURIComponent(requestId)}/equipment-items/${encodeURIComponent(itemId)}`,
      );
      return data;
    },
    onSuccess: async (_, { requestId }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["request", requestId] }),
        queryClient.invalidateQueries({
          queryKey: ["request-detail", requestId],
        }),
        queryClient.invalidateQueries({ queryKey: ["requests"] }),
        queryClient.invalidateQueries({ queryKey: ["my-requests"] }),
        queryClient.invalidateQueries({ queryKey: ["equipment"] }),
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
      ]);
    },
  });
};
