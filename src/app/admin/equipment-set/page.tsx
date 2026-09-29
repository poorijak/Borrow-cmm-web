import EquipmentSetHeader from "@/feature/admin/equipmentSet/components/equipment-set-header";
import EquipmentSetList from "@/feature/admin/equipmentSet/components/equipment-set-list";
import { ActiveStatus } from "@/common/types";
import React from "react";

interface EquipmentSetPageProps {
  searchParams: Promise<{
    eqSetPage?: string;
    status?: string;
    search?: string;
  }>;
}

const page = async ({ searchParams }: EquipmentSetPageProps) => {
  const resolvedSearchParams = await searchParams;
  const status = resolvedSearchParams.status as ActiveStatus;
  const page = parseInt(resolvedSearchParams.eqSetPage || "1");
  const search = resolvedSearchParams.search;

  return (
    <div className="space-y-5">
      <EquipmentSetHeader />
      <EquipmentSetList status={status} page={page} search={search} />
    </div>
  );
};

export default page;
