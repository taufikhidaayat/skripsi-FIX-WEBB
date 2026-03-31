"use client";

import { useAddDistributor } from "@/satelite/services/distributorService";
import { AxiosError } from "axios";
import React, { useState } from "react";
import { toast } from "react-toastify";
import ErrorComponent from "@/components/ui/feedback/Error";
import ModalBox from "@/components/ui/modal/ModalBox";
import FormField from "@/components/ui/forms/FormField";
import Button from "@/components/ui/button/Button";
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

    const t = useTranslations("pages.distributors");
    const tc = useTranslations("common");

    const { mutate: addDistributor, isPending, isError } = useAddDistributor();

    const handleClose = () => {
        resetValue();
        onClose();
    };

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
                    <label htmlFor="amount" className="block text-sm font-bold text-gray-700 pl-1">
                        {t("amountLabel")} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative mt-2">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">Rp</span>
                        <input
                            type="text"
                            id="amount"
                            value={amountDisplay}
                            onChange={handleAmountChange}
                            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300 text-gray-900"
                            placeholder={t("amountPlaceholder")}
                            required
                        />
                    </div>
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
