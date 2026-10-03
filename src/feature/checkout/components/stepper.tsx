import { cn } from "@/lib/utils";
import { AwardIcon, Check, LoaderCircle } from "lucide-react";
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { BorrowFormValues } from "@/schemas";

export interface StepItem {
  id: "step1" | "equipment" | "lab";
  title: string;
}

interface StepperProps {
  steps: StepItem[];
  activeState: number;
  setActiveState: (state: number) => void;
  form: UseFormReturn<BorrowFormValues>;
}

const Stepper = ({
  steps,
  activeState,
  setActiveState,
  form,
}: StepperProps) => {
  const getStepHeader = (index: number) => {
    if (activeState === index) {
      return <LoaderCircle size={14} className="animate-spin" />;
    }

    if (index < activeState) {
      return <Check size={14} />;
    }

    return <span>{index + 1}</span>;
  };

  const handleClickActiveStep = async (targetStep: number) => {
    if (targetStep === activeState) return;

    if (targetStep < activeState) {
      setActiveState(targetStep);
      return;
    }

    for (let i = activeState; i < targetStep; i++) {
      const stepField = steps[i].id;
      const isValid = stepField ? await form.trigger(stepField) : true;

      console.log({
        step: stepField,
        valid: isValid,
        index: i,
      });

      if (!isValid) {
        setActiveState(i);
        return;
      }
    }

    setActiveState(targetStep);
  };

  return (
    <div className="w-full px-0 pt-5 md:px-20 md:py-15">
      <div className="flex w-full items-start">
        {steps.map((item, i) => (
          <React.Fragment key={i}>
            <div
              className="z-10 flex w-20 flex-col items-center gap-2 text-center hover:cursor-pointer md:w-28"
              onClick={() => handleClickActiveStep(i)}
            >
              <div
                className={cn(
                  "bg-primary/20 border-primary/60 flex size-6 shrink-0 items-center justify-center rounded-full text-sm text-white transition-colors duration-300",
                  activeState === i
                    ? "ring-primary border-primary/40 text-primary animate-ring-shrink border-2"
                    : activeState > i
                      ? "bg-primary border-2 text-white"
                      : "bg-gray-300 text-white",
                )}
              >
                {getStepHeader(i)}
              </div>

              <span
                className={cn(
                  "text-xs leading-tight font-medium wrap-break-word transition-colors",
                  activeState >= i ? "text-primary" : "text-gray-400",
                )}
              >
                {item.title}
              </span>
            </div>

            {i < steps.length - 1 && (
              <div className="relative -mx-5 mt-3 h-0.5 flex-1 bg-gray-200 md:-mx-6">
                <div
                  className={cn(
                    "bg-primary absolute top-0 left-0 h-full transition-all duration-500",
                    activeState > i ? "w-full" : "w-0",
                  )}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default Stepper;
