"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { AuthModal } from "@/components/auth/AuthModal";
import { IndiaHelpDeskIntro } from "@/components/branding/IndiaHelpDeskIntro";

function SiteChromeInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <IndiaHelpDeskIntro />
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <AuthModal />
    </div>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <SiteChromeInner>{children}</SiteChromeInner>
    </Suspense>
  );
}
