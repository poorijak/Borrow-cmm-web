import RequestWrapper from "@/feature/admin/requests/components/request-wrapper";
import { getUser } from "@/feature/users/server/user";
import { ROLES } from "@/feature/users/types";
import React from "react";

interface RequsetProps {
  params: { id: string };
}

const page = async ({ params }: RequsetProps) => {
  const { id } = await params;
  const user = await getUser();

  return (
    <div className="-m-5 min-h-[calc(100dvh-4rem)] bg-white p-5">
      <RequestWrapper
        id={id}
        canManage={user?.role === ROLES.ADMIN}
        canUpdateRequest={
          user?.role === ROLES.ADMIN || user?.role === ROLES.MODERATOR
        }
      />
    </div>
  );
};

export default page;
