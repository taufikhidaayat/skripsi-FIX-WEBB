"use client";

import { FaSpinner } from "react-icons/fa";
import ModalBox from "./ModalBox";
import Button from "../ui/button/Button";
import { useTranslations } from "next-intl";

type ConfirmModalProps = {
    open: boolean;
    loading?: boolean;
    title?: string;
    message?: string;
    confirmButtonText?: string;
    onConfirm: () => void;
    onCancel: () => void;
};

export default function ConfirmModal({
    open,
    loading = false,
    title,
    message,
    confirmButtonText,
    onConfirm,
    onCancel,
}: ConfirmModalProps) {
    const t = useTranslations("confirmModal");

    if (!open) return null;

    return (
        <ModalBox isOpen={open} onClose={onCancel}>
            {/* Header */}
            <ModalBox.Header>
                <h2 className="text-lg font-bold">
                    {title ?? t("title")}
                </h2>
            </ModalBox.Header>

            {/* Body */}
            <ModalBox.Body>
                <div className="mt-4 text-sm text-gray-600 text-left">
                    {message ?? t("message")}
                </div>
            </ModalBox.Body>

            {/* Footer */}
            <ModalBox.Footer>
                <Button
                    onClick={onConfirm}
                    loading={loading}
                    disabled={loading}
                    variant="success"
                    icon={loading ? <FaSpinner className="animate-spin" /> : undefined}
                    className="w-full"
                >
                    {loading ? t("processing") : (confirmButtonText ?? t("confirmButton"))}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
