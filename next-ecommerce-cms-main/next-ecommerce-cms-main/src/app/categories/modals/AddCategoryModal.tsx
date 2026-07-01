"use client";

import { useAddCategory } from "@/satelite/services/categoryService";
import { Category } from "@/types/category/category";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaSpinner, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import FormField from "@/components/ui/forms/FormField";
import { useTranslations } from "next-intl";

type AddCategoryModalProps = {
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function AddCategoryModal({
    isOpen,
    onClose,
    onDone,
}: AddCategoryModalProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const t = useTranslations("pages.categories");
    const tc = useTranslations("common");

    const { mutate: addCategory, isPending } = useAddCategory();

    const resetValue = () => {
        setName("");
        setDescription("");
    }

    const handleClose = () => {
        resetValue();
        onClose(false);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name) {
            toast.error(t("nameRequired"));
            return;
        }

        const newCategory: Partial<Category> = {
            name: name,
            description: description,
        };

        addCategory(newCategory, {
            onSuccess: () => {
                toast.success(t("addSuccess"));
                onDone();
                resetValue();
                onClose(false);
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("addFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("addFailed") + t("unknownError"));
                }
            }
        });
    };

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[440px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("addTitle")}</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex-1 space-y-3 overflow-y-auto p-4">
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {t("detailSection")}
                            </p>
                            <FormField
                                label={t("nameLabel")}
                                id="name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder={t("namePlaceholder")}
                                required
                            />
                            <FormField
                                label={t("descriptionLabel")}
                                id="description"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder={t("descriptionPlaceholder")}
                                rows={4}
                                type="textarea"
                            />
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex gap-3 border-t border-gray-100 bg-white px-4 py-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            {tc("cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isPending ? (
                                <>
                                    <FaSpinner className="animate-spin" /> {tc("adding")}
                                </>
                            ) : (
                                tc("add")
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
