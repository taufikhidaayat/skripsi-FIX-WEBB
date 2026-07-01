"use client";

import { useAddDistributor } from "@/satelite/services/distributorService";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { FiFileText, FiCalendar } from "react-icons/fi";
import { FaSpinner, FaTimes } from "react-icons/fa";
import { useTranslations } from "next-intl";

type AddDistributorModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
};

export default function AddDistributorModal({
    isOpen,
    onClose,
    onDone,
}: AddDistributorModalProps) {
    const [name, setName] = useState("");
    const [transactionDate, setTransactionDate] = useState("");
    const [amount, setAmount] = useState<number>(0);
    const [amountDisplay, setAmountDisplay] = useState("");
    const [note, setNote] = useState("");

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const t = useTranslations("pages.distributors");
    const tc = useTranslations("common");

    const { mutate: addDistributor, isPending } = useAddDistributor();

    const formatRupiah = (value: string) => {
        const num = value.replace(/\D/g, "");
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/\D/g, "");
        const numValue = parseInt(raw, 10) || 0;
        setAmount(numValue);
        setAmountDisplay(raw ? formatRupiah(raw) : "");
    };

    const resetValue = () => {
        setName("");
        setTransactionDate("");
        setAmount(0);
        setAmountDisplay("");
        setNote("");
    };

    const handleClose = () => {
        resetValue();
        onClose();
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name) {
            toast.error(t("nameRequired"));
            return;
        }
        if (!transactionDate) {
            toast.error(t("transactionDateRequired"));
            return;
        }
        if (!amount || amount <= 0) {
            toast.error(t("amountRequired"));
            return;
        }

        const data = {
            name,
            transactionDate,
            amount,
            note: note || undefined,
        };

        addDistributor(data, {
            onSuccess: () => {
                toast.success(t("addSuccess"));
                onDone();
                resetValue();
                onClose();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("addFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("addFailed") + t("unknownError"));
                }
            },
        });
    };

    if (!isOpen || !mounted) return null;

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition";

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[640px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("addTitle")}</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex-1 space-y-3 overflow-y-auto p-4">
                        {/* Card: Detail */}
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {t("detailSection")}
                            </p>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    {t("nameLabel")} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder={t("namePlaceholder")}
                                    className={inputClass}
                                />
                            </div>
                        </section>

                        {/* Card: Payment */}
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {t("paymentSection")}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        {t("transactionDateLabel")} <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                        <input
                                            type="date"
                                            value={transactionDate}
                                            onChange={(e) => setTransactionDate(e.target.value)}
                                            className={`${inputClass} pl-9`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        {t("amountLabel")} <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">Rp</span>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            value={amountDisplay}
                                            onChange={handleAmountChange}
                                            placeholder={t("amountPlaceholder")}
                                            className={`${inputClass} pl-9`}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    {t("noteLabel")} <span className="text-gray-400 font-normal">({t("optionalLabel")})</span>
                                </label>
                                <div className="relative">
                                    <FiFileText className="absolute left-3 top-3 text-gray-400" size={15} />
                                    <textarea
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        placeholder={t("notePlaceholder")}
                                        rows={3}
                                        className={`${inputClass} pl-9 resize-none`}
                                    />
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex gap-3 border-t border-gray-100 bg-white px-4 py-3">
                        <button
                            type="button"
                            onClick={handleClose}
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
                                    <FaSpinner className="animate-spin" /> {tc("saving")}
                                </>
                            ) : (
                                tc("save")
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
