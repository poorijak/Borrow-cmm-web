"use client";

import api from "@/lib/axios";
import { CategoryDetailResponse } from "../types";
import { useQuery } from "@tanstack/react-query";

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

export const useGetEquipmentByCategoryId = (categoryId: string) =>
  useQuery({
    queryKey: ["equipment", categoryId],
    queryFn: async () => {
      const { data } = await api.get<CategoryDetailResponse>(
        `/equipment/${categoryId}`,
      );
      return data;
    },
  });
