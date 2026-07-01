"use client";

import { HiOutlineExclamationTriangle } from "react-icons/hi2";

type StateIndicatorProps = {
    isLoading?: boolean;
    isError?: boolean;
    loadingMessage?: string;
    errorTitle?: string;
    errorDescription?: string;
    className?: string;
    isOverlay?: boolean;
    fillParent?: boolean;
};

export default function StateIndicator(props: StateIndicatorProps) {
    const {
        isLoading = false,
        isError = false,
        loadingMessage = "Memuat data...",
        errorTitle = "Terjadi Kesalahan",
        errorDescription = "Maaf, terjadi kesalahan saat memuat data. Silakan coba lagi nanti.",
        className = "",
        isOverlay = false,
        fillParent = false,
    } = props;

    const fillClass = fillParent ? "h-full min-h-[300px]" : "py-12";

    if (isLoading) {
        const content = (
            <div className={`flex flex-col items-center justify-center gap-4 ${fillClass} ${className}`}>
                <div className="w-10 h-10 border-t-4 border-b-4 border-gray-500 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm">{loadingMessage}</p>
            </div>
        );

        return isOverlay ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                <div className="bg-white rounded-2xl p-8 shadow-xl">
                    {content}
                </div>
            </div>
        ) : content;
    }

    if (isError) {
        return (
            <div className={`flex flex-col items-center justify-center text-center px-4 ${fillClass} ${className}`}>
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-4">
                    <HiOutlineExclamationTriangle className="text-red-500 text-2xl" />
                </div>
                <h2 className="text-lg font-bold text-gray-800 mb-1">{errorTitle}</h2>
                <p className="text-sm text-gray-500 max-w-sm">{errorDescription}</p>
            </div>
        );
    }

    return null;
}
