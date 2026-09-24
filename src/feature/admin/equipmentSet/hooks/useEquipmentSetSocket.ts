import { QueryClient, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useEquipmentSetSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/equipment-set`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to Equipment Set WebSocket");
    });

    socket.on("equipment-set:updated", (data) => {
      console.log(data);

      queryClient.invalidateQueries({ queryKey: ["equipment-sets"] });
    });

    return () => { 
      socket.disconnect();
    };
  }, [queryClient]);
};
