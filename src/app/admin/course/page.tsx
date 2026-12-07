import CourseHeader from "@/feature/admin/course/components/course-header";
import CourseList from "@/feature/admin/course/components/course-list";
import { ActiveStatus } from "@/common/types";
import React from "react";
import { getUser } from "@/feature/users/server/user";
import { ROLES } from "@/feature/users/types";

interface CoursePageProps {
  searchParams: Promise<{
    page?: string;
    status?: string;
    search?: string;
  }>;
}

const page = async ({ searchParams }: CoursePageProps) => {
  const canManage = (await getUser())?.role === ROLES.ADMIN;
  const status = (await searchParams).status as ActiveStatus;
  const page = parseInt((await (await searchParams).page) || "1");
  const search = (await (await searchParams).search) || "";

  return (
    <div className="space-y-5">
      <CourseHeader canManage={canManage} />
      <CourseList
        status={status}
        page={page}
        search={search}
        canManage={canManage}
      />
    </div>
  );
};

export default page;
