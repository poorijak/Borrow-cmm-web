import Modal from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import React, { useEffect, useState } from "react";
import FindEquipmentModal from "./findEquipment-modal";
import { Equipment } from "@/feature/equipment/types";
import { EquipmentSet, EquipmentSetItemDetail } from "../types";
import { Separator } from "@/components/ui/separator";
import CustomImage from "@/components/custom/image";
import { getPublicUrl } from "@/lib/utils";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useMutateEquipmentSet } from "../hooks/useEquipmentSet";
import { AddEquipmentInSetValue } from "@/schemas";

interface AddEquipmentInSetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipmentSet: EquipmentSet | null;
}

const AddEquipmentInSetModal = ({
  open,
  onOpenChange,
  equipmentSet,
}: AddEquipmentInSetModalProps) => {
  const [isFindEquipment, setIsFindEquipment] = useState<boolean>(false);
  const [items, setItems] = useState<EquipmentSetItemDetail[]>(
    equipmentSet?.equipmentSetItems ?? [],
  );

  const { mutate, isPending } = useMutateEquipmentSet();

  useEffect(() => {
    setIsFindEquipment(false);
  }, [open]);

  useEffect(() => {
    setItems(equipmentSet?.equipmentSetItems ?? []);
  }, [equipmentSet, open]);

  const handleOpenFindEquipment = () => {
    setIsFindEquipment((prev) => !prev);
  };

  const handleCofirmSelectedEquipment = (equipment: Equipment[]) => {
    const newEq: EquipmentSetItemDetail[] = equipment.map((eq) => ({
      id: eq.id,
      setId: equipmentSet?.id ?? "",
      equipment: eq,
      equipmentId: eq.id,
      quantity: 1,
    }));

    setItems((prev) => [...prev, ...newEq]);
  };

  const handleQuantityChange = (id: string, delta: number) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target && target.quantity === 1 && delta < 0) {
        return prev.filter((i) => i.id !== id);
      }
      return prev.map((i) => {
        if (i.id === id) {
          const nextNumber = i.quantity + delta;
          return { ...i, quantity: nextNumber > 0 ? nextNumber : 1 };
        }
        return i;
      });
    });
  };

  const handleSubmitForm = () => {
    if (!equipmentSet?.id) return;
    mutate(
      {
        equipmentSetId: equipmentSet.id,
        equipmentSetItem: items.map((i) => ({
          equipmentId: i.equipmentId,
          quantity: i.quantity,
        })),
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <>
      <Modal title="อุปกรณในเซ็ต" open={open} onOpenChange={onOpenChange}>
        <Separator />
        <div className="relative z-60 flex flex-1 flex-col gap-4">
          <ScrollArea className="h-[400px]">
            <div className="flex flex-col gap-4">
              {items && items.length > 0 ? (
                items.map((eqSet, i) => {
                  const equipmentIndex = i + 1;

                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 border-b pb-2 hover:cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <p>{equipmentIndex}</p>
                        <div
                          className={"relative size-[40px] shrink-0 rounded-sm border"}
                        >
                          <CustomImage
                            fill
                            src={getPublicUrl(eqSet.equipment.mainImage)}
                            alt="equipment"
                            className="object-contain"
                          />
                        </div>
                        <div className="flex flex-col justify-center">
                          <span className="line-clamp-3 text-xs font-medium md:text-sm">
                            {eqSet.equipment.title}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-3 pr-3.5">
                        <Button
                          onClick={() => handleQuantityChange(eqSet.id, -1)}
                          variant="outline"
                          size="icon-xs"
                          // disabled={isPending}
                        >
                          <Minus />
                        </Button>
                        <input
                          className="[appearance:textfield] text-center md:w-7 w-4 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          type="number"
                          value={eqSet.quantity}
                          onChange={(e) => {
                            const val =
                              e.target.value === ""
                                ? 0
                                : Math.max(0, Number(e.target.value));

                            setItems((prev) =>
                              prev.map((i) =>
                                i.id === eqSet.id ? { ...i, quantity: val } : i,
                              ),
                            );
                          }}

                          onBlur={() => {
                            if (!eqSet.quantity || eqSet.quantity < 1) {
                              setItems((prev) =>
                                prev.map((i) =>
                                  i.id === eqSet.id ? { ...i, quantity: 1 } : i,
                                ),
                              );
                            }
                          }}
                        />
                        <Button
                          onClick={() => handleQuantityChange(eqSet.id, +1)}
                          variant="outline"
                          size="icon-xs"
                        >
                          <Plus />
                        </Button>
                        <Button
                          onClick={() =>
                            setItems((prev) =>
                              prev.filter((i) => i.id !== eqSet.id),
                            )
                          }
                          variant="outline"
                          size="icon-xs"
                          className="border-destructive text-destructive"
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex h-[400px] w-full flex-col items-center justify-center">
                  <p>ไม่พบอุปกรณ์</p>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="mt-auto flex justify-between">
            <Button variant="outline" onClick={() => handleOpenFindEquipment()}>
              เพิ่มอุปกรณ์ภายในเซ็ต
            </Button>
            <Button onClick={handleSubmitForm} disabled={isPending}>
              {isPending ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
          </div>
        </div>

        <FindEquipmentModal
          prevEquipment={items.map((e) => e.equipment)}
          open={isFindEquipment}
          onOpenChange={setIsFindEquipment}
          onSubmit={handleCofirmSelectedEquipment}
        />
      </Modal>
    </>
  );
};

export default AddEquipmentInSetModal;
