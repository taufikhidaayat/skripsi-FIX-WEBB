"use client";

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaExclamationTriangle, FaInfoCircle, FaCheckCircle } from "react-icons/fa";

type Variant = "warning" | "danger" | "info" | "success";

type ConfirmModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: Variant;
    /** Override the default icon for the chosen variant. */
    icon?: ReactNode;
    isLoading?: boolean;
};

const VARIANT_STYLES: Record<Variant, { iconBg: string; iconColor: string; confirmBtn: string; icon: ReactNode }> = {
    warning: {
        iconBg: "bg-amber-100",
        iconColor: "text-amber-600",
        confirmBtn: "bg-amber-600 hover:bg-amber-700 text-white",
        icon: <FaExclamationTriangle className="w-6 h-6 text-amber-600" />,
    },
    danger: {
        iconBg: "bg-red-100",
        iconColor: "text-red-600",
        confirmBtn: "bg-red-600 hover:bg-red-700 text-white",
        icon: <FaExclamationTriangle className="w-6 h-6 text-red-600" />,
    },
    info: {
        iconBg: "bg-blue-100",
        iconColor: "text-blue-600",
        confirmBtn: "bg-blue-600 hover:bg-blue-700 text-white",
        icon: <FaInfoCircle className="w-6 h-6 text-blue-600" />,
    },
    success: {
        iconBg: "bg-emerald-100",
        iconColor: "text-emerald-600",
        confirmBtn: "bg-emerald-600 hover:bg-emerald-700 text-white",
        icon: <FaCheckCircle className="w-6 h-6 text-emerald-600" />,
    },
};

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmLabel = "Konfirmasi",
    cancelLabel = "Batal",
    variant = "warning",
    icon,
    isLoading = false,
}: ConfirmModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted || !isOpen) return null;

    const styles = VARIANT_STYLES[variant];

    return createPortal(
        <div
            className="fixed inset-0 z-[60] bg-black bg-opacity-50 flex items-center justify-center px-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-white w-full max-w-md mx-auto p-6 rounded-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex flex-col items-center text-center">
                    <div className={`w-14 h-14 rounded-full ${styles.iconBg} flex items-center justify-center mb-4`}>
                        {icon ?? styles.icon}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                    <div className="text-sm text-gray-600 mb-6">{message}</div>
                    <div className="flex gap-3 w-full justify-center">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition font-semibold text-sm disabled:opacity-50"
                        >
                            {cancelLabel}
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            disabled={isLoading}
                            className={`flex-1 px-5 py-2.5 rounded-lg ${styles.confirmBtn} transition font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            {isLoading ? "Memproses..." : confirmLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
