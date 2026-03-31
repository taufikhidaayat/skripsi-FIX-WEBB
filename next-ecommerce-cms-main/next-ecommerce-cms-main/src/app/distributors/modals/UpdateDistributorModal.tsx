"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useDistributorById, useUpdateDistributor } from "@/satelite/services/distributorService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import ModalBox from "@/components/ui/modal/ModalBox";
import Button from "@/components/ui/button/Button";
import FormField from "@/components/ui/forms/FormField";
import { useTranslations } from "next-intl";

type UpdateDistributorModalProps = {
    distributorIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
};

export default function UpdateDistributorModal({
    distributorIdToUpdate,
    isOpen,
    onClose,
    onDone,
}: UpdateDistributorModalProps) {
    const [name, setName] = useState("");
    const [transactionDate, setTransactionDate] = useState("");
    const [amount, setAmount] = useState<number>(0);
    const [amountDisplay, setAmountDisplay] = useState("");
    const [note, setNote] = useState("");

    const t = useTranslations("pages.distributors");
    const tc = useTranslations("common");

    const { mutate: updateDistributor, isPending: isPendingUpdate } = useUpdateDistributor(distributorIdToUpdate);
    const { data: distributor, isPending, isError } = useDistributorById(distributorIdToUpdate);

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

    useEffect(() => {
        if (isOpen && distributor) {
            setName(distributor.data.name || "");
            setTransactionDate(
                distributor.data.transactionDate
                    ? new Date(distributor.data.transactionDate).toISOString().split("T")[0]
                    : ""
            );
            const amt = Number(distributor.data.amount) || 0;
            setAmount(amt);
            setAmountDisplay(amt ? formatRupiah(String(amt)) : "");
            setNote(distributor.data.note || "");
        }
    }, [isOpen, distributor]);

    const handleClose = () => {
        resetValue();
        onClose();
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

        updateDistributor(data, {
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
                                    disabled={isPendingUpdate || isPending}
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
