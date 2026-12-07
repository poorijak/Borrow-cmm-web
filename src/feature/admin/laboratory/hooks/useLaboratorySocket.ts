import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useLaboratorySocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/laboratory`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to Laboratory WebSocket");
    });

    socket.on("laboratory:updated", (data) => {
      console.log("Realtime laboratory update received:", data);

      queryClient.invalidateQueries({ queryKey: ["laboratory"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};
