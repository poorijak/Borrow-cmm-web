import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useRequestSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/request`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to Request WebSocket");
    });

    socket.on("request:updated", (data) => {
      console.log("Realtime request update received:", data);

      queryClient.invalidateQueries({ queryKey: ["my-requests"] });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
      queryClient.invalidateQueries({ queryKey: ["request-detail"] });
      queryClient.invalidateQueries({ queryKey: ["request"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};
