"use client";

import React, { useState } from "react";
import { SidebarTrigger } from "../ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ShoppingBag, ToggleLeft } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { User } from "@/feature/users/types";
import { cn } from "@/lib/utils";
import { useSignout } from "@/feature/auth/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import BagItems from "@/feature/bag/components/bag-items";
import { useGetMyBag } from "@/feature/bag/hooks/useMyBag";
import Link from "next/link";
import { useMyBagSocket } from "@/feature/bag/hooks/useMyBagSocket";
import { Button } from "@/components/ui/button";
import { useChatbot } from "@/provider/chatbot-provider";
import { SignOutIcon } from "@phosphor-icons/react";
import { Icon } from "@iconify/react";

interface SiteHeaderProps {
  className?: string;
  user: User;
  type?: "Admin" | "Student";
}

const SiteHeader = ({ user, type = "Student" }: SiteHeaderProps) => {
  const [openBag, setOpenBag] = useState(false);
  const { mutate: signOut } = useSignout();

  const { data } = useGetMyBag();

  useMyBagSocket();

  const isMobile = useIsMobile();

  return (
    <header
      className={cn(
        "bg-background sticky top-0 z-50 w-full border-b",
        type === "Admin" && "md:border-none",
      )}
    >
      <div className="flex h-16 items-center justify-between px-4">
        <SidebarTrigger className="md:hidden" />

        <div className="ml-auto flex items-center gap-4">
          {isMobile
            ? type === "Student" && (
                <div className="relative">
                  <Link href={"/bag"}>
                    <ShoppingBag className="text-muted-foreground size-5" />
                    {(data?.totalQty || 0) >= 1 && (
                      <div className="bg-primary absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full text-[10px] text-white">
                        {data && data?.totalQty > 99 ? "99+" : data?.totalQty}
                      </div>
                    )}
                  </Link>
                </div>
              )
            : type === "Student" && (
                <DropdownMenu open={openBag} onOpenChange={setOpenBag}>
                  <DropdownMenuTrigger>
                    <div className="relative">
                      <ShoppingBag className="text-muted-foreground size-5" />
                      {(data?.totalQty || 0) >= 1 && (
                        <div className="bg-primary absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full text-[10px] text-white">
                          {data && data?.totalQty > 99 ? "99+" : data?.totalQty}
                        </div>
                      )}
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="max-h-fit min-h-[550px] w-[550px] space-y-5 p-5"
                  >
                    <h3 className="text-xl font-bold">กระเป๋าของฉัน</h3>
                    <BagItems onOpenChange={setOpenBag} />
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(type === "Admin" ? "md:hidden" : "block")}
            >
              <div className="cursor-pointer">
                <Avatar>
                  <AvatarImage
                    src={
                      user.profileImage ||
                      "/images/placeholder/no-picture-profile.webp"
                    }
                  />
                  <AvatarFallback className="font-bold">
                    {user.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(user.role === "administrater" || user.role === "moderater") && (
                <DropdownMenuItem asChild>
                  <Link href={"/admin"}>หลังบ้าน</Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => signOut()}
              >
                <span className="text-destructive">ออกจากระบบ</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default SiteHeader;
