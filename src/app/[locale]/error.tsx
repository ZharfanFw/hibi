"use client";

import { useParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { isLocale } from "@/lib/i18n";

export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale && isLocale(params.locale) ? params.locale : "id";
  const isEn = locale === "en";

  return (
    <div
      role="alert"
      className="mx-auto my-8 max-w-xl rounded-xl border border-danger/30 bg-danger-soft p-6 text-center"
    >
      <h1 className="text-xl font-bold tracking-tight text-danger">
        {isEn ? "Something went wrong" : "Terjadi kendala saat memuat halaman"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        {isEn
          ? "Please try loading this page again. Your local progress stays safely stored in your browser."
          : "Silakan coba muat ulang halaman ini. Progres belajar lokal Anda tetap tersimpan di browser."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        {isEn ? "Try again" : "Coba lagi"}
      </button>
    </div>
  );
}
