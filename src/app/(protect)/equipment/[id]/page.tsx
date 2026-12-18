import EquipmentWrapper from "@/feature/equipment/components/equipment-wrapper";
import { getUser } from "@/feature/users/server/user";
import React, { Suspense } from "react";

interface equipmentPageProps {
  params: { id: string };
}

const page = async ({ params }: equipmentPageProps) => {
  const { id } = await params;
  const user = await getUser();

  return (
    <Suspense fallback={null}>
      <EquipmentWrapper id={id} user={user} />
    </Suspense>
  );
};

export default page;
