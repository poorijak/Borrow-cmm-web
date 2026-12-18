"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export function useDocumentsSocket() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = io(`${SOCKET_URL}/documents`, {
      transports: ["websocket"],
      withCredentials: true,
    });

    const refresh = async (documentId?: string) => {
      await queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          queryKey[0] === "documents" &&
          (typeof queryKey[1] !== "string" ||
            (queryKey[1] === "detail" &&
              (!documentId || queryKey[2] === documentId)) ||
            (queryKey[2] === "progress" &&
              (!documentId || queryKey[1] === documentId))),
      });
    };

    socket.on("connect", async () => refresh());
    socket.on("documents:updated", async ({ documentId }: { documentId: string }) => {
      if (typeof documentId === "string" && documentId) await refresh(documentId);
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
}
