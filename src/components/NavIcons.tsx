import {
  AlignLeft,
  BarChart3,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  FileText,
  Headphones,
  Home,
  Languages,
  Layers,
  MoreHorizontal,
  PenLine,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { MobileSlotId, NavItemId } from "@/lib/navigation";

const NAV_ICON_MAP: Record<NavItemId, LucideIcon> = {
  home: Home,
  curriculum: BookOpen,
  kana: PenLine,
  review: Layers,
  "wrong-answers": RotateCcw,
  exams: ClipboardCheck,
  kanji: Languages,
  vocab: BookMarked,
  bunpou: AlignLeft,
  dokkai: FileText,
  choukai: Headphones,
  progress: BarChart3,
};

export function getNavIcon(id: NavItemId): LucideIcon {
  return NAV_ICON_MAP[id];
}

export function getMobileSlotIcon(id: MobileSlotId): LucideIcon {
  if (id === "more") return MoreHorizontal;
  return NAV_ICON_MAP[id];
}
