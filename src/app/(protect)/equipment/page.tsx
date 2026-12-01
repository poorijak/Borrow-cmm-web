import EquipmentHeader from "@/feature/equipment/components/equipment-header";
import EquipmentContent from "@/feature/equipment/components/equipment-content";
import React, { Suspense } from "react";

const page = () => {
  return (
    <div className="space-y-5">
      <EquipmentHeader />
      <Suspense fallback={null}>
        <EquipmentContent />
      </Suspense>
    </div>
  );
};

export default page;
