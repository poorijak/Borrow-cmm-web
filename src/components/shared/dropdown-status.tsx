import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Badge } from "../ui/badge";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type styleButtonType = {
  bgColor?: string;
  textColor?: string;
};

type Option<T extends string> = {
  value: T;
  label: string;
  icon?: React.ReactNode;
  style?: styleButtonType;
  clasName?: string;
};

interface DropdownStatusProps<T extends string> {
  value: T;
  onStatusChange: (v: T) => void;
  option: Option<T>[];
  readOnly?: boolean;
}

export default function DropdownStatus<T extends string>({
  value,
  onStatusChange,
  option,
  readOnly = false,
}: DropdownStatusProps<T>) {
  const currentStatus = option.find((o) => o.value === value);
  const badge = (
    <Badge
      style={{ backgroundColor: currentStatus?.style?.bgColor }}
      className={cn(
        "text-md rounded-md py-1 md:py-1.5",
        !readOnly && "hover:cursor-pointer",
        currentStatus?.clasName,
      )}
    >
      {currentStatus?.icon}
      <span style={{ color: currentStatus?.style?.textColor }}>
        {currentStatus?.label}
      </span>
      {!readOnly && (
        <ChevronDown style={{ color: currentStatus?.style?.textColor }} />
      )}
    </Badge>
  );

  if (readOnly) return badge;

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{badge}</DropdownMenuTrigger>

        <DropdownMenuContent>
          {option.map((opt, i) => (
            <DropdownMenuItem
              key={i}
              onClick={() => onStatusChange(opt.value)}
              disabled={currentStatus?.value === opt.value}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
