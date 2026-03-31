export enum Language {
    AR = "ar",
    CN = "cn",
    DE = "de",
    EN = "en",
    ES = "es",
    FR = "fr",
    HI = "hi",
    ID = "id",
    JP = "jp",
    JV = "jv",
    KO = "ko",
    MS = "ms",
    PT = "pt",
}

export const languageLabelMap: Record<Language, string> = {
    [Language.AR]: "العربية",
    [Language.CN]: "中文",
    [Language.DE]: "Deutsch",
    [Language.EN]: "English",
    [Language.ES]: "Español",
    [Language.FR]: "Français",
    [Language.HI]: "हिन्दी",
    [Language.ID]: "Bahasa Indonesia",
    [Language.JP]: "日本語",
    [Language.JV]: "Basa Jawa",
    [Language.KO]: "한국어",
    [Language.MS]: "Bahasa Melayu",
    [Language.PT]: "Português",
};

export const languageOptions = Object.values(Language).map((lang) => ({
    value: lang,
    label: languageLabelMap[lang],
}));