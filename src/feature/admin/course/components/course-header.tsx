"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import UpsertCourseModal from "./upsert-course-modal";

const CourseHeader = ({ canManage }: { canManage: boolean }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">จัดการรายวิชา</h1>
        {canManage && (
          <Button size="lg" onClick={() => setIsModalOpen(true)}>
            <Plus />
            เพิ่มรายวิชา
          </Button>
        )}
      </div>
      {canManage && (
        <UpsertCourseModal onOpenChange={setIsModalOpen} open={isModalOpen} />
      )}
    </div>
  );
};

export default CourseHeader;
