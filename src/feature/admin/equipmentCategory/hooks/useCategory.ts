import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { upsertCategory } from "../server/category";
import { toast } from "sonner";
import { CategoryFormValue } from "@/schemas";
import { ActiveStatus } from "@/common/types";
import { CategoriesResponse } from "../types";
import api from "@/lib/axios";
import { number } from "zod";

interface updateStatusValue {
  id: string;
  newStatus: ActiveStatus;
}

interface GetCategoriseParams {
  page?: number;
  limit?: number;
  status?: ActiveStatus;
}

export const useMutationCategory = () => {
  const queryClient = useQueryClient();

  const mutate = useMutation({
    mutationFn: (data: CategoryFormValue) => upsertCategory(data),
    onSuccess: () => {
      toast.success("สร้างหมวดหมู่สำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });

  return mutate;
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  const mutate = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      toast.success("ลบหมวดหมุ่สำเสร็จ");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });

  return mutate;
};

export function useGetCategories(
  params?: GetCategoriseParams,
): ReturnType<typeof useQuery<CategoriesResponse>>;

export function useGetCategories(
  page?: number,
  limit?: number,
  status?: ActiveStatus,
): ReturnType<typeof useQuery<CategoriesResponse>>;

export function useGetCategories(
  pageOrParams?: number | GetCategoriseParams,
  limitArg?: number,
  statusArg?: ActiveStatus,
) {
  const isObject = typeof pageOrParams === "object" && pageOrParams !== null;

  const { page, limit, status } = isObject
    ? pageOrParams
    : {
        page: pageOrParams,
        limit: limitArg,
        status: statusArg,
      };

  const query = useQuery({
    queryKey: ["categories", status, page, limit],
    queryFn: async () => {
      const { data } = await api.get<CategoriesResponse>("/categories", {
        params: { status, page, limit },
      });

      return data;
    },
  });
  return query;
}

export const useGetCategoriesInfinite = () => {
  return useInfiniteQuery({
    queryKey: ["categories", "infinite"],
    initialPageParam: 1,
    queryFn: async () => {
      const { data } = await api.get<CategoriesResponse>("/categories");
      return data;
    },

    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.meta;
      return page < totalPages ? page + 1 : undefined;
    },
  });
};

export const useUpdateStatus = () => {
  const queryClient = useQueryClient();

  const mutate = useMutation<
    any,
    Error,
    updateStatusValue,
    {
      prevCategories: [
        queryKey: readonly unknown[],
        data: CategoriesResponse | undefined,
      ][];
    }
  >({
    mutationFn: async ({ id, newStatus }) => {
      const { data } = await api.patch(`/categories/${id}/status`, {
        status: newStatus,
      });
      return data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["categories"] });

      const prevCategories = queryClient.getQueriesData<CategoriesResponse>({
        queryKey: ["categories"],
      });

      queryClient.setQueriesData<CategoriesResponse>(
        { queryKey: ["categories"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item) =>
              item.id === variables.id
                ? { ...item, status: variables.newStatus }
                : item,
            ),
          };
        },
      );

      return { prevCategories };
    },
    onError: (error, variables, context) => {
      if (context?.prevCategories) {
        context.prevCategories.forEach(([key, oldData]) => {
          queryClient.setQueryData(key, oldData);
        });
      }
      toast.error(error.message || "เกิดข้อผิดพลาดจาก");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
  return mutate;
};

export const useGetAllCategories = (enabled = true) => {
  return useQuery({
    queryKey: ["categories", "all"],
    enabled,
    queryFn: async ({ signal }) => {
      const { data: firstPage } = await api.get<CategoriesResponse>(
        "/categories",
        {
          params: { page: 1, limit: 100 },
          signal,
        },
      );
      const categories = [...firstPage.data];
      for (let page = 2; page <= firstPage.meta.totalPages; page++) {
        const { data } = await api.get<CategoriesResponse>("/categories", {
          params: { page, limit: 100 },
          signal,
        });
        categories.push(...data.data);
      }
      return categories;
    },
  });
};
