import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useEquipmentSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/equipment`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to Equipment WebSocket");
    });

    socket.on('equipment:updated', (data) => {
      console.log("Realtime equipment update received:", data);

      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          queryKey[0] === "request" &&
          queryKey[2] === "equipment-items" &&
          queryKey[4] === "upsert-equipment-detail-item",
      });
    });
    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};
