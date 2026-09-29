import api from "@/lib/axios";
import { Laboratory } from "../types";
import { LaboratorySortType } from "@/common/types";
import { useQuery } from "@tanstack/react-query";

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
