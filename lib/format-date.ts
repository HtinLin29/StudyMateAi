import type { Locale } from "@/lib/i18n/dictionaries";

const localeMap: Record<Locale, string> = {
  en: "en-US",
  th: "th-TH",
  "zh-CN": "zh-CN",
  "zh-TW": "zh-TW",
};

export function formatDate(
  value: string | Date,
  locale: Locale = "en"
): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString(localeMap[locale], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(
  value: string | Date,
  locale: Locale = "en"
): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleString(localeMap[locale], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
