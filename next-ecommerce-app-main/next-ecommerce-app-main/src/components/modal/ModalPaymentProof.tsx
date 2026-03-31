"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { PaymentMethod } from "@/enum/paymentMethod";
import { useAddPayment, usePayment } from "@/satelite/services/paymentService";
import { toast } from "react-toastify";
import { useTranslations } from "next-intl";
import ModalBox from "./ModalBox";
import ErrorComponent from "../ui/feedback/Error";
import { Payment } from "@/types/payment/payment";
import PaymentProofSkeleton from "../skeletons/PaymentProofSkeleton";

type Props = {
    orderId: string;
    paymentMethod?: PaymentMethod;
    onClose: () => void;
    refetch: () => void;
};

export default function ModalPaymentProof({
    orderId,
    paymentMethod,
    onClose,
    refetch
}: Props) {
    const [file, setFile] = useState<File | null>(null);
    const t = useTranslations("paymentProof");

    const filters = { page: 1, limit: 100 };
    const { mutate: createPayment, isPending } = useAddPayment();
    const { data, isPending: isPendingPayment, isError } = usePayment(filters);

    const payments: Payment[] = data?.data?.data ?? [];

    const bankAccounts = payments.filter(
        (payment) =>
            payment.qrisMedia == null || payment.qrisMedia.url == null
    );

    const qrisAccount = payments.find(
        (payment) => payment.qrisMedia != null && payment.qrisMedia.url != null
    );
    const qrisImageUrl = qrisAccount?.qrisMedia?.url ?? "/images/qris.png";

    const handleSubmit = () => {
        if (!file) {
            toast.error(t("fileRequired"));
            return;
        }
        createPayment(
            { orderId, file },
            {
                onSuccess: () => {
                    toast.success(t("success"));
                    refetch();
                    onClose();
                },
                onError: () => {
                    onClose();
                    toast.error(t("failed"));
                },
            }
        );
    };

    if (isError) return <ErrorComponent />;

    return createPortal(
        <ModalBox
            isOpen={true}
            onClose={onClose}
            maxWidth="max-w-2xl"
            modalHeight="sm:max-h-[calc(100vh-2rem)]"
        >
            <ModalBox.Header>
                <h2 className="text-xl font-bold text-green-700 text-center">
                    {paymentMethod === PaymentMethod.QRIS ? t("qrisTitle") : t("bankTitle")}
                </h2>
            </ModalBox.Header>
            <ModalBox.Body className="!p-0 flex-1">
                {isPendingPayment ? (
                    <PaymentProofSkeleton paymentMethod={paymentMethod} bankAccountCount={2} />
                ) : (
                    <div className="flex-1 px-4 sm:px-6 space-y-6 py-6 overflow-auto">
                        {paymentMethod === PaymentMethod.QRIS && qrisImageUrl && (
                            <div className="w-full flex justify-center max-h-[60vh] overflow-hidden">
                                <Image
                                    src={qrisImageUrl}
                                    alt={t("qrisAlt")}
                                    width={0}
                                    height={0}
                                    sizes="100vw"
                                    className="w-auto h-[60vh] object-contain rounded-lg"
                                />
                            </div>
                        )}

                        {paymentMethod === PaymentMethod.BANK_TRANSFER && (
                            <div className="grid gap-4">
                                {bankAccounts.length === 0 ? (
                                    <div className="text-sm text-gray-500">{t("noBankAccount")}</div>
                                ) : (
                                    bankAccounts.map((account) => (
                                        <div
                                            key={account.id}
                                            className="rounded-lg p-4 bg-gray-50 shadow-sm border border-gray-200"
                                        >
                                            <p className="text-sm font-semibold text-gray-700">{account.bankName}</p>
                                            <p className="text-sm text-gray-700">
                                                {t("accountNumber")}: <span className="font-semibold">{account.bankAccountNumber}</span>
                                            </p>
                                            <p className="text-sm text-gray-700">
                                                {t("accountName")}: <span className="font-semibold">{account.accountHolder}</span>
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        <div className="space-y-2 pt-4">
                            <p className="text-sm text-gray-500 font-medium">{t("uploadLabel")}</p>
                            <div className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 flex items-center justify-between text-sm text-gray-500 overflow-hidden">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                                    className="w-full text-sm text-gray-900 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:font-medium file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                                    aria-label={t("uploadLabel")}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </ModalBox.Body>
            <ModalBox.Footer>
                <button
                    onClick={onClose}
                    disabled={isPending}
                    className={`px-4 py-2 text-sm rounded ${isPending
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : "bg-gray-300 hover:bg-gray-400 text-black"
                        }`}
                >
                    {t("cancel")}
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={!file || isPending}
                    className={`px-4 py-2 text-sm rounded text-white transition-all ${!file || isPending
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-green-700 hover:bg-green-800"
                        }`}
                >
                    {isPending ? t("uploading") : t("submit")}
                </button>
            </ModalBox.Footer>
        </ModalBox>,
        document.body
    );
}
