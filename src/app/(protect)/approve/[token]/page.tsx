import React from "react";
import ApprovalWrapper from "@/feature/approval/components/approval-wrapper";

interface ApprovalPageProps {
  params: { token: string };
}

const page = async ({ params }: ApprovalPageProps) => {
  const { token } = await params;

  console.log("token ", token);

  return (
    <div className="-m-5 min-h-[calc(100dvh-4rem)] bg-white p-5">
      <ApprovalWrapper token={token} />
    </div>
  );
};

export default page;
