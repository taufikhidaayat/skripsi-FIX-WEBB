import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { locales, defaultLocale, Locale } from "@/lib/i18n";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("language")?.value;
  const locale: Locale = locales.includes(cookieLang as Locale)
    ? (cookieLang as Locale)
    : defaultLocale;

  let messages;
  try {
    messages = (await import(`./messages/${locale}.json`)).default;
  } catch {
    messages = (await import(`./messages/${defaultLocale}.json`)).default;
  }

  return {
    locale,
    messages,
  };
});
