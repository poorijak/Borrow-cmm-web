"use client";

import api from "@/lib/axios";
import {
  CategoriesResponse,
  SubCategoriesResponse,
  EquipmentResponse,
} from "../types";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";

export interface EquipmentTagAvailability {
  equipmentId: string;
  month: string;
  tags: { id: string; tagCode: string }[];
  days: { date: string; availableTagIds: string[]; availableQty: number }[];
}

export const useGetEquipmentTagAvailability = (
  equipmentId: string,
  month: string,
) =>
  useQuery({
    queryKey: ["equipment", equipmentId, "tag-availability", month],
    enabled: Boolean(equipmentId && month),
    queryFn: async () => {
      const { data } = await api.get<EquipmentTagAvailability>(
        `/equipment/${equipmentId}/tag-availability`,
        { params: { month } },
      );
      return data;
    },
  });

export const useGetEquipmentInfinite = (
  mainCateId?: string,
  subCategoryId?: string,
  search?: string,
) =>
  useInfiniteQuery({
    queryKey: ["equipment", "catalog", mainCateId, subCategoryId, search],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<EquipmentResponse>("/equipment", {
        params: {
          page: pageParam,
          limit: 8,
          status: "active",
          mainCateId,
          subCategoryId,
          search,
        },
      });
      return data;
    },
    getNextPageParam: (last) =>
      last.meta.page < last.meta.totalPage ? last.meta.page + 1 : undefined,
  });

export const useGetEquipmentCategories = () =>
  useQuery({
    queryKey: ["categories", "catalog"],
    queryFn: async () => {
      const categories: CategoriesResponse["data"] = [];
      let page = 1;
      while (true) {
        const { data } = await api.get<CategoriesResponse>("/categories", {
          params: { page, limit: 100, status: "active" },
        });
        categories.push(...data.data);
        if (page >= data.meta.totalPages) return categories;
        page++;
      }
    },
  });

export const useGetEquipmentSubCategories = (mainCateId?: string) =>
  useQuery({
    queryKey: ["categories", "catalog-sub", mainCateId],
    enabled: Boolean(mainCateId),
    queryFn: async () => {
      const categories: SubCategoriesResponse["data"] = [];
      let page = 1;
      while (true) {
        const { data } = await api.get<SubCategoriesResponse>(
          `/categories/${mainCateId}/subCategories`,
          { params: { page, limit: 100 } },
        );
        categories.push(...data.data);
        if (page >= data.meta.totalPages) return categories;
        page++;
      }
    },
  });
