import type { UIEvent } from "react";
import CustomImage from "@/components/custom/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getPublicUrl } from "@/lib/utils";
import type { EquipmentResponse } from "@/feature/equipment/types";

interface ChatEquipmentSelectProps {
  options: EquipmentResponse["data"];
  disabled: boolean;
  ariaLabel: string;
  onSelect: (id: string) => void;
  onScroll: (event: UIEvent<HTMLDivElement>) => void;
}

export default function ChatEquipmentSelect({
  options,
  disabled,
  ariaLabel,
  onSelect,
  onScroll,
}: ChatEquipmentSelectProps) {
  return (
    <Select value="" disabled={disabled} onValueChange={onSelect}>
      <SelectTrigger
        size="sm"
        className="gap-1.5 rounded-full px-2.5 text-xs font-medium"
        aria-label={ariaLabel}
      >
        <SelectValue placeholder="เพิ่มอุปกรณ์" />
      </SelectTrigger>
      <SelectContent onScrollCapture={onScroll}>
        {options.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            <div className="flex items-center gap-1">
              <div className="relative size-7">
                <CustomImage
                  src={getPublicUrl(item.mainImage)}
                  fill
                  alt=""
                  className="bg-muted-foreground/5 shrink-0 rounded-full object-contain p-1"
                />
              </div>
              {item.title}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
