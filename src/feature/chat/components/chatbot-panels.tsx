"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useChatbot } from "@/provider/chatbot-provider";
import React, { useEffect, useRef, useState } from "react";
import type { ImperativePanelHandle } from "react-resizable-panels";
import ChatbotSidebar from "./chatbot-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export interface ChatbotPanelsProps {
  children: React.ReactNode;
  userId: string;
  userName: string;
}

const ChatbotPanels = ({ userId, userName, children }: ChatbotPanelsProps) => {
  const { open, setOpen } = useChatbot();
  const panel = useRef<ImperativePanelHandle>(null);
  const [dragging, setDragging] = useState(false);
  const isMobile = useIsMobile();
  const transition = dragging
    ? undefined
    : "transition-[flex-grow] duration-300 ease-in-out motion-reduce:transition-none";

  useEffect(() => {
    if (!open) panel.current?.collapse();
    else if (isMobile) panel.current?.resize(100);
    else if (panel.current?.getSize() === 100) panel.current.resize(30);
    else panel.current?.expand(30);
  }, [open, isMobile]);

  return (
    <ResizablePanelGroup direction="horizontal" style={{ height: "100svh" }}>
      <ResizablePanel
        defaultSize={open ? 60 : 100}
        minSize={isMobile ? 0 : 50}
        className={transition}
      >
        <div className="h-full min-h-0 overflow-y-auto">{children}</div>
      </ResizablePanel>
      <ResizableHandle
        disabled={!open || isMobile}
        className={open && !isMobile ? undefined : "hidden"}
        onDragging={setDragging}
      />
      <ResizablePanel
        ref={panel}
        defaultSize={open ? (isMobile ? 100 : 40) : 0}
        minSize={isMobile ? 100 : 30}
        maxSize={100}
        collapsible
        collapsedSize={0}
        onCollapse={() => setOpen(false)}
        onExpand={() => setOpen(true)}
        className={transition}
        aria-hidden={!open}
        inert={!open}
      >
        <ChatbotSidebar userId={userId} userName={userName} />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};

export default ChatbotPanels;
