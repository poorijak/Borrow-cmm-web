"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import CreateDocumentModal from "./create-document-modal";

export default function DocumentsHeader() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">คลังข้อมูลป้าเป็ด AI</h1>
        <Button size="lg" onClick={() => setIsModalOpen(true)}>
          <Plus />
          เพิ่มเอกสาร
        </Button>
      </div>
      <CreateDocumentModal open={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  );
}
