"use client";

import { useGetCategories } from "@/feature/admin/equipmentCategory/hooks/useCategory";
import { getPublicUrl } from "@/lib/utils";
import Image from "@/components/custom/image";
import Link from "next/link";
import React from "react";
import { useCategorySocket } from "@/feature/admin/equipmentCategory/hooks/useCategorySocket";
import { Skeleton } from "@/components/ui/skeleton";

export const CategoryCardSkeleton = () => {
  return (
    <div className="border-border bg-muted/40 relative h-40 overflow-hidden rounded-md border p-5">
      <Skeleton className="absolute top-4 left-5 h-10 w-32 rounded-md md:h-12 md:w-44" />
      <div className="absolute top-3 right-10 flex size-36 items-center justify-end md:top-0 md:size-40">
        <Skeleton className="size-28 rounded-lg md:size-32" />
      </div>
    </div>
  );
};

export const CategorySelectorSkeleton = () => {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {Array.from({ length: 5 }).map((_, index) => (
        <CategoryCardSkeleton key={index} />
      ))}
    </div>
  );
};

const CategorySelector = () => {
  const { data, isLoading } = useGetCategories();
  useCategorySocket();
  const categories = data?.data ?? [];

  if (isLoading) {
    return <CategorySelectorSkeleton />;
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/equipment?mainCateId=${category.id}`}
          className="group"
        >
          <div className="border-border relative h-40 overflow-hidden rounded-md border bg-[url('/images/auth/auth-bg-2.webp')] bg-cover bg-bottom transition-colors duration-300">
            <h2 className="absolute top-4 left-5 z-40 text-4xl font-bold whitespace-nowrap text-white group-hover:text-white md:text-5xl">
              {category.title}
            </h2>

            <div className="absolute top-3 right-10 size-36 transition-transform duration-200 group-hover:scale-110 md:top-0 md:size-40">
              <Image
                alt="Preview-category"
                src={getPublicUrl(category.mainImage)}
                fill
                unoptimized
                loading="lazy"
                showLoadingEffect={false}
                className="object-contain object-right"
              />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default CategorySelector;
