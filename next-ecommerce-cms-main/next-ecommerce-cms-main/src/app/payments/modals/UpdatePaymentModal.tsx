"use client"

import ErrorComponent from "@/components/ui/feedback/Error";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaSpinner } from "react-icons/fa";
import Button from "@/components/ui/button/Button";
import ModalBox from "@/components/ui/modal/ModalBox";
import FormField from "@/components/ui/forms/FormField";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import { usePaymentById, useUpdatePayment } from "@/satelite/services/paymentService";
import FormPaymentSkeleton from "@/components/skeletons/inputForm/formPaymentSkeleton";
import { PaymentMethod } from "@/enum/paymentMethod";
import SwitchToggle from "@/components/ui/button/SwitchToggle";
import { useTranslations } from "next-intl";

type UpdatePaymentModalProps = {
    paymentIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function UpdatePaymentModal({
    paymentIdToUpdate,
    isOpen,
    onClose,
    onDone
}: UpdatePaymentModalProps) {
    const t = useTranslations("pages.payments");
    const tc = useTranslations("common");

    const [paymentType, setPaymentType] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
    const [bankName, setBankName] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
    const [bankAccountNumber, setBankAccountNumber] = useState("");
    const [accountHolderName, setAccountHolderName] = useState("");

    const { mutate: updatePayment, isPending: isPendingUpdate } = useUpdatePayment(paymentIdToUpdate);
    const { data: payment, isPending, isError } = usePaymentById(paymentIdToUpdate);

    const paymentTypeOptions = [
        { value: PaymentMethod.BANK_TRANSFER, label: t("bankTransfer") },
        { value: PaymentMethod.QRIS, label: t("qris") },
    ];

    const handleClose = () => {
        resetValue();
        onClose(false);
    }

    const resetValue = () => {
        setBankName("");
        setBankAccountNumber("");
        setAccountHolderName("");
        setImageFile(null);
        setPaymentType(PaymentMethod.BANK_TRANSFER);
    }

    useEffect(() => {
        if (isOpen && payment) {
            setBankName(payment.data.bankName || "");
            setBankAccountNumber(payment.data.bankAccountNumber || "");
            setAccountHolderName(payment.data.accountHolder || "");
            setImageUrl(payment.data.qrisMedia?.url || "");
            setPaymentType(payment.data.qrisMedia?.url ? PaymentMethod.QRIS : PaymentMethod.BANK_TRANSFER);
        }
    }, [isOpen, payment]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (paymentType === PaymentMethod.BANK_TRANSFER) {
            if (!bankName || !bankAccountNumber || !accountHolderName) {
                toast.error(t("fillBankFields"));
                return;
            }
        } else {
            if (!imageFile && !imageUrl) {
                toast.error(t("uploadQrisImage"));
                return;
            }
        }

        const updatedPayment = new FormData();

        if (paymentType) {
            if (paymentType === PaymentMethod.BANK_TRANSFER) {
                updatedPayment.append("bankName", bankName);
                updatedPayment.append("bankAccountNumber", bankAccountNumber);
                updatedPayment.append("accountHolderName", accountHolderName);
            }
            if (paymentType === PaymentMethod.QRIS && imageFile) {
                updatedPayment.append("file", imageFile);
            }

            updatePayment(updatedPayment, {
                onSuccess: () => {
                    toast.success(t("updateSuccess"));
                    onDone();
                    resetValue();
                    onClose(false);
                },
                onError: (error: unknown) => {
                    if (error instanceof AxiosError) {
                        if (error.response?.data?.message) {
                            toast.error(t("updateFailed") + ": " + error.response.data.message);
                        }
                    } else {
                        toast.error(t("updateFailed") + ": " + t("unknownError"));
                    }
                }
            })
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImageUrl(undefined);
    };

    if (!isOpen) return null;

    if (isError) return <ErrorComponent />;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            <ModalBox.Header>
                <h2>{t("updatePaymentTitle")}</h2>
            </ModalBox.Header>

            <ModalBox.Body>
                {isPending ? (
                    <FormPaymentSkeleton />
                ) : (
                    <>
                        <div className="flex justify-end">
                            <SwitchToggle
                                value={paymentType}
                                options={paymentTypeOptions}
                                onChange={val => setPaymentType(val as PaymentMethod)}
                                className="ml-4"
                                disabled={true}
                            />
                        </div>
                        {/* Bank Account Fields */}
                        {paymentType === PaymentMethod.BANK_TRANSFER && (
                            <>
                                <FormField
                                    label={t("bankName")}
                                    id="bankName"
                                    value={bankName}
                                    onChange={e => setBankName(e.target.value)}
                                    placeholder={t("bankName")}
                                    required
                                    disabled={isPendingUpdate || isPending}
                                />

                                <FormField
                                    label={t("bankAccountNumber")}
                                    id="bankAccountNumber"
                                    value={bankAccountNumber}
                                    onChange={e => setBankAccountNumber(e.target.value)}
                                    placeholder={t("bankAccountNumber")}
                                    required
                                    disabled={isPendingUpdate || isPending}
                                />

                                <FormField
                                    label={t("accountHolderName")}
                                    id="accountHolderName"
                                    value={accountHolderName}
                                    onChange={e => setAccountHolderName(e.target.value)}
                                    placeholder={t("accountHolderName")}
                                    required
                                    disabled={isPendingUpdate || isPending}
                                />
                            </>
                        )}

                        {paymentType === PaymentMethod.QRIS && (
                            <FormFileUpload
                                label={t("qrisImage")}
                                file={imageFile}
                                setFile={setImageFile}
                                url={imageUrl}
                                onRemoveUrl={handleRemoveImage}
                                maxSize={200_000}
                                disabled={isPendingUpdate || isPending}
                                required
                            />
                        )}
                    </>
                )}
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPendingUpdate}
                    disabled={isPendingUpdate}
                    variant="primary"
                    icon={!isPendingUpdate ? undefined : <FaSpinner className="animate-spin" />}
                >
                    {isPendingUpdate ? tc("loading") : tc("update")}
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
