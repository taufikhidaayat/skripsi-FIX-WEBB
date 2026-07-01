export const locales = ["id", "en", "jv"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "id";
