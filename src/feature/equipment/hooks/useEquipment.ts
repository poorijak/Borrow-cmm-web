"use client";

import api from "@/lib/axios";
import { CategoryDetailResponse } from "../types";
import { useQuery } from "@tanstack/react-query";

export const useGetEquipmentByCategoryId = (
  categoryId: string,
  bookingDate?: string | null,
  returnDate?: string | null,
) => {
  return useQuery({
    queryKey: ["equipment", categoryId, bookingDate, returnDate],
    queryFn: async ({ queryKey }) => {
      const [_, categoryId, bookingDate, returnDate] = queryKey as [
        "equipment",
        string,
        string | null | undefined,
        string | null | undefined,
      ];

      if (bookingDate && returnDate) {
        const { data } = await api.get<CategoryDetailResponse>(
          `/equipment/${categoryId}/available`,
          {
            params: {
              bookingDate,
              returnDate,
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
