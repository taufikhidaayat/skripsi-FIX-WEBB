export const locales = ["ar", "cn", "de", "en", "es", "fr", "hi", "id", "jp", "jv", "ko", "ms", "pt"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "id";
