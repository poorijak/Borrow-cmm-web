"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import UpsertEquipmentSetModal from "./upsert-equipment-set-modal";

const EquipmentSetHeader = ({ canManage }: { canManage: boolean }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:gap-0">
      <header>
        <div className="text-3xl font-bold">
          <h2>เซ็ตอุปกรณ์</h2>
        </div>
      </header>
      {canManage && (
        <Button size="lg" onClick={() => setIsModalOpen(true)}>
          <span>
            <Plus />
          </span>
          เพิ่มเซ็ตอุปกรณ์ใหม่
        </Button>
      )}

      {canManage && (
        <UpsertEquipmentSetModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
        />
      )}
    </div>
  );
};

export default EquipmentSetHeader;
