"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { useQueryParamManager } from "@/satelite/hook/common/useQueryParamManager";
import { useVerify } from "@/satelite/services/authService";
import { useTranslations } from "next-intl";

export default function VerifyPage() {
    const t = useTranslations("verify");
    const router = useRouter();
    const params = useParams();
    const { value } = useQueryParamManager<string | undefined>({
        key: "token",
        initialValue: undefined,
    });

    const token = value as string | undefined;
    const { mutate, isPending, isSuccess, isError, data } = useVerify();

    useEffect(() => {
        if (!token || token.trim() === "") {
            router.replace(`/${params.locale ?? "id"}/login`);
            return;
        }

        mutate({ token });
    }, [token, mutate, router, params.locale]);

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
                {isPending && (
                    <>
                        <p className="text-gray-600 text-lg font-medium">
                            {t("verifying")}
                        </p>
                        <div className="mt-6 animate-spin rounded-full h-10 w-10 border-4 border-emerald-600 border-t-transparent mx-auto"></div>
                    </>
                )}

                {isSuccess && (
                    <>
                        <FaCheckCircle className="text-emerald-600 text-6xl mx-auto mb-4" />
                        <h1 className="text-2xl font-semibold text-emerald-700">
                            {t("successTitle")}
                        </h1>
                        <p className="text-gray-600 mt-3">
                            {data?.message || t("successMessage")}
                        </p>
                        <Link
                            href={`/${params.locale ?? "id"}/login`}
                            className="inline-block mt-6 bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 transition font-semibold shadow-md"
                        >
                            {t("gotoLogin")}
                        </Link>
                    </>
                )}

                {isError && (
                    <>
                        <FaTimesCircle className="text-red-600 text-6xl mx-auto mb-4" />
                        <h1 className="text-2xl font-semibold text-red-700">
                            {t("errorTitle")}
                        </h1>
                        <p className="text-gray-600 mt-3">
                            {t("errorMessage")}
                        </p>
                        <Link
                            href={`/${params.locale ?? "id"}/register`}
                            className="inline-block mt-6 bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition font-semibold shadow-md"
                        >
                            {t("gotoRegister")}
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
}