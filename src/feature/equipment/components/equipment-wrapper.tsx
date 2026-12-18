"use client";

import React from "react";
import EquipmentHeader from "./equipment-header";
import EquipmentContent from "./equipment-content";
import { User } from "@/feature/users/types";

interface EquipmentWrapperProps {
  id?: string;
  user: User | null;
}

const EquipmentWrapper = ({ id, user }: EquipmentWrapperProps) => {

  return (
    <div>
      <EquipmentHeader title="อุปกรณ์ทั้งหมด" />
      <EquipmentContent initialMainCateId={id} />
    </div>
  );
};

export default EquipmentWrapper;
