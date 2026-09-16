import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useMyBagSocket = (userId?: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/bag`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to MyBag WebSocket");
    });

    socket.on("bag:updated", (data) => {
      console.log("Realtime bag update received:", data);

      queryClient.invalidateQueries({ queryKey: ["bag", userId] });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient, userId]);
};
