"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useUserById } from "@/satelite/services/userService";
import { formatDateAndTime } from "@/utils/formatDateAndTime";
import Image from "next/image";
import { DEFAULT_USER_URL } from "@/lib/constant";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import { useTranslations } from "next-intl";

type DetailUserModalProps = {
    userId: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function DetailUserModal({
    userId,
    isOpen,
    onClose,
}: DetailUserModalProps) {
    const t = useTranslations("pages.users");
    const tc = useTranslations("common");

    const [mounted, setMounted] = useState(false);

    const { data: user, isPending, isError } = useUserById(userId);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const handleClose = () => {
        onClose(false);
    };

    if (!mounted || !isOpen) return null;

    if (isError) return <ErrorComponent />;

    const u = user?.data;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[34rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("detailTitle")}</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {isPending || !u ? (
                        <StateIndicator isLoading={isPending} isError={isError} fillParent />
                    ) : (
                        <>
                            {/* Card: Profile */}
                            <section className="flex flex-col items-center gap-3 rounded-2xl bg-white p-5 shadow-sm">
                                <div className="relative h-28 w-28 overflow-hidden rounded-full bg-gray-100 ring-4 ring-blue-50">
                                    <Image
                                        src={u.profileImageUrl || DEFAULT_USER_URL}
                                        alt={u.name || "User Image"}
                                        fill
                                        style={{ objectFit: "cover" }}
                                        className="transition-transform duration-300 hover:scale-105"
                                    />
                                </div>
                                <div className="text-center">
                                    <h4 className="text-lg font-semibold text-gray-900">{u.name || tc("na")}</h4>
                                    <p className="text-sm text-gray-500">{u.email || tc("na")}</p>
                                </div>
                                <div className="flex flex-wrap items-center justify-center gap-2">
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                        {u.role || tc("na")}
                                    </span>
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            u.isActive
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-gray-100 text-gray-500"
                                        }`}
                                    >
                                        {u.isActive ? t("activeOption") : t("inactiveOption")}
                                    </span>
                                </div>
                            </section>

                            {/* Card: Account info */}
                            <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("infoSection")}
                                </p>
                                <DetailRow label={t("emailLabel")} value={u.email || tc("na")} />
                                <DetailRow label={t("roleLabel")} value={u.role || tc("na")} />
                                <DetailRow label={t("phoneLabel")} value={u.phone || tc("na")} />
                                <DetailRow label={t("addressLabel")} value={u.address || tc("na")} />
                                <DetailRow
                                    label={t("birthDateLabel")}
                                    value={u.birthDate ? formatDateAndTime(u.birthDate) : tc("na")}
                                />
                                <DetailRow label={t("genderLabel")} value={u.gender || tc("na")} />
                                <DetailRow label={t("languageLabel")} value={u.languagePreference || tc("na")} />
                            </section>

                            {/* Card: Metadata */}
                            <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("metaSection")}
                                </p>
                                <DetailRow
                                    label={t("createdLabel")}
                                    value={u.createdAt ? formatDateAndTime(u.createdAt) : tc("na")}
                                />
                                <DetailRow
                                    label={t("lastUpdatedLabel")}
                                    value={u.updatedAt ? formatDateAndTime(u.updatedAt) : tc("na")}
                                />
                            </section>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="flex border-t border-gray-100 bg-white px-4 py-3">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                        {tc("close")}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-start justify-between gap-3 text-sm">
            <span className="text-gray-500">{label}</span>
            <span className="max-w-[60%] text-right font-medium text-gray-900">{value}</span>
        </div>
    );
}
