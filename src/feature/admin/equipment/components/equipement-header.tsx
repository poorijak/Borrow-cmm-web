"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import UpsetEquipmentModal from "./upsert-equipment-modal";

interface EquipmentHeaderProps {
  canManage: boolean;
  type: "equipmentPage" | "equipmentWithCate";
  mainCateId?: string;
}

const EquipmentHeader = ({
  type,
  mainCateId,
  canManage,
}: EquipmentHeaderProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:gap-0">
      <header>
        <div className="text-3xl font-bold">
          {type === "equipmentPage" ? (
            <h2>อุปกรณ์</h2>
          ) : (
            <h2>อุปกรณ์ทั้งหมดในหมวดหมู่</h2>
          )}
        </div>
      </header>
      {canManage && (
        <Button size="lg" onClick={() => setIsModalOpen(true)}>
          <span>
            <Plus />
          </span>
          เพิ่มอุปกรณ์ใหม่
        </Button>
      )}

      {canManage && (
        <UpsetEquipmentModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          type={type}
          mainCateId={mainCateId}
        />
      )}
    </div>
  );
};

export default EquipmentHeader;
