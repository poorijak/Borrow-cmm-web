"use client";
import { Separator } from "@/components/ui/separator";
import Image from "@/components/custom/image";
import Link from "next/link";
import React from "react";
import { ArrowRight } from "lucide-react";
import { ArrowRightIcon } from "@phosphor-icons/react";

const EquipmentSection = () => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="w-60 text-2xl font-bold">บริการสำหรับนักศึกษา</h1>
      </div>
      <div className="flex flex-col items-center justify-center gap-12 px-0 md:px-10 pt-8 md:flex-row md:items-stretch md:gap-4">
        <div className="group relative h-48 w-full max-w-[480px] min-w-0 cursor-pointer rounded-[20px] border bg-linear-to-b from-[#0065F4] to-[#004EBC] shadow-sm md:flex-1">
          <div className="pointer-events-none absolute -top-20 bottom-10 left-1/2 size-70 -translate-x-1/2">
            <Image
              showLoadingEffect
              alt="Preview-category"
              src="/images/cmm/Equipment_cate.webp"
              fill
              unoptimized
              className="object-contain transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
            />
          </div>
          <Link
            href="/equipment"
            className="focus-visible:outline-primary absolute inset-0 rounded-[11px] focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <div className="absolute right-5 bottom-3 flex size-8 items-center justify-center rounded-full bg-white">
              <ArrowRightIcon
                weight="bold"
                className="transition-transform duration-300 group-hover:-rotate-45"
                size={20}
              />
            </div>
            <h2 className="absolute bottom-2 left-5 text-2xl font-bold text-white">
              ยืมอุปกรณ์
            </h2>
          </Link>
        </div>
        <div className="group relative h-48 w-full max-w-[480px] min-w-0 cursor-pointer rounded-[20px] border bg-linear-to-b from-[#0065F4] to-[#004EBC] shadow-sm md:flex-1">
          <div className="pointer-events-none absolute -top-10 bottom-10 left-1/2 size-55 -translate-x-1/2">
            <Image
              loading="lazy"
              alt="Preview-category"
              src="/images/cmm/SET_PHOTO_1.webp"
              fill
              showLoadingEffect
              unoptimized
              className="object-contain transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
            />
          </div>
          <Link
            href="/equipment-set"
            className="focus-visible:outline-primary absolute inset-0 rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <h2 className="absolute bottom-2 left-5 text-2xl font-bold text-white">
              ยืมเซ็ตอุปกรณ์
            </h2>
            <div className="absolute right-5 bottom-3 flex size-8 items-center justify-center rounded-full bg-white">
              <ArrowRightIcon
                weight="bold"
                className="transition-transform duration-300 group-hover:-rotate-45"
                size={20}
              />
            </div>
          </Link>
        </div>
        <div className="group relative h-48 w-full max-w-[480px] min-w-0 cursor-pointer overflow-hidden rounded-lg border bg-white shadow-sm md:flex-1">
          <Link href="/laboratory">
            <div className="absolute inset-0 z-0 bg-[url('/images/cmm/Lab_borrow.webp')] bg-cover bg-center transition-transform duration-500 group-hover:scale-110" />

            <div className="absolute inset-0 z-10 group-hover:bg-black/40" />

            <h2 className="absolute bottom-2 left-5 z-20 text-lg font-bold text-white">
              จองห้องปฏิบัติการ
            </h2>
            <div className="absolute right-5 bottom-3 z-20 flex size-8 items-center justify-center rounded-full bg-white">
              <ArrowRightIcon
                weight="bold"
                className="transition-transform duration-300 group-hover:-rotate-45"
                size={20}
              />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EquipmentSection;
