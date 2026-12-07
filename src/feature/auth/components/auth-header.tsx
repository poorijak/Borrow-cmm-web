import { Card, CardHeader } from "@/components/ui/card";
import Image from "@/components/custom/image";
import React from "react";

type AuthHeaderType = {
  children: React.ReactNode;
};

const AuthHeader = ({ children }: AuthHeaderType) => {
  return (
    <div>
      <Card className="min-w-full shadow-none md:min-w-lg">
        <CardHeader className="w-full">
          <div className="flex flex-col gap-2 text-center">
            <div className="relative size-14 w-full">
              <Image
                src="/images/cmm/CMM_Logo_main.webp"
                alt="cmm-image-logo"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="text-3xl font-bold">บริการยืม/คืนอุปกรณ์</h1>
            <p className="text-muted-foreground text-sm">
              ยืมและคืนอุปกรณ์ในภาควิชาได้อย่างง่ายดาย
            </p>
          </div>
        </CardHeader>
        {children}
      </Card>
    </div>
  );
};

export default AuthHeader;
