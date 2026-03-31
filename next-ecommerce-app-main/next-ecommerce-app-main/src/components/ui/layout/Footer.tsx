'use client';

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { FiMail, FiPhone, FiMapPin } from "react-icons/fi";

export default function Footer() {
    const t = useTranslations("footer");
    const currentYear = new Date().getFullYear();

    return (
        <footer className="w-full bg-green-900 text-white rounded-t-3xl mt-8 sm:mt-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">

                    {/* Brand / About */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <Link href="/" className="inline-block mb-4">
                            <Image
                                src="/images/company-icon.png"
                                alt="Logo"
                                width={80}
                                height={36}
                                className="brightness-0 invert opacity-90"
                            />
                        </Link>
                        <p className="text-sm text-green-200 leading-relaxed max-w-xs">
                            {t("description")}
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-300 mb-4">
                            {t("quickLinks")}
                        </h3>
                        <ul className="space-y-2.5">
                            {[
                                { href: "/products", label: t("products") },
                                { href: "/categories", label: t("categories") },
                                { href: "/brands", label: t("brands") },
                                { href: "/orders", label: t("orders") },
                            ].map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-green-200 hover:text-white transition-colors duration-200 inline-flex items-center gap-1 group"
                                    >
                                        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">→</span>
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-300 mb-4">
                            {t("support")}
                        </h3>
                        <ul className="space-y-2.5">
                            {[
                                { href: "/#faqs", label: t("faq") },
                                { href: "mailto:articlehub@gmail.com", label: t("emailSupport") },
                                { href: "/profile", label: t("profile") },
                            ].map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-green-200 hover:text-white transition-colors duration-200 inline-flex items-center gap-1 group"
                                    >
                                        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">→</span>
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-300 mb-4">
                            {t("contactUs")}
                        </h3>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2.5 text-sm text-green-200">
                                <FiMail className="flex-shrink-0 w-4 h-4 text-green-400" />
                                <span>{t("contactEmail")}</span>
                            </li>
                            <li className="flex items-center gap-2.5 text-sm text-green-200">
                                <FiPhone className="flex-shrink-0 w-4 h-4 text-green-400" />
                                <span>{t("contactPhone")}</span>
                            </li>
                            <li className="flex items-start gap-2.5 text-sm text-green-200">
                                <FiMapPin className="flex-shrink-0 w-4 h-4 text-green-400 mt-0.5" />
                                <span>{t("contactAddress")}</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Divider & Copyright */}
                <div className="border-t border-green-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-xs text-green-400">
                        {t("copyright", { year: currentYear.toString() })}
                    </p>
                    <p className="text-xs text-green-400 flex items-center gap-1">
                        {t("madeWith")} <span className="text-red-400">♥</span> Yogyakarta
                    </p>
                </div>
            </div>
        </footer>
    );
}
