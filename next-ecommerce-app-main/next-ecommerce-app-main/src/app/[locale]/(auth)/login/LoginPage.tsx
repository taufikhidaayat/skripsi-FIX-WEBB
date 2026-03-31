"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useLogin } from "@/satelite/services/authService";
import { toast } from "react-toastify";
import { FaArrowLeft } from "react-icons/fa";
import Image from "next/image";
import FormField from "@/components/ui/forms/FormField";
import ForgotPasswordRequestModal from "@/components/modal/ForgotPasswordRequestModal";
import { useTranslations } from "next-intl";

export default function Login() {
    const t = useTranslations("login");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isModalForgotPasswordOpen, setIsModalForgotPasswordOpen] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    const currentLocale = pathname.split("/")[1] || "id";

    const { mutate: loginMutation, isPending } = useLogin();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !password) {
            toast.error(t("fillAllFields"));
            return;
        }

        loginMutation({ email, password }, {
            onSuccess: () => {
                toast.success(t("success"));
                router.push(`/${currentLocale}`);
            },
            onError: () => {
                toast.error(t("failed"));
            },
        });
    };

    return (
        <div className="relative flex items-center justify-center min-h-screen px-2 sm:px-4 py-6 sm:py-12">
            <div className="relative z-10 flex w-full max-w-2xl sm:max-w-5xl rounded-xl sm:rounded-2xl overflow-hidden shadow-lg bg-white">
                {/* Left Panel (Desktop Only) */}
                <div className="hidden md:flex w-0 md:w-2/5 flex-col justify-center items-start text-white bg-emerald-800 p-6 sm:p-10">
                    <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
                        <Image
                            src="/images/patterns/abstract.png"
                            alt="Pattern"
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            priority
                            className="object-cover"
                        />
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-xl sm:text-3xl font-bold mb-2 sm:mb-4">{t("newHere")}</h2>
                        <p className="text-xs sm:text-sm mb-3 sm:mb-6">{t("createAccount")}</p>
                        <Link href="/register">
                            <button
                                disabled={isPending}
                                className={`px-4 sm:px-6 py-1.5 sm:py-2 rounded-full border transition font-medium text-xs sm:text-base
                  ${isPending
                                        ? "border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "border-emerald-500 text-white hover:bg-white hover:text-emerald-600"
                                    }`}
                            >
                                {t("createAccountButton")}
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="w-full md:w-3/5 flex items-center justify-center bg-white px-2 sm:px-6 py-8 sm:py-12">
                    <div className="w-full max-w-xs sm:max-w-sm space-y-4 sm:space-y-6">
                        <div>
                            <h2 className="text-xl sm:text-3xl font-bold text-center text-emerald-700">
                                {t("welcome")}
                            </h2>
                            <p className="text-xs sm:text-sm text-center text-gray-500 mt-1">
                                {t("subtitle")}
                            </p>
                        </div>

                        <form className="space-y-3 sm:space-y-5" onSubmit={handleSubmit}>
                            <FormField
                                label={t("email")}
                                id="email"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                disabled={isPending}
                            />

                            <FormField
                                label={t("password")}
                                id="password"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder={t("password")}
                                required
                                disabled={isPending}
                            />
                            <div className="text-right mt-1">
                                <button
                                    type="button"
                                    onClick={() => setIsModalForgotPasswordOpen(true)}
                                    className="text-xs text-emerald-500 hover:underline bg-transparent p-0 border-none cursor-pointer"
                                >
                                    {t("forgotPassword")}
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={isPending}
                                className={`w-full py-1.5 sm:py-2 rounded-lg text-white font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs sm:text-base
                  ${isPending ? "bg-emerald-600 cursor-not-allowed opacity-70" : "bg-emerald-700 hover:bg-emerald-800"}`}
                            >
                                {isPending ? t("loggingIn") : t("loginButton")}
                            </button>
                        </form>

                        {/* REGISTER BUTTON MOBILE (show only on mobile) */}
                        <div className="block md:hidden">
                            <div className="border-t pt-4 mt-2 text-center">
                                <h2 className="text-xs font-bold mb-1 text-emerald-700">{t("newHere")}</h2>
                                <p className="text-xs mb-2 text-gray-500">{t("createAccount")}</p>
                                <Link href="/register">
                                    <button
                                        disabled={isPending}
                                        className={`px-4 py-1.5 rounded-full border transition font-medium text-xs
                                            ${isPending
                                                ? "border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed"
                                                : "border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-700 hover:text-white"
                                            }`}
                                    >
                                        {t("createAccountButton")}
                                    </button>
                                </Link>
                            </div>
                        </div>

                        <Link
                            href="/"
                            className="flex justify-center items-center text-xs sm:text-sm text-gray-500 hover:text-emerald-600 transition-colors"
                        >
                            <FaArrowLeft className="mr-1 text-xs" />
                            {t("backToDashboard")}
                        </Link>
                    </div>
                </div>
            </div>

            <ForgotPasswordRequestModal
                isOpen={isModalForgotPasswordOpen}
                onClose={() => setIsModalForgotPasswordOpen(false)}
            />
        </div>
    );
}