import React from "react";
import ApprovalWrapper from "@/feature/approval/components/approval-wrapper";

interface ApprovalPageProps {
  params: { token: string };
}

const page = async ({ params }: ApprovalPageProps) => {
  const { token } = await params;

  console.log("token ", token);

  return (
    <div className="w-full">
      <ApprovalWrapper token={token} />
    </div>
  );
};

export default page;
