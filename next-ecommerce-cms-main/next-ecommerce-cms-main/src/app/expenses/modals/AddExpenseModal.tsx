"use client";

import { useAddExpense } from "@/satelite/services/expenseService";
import { AxiosError } from "axios";
import React, { useState } from "react";
import { toast } from "react-toastify";
import ErrorComponent from "@/components/ui/feedback/Error";
import ModalBox from "@/components/ui/modal/ModalBox";
import FormField from "@/components/ui/forms/FormField";
import Button from "@/components/ui/button/Button";
import { useTranslations } from "next-intl";

type AddExpenseModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
};

export default function AddExpenseModal({
    isOpen,
    onClose,
    onDone,
}: AddExpenseModalProps) {
    const [name, setName] = useState("");
    const [quantity, setQuantity] = useState<number>(1);
    const [unitPrice, setUnitPrice] = useState<number>(0);
    const [unitPriceDisplay, setUnitPriceDisplay] = useState("");
    const [transactionDate, setTransactionDate] = useState("");
    const [note, setNote] = useState("");

    const t = useTranslations("pages.expenses");
    const tc = useTranslations("common");

    const { mutate: addExpense, isPending, isError } = useAddExpense();

    const handleClose = () => {
        resetValue();
        onClose();
    };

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

        addExpense(data, {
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

    if (!isOpen) return null;

    if (isError) return <ErrorComponent />;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            <ModalBox.Header>
                <h2>{t("addTitle")}</h2>
            </ModalBox.Header>

            <ModalBox.Body>
                <FormField
                    label={t("nameLabel")}
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("namePlaceholder")}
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
                />
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPending}
                    disabled={isPending}
                    variant="primary"
                    className="w-full"
                >
                    {isPending ? tc("saving") : tc("save")}
                </Button>

                <Button
                    onClick={handleClose}
                    variant="secondary"
                    className="w-full"
                >
                    {tc("cancel")}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
