"use client";

import api from "@/lib/axios";
import { CategoryDetailResponse } from "../types";
import { useQuery } from "@tanstack/react-query";

export const useGetEquipmentByCategoryId = (
  categoryId: string,
  startDate?: string | null,
  endDate?: string | null,
) => {
  return useQuery({
    queryKey: ["equipment", categoryId, startDate, endDate],
    queryFn: async ({ queryKey }) => {
      const [_, categoryId, startDate, endDate] = queryKey as [
        "equipment",
        string,
        string | null | undefined,
        string | null | undefined,
      ];

      if (startDate && endDate) {
        const { data } = await api.get<CategoryDetailResponse>(
          `/equipment/${categoryId}/available`,
          {
            params: {
              bookingDate: startDate,
              returnDate: endDate,
            },
          },
        );
        return data;
      } else {
        const { data } = await api.get<CategoryDetailResponse>(
          `/equipment/${categoryId}`,
        );
        return data;
      }
    },
  });
};
