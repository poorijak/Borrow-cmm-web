import AuthFooter from "@/feature/auth/components/auth-footer";
import AuthHeader from "@/feature/auth/components/auth-header";
import AuthProvider from "@/feature/auth/components/auth-provider-signin";
import React, { Suspense } from "react";

const page = () => {
  return (
    <div className="w-full md:w-fit p-3">
      <AuthHeader>
        <Suspense fallback={<div>กำลังโหลด...</div>}>
          <AuthProvider />
        </Suspense>
        <AuthFooter />
      </AuthHeader>
    </div>
  );
};

export default page;
