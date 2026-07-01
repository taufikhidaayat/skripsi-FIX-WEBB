import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { locales, defaultLocale, Locale } from "@/lib/i18n";

type Messages = Record<string, unknown>;

// Deep-merge so keys missing in a locale fall back to the base (default-locale)
// messages instead of throwing MISSING_MESSAGE. We only fully maintain id + en;
// jv is partial and relies on this fallback.
function deepMerge(base: Messages, override: Messages): Messages {
  const result: Messages = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = result[key];
    const overrideVal = override[key];
    if (
      baseVal &&
      overrideVal &&
      typeof baseVal === "object" &&
      typeof overrideVal === "object" &&
      !Array.isArray(baseVal) &&
      !Array.isArray(overrideVal)
    ) {
      result[key] = deepMerge(baseVal as Messages, overrideVal as Messages);
    } else {
      result[key] = overrideVal;
    }
  }
  return result;
}

async function loadMessages(locale: Locale): Promise<Messages> {
  return (await import(`./messages/${locale}.json`)).default;
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("language")?.value;
  const locale: Locale = locales.includes(cookieLang as Locale)
    ? (cookieLang as Locale)
    : defaultLocale;

  const baseMessages = await loadMessages(defaultLocale);
  let messages = baseMessages;
  if (locale !== defaultLocale) {
    try {
      messages = deepMerge(baseMessages, await loadMessages(locale));
    } catch {
      messages = baseMessages;
    }
  }

  return {
    locale,
    messages,
  };
});
