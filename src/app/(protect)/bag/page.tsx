import BagItems from "@/feature/bag/components/bag-items";
import React from "react";

const page = () => {
  return (
    <div>
      <h1 className="pb-3 text-3xl font-bold">กระเป๋าของฉัน</h1>
      <BagItems />
    </div>
  );
};

export default page;
