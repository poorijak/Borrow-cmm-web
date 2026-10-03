"use client";

import React, { useEffect, useState } from "react";
import Stepper from "./stepper";
import { Button } from "@/components/ui/button";
import UserInformation from "./user-information";
import { useGetMyBag } from "@/feature/bag/hooks/useMyBag";
import { borrowRequest } from "../types";
import { User } from "@/feature/users/types";
import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { borrowFormSchema, BorrowFormValues } from "@/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import BorrowInformation from "./borrow-information";
import { useMutateCheckout } from "../hooks/useCheckout";
import SubmitBtn from "@/components/shared/submit-btn";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { dataTagErrorSymbol } from "@tanstack/react-query";

interface StepperFormProps {
  user: User | null;
}

const initialStep1Values = {
  fullName: "",
  studentId: "",
  phone: "",
  email: "",
  educationLevel: "",
  idCardImageFile: undefined,
  usedUserProfile: true,
};

const initialStep2Values = {
  subjectId: "",
  teacherId: "",
  purpose: "",
  additionalItems: "",
  borrowRange: {
    from: undefined,
    to: undefined,
  },
};

const initialStep3Values = {
  subjectId: "",
  teacherId: "",
  usageDetails: "",
  memberNames: "",
};

const StepperForm = ({ user }: StepperFormProps) => {
  const [activeStep, setActiveStep] = useState(0);
  const { data: borrowBag } = useGetMyBag();

  console.log(borrowBag);

  const { mutate, isPending } = useMutateCheckout();

  const hasEquipment =
    (borrowBag?.equipmentItems?.filter((equipment) => equipment.isSelected)
      .length ?? 0) > 0 ||
    (borrowBag?.equipmentSetItems.filter((set) => set.isAvailable).length ??
      0) > 0;

  const hasLab =
    (borrowBag?.labItems?.filter((lab) => lab.isSelected).length ?? 0) > 0;

  const isEmpty = !hasEquipment && !hasLab;

  const form = useForm<BorrowFormValues>({
    resolver: zodResolver(borrowFormSchema),
    defaultValues: {
      step1: initialStep1Values,
      equipment: hasEquipment ? initialStep2Values : undefined,
      lab: hasLab ? initialStep3Values : undefined,
    },
  });

  useEffect(() => {
    if (hasEquipment && !form.getValues("equipment")) {
      form.setValue("equipment", initialStep2Values);
    }
    if (hasLab && !form.getValues("lab")) {
      form.setValue("lab", initialStep3Values);
    }
  }, [hasEquipment, hasLab, form]);

  const equipmentItems = borrowBag?.equipmentItems.filter(
    (item) => item.isSelected,
  );
  const equipmentSets = borrowBag?.equipmentSetItems.filter(
    (item) => item.isSelected && item.isAvailable,
  );

  const labItems = borrowBag?.labItems.filter((lab) => lab.isSelected);

  const steps = [
    {
      id: "step1" as const,
      title: "ข้อมูลผู้ยืม",
      content: <UserInformation />,
    },
    ...(hasEquipment
      ? [
          {
            id: "equipment" as const,
            title: "ยืมอุปกรณ์",
            content: (
              <BorrowInformation
                equipmentItem={equipmentItems}
                equipmemntSetItem={equipmentSets}
              />
            ),
          },
        ]
      : []),
    ...(hasLab
      ? [
          {
            id: "lab" as const,
            title: "จองห้องปฏิบัติการ",
            content: <BorrowInformation labItem={labItems} />,
          },
        ]
      : []),
  ];

  const isLastStep = activeStep === steps.length - 1;

  const handleNextState = async () => {
    const currentStepField = steps[activeStep]?.id;
    const isStepValid = currentStepField
      ? await form.trigger(currentStepField)
      : true;

    if (isStepValid) {
      if (isLastStep) {
        form.handleSubmit(handleSubmit)();
        return;
      }
      setActiveStep((prev) => prev + 1);
    }
  };

  const handlePrevState = () => {
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  const handleSubmit = (data: BorrowFormValues) => {
    mutate(data, {
      onSuccess: () => {
        form.reset({
          step1: initialStep1Values,
          equipment: initialStep2Values,
          lab: initialStep3Values,
        });
      },
    });
  };

  return (
    <>
      {isEmpty ? (
        <div className="flex min-h-[65vh] w-full flex-col items-center justify-center gap-5">
          <div className="rounded-full bg-blue-100 p-7">
            <Icon
              icon="mdi:robot-confused-outline"
              className="text-primary size-32"
            />
          </div>
          <h2 className="text-lg font-bold">
            กรุณาเลือก <span className="text-primary">อุปกรณ์</span> หรือ{" "}
            <span className="text-primary">ห้องปฏิบัติการ</span> ก่อน!
          </h2>
          <Button asChild>
            <Link href={"/"}>
              <ArrowLeft />
              ไปหน้าแรก
            </Link>
          </Button>
        </div>
      ) : (
        <div className="flex h-full flex-col justify-between gap-10">
          <div className="space-y-5">
            <Stepper
              steps={steps}
              activeState={activeStep}
              setActiveState={setActiveStep}
              form={form}
            />

            <div className="h-auto w-full px-0 md:h-[500px] md:px-24">
              <FormProvider {...form}>
                <form
                  onSubmit={form.handleSubmit(handleSubmit, (data) => {
                    console.log("handle", data);
                  })}
                >
                  {steps[activeStep]?.content}
                </form>
              </FormProvider>
            </div>
          </div>

          <div className="flex w-full justify-end gap-3">
            {activeStep !== 0 && (
              <Button
                disabled={activeStep === 0}
                size="lg"
                onClick={handlePrevState}
                variant="outline"
              >
                <ArrowLeft /> ย้อนกลับ
              </Button>
            )}
            {isLastStep ? (
              <SubmitBtn
                title="ยืนยันทำรายการ"
                icon={Send}
                size="lg"
                pending={isPending}
                onClick={() =>
                  form.handleSubmit(handleSubmit, (data) => {
                    console.log("handle", data);
                  })()
                }
                className="bg-green-600 hover:bg-green-700"
              />
            ) : (
              <Button type="button" size="lg" onClick={handleNextState}>
                ถัดไป <ArrowRight />
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default StepperForm;
