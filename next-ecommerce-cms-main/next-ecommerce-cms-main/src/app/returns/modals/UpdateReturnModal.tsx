"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FaSpinner, FaTimes } from "react-icons/fa";
import { Return } from "@/types/return/return";
import { useUpdateReturn } from "@/satelite/services/returnService";
import PopupImage from "@/components/ui/modal/PopupImage";
import FormSelect from "@/components/ui/forms/FormSelect";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
    returnData: Return | null;
};

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition";

export default function UpdateReturnModal({ isOpen, onClose, onDone, returnData }: Props) {
    const t = useTranslations("pages.returns");
    const tc = useTranslations("common");

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const [quantity, setQuantity] = useState(1);
    const [reason, setReason] = useState("");
    const [adminNotes, setAdminNotes] = useState("");
    const [resolution, setResolution] = useState<"REPLACEMENT" | "REFUND" | "">("");
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [isPopupVisible, setPopupVisible] = useState(false);

    const { mutate: updateReturn, isPending } = useUpdateReturn();

    useEffect(() => {
        if (isOpen && returnData) {
            setQuantity(returnData.quantity || 1);
            setReason(returnData.reason || "");
            setAdminNotes(returnData.adminNotes || "");
            setResolution(returnData.resolution || "");
            setPhotoFile(null);
            setPhotoPreview("");
            setPopupVisible(false);
        }
    }, [isOpen, returnData]);

    if (!isOpen || !mounted || !returnData) return null;

    const productName = returnData.orderItem?.productName ?? "N/A";
    const productImage = returnData.orderItem?.productImageUrl ?? DEFAULT_PRODUCT_URL;
    const maxQty = returnData.orderItem?.quantity ?? quantity;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!quantity || quantity < 1) {
            toast.error(t("quantityOutOfRange", { max: maxQty }));
            return;
        }
        if (!reason || reason.trim().length < 3) {
            toast.error(t("reasonTooShort"));
            return;
        }
        if (!resolution) {
            toast.error(t("resolutionRequired"));
            return;
        }

        const formData = new FormData();
        formData.append("quantity", String(quantity));
        formData.append("reason", reason);
        formData.append("resolution", resolution);
        // Selalu kirim adminNotes (termasuk string kosong) agar pengosongan tersimpan.
        formData.append("adminNotes", adminNotes);
        if (photoFile) formData.append("file", photoFile);

        updateReturn(
            { id: returnData.id, formData },
            {
                onSuccess: () => {
                    toast.success(t("updateSuccess"));
                    onDone();
                    onClose();
                },
                onError: (err: unknown) => {
                    if (err instanceof AxiosError) {
                        toast.error(
                            t("updateFailed") +
                                (err.response?.data?.message || tc("unknownError"))
                        );
                    } else {
                        toast.error(t("updateFailed") + tc("unknownError"));
                    }
                },
            }
        );
    };

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[640px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("editTitle")}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex-1 space-y-3 overflow-y-auto p-4">
                        {/* Card: Detail */}
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {t("detailSection")}
                            </p>

                            {/* Product info (read-only) */}
                            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
                                <Image
                                    src={productImage}
                                    alt={productName}
                                    width={44}
                                    height={44}
                                    className="rounded-lg object-cover"
                                />
                                <div className="flex-1">
                                    <div className="text-sm font-semibold text-gray-900">{productName}</div>
                                    <div className="text-xs text-gray-500">
                                        {t("qtyBought")}: {maxQty}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    {t("quantityLabel")} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    max={maxQty}
                                    value={quantity}
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    {t("reasonLabel")} <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder={t("reasonPlaceholder")}
                                    rows={2}
                                    className={`${inputClass} resize-none`}
                                />
                            </div>

                            <FormSelect
                                label={t("resolutionLabel")}
                                id="resolution"
                                value={resolution}
                                onChange={(e) =>
                                    setResolution(e.target.value as "REPLACEMENT" | "REFUND" | "")
                                }
                                options={[
                                    { value: "REPLACEMENT", label: t("resolutionReplacement") },
                                    { value: "REFUND", label: t("resolutionRefund") },
                                ]}
                                required
                                placeholder={t("resolutionPlaceholder")}
                            />

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    {t("adminNotesLabel")}
                                </label>
                                <input
                                    type="text"
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    placeholder={t("adminNotesPlaceholder")}
                                    className={inputClass}
                                />
                            </div>
                        </section>

                        {/* Card: Photo */}
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {photoPreview ? t("photoLabel") : t("photoCurrentLabel")}
                            </p>

                            <div
                                className="group relative cursor-pointer overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-50 transition-all duration-300 hover:border-blue-300"
                                onClick={() => setPopupVisible(true)}
                            >
                                <div className="flex items-center justify-center p-3">
                                    <Image
                                        src={photoPreview || returnData.photoUrl || DEFAULT_PRODUCT_URL}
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
                                    imageUrl={photoPreview || returnData.photoUrl || DEFAULT_PRODUCT_URL}
                                    alt={t("photoBukti")}
                                    width={600}
                                    height={600}
                                />
                            )}

                            <div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-sm text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-600 hover:file:bg-blue-100"
                                />
                                <p className="mt-1 text-xs text-gray-400">{t("photoReplaceHint")}</p>
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex gap-3 border-t border-gray-100 bg-white px-4 py-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            {tc("cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isPending ? (
                                <>
                                    <FaSpinner className="animate-spin" /> {tc("updating")}
                                </>
                            ) : (
                                tc("update")
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
