import { redirect } from "next/navigation";
import { APP_CONFIG } from "@/config/app";

export default function RootPage() {
  redirect(`/${APP_CONFIG.defaultLocale}`);
}
