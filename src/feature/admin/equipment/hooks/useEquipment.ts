import { EquipmentFormValue } from "@/schemas";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { upsertEquipment } from "../server/equipment";
import { toast } from "sonner";
import { ActiveStatus, QuerySortType } from "@/common/types";
import { EquipmentResponse } from "@/feature/equipment/types";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import { AwardIcon } from "lucide-react";

export const useEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: EquipmentFormValue) => upsertEquipment(data),
    onSuccess: () => {
      toast.success("เพิ่มอุปกรณ์ใหม่สำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });
};

export interface GetEquipmentsParams {
  limit?: number;
  page?: number;
  categoryId?: string;
  subCategoryId?: string;
  status?: ActiveStatus;
  totalStock?: QuerySortType;
  search?: string;
}

export function useGetEquipments(
  params?: GetEquipmentsParams,
): ReturnType<typeof useQuery<EquipmentResponse>>;
export function useGetEquipments(
  limit?: number,
  page?: number,
  categoryId?: string,
  subCategoryId?: string,
  status?: ActiveStatus,
  totalStock?: QuerySortType,
  search?: string,
): ReturnType<typeof useQuery<EquipmentResponse>>;
export function useGetEquipments(
  limitOrParams?: number | GetEquipmentsParams,
  pageArg?: number,
  categoryIdArg?: string,
  subCategoryIdArg?: string,
  statusArg?: ActiveStatus,
  totalStockArg?: QuerySortType,
  searchArg?: string,
) {
  const isObject = typeof limitOrParams === "object" && limitOrParams !== null;
  const { limit, page, categoryId, subCategoryId, status, totalStock, search } =
    isObject
      ? limitOrParams
      : {
          limit: limitOrParams,
          page: pageArg,
          categoryId: categoryIdArg,
          subCategoryId: subCategoryIdArg,
          status: statusArg,
          totalStock: totalStockArg,
          search: searchArg,
        };

  return useQuery({
    queryKey: [
      "equipment",
      limit,
      page,
      status,
      categoryId,
      subCategoryId,
      totalStock,
      search,
    ],
    queryFn: async () => {
      const params = {
        limit,
        page,
        status,
        search,
        categoryId,
        subCategoryId,
        totalStock,
      };

      const { data } = await api.get<EquipmentResponse>("/equipment", {
        params,
      });
      return data;
    },
  });
}

export const useGetEquipmentsInfinite = (
  params?: Omit<GetEquipmentsParams, "page">,
) => {
  return useInfiniteQuery({
    queryKey: ["equipment", "infinite", params],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<EquipmentResponse>("/equipment", {
        params: { ...params, page: pageParam },
      });
      return data;
    },

    getNextPageParam: (lastPage) => {
      const { page, totalPage } = lastPage.meta;
      return page < totalPage ? page + 1 : undefined;
    },
  });
};

export const useDeleteEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | undefined) => {
      const equipment = await api.delete(`/equipment/${id}`);
      return equipment;
    },
    onSuccess: () => {
      toast.success("ลบอุปกรณ์สำเสร็จ");
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });
};

export const useDeleteEquipmentTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | undefined) => {
      const equipmentTag = await api.delete(`/equipment/equipmentTag/${id}`);
      return equipmentTag;
    },
    onSuccess: () => {
      toast.success("ลบรรหัสประจำอุปกรณ์ำเสร็จ");
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });
};
