"use client";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useTranslations } from "next-intl";

type PaginationProps = {
    currentPage: number;
    setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
    totalItems: number;
    pageSize: number;
    /** "default": pill terpusat. "split": info kiri + pager kanan (gaya tabel modern). */
    variant?: "default" | "split";
    /** Kata benda opsional setelah jumlah, mis. "pembayaran". Hanya dipakai variant "split". */
    itemLabel?: string;
};

export default function Pagination({
    currentPage,
    setCurrentPage,
    totalItems,
    pageSize,
    variant = "default",
    itemLabel,
}: PaginationProps) {
    const tc = useTranslations("common");
    const totalPages = Math.ceil(totalItems / pageSize);

    if (totalItems === 0) return null;

    const getPageRange = (): (number | "ellipsis-left" | "ellipsis-right")[] => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        if (currentPage <= 3) {
            return [1, 2, 3, 4, "ellipsis-right", totalPages];
        }

        if (currentPage >= totalPages - 2) {
            return [1, "ellipsis-left", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        }

        return [1, "ellipsis-left", currentPage - 1, currentPage, currentPage + 1, "ellipsis-right", totalPages];
    };

    const pageRange = getPageRange();

    if (variant === "split") {
        const start = (currentPage - 1) * pageSize + 1;
        const end = Math.min(currentPage * pageSize, totalItems);

        return (
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                <p className="text-sm text-gray-500">
                    {tc("showing", { start, end, total: totalItems })}
                    {itemLabel ? ` ${itemLabel}` : ""}
                </p>

                <div className="inline-flex items-center gap-1 p-1.5 bg-white border border-gray-200 rounded-xl shadow-sm">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(currentPage - 1)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-600 transition-all duration-200"
                        aria-label="Previous page"
                    >
                        <FaChevronLeft className="text-[10px]" />
                        <span>Back</span>
                    </button>

                    {pageRange.map((item, idx) => {
                        if (item === "ellipsis-left" || item === "ellipsis-right") {
                            return (
                                <span
                                    key={`${item}-${idx}`}
                                    className="inline-flex items-end justify-center h-8 w-8 text-gray-400 text-sm pb-1"
                                >
                                    ...
                                </span>
                            );
                        }

                        const isActive = currentPage === item;
                        return (
                            <button
                                key={item}
                                onClick={() => setCurrentPage(item)}
                                className={`inline-flex items-center justify-center h-8 min-w-[32px] px-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                    isActive
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "bg-blue-50 text-gray-700 hover:bg-blue-100 hover:text-blue-700"
                                }`}
                            >
                                {item}
                            </button>
                        );
                    })}

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(currentPage + 1)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-600 transition-all duration-200"
                        aria-label="Next page"
                    >
                        <span>Next</span>
                        <FaChevronRight className="text-[10px]" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex justify-center mt-4">
            <div className="inline-flex items-center gap-1 p-1.5 bg-white border border-gray-200 rounded-xl shadow-sm">
                <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-600 transition-all duration-200"
                    aria-label="Previous page"
                >
                    <FaChevronLeft className="text-[10px]" />
                    <span>Back</span>
                </button>

                {pageRange.map((item, idx) => {
                    if (item === "ellipsis-left" || item === "ellipsis-right") {
                        return (
                            <span
                                key={`${item}-${idx}`}
                                className="inline-flex items-end justify-center h-8 w-8 text-gray-400 text-sm pb-1"
                            >
                                ...
                            </span>
                        );
                    }

                    const isActive = currentPage === item;
                    return (
                        <button
                            key={item}
                            onClick={() => setCurrentPage(item)}
                            className={`inline-flex items-center justify-center h-8 min-w-[32px] px-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                isActive
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "bg-blue-50 text-gray-700 hover:bg-blue-100 hover:text-blue-700"
                            }`}
                        >
                            {item}
                        </button>
                    );
                })}

                <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-600 transition-all duration-200"
                    aria-label="Next page"
                >
                    <span>Next</span>
                    <FaChevronRight className="text-[10px]" />
                </button>
            </div>
        </div>
    );
}
