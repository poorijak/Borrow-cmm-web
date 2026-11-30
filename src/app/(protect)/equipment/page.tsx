import BreadcrumLink from "@/components/shared/breadcrumb-link";
import EquipmentContent from "@/feature/equipment/components/equipment-content";
import React, { Suspense } from "react";

const page = () => {
  const breadcrumb = [
    {
      label: "หน้าแรก",
      href: "/",
    },
  ];
  return (
    <div className="space-y-5">
      <BreadcrumLink items={breadcrumb} page="อุปกรณ์ทั้งหมด" />
      <h1 className="text-3xl font-bold">อุปกรณ์ทั้งหมด</h1>
      <Suspense fallback={<p role="status">กำลังโหลดอุปกรณ์...</p>}>
        <EquipmentContent />
      </Suspense>
    </div>
  );
};

export default page;
