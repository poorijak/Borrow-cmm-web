import LabHeader from "@/feature/admin/laboratory/components/lab-header";
import LaboratoryList from "@/feature/admin/laboratory/components/lab-list";
import type { ActiveStatus } from "@/common/types";
import React from "react";
import { getUser } from "@/feature/users/server/user";
import { ROLES } from "@/feature/users/types";

interface LaboratoryPageProps {
  searchParams: Promise<{
    status?: string;
    page?: string;
    search?: string;
  }>;
}

const page = async ({ searchParams }: LaboratoryPageProps) => {
  const canManage = (await getUser())?.role === ROLES.ADMIN;
  const status = (await searchParams).status as ActiveStatus;
  const page = parseInt((await searchParams).page || "1");
  const search = (await (await searchParams).search) || "";

  return (
    <div className="space-y-5">
      <LabHeader canManage={canManage} />
      <LaboratoryList
        status={status}
        page={page}
        search={search}
        canManage={canManage}
      />
    </div>
  );
};

export default page;
