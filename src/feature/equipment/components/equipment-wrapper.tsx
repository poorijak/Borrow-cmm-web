"use client";

import React from "react";
import EquipmentHeader from "./equipment-header";
import EquipmentContent from "./equipment-content";
import { useGetEquipmentByCategoryId } from "../hooks/useEquipment";
import { User } from "@/feature/users/types";
import { useEquipmentSocket } from "@/feature/admin/equipment/hooks/useEquipmentSocket";

import { useSearchParams } from "next/navigation";

interface EquipmentWrapperProps {
  id: string;
  user: User | null;
}

const EquipmentWrapper = ({ id, user }: EquipmentWrapperProps) => {
  const sp = useSearchParams();
  const bookingDate = sp.get("bookingDate") || sp.get("startDate");
  const returnDate = sp.get("returnDate") || sp.get("endDate");

  const { data, isLoading } = useGetEquipmentByCategoryId(
    id,
    bookingDate,
    returnDate,
  );
  useEquipmentSocket();

  console.log(data);

  return (
    <div>
      <EquipmentHeader title={data?.category?.title} />
      <EquipmentContent
        data={data}
        isLoading={isLoading}
        userId={user!.id}
      />
    </div>
  );
};

export default EquipmentWrapper;
