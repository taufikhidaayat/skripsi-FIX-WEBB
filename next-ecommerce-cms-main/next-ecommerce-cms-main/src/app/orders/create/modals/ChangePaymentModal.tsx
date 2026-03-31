"use client";

import Button from "@/components/ui/button/Button";
import ModalBox from "@/components/ui/modal/ModalBox";
import { formatCurrency } from "@/utils/formatCurrency";
import { useEffect, useRef } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { useTranslations } from "next-intl";

type Props = {
    isOpen: boolean;
    onAction: () => void;
    total: number;
    paid: number;
    change: number;
};

export default function ChangePaymentModal({ isOpen, onAction, total, paid, change }: Props) {
    const t = useTranslations("pages.orders");
    const tc = useTranslations("common");

    const doneRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (isOpen) {
            const timeout = setTimeout(() => {
                doneRef.current?.focus();
            }, 0);

            return () => clearTimeout(timeout);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <ModalBox isOpen={isOpen} onClose={onAction}>
            <ModalBox.Header>
                <h2>{t("transactionComplete")}</h2>
            </ModalBox.Header>

            <ModalBox.Body className="!space-y-0">
                {/* Success Icon */}
                <div className="flex flex-col items-center pt-2 pb-6">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3 animate-fade-in">
                        <FaCheckCircle className="text-green-500 text-3xl" />
                    </div>
                    <p className="text-sm text-gray-500">{t("paymentReceivedSuccess")}</p>
                </div>

                {/* Payment Details */}
                <div className="bg-gray-50 rounded-xl p-5 space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">{tc("total")}</span>
                        <span className="text-gray-800 font-semibold">{formatCurrency(total)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">{t("paidLabel")}</span>
                        <span className="text-gray-800 font-semibold">{formatCurrency(paid)}</span>
                    </div>

                    <hr className="border-gray-200" />

                    <div className="flex justify-between items-center pt-1">
                        <span className="text-gray-700 font-bold text-base">{t("changeLabel")}</span>
                        <span className="text-blue-600 font-extrabold text-2xl">{formatCurrency(change)}</span>
                    </div>
                </div>
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    ref={doneRef}
                    onClick={onAction}
                    variant="primary"
                >
                    {t("inputNextOrder")}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
