import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useApprovalSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/approval`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to Approval WebSocket");
    });

    socket.on("approval:updated", (data) => {
      console.log("Realtime approval update received:", data);

      queryClient.invalidateQueries({ queryKey: ["request"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};
