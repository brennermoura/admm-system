import bibleStudyCover from "@/assets/hero.jpg";
import type { BibleStudyData } from "@/lib/siteData";

const siteUrl = "https://admm.com.br";

export function formatStudyDate(value?: string | null) {
  if (!value) return "Estudo bíblico";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function getStudyTime(value?: string | null) {
  return value ? new Date(value).getTime() : 0;
}

export function getStudyCover(value?: string | null) {
  if (!value || value === "/logo.png") return bibleStudyCover;
  return value;
}

export function getStudySeoImage(value?: string | null) {
  if (!value || value === "/logo.png") return `${siteUrl}/logo.png`;
  if (value.startsWith("http")) return value;

  return `${siteUrl}${value.startsWith("/") ? value : `/${value}`}`;
}

export function sortStudiesByPublishDate(studies: BibleStudyData[]) {
  return [...studies].sort((first, second) => {
    const dateDifference = getStudyTime(second.publishedAt) - getStudyTime(first.publishedAt);
    return dateDifference || first.sortOrder - second.sortOrder;
  });
}
