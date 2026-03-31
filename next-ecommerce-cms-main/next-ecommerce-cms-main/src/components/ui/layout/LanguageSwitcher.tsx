"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { HiGlobeAlt } from "react-icons/hi";
import { locales, Locale } from "@/lib/i18n";
import Cookies from "js-cookie";

const languageLabels: Record<string, { label: string; native: string; flag: string }> = {
    ar: { label: "Arabic", native: "العربية", flag: "🇸🇦" },
    cn: { label: "Chinese", native: "中文", flag: "🇨🇳" },
    de: { label: "German", native: "Deutsch", flag: "🇩🇪" },
    en: { label: "English", native: "English", flag: "🇬🇧" },
    es: { label: "Spanish", native: "Español", flag: "🇪🇸" },
    fr: { label: "French", native: "Français", flag: "🇫🇷" },
    hi: { label: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
    id: { label: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩" },
    jp: { label: "Japanese", native: "日本語", flag: "🇯🇵" },
    jv: { label: "Javanese", native: "Basa Jawa", flag: "🇮🇩" },
    ko: { label: "Korean", native: "한국어", flag: "🇰🇷" },
    ms: { label: "Malay", native: "Bahasa Melayu", flag: "🇲🇾" },
    pt: { label: "Portuguese", native: "Português", flag: "🇧🇷" },
};

export default function LanguageSwitcher() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const currentLocale = (Cookies.get("language") as Locale) || "id";

    useEffect(() => {
        if (!isOpen) return;
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, [isOpen]);

    const handleSwitch = (locale: string) => {
        Cookies.set("language", locale, { path: "/", expires: 365 });
        setIsOpen(false);
        router.refresh();
    };

    const current = languageLabels[currentLocale] || languageLabels["id"];

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen((prev) => !prev);
                }}
                className="flex items-center justify-center w-10 h-10 bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-sm rounded-xl text-white transition-all duration-200"
                title={current.native}
            >
                <HiGlobeAlt className="text-lg" />
            </button>

            {isOpen && (
                <div className="absolute left-0 top-full mt-2 w-64 z-50">
                    <div className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden">
                        <div className="max-h-80 overflow-y-auto">
                            {locales.map((locale) => {
                                const lang = languageLabels[locale];
                                const isActive = locale === currentLocale;
                                return (
                                    <button
                                        key={locale}
                                        onClick={() => handleSwitch(locale)}
                                        className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 transition-colors ${
                                            isActive
                                                ? "bg-blue-50 text-blue-700 font-medium"
                                                : "text-gray-700 hover:bg-gray-50"
                                        }`}
                                    >
                                        <span className="text-base flex-shrink-0">{lang?.flag}</span>
                                        <div className="flex-1 min-w-0">
                                            <span className="block truncate">{lang?.native}</span>
                                            <span className="block text-[11px] text-gray-400">{lang?.label}</span>
                                        </div>
                                        {isActive && (
                                            <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
