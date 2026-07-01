"use client"

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { FaSpinner, FaTimes } from "react-icons/fa";
import FormField from "@/components/ui/forms/FormField";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import { useAddPayment } from "@/satelite/services/paymentService";
import SwitchToggle from "@/components/ui/button/SwitchToggle";
import { PaymentMethod } from "@/enum/paymentMethod";
import { useTranslations } from "next-intl";

type AddPaymentModalProps = {
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
}

export default function AddPaymentModal({
    isOpen,
    onClose,
    onDone,
}: AddPaymentModalProps) {
    const t = useTranslations("pages.payments");
    const tc = useTranslations("common");

    const [paymentType, setPaymentType] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
    const [bankName, setBankName] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [bankAccountNumber, setBankAccountNumber] = useState("");
    const [accountHolderName, setAccountHolderName] = useState("");

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const { mutate: addPayment, isPending } = useAddPayment();

    const paymentTypeOptions = [
        { value: PaymentMethod.BANK_TRANSFER, label: t("bankTransfer") },
        { value: PaymentMethod.QRIS, label: t("qris") },
    ];

    const resetValue = () => {
        setBankName("");
        setBankAccountNumber("");
        setAccountHolderName("");
        setImageFile(null);
        setPaymentType(PaymentMethod.BANK_TRANSFER);
    }

    const handleClose = () => {
        resetValue();
        onClose(false);
    }

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (paymentType === PaymentMethod.BANK_TRANSFER) {
            if (!bankName || !bankAccountNumber || !accountHolderName) {
                toast.error(t("fillBankFields"));
                return;
            }
        } else {
            if (!imageFile) {
                toast.error(t("uploadQrisImage"));
                return;
            }
        }

        const newPayment = new FormData();
        newPayment.append("paymentType", paymentType);

        if (paymentType === PaymentMethod.BANK_TRANSFER) {
            newPayment.append("bankName", bankName);
            newPayment.append("bankAccountNumber", bankAccountNumber);
            newPayment.append("accountHolderName", accountHolderName);
        }
        if (paymentType === PaymentMethod.QRIS && imageFile) {
            newPayment.append("file", imageFile);
        }

        addPayment(newPayment, {
            onSuccess: () => {
                toast.success(t("addSuccess"));
                onDone();
                resetValue();
                onClose(false);
            },
            onError: (error) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("addFailed") + ": " + error.response.data.message);
                    }
                } else {
                    toast.error(t("addFailed") + ": " + t("unknownError"));
                }
            }
        })
    };

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[560px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("addPaymentTitle")}</h3>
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
                        {/* Method toggle */}
                        <div className="flex justify-center">
                            <SwitchToggle
                                value={paymentType}
                                options={paymentTypeOptions}
                                onChange={val => setPaymentType(val as PaymentMethod)}
                            />
                        </div>

                        {/* Card: details by method */}
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {paymentType === PaymentMethod.BANK_TRANSFER ? t("bankTransfer") : t("qris")}
                            </p>

                            {paymentType === PaymentMethod.BANK_TRANSFER ? (
                                <>
                                    <FormField
                                        label={t("bankName")}
                                        id="bankName"
                                        value={bankName}
                                        onChange={e => setBankName(e.target.value)}
                                        placeholder={t("bankName")}
                                        required
                                    />
                                    <FormField
                                        label={t("bankAccountNumber")}
                                        id="bankAccountNumber"
                                        value={bankAccountNumber}
                                        onChange={e => setBankAccountNumber(e.target.value)}
                                        placeholder={t("bankAccountNumber")}
                                        required
                                    />
                                    <FormField
                                        label={t("accountHolderName")}
                                        id="accountHolderName"
                                        value={accountHolderName}
                                        onChange={e => setAccountHolderName(e.target.value)}
                                        placeholder={t("accountHolderName")}
                                        required
                                    />
                                </>
                            ) : (
                                <FormFileUpload
                                    label={t("qrisImage")}
                                    file={imageFile}
                                    setFile={setImageFile}
                                    maxSize={200_000}
                                    required
                                />
                            )}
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
                                    <FaSpinner className="animate-spin" /> {tc("adding")}
                                </>
                            ) : (
                                tc("add")
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
