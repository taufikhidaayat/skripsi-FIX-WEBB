"use client";

import { useEffect, useState } from "react";
import { FaStore, FaChartLine, FaBoxOpen, FaClipboardList } from "react-icons/fa";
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

    const today = now
        ? now.toLocaleDateString(dateLocale, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : "";

    return (
        <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 rounded-2xl shadow-xl p-6 sm:p-8">
            {/* Background Decorations - wrapped in overflow-hidden so they clip to rounded corners */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
                <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -mt-20 -mr-20" />
                <div className="absolute bottom-0 left-0 w-56 h-56 bg-indigo-400/15 rounded-full blur-3xl -mb-16 -ml-16" />
                <div className="absolute top-1/2 right-1/3 w-32 h-32 bg-white/5 rounded-full blur-2xl" />

                {/* Subtle grid pattern */}
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                    }}
                />
            </div>

            <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                {/* Left: Main Info */}
                <div className="flex items-start gap-4">
                    <div className="hidden sm:flex items-center justify-center w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl shadow-lg">
                        <FaStore className="text-white text-2xl" />
                    </div>
                    <div>
                        {today && (
                            <p className="text-blue-100 text-xs font-medium tracking-wide uppercase">
                                {today}
                            </p>
                        )}
                        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1.5">
                            {t("welcome")}
                        </h1>
                        <p className="text-blue-200 text-sm mt-1.5">
                            {t("adminDashboard")} <span className="text-white font-semibold">Toko Langgananku</span>
                        </p>

                        {/* Quick Stats Mini */}
                        <div className="flex items-center gap-4 mt-4">
                            <div className="flex items-center gap-1.5 text-xs text-blue-200">
                                <FaChartLine className="text-emerald-300 text-[10px]" />
                                <span>{t("analytics")}</span>
                            </div>
                            <div className="w-px h-3 bg-blue-400/40" />
                            <div className="flex items-center gap-1.5 text-xs text-blue-200">
                                <FaBoxOpen className="text-amber-300 text-[10px]" />
                                <span>{t("totalProducts")}</span>
                            </div>
                            <div className="w-px h-3 bg-blue-400/40" />
                            <div className="flex items-center gap-1.5 text-xs text-blue-200">
                                <FaClipboardList className="text-blue-200 text-[10px]" />
                                <span>{t("totalOrders")}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Language Switcher + Date Cards */}
                <div className="flex items-center gap-3">
                    {/* Language Switcher */}
                    <LanguageSwitcher />

                    {/* Date Cards */}
                    {mounted && now && (
                        <div className="hidden lg:flex items-center gap-2">
                            <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-xl px-4 py-3 text-center min-w-[70px]">
                                <p className="text-blue-200 text-[10px] uppercase tracking-wider font-medium">{t("day")}</p>
                                <p className="text-white text-xl font-bold mt-0.5">{now.getDate()}</p>
                            </div>
                            <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-xl px-4 py-3 text-center min-w-[70px]">
                                <p className="text-blue-200 text-[10px] uppercase tracking-wider font-medium">{t("month")}</p>
                                <p className="text-white text-xl font-bold mt-0.5">
                                    {now.toLocaleDateString(dateLocale, { month: "short" })}
                                </p>
                            </div>
                            <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-xl px-4 py-3 text-center min-w-[70px]">
                                <p className="text-blue-200 text-[10px] uppercase tracking-wider font-medium">{t("year")}</p>
                                <p className="text-white text-xl font-bold mt-0.5">{now.getFullYear()}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
