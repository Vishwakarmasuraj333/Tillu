"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { BackToTopButton } from "@/components/ui/BackToTopButton";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAppShell =
    pathname.startsWith("/admin") || pathname.startsWith("/workspace");

  if (isAppShell) {
    return <>{children}</>;
  }

  return (
    <>
      <ScrollProgressBar />
      <Header />
      <main id="main-content" className="min-h-screen">
        {children}
      </main>
      <Footer />
      <BackToTopButton />
    </>
  );
}
