import Modal from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { TriangleAlert } from "lucide-react";
import React, { useEffect } from "react";
import SubmitBtn from "@/components/shared/submit-btn";
import { useDeleteEquipmentTag } from "../hooks/useEquipment";

type DeleteEquipmentTagModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tagId: string | undefined;
  tagCode?: string;
};

const DeleteEquipmentTagModal = ({
  open,
  onOpenChange,
  tagId,
  tagCode,
}: DeleteEquipmentTagModalProps) => {
  const { mutate, isPending, isSuccess } = useDeleteEquipmentTag();

  const handleDeleteEquipmentTag = () => {
    if (!tagId) return;
    mutate(tagId);
  };

  useEffect(() => {
    if (isSuccess) {
      onOpenChange(false);
    }
  }, [isSuccess, onOpenChange]);

  return (
    <Modal onOpenChange={onOpenChange} open={open} size="sm">
      <div className="flex flex-col items-center justify-center">
        <div className="bg-destructive/10 mb-7 flex size-25 items-center justify-center rounded-full p-1">
          <TriangleAlert className="text-destructive" size={60} />
        </div>
        <div className="mb-4 flex flex-col items-center gap-2">
          <span className="text-center text-xl font-bold">
            คุณต้องการลบรหัสประจำอุปกรณ์{" "}
            {tagCode && <span className="text-destructive">{tagCode}</span>}{" "}
            ใช่หรือไม่?
          </span>
          <p className="text-muted-foreground text-center text-xs">
            การลบจะไม่สามารถกู้คืนได้
            และรหัสประจำอุปกรณ์นี้จะถูกนำออกจากระบบทันที
          </p>
        </div>

        <div className="mt-5 flex w-full flex-col items-center gap-3">
          <SubmitBtn
            variant="destructive"
            size="lg"
            onClick={handleDeleteEquipmentTag}
            className="w-full"
            title="ใช่ ลบเลย"
            pending={isPending}
          />
          <Button
            variant="outline"
            size="lg"
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            ไม่ เก็บไว้ก่อน
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteEquipmentTagModal;
