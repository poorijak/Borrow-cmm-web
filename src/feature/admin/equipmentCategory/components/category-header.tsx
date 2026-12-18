"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import AddCategoryModal from "./upsert-modal";

const CategoryHeader = ({ canManage }: { canManage: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <header className="flex flex-col gap-4">
          <h2 className="text-3xl font-bold">หมวดหมู่อุปกรณ์</h2>
        </header>
        {canManage && (
          <div>
            <Button
              size="lg"
              className="w-full"
              onClick={() => setIsOpen(true)}
            >
              <Plus />
              <span>เพิ่มหมวดหมู่</span>
            </Button>
          </div>
        )}
      </div>
      {canManage && <AddCategoryModal onOpenChange={setIsOpen} open={isOpen} />}
    </div>
  );
};

export default CategoryHeader;
