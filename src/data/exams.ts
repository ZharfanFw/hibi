import type { ExamPackage } from "@/lib/content/schema";
import type { BilingualText } from "@/lib/i18n";
import { JFT_BASIC_MINI_EXAM } from "./exams-jft-basic";
import { JLPT_N5_FULL_EXAM } from "./exams-jlpt-n5-full";
import { JLPT_N5_MINI_EXAM } from "./exams-jlpt-n5";
import { SSW_FOOD_PROCESSING_MINI_EXAM } from "./exams-ssw-food-processing";

export interface SswSectorInfo {
  id: string;
  label: BilingualText;
  description: BilingualText;
  status: "available" | "planned";
  examSlug?: string;
}

export const SSW_SECTORS: readonly SswSectorInfo[] = [
  {
    id: "food-processing",
    label: {
      id: "Pengolahan Makanan (Food Processing)",
      en: "Food Processing",
    },
    description: {
      id: "Istilah kerja pabrik makanan, sanitasi, keselamatan pangan, dan skenario lini produksi.",
      en: "Food factory terms, sanitation, food safety, and production line scenarios.",
    },
    status: "available",
    examSlug: "ssw-food-processing-mini",
  },
  {
    id: "kaigo",
    label: {
      id: "Keperawatan Lansia (Kaigo)",
      en: "Nursing Care (Kaigo)",
    },
    description: {
      id: "Kosakata perawatan, komunikasi dengan lansia, dan keselamatan kerja.",
      en: "Caregiving vocabulary, elder communication, and workplace safety.",
    },
    status: "planned",
  },
  {
    id: "food-service",
    label: {
      id: "Restoran & Layanan Makanan",
      en: "Food Service Industry",
    },
    description: {
      id: "Layanan pelanggan, kebersihan dapur, dan istilah operasional restoran.",
      en: "Customer service, kitchen hygiene, and restaurant operations.",
    },
    status: "planned",
  },
  {
    id: "agriculture",
    label: {
      id: "Pertanian (Agriculture)",
      en: "Agriculture",
    },
    description: {
      id: "Istilah budidaya tanaman, alat pertanian, dan prosedur kerja lapangan.",
      en: "Crop cultivation terms, farm tools, and fieldwork procedures.",
    },
    status: "planned",
  },
] as const;

export const EXAM_PACKAGES: readonly ExamPackage[] = [
  JLPT_N5_FULL_EXAM,
  JLPT_N5_MINI_EXAM,
  JFT_BASIC_MINI_EXAM,
  SSW_FOOD_PROCESSING_MINI_EXAM,
];

export function getExamSlug(pkg: ExamPackage): string {
  return pkg.id.replace(/^exam-/, "");
}

export function findExamBySlug(slug: string): ExamPackage | undefined {
  return EXAM_PACKAGES.find((pkg) => getExamSlug(pkg) === slug || pkg.id === slug);
}
