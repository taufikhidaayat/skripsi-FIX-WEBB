"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useCategoryById } from "@/satelite/services/categoryService";
import { FaTimes } from "react-icons/fa";
import { HiOutlineTag, HiOutlineCalendar, HiOutlineUser, HiOutlineDocumentText } from "react-icons/hi2";
import { formatDateAndTime } from "@/utils/formatDateAndTime";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

type DetailCategoryModalProps = {
    categoryId: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function DetailCategoryModal({
    categoryId,
    isOpen,
    onClose,
}: DetailCategoryModalProps) {
    const [mounted, setMounted] = useState(false);
    const t = useTranslations("pages.categories");
    const tc = useTranslations("common");

    const { data: category, isPending, isError } = useCategoryById(categoryId);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted || !isOpen) return null;

    if (isError) return <ErrorComponent />;

    return createPortal(
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
                onClick={() => onClose(false)}
            />

            {/* Panel */}
            <div
                className={`fixed inset-y-0 right-0 bg-white shadow-2xl z-50 transform ${
                    isOpen ? "translate-x-0" : "translate-x-full"
                } transition-transform duration-300 ease-out w-full sm:w-[420px]`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                            <HiOutlineTag className="text-blue-600 text-xl" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">{t("colName")}</h2>
                            <p className="text-xs text-gray-400">{tc("view")} {tc("description").toLowerCase()}</p>
                        </div>
                    </div>
                    <button
                        className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
                        onClick={() => onClose(false)}
                        aria-label="Close Modal"
                    >
                        <FaTimes className="text-sm" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto h-[calc(100%-81px)]">
                    {isPending ? (
                        <div className="flex items-center justify-center h-full">
                            <StateIndicator isLoading={isPending} isError={isError} />
                        </div>
                    ) : category ? (
                        <div className="space-y-6">
                            {/* Category Name */}
                            <div className="text-center pb-6 border-b border-gray-100">
                                <h1 className="text-2xl font-bold text-gray-900">{category.data.name}</h1>
                            </div>

                            {/* Description Card */}
                            <div className="bg-gray-50 rounded-2xl p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <HiOutlineDocumentText className="text-gray-400" />
                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{tc("description")}</span>
                                </div>
                                <p className="text-gray-700 leading-relaxed">
                                    {category.data.description || (
                                        <span className="text-gray-400 italic">-</span>
                                    )}
                                </p>
                            </div>

                            {/* Metadata */}
                            <div className="space-y-4">
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Info</span>

                                {/* Created */}
                                <div className="flex items-start gap-4 bg-gray-50 rounded-xl p-4">
                                    <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <HiOutlineCalendar className="text-green-500 text-lg" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Created</p>
                                        <p className="text-sm font-semibold text-gray-800">{formatDateAndTime(category.data.createdAt)}</p>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <HiOutlineUser className="text-gray-400 text-xs" />
                                            <p className="text-xs text-gray-500">{category.data.createdBy || "-"}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Updated */}
                                <div className="flex items-start gap-4 bg-gray-50 rounded-xl p-4">
                                    <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <HiOutlineCalendar className="text-orange-500 text-lg" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Last Updated</p>
                                        <p className="text-sm font-semibold text-gray-800">
                                            {category.data.updatedAt ? formatDateAndTime(category.data.updatedAt) : "-"}
                                        </p>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <HiOutlineUser className="text-gray-400 text-xs" />
                                            <p className="text-xs text-gray-500">
                                                {category.data.updatedBy || category.data.createdBy || "-"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </>,
        document.body
    );
}
