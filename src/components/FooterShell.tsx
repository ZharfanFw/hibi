"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { isLandingPathname } from "@/lib/landing";

interface FooterShellProps {
  locale: Locale;
  children: ReactNode;
}

export function FooterShell({ locale, children }: FooterShellProps) {
  const pathname = usePathname() || `/${locale}`;
  const isLanding = isLandingPathname(pathname, locale);

  return (
    <footer
      className={`mt-16 border-t border-border bg-surface ${
        isLanding ? "" : "pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0"
      }`}
    >
      {children}
    </footer>
  );
}
