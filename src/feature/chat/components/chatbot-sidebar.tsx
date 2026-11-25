"use client";

import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowUp, ChevronDown, Plus, X } from "lucide-react";
import { useChatbot } from "@/provider/chatbot-provider";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { useEffect, useRef, useState } from "react";
import {
  useConversationList,
  useMessagesList,
  useMutaionSend,
  useMutationConversation,
} from "../hook/use-chat";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";
import type { SendMessage } from "../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Trace, TraceLine, TraceTitle } from "@/components/ui/trace";
import ChatEquipmentCards from "./chat-equipment-cards";
import { Icon } from "@iconify/react";
import { Separator } from "@/components/ui/separator";

interface ChatbotSidebarProps {
  userId: string;
  userName: string;
}

const ChatSkeleton = ({ withUser = false }: { withUser?: boolean }) => (
  <div role="status" className="space-y-4">
    <span className="sr-only">
      {withUser ? "กำลังโหลดประวัติแชต..." : "ป้าเป็ดกำลังตอบ..."}
    </span>
    <div aria-hidden="true" className="space-y-4">
      {withUser && (
        <div className="flex justify-end">
          <div className="bg-muted w-3/5 rounded-xl px-3 py-3">
            <Skeleton className="h-4 w-full motion-reduce:animate-none" />
          </div>
        </div>
      )}
      <div className="border-border w-4/5 space-y-3 rounded-xl border bg-white px-3 py-3">
        <Skeleton className="h-4 w-14 motion-reduce:animate-none" />
        <Skeleton className="h-4 w-full motion-reduce:animate-none" />
        <Skeleton className="h-4 w-5/6 motion-reduce:animate-none" />
        <Skeleton className="h-4 w-2/3 motion-reduce:animate-none" />
      </div>
    </div>
  </div>
);

const ChatbotSidebar = ({ userId, userName }: ChatbotSidebarProps) => {
  const { open, setOpen } = useChatbot();
  const initializationAttempted = useRef(false);
  const [text, setText] = useState<string>("");
  const [pendingInput, setPendingInput] = useState<SendMessage | null>(null);
  const sendingRef = useRef(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const end = useRef<HTMLDivElement | null>(null);
  const conversation = useConversationList(userId);
  const rooms = conversation.data?.pages.flatMap((page) => page.data) ?? [];
  const selectedConversation =
    rooms.find((room) => room.id === selectedConversationId) ?? rooms[0];
  const messagesList = useMessagesList(selectedConversation?.id);
  const send = useMutaionSend(selectedConversation?.id);
  const newConversation = useMutationConversation(userId);

  const handleNewConversation = () => {
    if (newConversation.isPending) return;
    newConversation.mutate(undefined, {
      onSuccess: (conversation) => {
        setSelectedConversationId(conversation.id);
      },
    });
  };

  const { mutate: createConversation, isPending: creatingConversation } =
    newConversation;

  useEffect(() => {
    if (!open) {
      initializationAttempted.current = false;
      return;
    }
    if (
      !conversation.isSuccess ||
      rooms.length ||
      creatingConversation ||
      initializationAttempted.current
    )
      return;

    initializationAttempted.current = true;
    createConversation(undefined, {
      onSuccess: (room) => setSelectedConversationId(room.id),
    });
  }, [
    open,
    conversation.isSuccess,
    rooms.length,
    creatingConversation,
    createConversation,
  ]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messagesList.data, send.data]);

  useEffect(() => {
    const target = end.current;
    if (!target) return;

    const root = target.closest('[data-slot="scroll-area-viewport"]');

    const observer = new IntersectionObserver(
      ([entry]) => {
        setCanScrollDown(!entry.isIntersecting);
      },
      {
        root,
        threshold: 0,
        rootMargin: "0px",
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  const handleToBottom = () => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  const handleSubmit = (input?: SendMessage) => {
    if (
      !selectedConversation?.id ||
      sendingRef.current ||
      (!input && (!text.trim() || pendingInput))
    )
      return;
    const next = input ?? {
      content: text.trim(),
      clientRequestId: crypto.randomUUID(),
    };

    setPendingInput(next);
    sendingRef.current = true;
    if (!input) setText("");

    send.mutate(next, {
      onSuccess: () => {
        setPendingInput(null);
      },
      onSettled: () => {
        sendingRef.current = false;
      },
    });
  };

  return (
    <div
      className="flex h-full max-h-svh min-h-0 w-full min-w-0 flex-col overflow-hidden bg-white text-black"
      id="chatbot-sidebar"
    >
      <div className="flex shrink-0 items-center justify-between border-b p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button disabled={send.isPending}>
              <span className="flex items-center gap-2 truncate">
                {selectedConversation?.title ?? "ป้าเป็ด AI"}
                <ChevronDown size={15} />
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="max-h-80 w-fit overflow-y-auto"
          >
            {conversation.isPending ? (
              <DropdownMenuItem disabled>
                <Skeleton className="h-4 w-40" aria-hidden="true" />
                <span className="sr-only">กำลังโหลดห้องสนทนา...</span>
              </DropdownMenuItem>
            ) : conversation.isError && !rooms.length ? (
              <DropdownMenuItem
                onSelect={(event) => {
                  event.preventDefault();
                  void conversation.refetch();
                }}
              >
                โหลดห้องสนทนาไม่สำเร็จ ลองใหม่
              </DropdownMenuItem>
            ) : !rooms.length ? (
              <DropdownMenuItem disabled>ยังไม่มีห้องสนทนา</DropdownMenuItem>
            ) : (
              rooms.map((room) => (
                <DropdownMenuItem
                  key={room.id}
                  className={cn(
                    room.id === selectedConversation?.id &&
                      "bg-accent text-accent-foreground",
                  )}
                  aria-current={room.id === selectedConversation?.id}
                  onSelect={() => {
                    setSelectedConversationId(room.id);
                    setPendingInput(null);
                    send.reset();
                  }}
                >
                  <span className="truncate">{room.title}</span>
                </DropdownMenuItem>
              ))
            )}
            {conversation.hasNextPage && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={conversation.isFetchingNextPage}
                  onSelect={async (event) => {
                    event.preventDefault();
                    await conversation.fetchNextPage();
                  }}
                  className="text-primary justify-center"
                >
                  {conversation.isFetchingNextPage
                    ? "กำลังโหลด..."
                    : conversation.isFetchNextPageError
                      ? "โหลดไม่สำเร็จ ลองอีกครั้ง"
                      : "ดูเพิ่มเติม "}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleNewConversation}
            disabled={newConversation.isPending || send.isPending}
            aria-label="สร้างห้องสนทนาใหม่"
          >
            <Plus />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setOpen(false)}
            aria-label="ปิดแชต"
          >
            <X />
          </Button>
        </div>
      </div>
      <div
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(125, 125, 125, 0.1) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      >
        <ScrollArea
          fadeEdges={false}
          className="relative min-h-0 w-full min-w-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:!block"
        >
          <div className="w-full min-w-0 space-y-2 pr-3 pl-4">
            {(conversation.isPending ||
              newConversation.isPending ||
              (selectedConversation && messagesList.isPending)) && (
              <ChatSkeleton withUser />
            )}
            {messagesList.isSuccess &&
              messagesList.data.length === 0 &&
              !pendingInput &&
              !send.isPending &&
              !newConversation.isPending && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                  <Icon
                    fontSize={100}
                    icon="fluent-color:chat-bubbles-question-16"
                  />
                  <h1 className="text-xl font-bold break-words">
                    สวัสดีคุณ {userName}
                  </h1>
                  <h2 className="text-muted-foreground text-base">
                    อยากให้ป้าเป็ดช่วยอะไร?
                  </h2>
                </div>
              )}
            {!rooms.length && newConversation.isError && (
              <div role="alert" className="space-y-2 py-4">
                <p className="text-destructive text-sm">
                  สร้างห้องสนทนาไม่สำเร็จ กรุณาลองอีกครั้ง
                </p>
                <Button
                  variant="outline"
                  onClick={handleNewConversation}
                  disabled={newConversation.isPending}
                >
                  ลองอีกครั้ง
                </Button>
              </div>
            )}
            {messagesList.data?.map((message) => (
              <div
                className={cn(
                  message.role === "USER" && "my-4 flex flex-row-reverse gap-3",
                  message.role === "ASSISTANT" && "min-w-0 space-y-3",
                )}
                key={message.id}
              >
                <div
                  className={cn(
                    "max-w-fit min-w-0 rounded-xl px-4 py-3 text-sm break-words whitespace-pre-wrap shadow-xs",
                    message.role === "USER"
                      ? "bg-muted"
                      : "border-border border bg-white",
                  )}
                >
                  {message.role === "ASSISTANT" && (
                    <p className="text-primary mb-1 font-bold">ป้าเป็ด</p>
                  )}
                  {message.role === "ASSISTANT" ? (
                    <div className="max-w-full space-y-3 leading-6 whitespace-normal [&_a]:underline [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:whitespace-pre-wrap [&_strong]:font-bold [&_td]:border [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-5">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        skipHtml
                        components={{
                          table: ({ children }) => (
                            <div className="max-w-full overflow-x-auto">
                              <table className="w-full border-collapse">
                                {children}
                              </table>
                            </div>
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                      {message.role === "ASSISTANT" &&
                        message.equipmentCards &&
                        message.equipmentCards.length > 0 && (
                          <div className="flex flex-col gap-2.5">
                            <Separator />
                            <span className="text-sm font-bold">
                              อุปกรณ์ที่เกี่ยวข้อง
                            </span>
                            {/* <Separator /> */}
                            <ChatEquipmentCards
                              equipment={message.equipmentCards}
                            />
                          </div>
                        )}
                    </div>
                  ) : (
                    <p className="leading-6">{message.content}</p>
                  )}
                </div>
              </div>
            ))}
            {pendingInput &&
              !messagesList.data?.some(
                (message) =>
                  message.role === "USER" &&
                  message.clientRequestId === pendingInput.clientRequestId,
              ) && (
                <div className="flex justify-end">
                  <p className="bg-muted max-w-fit rounded-xl px-3 py-3 text-sm break-words whitespace-pre-wrap">
                    {pendingInput.content}
                  </p>
                </div>
              )}
            {send.isPending && (
              <Trace>
                <TraceLine status="running">
                  <TraceTitle>ป้าเป็ดกำลังคิด...</TraceTitle>
                </TraceLine>
              </Trace>
            )}
            {send.isError && pendingInput && (
              <div role="alert" className="space-y-2">
                <p className="text-destructive text-sm">
                  ส่งข้อความไม่สำเร็จ ลองส่งอีกครั้งได้ค่ะ
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSubmit(pendingInput)}
                >
                  ลองส่งอีกครั้ง
                </Button>
              </div>
            )}
            <div ref={end} className="h-px" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={handleToBottom}
            className={cn(
              "absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full transition-opacity duration-100 motion-reduce:transition-none",
              canScrollDown ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <ArrowDown />
          </Button>
        </ScrollArea>
        <div className="mt-auto flex shrink-0 flex-col gap-3 p-4">
          <div className="flex scrollbar-none gap-2 overflow-x-scroll">
            <Button
              variant="outline"
              className="w-fit shrink-0 rounded-full"
              size={"sm"}
            >
              เปรียบเทียบอุปกรณ์
            </Button>
            <Button
              variant="outline"
              className="w-fit shrink-0 rounded-full"
              size={"sm"}
            >
              เปรียบเทียบอุปกรณ์
            </Button>
            <Button
              variant="outline"
              className="w-fit shrink-0 rounded-full"
              size={"sm"}
            >
              เปรียบเทียบอุปกรณ์
            </Button>
            <Button
              variant="outline"
              className="w-fit shrink-0 rounded-full"
              size={"sm"}
            >
              เปรียบเทียบอุปกรณ์
            </Button>
          </div>
          <InputGroup className="rounded-2xl border-0 bg-white ring ring-[#0b0a0b12]">
            <InputGroupTextarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key !== "Enter" ||
                  e.shiftKey ||
                  e.nativeEvent.isComposing ||
                  e.nativeEvent.keyCode === 229
                )
                  return;

                e.preventDefault();
                if (!e.repeat) handleSubmit();
              }}
              aria-label="ข้อความถึงป้าเป็ด AI"
              disabled={!selectedConversation || !!pendingInput}
              maxLength={4000}
              placeholder="ข้อความถึงป้าเป็ด AI"
              className="placeholder:text-muted-foreground/50"
            />
            <InputGroupAddon align="block-end" className="flex justify-end">
              <InputGroupButton
                variant="default"
                className="rounded-full"
                size="icon-sm"
                onClick={() => handleSubmit()}
                aria-label="ส่งข้อความ"
                disabled={
                  !selectedConversation ||
                  !text.trim() ||
                  !!pendingInput ||
                  send.isPending
                }
              >
                <ArrowUp />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>
    </div>
  );
};

export default ChatbotSidebar;
