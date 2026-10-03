import BreadcrumLink from "@/components/shared/breadcrumb-link";
import EquipmentSetContent from "@/feature/equipment-set/components/equipment-set-content";
import { getUser } from "@/feature/users/server/user";
import React, { Suspense } from "react";

const EquipmentSetPage = async () => {
  const user = await getUser();

  const breadcrumb = [
    {
      label: "หน้าแรก",
      href: "/",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-10 h-44">
        <BreadcrumLink items={breadcrumb} page="เซ็ตอุปกรณ์" />
        <div className="flex h-full w-full items-center justify-center">
          <h1 className="text-primary text-center text-5xl font-bold">
            ยืมเซ็ตอุปกรณ์
          </h1>
        </div>
      </div>

      <Suspense fallback={null}>
        <EquipmentSetContent userId={user?.id || ""} />
      </Suspense>
    </div>
  );
};

export default EquipmentSetPage;
