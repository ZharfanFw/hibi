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
        isLanding ? "" : "pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0"
      }`}
    >
      <div
        className={`mx-auto flex w-full flex-col gap-5 px-4 py-8 text-sm text-ink-secondary sm:flex-row sm:items-start sm:justify-between sm:px-6 ${
          isLanding ? "max-w-5xl" : "max-w-6xl lg:px-8"
        }`}
      >
        {children}
      </div>
    </footer>
  );
}
