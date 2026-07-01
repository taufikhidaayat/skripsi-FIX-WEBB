"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import Cookies from "js-cookie";
import { Locale } from "@/lib/i18n";
import LanguageSwitcher from "@/components/ui/layout/LanguageSwitcher";

const localeToDateLocale: Record<string, string> = {
    ar: "ar-SA",
    cn: "zh-CN",
    de: "de-DE",
    en: "en-US",
    es: "es-ES",
    fr: "fr-FR",
    hi: "hi-IN",
    id: "id-ID",
    jp: "ja-JP",
    jv: "jv",
    ko: "ko-KR",
    ms: "ms-MY",
    pt: "pt-BR",
};

export default function WelcomeBanner() {
    const t = useTranslations("dashboard");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentLocale = (Cookies.get("language") as Locale) || "id";
    const dateLocale = localeToDateLocale[currentLocale] || "id-ID";

    const now = mounted ? new Date() : null;

    return (
        <div className="relative bg-gradient-to-br from-white via-green-50/40 to-emerald-50/60 rounded-2xl shadow-md border-2 border-green-200 p-6 sm:p-8">
            {/* Decorative layer (clipped to card bounds, isolated from dropdown overflow) */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
                {/* Left accent stripe */}
                <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-green-500 via-emerald-500 to-teal-500" />
                {/* Subtle decorative orbs */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-100/40 rounded-full blur-3xl -mt-20 -mr-20" />
                <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-green-100/30 rounded-full blur-3xl -mb-10" />
            </div>

            <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                {/* Left: Main Info */}
                <div className="flex items-start gap-4">
                    <div className="hidden sm:flex items-center justify-center w-14 h-14 bg-white rounded-xl shadow-sm border border-gray-100 p-2">
                        <Image
                            src="/images/logotoko.png"
                            alt="Logo Toko"
                            width={40}
                            height={40}
                            className="w-full h-full object-contain"
                        />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                            {t("welcome")}
                        </h1>
                        <p className="text-gray-500 text-sm mt-1.5">
                            {t("adminDashboard")} <span className="text-green-700 font-semibold">Toko Langgananku</span>
                        </p>
                    </div>
                </div>

                {/* Right: Language Switcher + Date Cards */}
                <div className="flex items-center gap-3">
                    {/* Language Switcher */}
                    <LanguageSwitcher />

                    {/* Date Cards */}
                    {mounted && now && (
                        <div className="hidden lg:flex items-center gap-2">
                            <div className="bg-green-100/70 border-2 border-green-300 rounded-xl px-4 py-3 text-center min-w-[70px]">
                                <p className="text-green-700 text-[10px] uppercase tracking-wider font-semibold">{t("day")}</p>
                                <p className="text-green-800 text-xl font-bold mt-0.5">{now.getDate()}</p>
                            </div>
                            <div className="bg-green-100/70 border-2 border-green-300 rounded-xl px-4 py-3 text-center min-w-[70px]">
                                <p className="text-green-700 text-[10px] uppercase tracking-wider font-semibold">{t("month")}</p>
                                <p className="text-green-800 text-xl font-bold mt-0.5">
                                    {now.toLocaleDateString(dateLocale, { month: "short" })}
                                </p>
                            </div>
                            <div className="bg-green-100/70 border-2 border-green-300 rounded-xl px-4 py-3 text-center min-w-[70px]">
                                <p className="text-green-700 text-[10px] uppercase tracking-wider font-semibold">{t("year")}</p>
                                <p className="text-green-800 text-xl font-bold mt-0.5">{now.getFullYear()}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
