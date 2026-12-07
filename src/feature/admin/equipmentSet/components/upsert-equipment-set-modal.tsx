"use client";

import InputForm from "@/components/shared/form-input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Icon } from "@iconify/react";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { equipmentSetFormSchema, EquipmentSetFormValue } from "@/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Equipment } from "@/feature/equipment/types";
import { EquipmentSet, EquipmentSetItemDetail } from "../types";
import { cn, getPublicUrl } from "@/lib/utils";
import SubmitBtn from "@/components/shared/submit-btn";
import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "@/components/custom/image";
import CustomImage from "@/components/custom/image";
import { Button } from "@/components/ui/button";
import FindEquipmentModal from "./findEquipment-modal";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUpsertEquipmentSet } from "../hooks/useEquipmentSet";

interface UpsertEquipmentSetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data?: EquipmentSet | null;
}

const UpsertEquipmentSetModal = ({
  open,
  onOpenChange,
  data: equipmentSet,
}: UpsertEquipmentSetModalProps) => {
  const [existingRemove, setExistingRemove] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [isActiveTab, setIsActiveTab] = useState("รายละเอียด");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [findEqModalOpen, setFindEqModalOpen] = useState(false);
  const [newEqList, setNewEqList] = useState<EquipmentSetItemDetail[]>(
    equipmentSet?.equipmentSetItems ?? [],
  );

  const { mutate: upsertEquipmentSet, isPending } = useUpsertEquipmentSet();

  useEffect(() => {
    setFindEqModalOpen(false);
  }, [isActiveTab]);

  const isCreate = !equipmentSet?.id;

  const imageSrc: string | undefined = preview
    ? preview
    : !existingRemove && equipmentSet?.mainImage
      ? getPublicUrl(equipmentSet.mainImage)
      : undefined;

  const form = useForm<EquipmentSetFormValue>({
    resolver: zodResolver(equipmentSetFormSchema),
    defaultValues: equipmentSet
      ? {
          title: equipmentSet.title,
          imageKey: equipmentSet.mainImage,
          status: equipmentSet.status,
          description: equipmentSet.description ?? "",
          equipmentSetId: equipmentSet.id,
        }
      : {
          title: "",
          description: "",
          imageFile: undefined,
          status: "active",
        },
    mode: "onSubmit",
  });

  useEffect(() => {
    if (!open) return;

    if (equipmentSet) {
      form.reset({
        title: equipmentSet.title,
        imageKey: equipmentSet.mainImage,
        imageFile: undefined,
        status: equipmentSet.status,
        description: equipmentSet.description ?? "",
        equipmentSetId: equipmentSet.id,
      });
      setNewEqList(equipmentSet.equipmentSetItems ?? []);
      setExistingRemove(false);
      setPreview(null);
      setIsActiveTab("รายละเอียด");
    } else {
      form.reset({
        title: "",
        description: "",
        imageFile: undefined,
        status: "active",
      });
      setNewEqList([]);
      setExistingRemove(false);
      setPreview(null);
      setIsActiveTab("รายละเอียด");
    }
  }, [equipmentSet, open, form]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
    if (!file) return;

    form.setValue("imageFile", file, { shouldDirty: true });
    const url = URL.createObjectURL(file);
    setPreview(url);
  };

  const handleRemoveImage = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (preview) {
      URL.revokeObjectURL(preview);
      setPreview(null);
      form.setValue("imageFile", undefined, { shouldDirty: true });
      return;
    }
    setExistingRemove(true);
    form.setValue("imageKey", undefined, { shouldDirty: true });
  };

  const handleFindEqOpen = () => {
    setFindEqModalOpen((prev) => !prev);
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleNext = async () => {
    const isFirstPageValid = await form.trigger(["title", "description"]);
    if (isFirstPageValid) {
      setIsActiveTab("อุปกรณ์");
    }
  };

  const handleCofirmSelectedEquipment = (equipment: Equipment[]) => {
    const newEq: EquipmentSetItemDetail[] = equipment.map((eq) => ({
      id: eq.id,
      setId: equipmentSet?.id ?? "",
      equipment: eq,
      equipmentId: eq.id,
      quantity: 1,
    }));

    setNewEqList((prev) => [...prev, ...newEq]);
  };

  const handleQuantityChange = (id: string, delta: number) => {
    setNewEqList((prev) => {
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

  useEffect(() => {
    if (!isCreate) return;
    form.setValue(
      "equipmentSetItem",
      newEqList.map((i) => ({
        equipmentId: i.equipmentId,
        quantity: i.quantity,
      })),
      { shouldValidate: false },
    );
  }, [newEqList, form, isCreate]);

  const handleSubmit = (values: EquipmentSetFormValue) => {
    upsertEquipmentSet(values, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <>
      <Dialog onOpenChange={onOpenChange} open={open}>
        <DialogContent
          className={cn(
            "flex flex-col gap-0",
            isCreate ? "min-h-[660px]" : "min-h-[520px]",
          )}
        >
          <DialogHeader className="mb-4">
            <DialogTitle>
              {isCreate ? "เพิ่มเซ็ตอุปกรณ์ใหม่" : "แก้ไขเซ็ตอุปกรณ์"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {isCreate ? "เพิ่มเซ็ตอุปกรณ์ใหม่" : "แก้ไขเซ็ตอุปกรณ์"}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-1 flex-col gap-4">
            {/* Image upload area */}
            {/* {isActiveTab === "รายละเอียด" &&
              ()} */}

            {/* Tabs */}
            <Tabs
              className="flex flex-1 flex-col"
              value={isActiveTab}
              onValueChange={setIsActiveTab}
            >
              {isCreate && (
                <TabsList className="text-muted-foreground mb-3 inline-flex h-8 w-full items-center justify-start rounded-none border-b bg-transparent p-0">
                  <TabsTrigger
                    value="รายละเอียด"
                    className="ring-offset-background focus-visible:ring-ring data-[state=active]:bg-background text-muted-foreground data-[state=active]:border-b-primary data-[state=active]:text-primary relative inline-flex h-8 items-center justify-center rounded-none border-b-2 border-b-transparent bg-transparent px-4 py-1 pt-2 pb-3 text-sm font-medium whitespace-nowrap shadow-none transition-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-[state=active]:font-semibold data-[state=active]:shadow-none"
                  >
                    <span>
                      <Icon icon="mynaui:one-circle" />
                    </span>
                    รายละเอียด
                  </TabsTrigger>
                  <TabsTrigger
                    value="อุปกรณ์"
                    className="ring-offset-background focus-visible:ring-ring data-[state=active]:bg-background text-muted-foreground data-[state=active]:border-b-primary data-[state=active]:text-primary relative inline-flex h-8 items-center justify-center rounded-none border-b-2 border-b-transparent bg-transparent px-4 py-1 pt-2 pb-3 text-sm font-medium whitespace-nowrap shadow-none transition-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-[state=active]:font-semibold data-[state=active]:shadow-none"
                  >
                    <span>
                      <Icon icon="mynaui:two-circle" />
                    </span>
                    อุปกรณ์
                  </TabsTrigger>
                  <div className="flex-1 border-b border-transparent"></div>
                </TabsList>
              )}

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleSubmit)}
                  onChange={() => form.clearErrors()}
                  className="flex flex-1 flex-col"
                >
                  <TabsContent
                    value="รายละเอียด"
                    className="mt-0 flex flex-1 flex-col justify-between data-[state=inactive]:hidden"
                  >
                    <div className="space-y-4">
                      {imageSrc ? (
                        <div className="relative h-48 w-full cursor-pointer overflow-hidden rounded-lg border">
                          <Image
                            alt="Preview-equipment-set"
                            src={imageSrc}
                            fill
                            unoptimized
                            className="object-contain"
                          />
                          <div
                            className="text-destructive absolute top-4 right-4"
                            onClick={handleRemoveImage}
                          >
                            <Trash2 size={20} />
                          </div>
                        </div>
                      ) : (
                        <div
                          className="flex items-center justify-center border border-dashed py-8 hover:cursor-pointer"
                          onClick={triggerFileInput}
                        >
                          <div className="flex flex-col items-center gap-3">
                            <div className="flex items-center justify-center rounded-full">
                              <Icon
                                className="size-20"
                                icon="fluent-color:image-48"
                              />
                            </div>
                            <div className="flex flex-col gap-1 text-center text-xs">
                              <p className="text-blue-800">
                                Drop your image here or{" "}
                                <span className="text-primary font-bold">
                                  upload
                                </span>
                              </p>
                              <span className="text-muted-foreground/60 text-[10px]">
                                Support PNG , JPG , JPEG , WEBP
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      <input
                        hidden
                        accept="image/*"
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                      />
                      <InputForm
                        control={form.control}
                        label="ชื่อเซ็ตอุปกรณ์"
                        placeholder="ระบุชื่อเซ็ตอุปกรณ์..."
                        name="title"
                        required
                      />
                      <InputForm
                        type="textArea"
                        control={form.control}
                        label="คำอธิบายเพิ่มเติม"
                        name="description"
                        placeholder="ระบุคำอธิบายของเซ็ตอุปกรณ์..."
                        required
                      />
                    </div>

                    <div className="mt-auto space-y-4">
                      <Separator />
                      {isCreate ? (
                        <Button
                          onClick={handleNext}
                          type="button"
                          className="w-full"
                        >
                          ต่อไป
                        </Button>
                      ) : (
                        <SubmitBtn
                          title="บันทึก"
                          className="w-full"
                          pending={isPending}
                        />
                      )}
                    </div>
                  </TabsContent>

                  {isCreate && (
                    <TabsContent
                      value="อุปกรณ์"
                      className="mt-0 flex flex-1 flex-col gap-4 data-[state=inactive]:hidden"
                    >
                      <ScrollArea className="h-[370px]">
                        <div className="flex flex-col gap-3">
                          {newEqList && newEqList.length > 0 ? (
                            newEqList.map((eqSet, i) => (
                              <div
                                key={eqSet.id}
                                className="flex items-center justify-between gap-3 border-b pr-4 pb-2"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <p className="text-muted-foreground w-5 shrink-0 text-sm">
                                    {i + 1}
                                  </p>
                                  <div className="relative size-[40px] shrink-0 rounded-sm border">
                                    <CustomImage
                                      fill
                                      src={getPublicUrl(
                                        eqSet.equipment.mainImage,
                                      )}
                                      alt="equipment"
                                      className="object-contain"
                                    />
                                  </div>
                                  <span className="text-xs font-medium md:text-sm">
                                    {eqSet.equipment.title}
                                  </span>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                  <Button
                                    type="button"
                                    onClick={() =>
                                      handleQuantityChange(eqSet.id, -1)
                                    }
                                    variant="outline"
                                    size="icon-xs"
                                  >
                                    <Minus />
                                  </Button>
                                  <input
                                    className="w-7 [appearance:textfield] text-center [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    type="number"
                                    value={eqSet.quantity}
                                    onChange={(e) => {
                                      const val =
                                        e.target.value === ""
                                          ? 0
                                          : Math.max(0, Number(e.target.value));
                                      setNewEqList((prev) =>
                                        prev.map((i) =>
                                          i.id === eqSet.id
                                            ? { ...i, quantity: val }
                                            : i,
                                        ),
                                      );
                                    }}
                                    onBlur={() => {
                                      if (
                                        !eqSet.quantity ||
                                        eqSet.quantity < 1
                                      ) {
                                        setNewEqList((prev) =>
                                          prev.map((i) =>
                                            i.id === eqSet.id
                                              ? { ...i, quantity: 1 }
                                              : i,
                                          ),
                                        );
                                      }
                                    }}
                                  />
                                  <Button
                                    type="button"
                                    onClick={() =>
                                      handleQuantityChange(eqSet.id, +1)
                                    }
                                    variant="outline"
                                    size="icon-xs"
                                  >
                                    <Plus />
                                  </Button>
                                  <Button
                                    type="button"
                                    onClick={() =>
                                      setNewEqList((prev) =>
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
                            ))
                          ) : (
                            <div className="flex h-[370px] w-full flex-col items-center justify-center">
                              <p className="text-muted-foreground text-sm">
                                ไม่พบอุปกรณ์
                              </p>
                            </div>
                          )}
                        </div>
                      </ScrollArea>

                      <div className="mt-auto space-y-4 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full"
                          onClick={handleFindEqOpen}
                        >
                          <Plus />
                          เพิ่มอุปกรณ์ภายในเซ็ต
                        </Button>
                        <Separator />
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsActiveTab("รายละเอียด")}
                            className="w-1/3"
                          >
                            ย้อนกลับ
                          </Button>
                          <SubmitBtn
                            title="บันทึก"
                            className="w-2/3"
                            pending={isPending}
                          />
                        </div>
                      </div>
                    </TabsContent>
                  )}
                </form>
              </Form>
            </Tabs>
          </div>

          {isCreate && (
            <FindEquipmentModal
              open={findEqModalOpen}
              onOpenChange={setFindEqModalOpen}
              onSubmit={handleCofirmSelectedEquipment}
              prevEquipment={newEqList.map((eq) => eq.equipment)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UpsertEquipmentSetModal;
