"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FaSpinner, FaTimes, FaCheckCircle, FaClock } from "react-icons/fa";
import { Return } from "@/types/return/return";
import { useMarkReplaced } from "@/satelite/services/returnService";
import PopupImage from "@/components/ui/modal/PopupImage";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
    returnData: Return | null;
};

const formatCurrency = (amount: number | string | undefined) => {
    if (!amount) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(Number(amount));
};

export default function DetailReturnModal({
    isOpen,
    onClose,
    onDone,
    returnData,
}: Props) {
    const t = useTranslations("pages.returns");
    const tc = useTranslations("common");

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const [replacementNotes, setReplacementNotes] = useState("");
    const [isPopupVisible, setPopupVisible] = useState(false);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    const { mutate: markReplaced, isPending } = useMarkReplaced();

    useEffect(() => {
        if (isOpen) {
            setReplacementNotes("");
            setPopupVisible(false);
            setConfirmOpen(false);
        }
    }, [isOpen, returnData]);

    if (!isOpen || !mounted || !returnData) return null;

    const productName = returnData.orderItem?.productName ?? "N/A";
    const productImage = returnData.orderItem?.productImageUrl ?? DEFAULT_PRODUCT_URL;
    const orderCode = returnData.orderItem?.order?.orderId ?? "N/A";
    const customerName = returnData.orderItem?.order?.user?.name ?? "-";

    const confirmMarkReplaced = () => {
        markReplaced(
            { id: returnData.id, replacementNotes: replacementNotes || undefined },
            {
                onSuccess: () => {
                    toast.success(t("markReplacedSuccess"));
                    setReplacementNotes("");
                    setConfirmOpen(false);
                    onDone();
                    onClose();
                },
                onError: (err: unknown) => {
                    if (err instanceof AxiosError) {
                        toast.error(
                            t("markReplacedFailed") +
                                (err.response?.data?.message || tc("unknownError"))
                        );
                    } else {
                        toast.error(t("markReplacedFailed") + tc("unknownError"));
                    }
                    setConfirmOpen(false);
                },
            }
        );
    };

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[640px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("detailTitle")}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {/* Card: Detail */}
                    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                            {t("detailSection")}
                        </p>

                        {/* Product info */}
                        <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
                            <Image
                                src={productImage}
                                alt={productName}
                                width={48}
                                height={48}
                                className="rounded-lg object-cover"
                            />
                            <div>
                                <div className="text-sm font-semibold text-gray-900">{productName}</div>
                                <div className="text-xs text-gray-500">
                                    {t("qty")}: {returnData.quantity}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <DetailRow label={t("orderCode")} value={orderCode} mono />
                            <DetailRow label={t("customer")} value={customerName} />
                            <DetailRow
                                label={t("refundAmount")}
                                value={formatCurrency(returnData.refundAmount)}
                                valueClass="text-red-600 font-semibold"
                            />
                            {returnData.resolution && (
                                <DetailRow
                                    label={t("resolutionLabel")}
                                    value={
                                        returnData.resolution === "REPLACEMENT"
                                            ? t("resolutionReplacement")
                                            : t("resolutionRefund")
                                    }
                                    valueClass="font-semibold text-blue-600"
                                />
                            )}
                            <DetailRow label={t("reason")} value={returnData.reason} />
                            {returnData.adminNotes && (
                                <DetailRow label={t("adminNotes")} value={returnData.adminNotes} />
                            )}
                            <DetailRow
                                label={t("createdAt")}
                                value={`${formatDate(returnData.createdAt)} ${formatTime(returnData.createdAt)}`}
                            />
                        </div>
                    </section>

                    {/* Card: Photo */}
                    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                            {t("photoBukti")}
                        </p>
                        <div
                            className="group relative cursor-pointer overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-50 transition-all duration-300 hover:border-blue-300"
                            onClick={() => setPopupVisible(true)}
                        >
                            <div className="flex items-center justify-center p-3">
                                <Image
                                    src={returnData.photoUrl || DEFAULT_PRODUCT_URL}
                                    alt={t("photoBukti")}
                                    width={400}
                                    height={300}
                                    className="max-h-52 rounded-lg object-contain"
                                />
                            </div>
                            <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/60 via-black/20 to-transparent pb-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-sm font-semibold text-blue-600 shadow-lg backdrop-blur-sm">
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                    </svg>
                                    Klik untuk Perbesar
                                </span>
                            </div>
                        </div>

                        {isPopupVisible && (
                            <PopupImage
                                visible={isPopupVisible}
                                onClose={() => setPopupVisible(false)}
                                imageUrl={returnData.photoUrl || DEFAULT_PRODUCT_URL}
                                alt={t("photoBukti")}
                                width={600}
                                height={600}
                            />
                        )}
                    </section>

                    {/* Card: Replacement Status */}
                    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                            {t("replacementStatus")}
                        </p>

                        {returnData.replacedFromDistributor ? (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2.5 text-sm font-medium text-green-700">
                                    <FaCheckCircle /> {t("alreadyReplaced")}
                                </div>
                                {returnData.replacedAt && (
                                    <DetailRow
                                        label={t("replacedAt")}
                                        value={`${formatDate(returnData.replacedAt)} ${formatTime(returnData.replacedAt)}`}
                                    />
                                )}
                                {returnData.replacementNotes && (
                                    <DetailRow
                                        label={t("replacementNotes")}
                                        value={returnData.replacementNotes}
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 text-sm font-medium text-orange-700">
                                    <FaClock /> {t("pendingReplacement")}
                                </div>
                                <input
                                    type="text"
                                    value={replacementNotes}
                                    onChange={(e) => setReplacementNotes(e.target.value)}
                                    placeholder={t("replacementNotesPlaceholder")}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition"
                                />
                            </div>
                        )}
                    </section>
                </div>

                {/* Footer */}
                <div className="flex gap-3 border-t border-gray-100 bg-white px-4 py-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                        {tc("close")}
                    </button>
                    {!returnData.replacedFromDistributor && (
                        <button
                            type="button"
                            onClick={() => setConfirmOpen(true)}
                            disabled={isPending}
                            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {isPending ? (
                                <>
                                    <FaSpinner className="animate-spin" /> {tc("saving")}
                                </>
                            ) : (
                                <>
                                    <FaCheckCircle /> {t("markAsReplaced")}
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={confirmMarkReplaced}
                title={t("markAsReplaced")}
                message={t("confirmMarkReplaced")}
                confirmLabel={t("markAsReplaced")}
                cancelLabel={tc("cancel")}
                variant="success"
                isLoading={isPending}
            />
        </div>,
        document.body
    );
}

function DetailRow({
    label,
    value,
    mono,
    valueClass,
}: {
    label: string;
    value: string;
    mono?: boolean;
    valueClass?: string;
}) {
    return (
        <div className="flex items-start justify-between gap-3 text-sm">
            <span className="text-gray-500">{label}</span>
            <span
                className={`text-right text-gray-900 ${mono ? "font-mono" : ""} ${valueClass ?? ""}`}
            >
                {value}
            </span>
        </div>
    );
}
