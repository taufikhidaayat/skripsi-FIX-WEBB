"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useExpenseById, useUpdateExpense } from "@/satelite/services/expenseService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { FiFileText, FiCalendar } from "react-icons/fi";
import { FaSpinner, FaTimes } from "react-icons/fa";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import FormField from "@/components/ui/forms/FormField";
import { useTranslations } from "next-intl";

type UpdateExpenseModalProps = {
    expenseIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
};

export default function UpdateExpenseModal({
    expenseIdToUpdate,
    isOpen,
    onClose,
    onDone,
}: UpdateExpenseModalProps) {
    const [name, setName] = useState("");
    const [quantity, setQuantity] = useState<number>(1);
    const [unitPrice, setUnitPrice] = useState<number>(0);
    const [unitPriceDisplay, setUnitPriceDisplay] = useState("");
    const [transactionDate, setTransactionDate] = useState("");
    const [note, setNote] = useState("");
    // True setelah nilai dari server disinkron → cegah form tampil dengan nilai kosong.
    const [initialized, setInitialized] = useState(false);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const t = useTranslations("pages.expenses");
    const tc = useTranslations("common");

    const { mutate: updateExpense, isPending: isPendingUpdate } = useUpdateExpense(expenseIdToUpdate);
    const { data: expense, isPending, isError } = useExpenseById(expenseIdToUpdate);

    const formatRupiah = (value: string) => {
        const num = value.replace(/\D/g, "");
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    };

    const handleUnitPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/\D/g, "");
        const numValue = parseInt(raw, 10) || 0;
        setUnitPrice(numValue);
        setUnitPriceDisplay(raw ? formatRupiah(raw) : "");
    };

    useEffect(() => {
        if (isOpen && expense) {
            setName(expense.data.name || "");
            setQuantity(Number(expense.data.quantity) || 1);
            const uPrice = Number(expense.data.unitPrice) || 0;
            setUnitPrice(uPrice);
            setUnitPriceDisplay(uPrice ? formatRupiah(String(uPrice)) : "");
            setTransactionDate(
                expense.data.transactionDate
                    ? new Date(expense.data.transactionDate).toISOString().split("T")[0]
                    : ""
            );
            setNote(expense.data.note || "");
            setInitialized(true);
        }
    }, [isOpen, expense]);

    const resetValue = () => {
        setName("");
        setQuantity(1);
        setUnitPrice(0);
        setUnitPriceDisplay("");
        setTransactionDate("");
        setNote("");
        setInitialized(false);
    };

    const handleClose = () => {
        resetValue();
        onClose();
    };

    const totalPrice = quantity * unitPrice;

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name) {
            toast.error(t("nameRequired"));
            return;
        }
        if (!quantity || quantity <= 0) {
            toast.error(t("quantityRequired"));
            return;
        }
        if (!unitPrice || unitPrice <= 0) {
            toast.error(t("unitPriceRequired"));
            return;
        }
        if (!transactionDate) {
            toast.error(t("transactionDateRequired"));
            return;
        }

        const data = {
            name,
            quantity,
            unitPrice,
            transactionDate,
            note: note || undefined,
        };

        updateExpense(data, {
            onSuccess: () => {
                toast.success(t("updateSuccess"));
                onDone();
                resetValue();
                onClose();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("updateFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("updateFailed") + t("unknownError"));
                }
            },
        });
    };

    if (!isOpen || !mounted) return null;

    if (isError) return <ErrorComponent />;

    const disabled = isPendingUpdate || isPending;
    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition disabled:opacity-60";

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[640px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("editTitle")}</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                {isPending || !initialized ? (
                    <div className="flex flex-1 items-center justify-center">
                        <StateIndicator isLoading />
                    </div>
                ) : (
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
                                        disabled={disabled}
                                        className={inputClass}
                                    />
                                </div>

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
                                            disabled={disabled}
                                            className={`${inputClass} pl-9`}
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Card: Purchase */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("purchaseSection")}
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <FormField
                                        label={t("quantityLabel")}
                                        id="quantity"
                                        type="number"
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
                                        placeholder={t("quantityPlaceholder")}
                                        min={1}
                                        disabled={disabled}
                                        required
                                    />

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700">
                                            {t("unitPriceLabel")} <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">Rp</span>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                value={unitPriceDisplay}
                                                onChange={handleUnitPriceChange}
                                                placeholder={t("unitPricePlaceholder")}
                                                disabled={disabled}
                                                className={`${inputClass} pl-9`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Total Harga Preview */}
                                <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{t("totalPriceLabel")}</p>
                                        <p className="text-xs text-blue-500 mt-0.5">
                                            {quantity} x {unitPriceDisplay ? `Rp ${unitPriceDisplay}` : "Rp 0"}
                                        </p>
                                    </div>
                                    <p className="text-xl font-bold text-blue-700">
                                        {new Intl.NumberFormat("id-ID", {
                                            style: "currency",
                                            currency: "IDR",
                                            minimumFractionDigits: 0,
                                            maximumFractionDigits: 0,
                                        }).format(totalPrice)}
                                    </p>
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
                                            disabled={disabled}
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
                                disabled={disabled}
                                className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isPendingUpdate ? (
                                    <>
                                        <FaSpinner className="animate-spin" /> {tc("updating")}
                                    </>
                                ) : (
                                    tc("update")
                                )}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>,
        document.body
    );
}
