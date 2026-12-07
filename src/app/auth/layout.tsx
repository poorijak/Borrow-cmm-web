import React from "react";

type AuthLayoutProps = {
  children: React.ReactNode;
};

const layout = async ({ children }: AuthLayoutProps) => {
  return (
    <main className="flex h-screen items-center justify-center bg-[url('/images/auth/auth-bg.webp')] bg-cover bg-center">
      {children}
    </main>
  );
};

export default layout;
