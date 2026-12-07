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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className="size-7 md:size-8"
                  aria-hidden="true"
                >
                  <g
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  >
                    <path
                      fill="currentColor"
                      fillOpacity=".4"
                      stroke="none"
                      d="M12 2 C17.8553 2 23 5.8327 23 11 C23 16.1673 17.8553 20 12 20 C11.2351 20 10.4723 19.9337 9.7236 19.8047 L5.4385 21.8984 C5.1434 22.0425 4.7961 22.0329 4.5098 21.8721 C4.2235 21.7112 4.0344 21.4197 4.0039 21.0928 L3.6084 16.8252 C1.9521 15.2269 1 13.1718 1 11 C1 5.8327 6.1447 2 12 2 Z"
                    />
                    <path d="M4.5686 16.353 C2.915 14.8839 2 12.9769 2 11 C2 6.5817 6.4772 3 12 3 C17.5228 3 22 6.5817 22 11 C22 15.4183 17.5228 19 12 19 C11.1845 19 10.3721 18.9202 9.5808 18.7624 L5 21 L4.5686 16.353 Z" />
                    <path
                      className="chatbot-eyes"
                      d="M11 8.6028L11.4521 11.5685M14.9543 8L15.4064 10.9657"
                    />
                  </g>
                </svg>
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
