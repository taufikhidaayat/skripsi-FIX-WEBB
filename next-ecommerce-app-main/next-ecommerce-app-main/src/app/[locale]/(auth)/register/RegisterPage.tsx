"use client";

import { useState } from "react";
import Link from "next/link";
import { useRegistration } from "@/satelite/services/authService";
import { toast } from "react-toastify";
import { FaArrowLeft } from "react-icons/fa";
import Image from "next/image";
import { Gender } from "@/enum/gender";
import { Language, languageOptions } from "@/enum/language";
import RegisterSuccessModal from "@/components/modal/RegisterSuccessModal";
import FormField from "@/components/ui/forms/FormField";
import FormSelect from "@/components/ui/forms/FormSelect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useTranslations } from "next-intl";

export default function Register() {
    const t = useTranslations("register");

    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [name, setName] = useState<string>("");
    const [phone, setPhone] = useState<string>("");
    const [birthdate, setBirthdate] = useState<string>("");
    const [gender, setGender] = useState<Gender>(Gender.MALE);
    const [languagePreference, setLanguagePreference] = useState<Language>(Language.ID);
    const [isModalSuccessOpen, setIsModalSuccessOpen] = useState<boolean>(false);

    const { mutate: registrationMutation, isPending } = useRegistration();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !password || !name || !phone || !birthdate || !gender || !languagePreference) {
            toast.error(t("fillAllFields"));
            return;
        }

        if (password !== confirmPassword) {
            toast.error(t("passwordsNotMatch"));
            return;
        }

        registrationMutation(
            {
                name,
                email,
                password,
                phone: `+62${phone}`,
                birthdate,
                gender,
                languagePreference
            },
            {
                onSuccess: () => {
                    toast.success(t("success"));
                    setIsModalSuccessOpen(true);
                },
                onError: () => {
                    toast.error(t("unexpectedError"));
                },
            }
        );
    };

    return (
        <div className="relative flex items-center justify-center min-h-screen px-2 sm:px-4 py-6 sm:py-12">
            {/* Main Card */}
            <div className="relative z-10 flex w-full max-w-2xl sm:max-w-5xl rounded-xl sm:rounded-2xl overflow-hidden shadow-lg bg-white">
                {/* Left Panel (Desktop Only) */}
                <div className="hidden md:flex w-0 md:w-2/5 flex-col justify-center items-start text-white bg-emerald-800 p-6 sm:p-10 overflow-hidden">
                    {/* Background Pattern */}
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
                    {/* Left Panel Content */}
                    <div className="relative z-10">
                        <h2 className="text-xl sm:text-3xl font-bold mb-2 sm:mb-4">{t("alreadyMember")}</h2>
                        <p className="text-xs sm:text-sm mb-3 sm:mb-6">{t("loginToContinue")}</p>
                        <Link href="/login">
                            <button
                                className={`
                                    px-4 sm:px-6 py-1.5 sm:py-2 rounded-full border transition font-medium text-xs sm:text-base
                                    ${isPending
                                        ? "border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "border-emerald-500 text-white hover:bg-white hover:text-emerald-600"
                                    }
                                `}
                                disabled={isPending}
                            >
                                {t("continueToLogin")}
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="w-full md:w-3/5 flex items-center justify-center bg-white px-2 sm:px-6 py-8 sm:py-12">
                    <div className="w-full max-w-xs sm:max-w-sm space-y-4 sm:space-y-6">
                        {/* Header */}
                        <div>
                            <h2 className="text-xl sm:text-3xl font-bold text-center text-emerald-700">
                                {t("title")}
                            </h2>
                            <p className="text-xs sm:text-sm text-center text-gray-500 mt-1">
                                {t("subtitle")}
                            </p>
                        </div>

                        {/* Register Form */}
                        <form className="space-y-3 sm:space-y-5" onSubmit={handleSubmit}>
                            <FormField
                                label={t("name")}
                                id="name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder={t("name")}
                                required
                                disabled={isPending}
                            />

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
                                label={t("phone")}
                                id="phone"
                                type="tel"
                                pattern="[0-9]{9,13}"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="81234567890"
                                required
                                prefix="+62"
                                disabled={isPending}
                            />

                            <FormField
                                label={t("birthdate")}
                                id="birthdate"
                                type="date"
                                value={birthdate}
                                onChange={(e) => setBirthdate(e.target.value)}
                                required
                                disabled={isPending}
                            />

                            <FormSelect
                                label={t("gender")}
                                id="gender"
                                value={gender}
                                onChange={(e) => setGender(e.target.value as Gender)}
                                options={Object.values(Gender).map((genderOption) => ({
                                    value: genderOption,
                                    label: genderOption,
                                }))}
                                required
                                placeholder={t("gender")}
                                disabled={isPending}
                            />

                            <FormSelect
                                label={t("language")}
                                id="language"
                                value={languagePreference}
                                onChange={(e) => setLanguagePreference(e.target.value as Language)}
                                options={languageOptions}
                                required
                                placeholder={t("language")}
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

                            <FormField
                                label={t("confirmPassword")}
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                placeholder={t("confirmPassword")}
                                required
                                disabled={isPending}
                            />

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isPending}
                                className={`
                                    w-full py-1.5 sm:py-2 rounded-lg font-semibold transition focus:outline-none focus:ring-2
                                    flex items-center justify-center gap-2 text-xs sm:text-base
                                    ${isPending
                                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        : "bg-emerald-700 text-white hover:bg-emerald-800 focus:ring-emerald-500"
                                    }
                                `}
                            >
                                {isPending ? (
                                    <>
                                        <AiOutlineLoading3Quarters className="animate-spin text-lg" />
                                        {t("processing")}
                                    </>
                                ) : (
                                    t("signUpButton")
                                )}
                            </button>
                        </form>

                        {/* LOGIN BUTTON MOBILE (show only on mobile) */}
                        <div className="block md:hidden">
                            <div className="border-t pt-4 mt-2 text-center">
                                <h2 className="text-xs font-bold mb-1 text-emerald-700">{t("alreadyMember")}</h2>
                                <p className="text-xs mb-2 text-gray-500">{t("loginToContinue")}</p>
                                <Link href="/login">
                                    <button
                                        disabled={isPending}
                                        className={`
                                            px-4 py-1.5 rounded-full border transition font-medium text-xs
                                            ${isPending
                                                ? "border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed"
                                                : "border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-700 hover:text-white"
                                            }
                                        `}
                                    >
                                        {t("continueToLogin")}
                                    </button>
                                </Link>
                            </div>
                        </div>

                        {/* Back Link */}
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

            <RegisterSuccessModal
                isOpen={isModalSuccessOpen}
                onClose={() => setIsModalSuccessOpen(false)}
            />
        </div>
    );
}