import { Separator } from "@/components/ui/separator";
import EquipmentHeader from "@/feature/admin/equipment/components/equipement-header";
import EquipmentList from "@/feature/admin/equipment/components/equipment-list";
import SubCategoryForm from "@/feature/admin/subCategory/components/sub-category-form";
import SubCategoryList from "@/feature/admin/subCategory/components/sub-category-list";
import SubHeader from "@/feature/admin/subCategory/components/sub-header";
import { ActiveStatus } from "@/common/types";
import React from "react";
import { getUser } from "@/feature/users/server/user";
import { ROLES } from "@/feature/users/types";

interface CategoryDetailPageProps {
  params: { id: string };
  searchParams: Promise<{ subPage?: string; eqPage: string; status?: string }>;
}
const page = async ({ params, searchParams }: CategoryDetailPageProps) => {
  const canManage = (await getUser())?.role === ROLES.ADMIN;
  const { id } = await params;
  const subPage = parseInt((await searchParams).subPage || "1");
  const eqPage = parseInt((await searchParams).eqPage || "1");
  const status = (await (await searchParams).status) as ActiveStatus;

  return (
    <div className="space-y-7">
      <SubHeader id={id} />
      <Separator />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-7">
        {canManage && (
          <div className="col-span-1 lg:col-span-2">
            <SubCategoryForm id={id} />
          </div>
        )}
        <div
          className={
            canManage ? "col-span-1 lg:col-span-5" : "col-span-1 lg:col-span-7"
          }
        >
          <SubCategoryList id={id} page={subPage} canManage={canManage} />
        </div>
      </div>
      <Separator />
      <EquipmentHeader
        type="equipmentWithCate"
        mainCateId={id}
        canManage={canManage}
      />
      <EquipmentList
        type="equipmentWithCate"
        page={eqPage}
        status={status}
        categoryId={id}
        search=""
        canManage={canManage}
      />
    </div>
  );
};

export default page;
