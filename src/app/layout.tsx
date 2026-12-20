import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AnalyticsSlot } from "@/components/AnalyticsSlot";
import { AppPreferencesProvider } from "@/components/AppPreferencesProvider";
import { APP_CONFIG } from "@/config/app";
import { getSiteUrl } from "@/lib/seo";
import { LEGACY_STORAGE_KEY, STORAGE_KEY } from "@/lib/storage";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-jp",
  display: "swap",
  preload: false,
});

const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||localStorage.getItem(${JSON.stringify(LEGACY_STORAGE_KEY)});var theme="system";if(raw){var parsed=JSON.parse(raw);if(parsed&&parsed.preferences&&parsed.preferences.theme){theme=parsed.preferences.theme;}}var prefersDark=window.matchMedia("(prefers-color-scheme: dark)").matches;if(theme==="dark"||(theme==="system"&&prefersDark)){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: APP_CONFIG.name,
  title: `${APP_CONFIG.name} (${APP_CONFIG.kanjiName})`,
  description: APP_CONFIG.tagline.id,
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#101419" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${notoSansJp.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased selection:bg-accent-soft selection:text-ink">
        <AppPreferencesProvider>{children}</AppPreferencesProvider>
        <AnalyticsSlot />
      </body>
    </html>
  );
}
