"use client";

import { createContext, ReactNode, useContext, useState } from "react";

type ChatbotContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

const ChatbotContext = createContext<ChatbotContextValue | null>(null);

export const ChatbotProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);

  const toggle = () => setOpen((prev) => !prev);

  return (
    <ChatbotContext.Provider value={{ open, setOpen, toggle }}>
      {children}
    </ChatbotContext.Provider>
  );
};

export function useChatbot() {
  const context = useContext(ChatbotContext);

  if (!context) {
    throw new Error("useChatbot ต้องอยู่ใน ChatbotProvider");
  }

  return context;
}
