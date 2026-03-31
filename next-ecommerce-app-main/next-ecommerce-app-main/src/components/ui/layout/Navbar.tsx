'use client';

import { FaMailBulk } from "react-icons/fa";
import { useTranslations } from "next-intl";

export default function Navbar() {
    const t = useTranslations("home.navbar");

    const handleScrollToSection = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            const headerOffset = 80;
            const elementPosition = el.getBoundingClientRect().top + window.scrollY;
            const offsetPosition = elementPosition - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth",
            });
        }
    };

    return (
        <nav>
            <div className="container px-2 sm:px-4 mx-auto py-1 sm:py-1.5 flex flex-wrap justify-between items-center">
                {/* Left Side: Navigation Links */}
                <div className="flex space-x-3 sm:space-x-6">
                    <button
                        onClick={() => handleScrollToSection("products")}
                        className="font-medium text-sm sm:text-base text-emerald-800 hover:text-emerald-600"
                    >
                        {t("products")}
                    </button>
                    <button
                        onClick={() => handleScrollToSection("categories")}
                        className="font-medium text-sm sm:text-base text-emerald-800 hover:text-emerald-600"
                    >
                        {t("categories")}
                    </button>
                    <button
                        onClick={() => handleScrollToSection("brands")}
                        className="font-medium text-sm sm:text-base text-emerald-800 hover:text-emerald-600"
                    >
                        {t("brands")}
                    </button>
                </div>

                {/* Right Side: Utilities */}
                <div className="flex space-x-3 sm:space-x-6 items-center">
                    <button
                        onClick={() => handleScrollToSection("faqs")}
                        className="font-medium text-sm sm:text-base text-emerald-800 hover:text-emerald-600"
                    >
                        {t("faqs")}
                    </button>
                    <button
                        onClick={() => window.location.href = t("supportEmailUrl")}
                        className="flex items-center space-x-1 bg-orange-500 text-white px-3 py-1 sm:px-4 sm:py-1.5 rounded-full font-medium text-sm sm:text-base hover:bg-orange-600 shadow-sm"
                    >
                        <FaMailBulk className="w-4 h-4" />
                        <span>{t("emailSupport")}</span>
                    </button>
                </div>
            </div>
        </nav>
    );
}
