"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useExpenseById, useUpdateExpense } from "@/satelite/services/expenseService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import ModalBox from "@/components/ui/modal/ModalBox";
import Button from "@/components/ui/button/Button";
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
        }
    }, [isOpen, expense]);

    const handleClose = () => {
        resetValue();
        onClose();
    };

    const resetValue = () => {
        setName("");
        setQuantity(1);
        setUnitPrice(0);
        setUnitPriceDisplay("");
        setTransactionDate("");
        setNote("");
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

    if (!isOpen) return null;

    if (isError) return <ErrorComponent />;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            <ModalBox.Header>
                <h2>{t("editTitle")}</h2>
            </ModalBox.Header>

            <ModalBox.Body>
                {isPending ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <>
                        <FormField
                            label={t("nameLabel")}
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t("namePlaceholder")}
                            disabled={isPendingUpdate || isPending}
                            required
                        />

                        <div>
                            <label htmlFor="transactionDate" className="block text-sm font-bold text-gray-700 pl-1">
                                {t("transactionDateLabel")} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                id="transactionDate"
                                value={transactionDate}
                                onChange={(e) => setTransactionDate(e.target.value)}
                                className="w-full mt-2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300 text-gray-900"
                                disabled={isPendingUpdate || isPending}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="quantity" className="block text-sm font-bold text-gray-700 pl-1">
                                {t("quantityLabel")} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                id="quantity"
                                value={quantity}
                                onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
                                className="w-full mt-2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300 text-gray-900"
                                placeholder="Contoh: 5"
                                min={1}
                                disabled={isPendingUpdate || isPending}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="unitPrice" className="block text-sm font-bold text-gray-700 pl-1">
                                {t("unitPriceLabel")} <span className="text-red-500">*</span>
                            </label>
                            <div className="relative mt-2">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">Rp</span>
                                <input
                                    type="text"
                                    id="unitPrice"
                                    value={unitPriceDisplay}
                                    onChange={handleUnitPriceChange}
                                    className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300 text-gray-900"
                                    placeholder={t("unitPricePlaceholder")}
                                    disabled={isPendingUpdate || isPending}
                                    required
                                />
                            </div>
                        </div>

                        {/* Total Harga Preview */}
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                            <p className="text-xs text-blue-600 uppercase tracking-wide font-semibold mb-1">{t("totalPriceLabel")}</p>
                            <p className="text-xl font-bold text-blue-700">
                                {new Intl.NumberFormat("id-ID", {
                                    style: "currency",
                                    currency: "IDR",
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                }).format(totalPrice)}
                            </p>
                            <p className="text-xs text-blue-500 mt-1">
                                {quantity} x {unitPriceDisplay ? `Rp ${unitPriceDisplay}` : "Rp 0"}
                            </p>
                        </div>

                        <FormField
                            label={t("noteLabel")}
                            id="note"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder={t("notePlaceholder")}
                            type="textarea"
                            rows={3}
                            disabled={isPendingUpdate || isPending}
                        />
                    </>
                )}
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPendingUpdate}
                    disabled={isPending || isPendingUpdate}
                    variant="primary"
                >
                    {isPendingUpdate ? tc("updating") : tc("update")}
                </Button>

                <Button
                    onClick={handleClose}
                    variant="secondary"
                >
                    {tc("cancel")}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
