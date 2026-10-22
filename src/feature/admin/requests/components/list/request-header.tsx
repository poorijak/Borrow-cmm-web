"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import TabsMenu from "@/components/shared/tabsMenu";
import { EqStatus, LabStatus } from "@/feature/checkout/types";
import { getStatusConfig } from "@/lib/format/getStatusConfig";

const requestStatuses = [
  ...new Set([...Object.values(EqStatus), ...Object.values(LabStatus)]),
];
const tabsStatus = [
  { name: "ทั้งหมด", value: "all" },
  ...requestStatuses.map((status) => ({
    name: getStatusConfig(status).label,
    value: status,
  })),
];

const RequestHeader = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const status = searchParams.get("status") || "all";

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "all") params.delete("status");
    else params.set("status", value);
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-3xl font-bold">คำขอทั้งหมด</h2>
      </header>
      <TabsMenu
        tabItems={tabsStatus}
        value={status}
        onValueChange={handleStatusChange}
      />
    </div>
  );
};

export default RequestHeader;
