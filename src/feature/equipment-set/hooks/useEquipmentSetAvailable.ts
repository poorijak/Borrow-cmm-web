import api from "@/lib/axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import {
  EquipmentSetAvailable,
  GetEquipmentSetAvailableParams,
} from "../types";
import { EquipmentSetResponse } from "@/feature/admin/equipmentSet/types";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useGetEquipmentSetsAvailable = (
  params?: GetEquipmentSetAvailableParams,
) => {
  const hasDates = Boolean(params?.bookingDate && params?.returnDate);

  return useQuery({
    queryKey: [
      "equipment-sets-available",
      params?.bookingDate,
      params?.returnDate,
    ],
    queryFn: async (): Promise<EquipmentSetAvailable[]> => {
      if (hasDates) {
        const { data } = await api.get<EquipmentSetAvailable[]>(
          "/equipment-set/available",
          {
            params: {
              bookingDate: params?.bookingDate,
              returnDate: params?.returnDate,
            },
          },
        );
        return data;
      }

      const { data } = await api.get<EquipmentSetResponse>("/equipment-set", {
        params: { status: "active", limit: 100 },
      });

      return (data?.data ?? []).map((set) => ({
        id: set.id,
        title: set.title,
        description: set.description,
        mainImage: set.mainImage,
        status: set.status,
        isAvailable: null,
        equipmentSetItems: set.equipmentSetItems.map((item) => ({
          equipmentId: item.equipmentId,
          quantity: item.quantity,
          availableQty: null,
          isItemAvailable: null,
          equipment: {
            id: item.equipment.id,
            title: item.equipment.title,
            mainImage: item.equipment.mainImage,
            status: item.equipment.status,
          },
        })),
      }));
    },
  });
};

export const useEquipmentSetAvailableSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/equipment-set`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to Equipment Set WebSocket (Available)");
    });

    socket.on("equipment-set:updated", () => {
      queryClient.invalidateQueries({
        queryKey: ["equipment-sets-available"],
      });
      queryClient.invalidateQueries({
        queryKey: ["equipment-sets"],
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};
