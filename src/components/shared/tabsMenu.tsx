import React from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface TabItem {
  name: string;
  value: string;
  key?: string;
  href?: string;
  badge?: React.ReactNode | number | string;
}

interface TabsMenuProps {
  tabItems: TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  stretch?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const TabsMenu = ({
  tabItems,
  defaultValue,
  value,
  onValueChange,
  className,
  children,
  stretch = false,
}: TabsMenuProps) => {
  return (
    <div className={cn("w-full", className)}>
      <Tabs
        defaultValue={defaultValue || tabItems[0]?.value}
        value={value}
        onValueChange={onValueChange}
        className="w-full"
      >
        <div className="w-full border-b">
          <TabsList
            className={cn(
              "relative -mb-px flex h-auto flex-wrap justify-start rounded-none bg-transparent p-0",
              stretch && "w-full",
            )}
          >
            {tabItems.map((tab) => {
              const content = (
                <span className="flex items-center gap-2">
                  {tab.name}
                  {tab.badge !== undefined && (
                    <span className="flex size-5 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {tab.badge}
                    </span>
                  )}
                </span>
              );

              if (tab.href) {
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="relative rounded-none border-b-2 border-transparent bg-transparent px-5 py-3 text-sm font-medium text-slate-500 shadow-none transition-none data-[state=active]:border-b-blue-500 data-[state=active]:text-blue-600 data-[state=active]:shadow-none"
                    asChild
                  >
                    <Link href={tab.href}>{content}</Link>
                  </TabsTrigger>
                );
              }

              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="relative rounded-none border-b-2 border-transparent bg-transparent px-5 py-3 text-sm font-medium text-slate-500 shadow-none transition-none data-[state=active]:border-b-blue-500 data-[state=active]:text-blue-600 data-[state=active]:shadow-none"
                >
                  {content}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>
        {children}
      </Tabs>
    </div>
  );
};

export { TabsContent };
export default TabsMenu;
