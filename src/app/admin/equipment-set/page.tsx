import EquipmentSetHeader from "@/feature/admin/equipmentSet/components/equipment-set-header";
import EquipmentSetList from "@/feature/admin/equipmentSet/components/equipment-set-list";
import { ActiveStatus } from "@/common/types";
import React from "react";
import { getUser } from "@/feature/users/server/user";
import { ROLES } from "@/feature/users/types";

interface EquipmentSetPageProps {
  searchParams: Promise<{
    eqSetPage?: string;
    status?: string;
    search?: string;
  }>;
}

const page = async ({ searchParams }: EquipmentSetPageProps) => {
  const canManage = (await getUser())?.role === ROLES.ADMIN;
  const resolvedSearchParams = await searchParams;
  const status = resolvedSearchParams.status as ActiveStatus;
  const page = parseInt(resolvedSearchParams.eqSetPage || "1");
  const search = resolvedSearchParams.search;

  return (
    <div className="space-y-5">
      <EquipmentSetHeader canManage={canManage} />
      <EquipmentSetList
        status={status}
        page={page}
        search={search}
        canManage={canManage}
      />
    </div>
  );
};

export default page;
