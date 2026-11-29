"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useChatbot } from "@/provider/chatbot-provider";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Icon } from "@iconify/react";
import React, { useEffect, useRef, useState } from "react";
import type { ImperativePanelHandle } from "react-resizable-panels";
import ChatbotSidebar from "./chatbot-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePathname } from "next/navigation";

export interface ChatbotPanelsProps {
  children: React.ReactNode;
  userId: string;
  userName: string;
}

const ChatbotPanels = (props: ChatbotPanelsProps) => {
  const pathname = usePathname();
  const hideChatbot = ["/bag", "/checkout", "/approve"].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  if (hideChatbot) {
    return (
      <div className="h-svh w-full min-w-0 overflow-y-auto">
        {props.children}
      </div>
    );
  }
  return <ChatbotPanelsContent {...props} />;
};

const ChatbotPanelsContent = ({
  userId,
  userName,
  children,
}: ChatbotPanelsProps) => {
  const { open, setOpen } = useChatbot();
  const panel = useRef<ImperativePanelHandle>(null);
  const [dragging, setDragging] = useState(false);
  const isMobile = useIsMobile();
  const chatMinSize = isMobile ? 100 : 40;
  const transition = dragging
    ? undefined
    : "transition-[flex-grow] duration-300 ease-in-out motion-reduce:transition-none";

  useEffect(() => {
    if (!open) panel.current?.collapse();
    else if (isMobile || panel.current?.getSize() === 100)
      panel.current?.resize(chatMinSize);
    else panel.current?.expand();
  }, [open, isMobile, chatMinSize]);

  return (
    <ResizablePanelGroup direction="horizontal" style={{ height: "100svh" }}>
      <ResizablePanel
        defaultSize={open ? 100 - chatMinSize : 100}
        minSize={isMobile ? 0 : 40}
        className={cn("relative", transition)}
      >
        <div className="h-full min-h-0 overflow-y-auto">{children}</div>
        {!open && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="icon-lg"
                className="absolute right-5 bottom-7 z-40 size-12 rounded-full shadow-sm md:right-10 md:bottom-10 md:size-15"
                onClick={() => setOpen(true)}
                aria-label="เปิดแชตป้าเป็ด AI"
                aria-controls="chatbot-sidebar"
                aria-expanded={open}
              >
                <Icon
                  icon="keyline-icons:bot-message-sharp-two-tone"
                  className="size-7 md:size-8"
                  aria-hidden="true"
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={8}>
              ป้าเป็ด AI
            </TooltipContent>
          </Tooltip>
        )}
      </ResizablePanel>
      <ResizableHandle
        disabled={!open || isMobile}
        className={open && !isMobile ? undefined : "hidden"}
        onDragging={setDragging}
      />
      <ResizablePanel
        ref={panel}
        defaultSize={open ? chatMinSize : 0}
        minSize={chatMinSize}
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
