import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const useCategorySocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/category`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to Category WebSocket");
    });

    socket.on("category:updated", (data) => {
      console.log("category", data);

      queryClient.invalidateQueries({ queryKey: ["categories"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};

export const useSubCategorySocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket: Socket = io(`${SOCKET_URL}/category`, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Connected to SubCategory WebSocket");
    });

    socket.on("category:subCategory:updated", (data) => {
      console.log("subcategory", data);

      queryClient.invalidateQueries({ queryKey: ["sub-category"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};
