import api from "@/lib/axios";
import { Laboratory } from "../types";
import { LaboratorySortType } from "@/common/types";
import { useQuery } from "@tanstack/react-query";

export const useGetMonthlyLaboratoryAvailability = (
  laboratoryId: string,
  month: string,
) =>
  useQuery({
    queryKey: ["laboratory", laboratoryId, "monthly-availability", month],
    enabled: Boolean(laboratoryId && month),
    queryFn: async () => {
      const { data } = await api.get<{
        laboratoryId: string;
        month: string;
        days: {
          date: string;
          availableSlots: LaboratorySortType[];
          availableQty: number;
        }[];
      }>(`/laboratory/${laboratoryId}/monthly-availability`, {
        params: { month },
      });
      return data;
    },
  });

export const useGetLaboratory = (
  bookingDate?: string,
  slot?: LaboratorySortType,
) => {
  return useQuery({
    queryKey: ["laboratory", bookingDate, slot],
    queryFn: async () => {
      if (bookingDate && slot) {
        const { data } = await api.get<Laboratory[]>("/laboratory/available", {
          params: {
            bookingDate,
            slot,
          },
        });
        return data;
      } else {
        const { data } = await api.get<Laboratory[]>("/laboratory");
        return data;
      }
    },
  });
};
