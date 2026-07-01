"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useBrandById, useUpdateBrand } from "@/satelite/services/brandService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { FaSpinner, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import FormField from "@/components/ui/forms/FormField";
import FormBrandSkeleton from "@/components/skeletons/inputForm/formBrandSkeleton";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import { useTranslations } from "next-intl";

type UpdateBrandModalProps = {
    brandIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function UpdateBrandModal({
    brandIdToUpdate,
    isOpen,
    onClose,
    onDone,
}: UpdateBrandModalProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
    const [initialized, setInitialized] = useState(false);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const t = useTranslations("pages.brands");
    const tc = useTranslations("common");

    const { mutate: updateBrand, isPending: isPendingUpdate } = useUpdateBrand(brandIdToUpdate);
    const { data: brand, isPending, isError } = useBrandById(brandIdToUpdate);

    useEffect(() => {
        if (isOpen && brand) {
            setName(brand.data.name || "");
            setDescription(brand.data.description || "");
            setImageFile(null);
            setImageUrl(brand.data.logoUrl);
            setInitialized(true);
        }
    }, [isOpen, brand]);

    const resetValue = () => {
        setName("");
        setDescription("");
        setImageFile(null);
        setImageUrl(undefined);
        setInitialized(false);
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

        const updatedBrand = new FormData();
        updatedBrand.append("name", name);
        updatedBrand.append("description", description);
        if (imageFile) {
            updatedBrand.append("file", imageFile);
        }

        updateBrand(updatedBrand, {
            onSuccess: () => {
                toast.success(t("updateSuccess"));
                onDone();
                resetValue();
                onClose(false);
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("updateFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("updateFailed") + t("unknownError"));
                }
            }
        });
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImageUrl(undefined);
    };

    if (!isOpen || !mounted) return null;

    if (isError) return <ErrorComponent />;

    const disabled = isPendingUpdate || isPending;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[740px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("editTitle")}</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                {isPending || !initialized ? (
                    <div className="flex-1 overflow-y-auto p-4">
                        <FormBrandSkeleton />
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                        <div className="flex-1 space-y-3 overflow-y-auto p-4">
                            {/* Card: Detail */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("detailSection")}
                                </p>
                                <FormField
                                    label={t("nameLabel")}
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder={t("namePlaceholder")}
                                    disabled={disabled}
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
                                    disabled={disabled}
                                />
                            </section>

                            {/* Card: Logo */}
                            <section className="rounded-2xl bg-white p-4 shadow-sm">
                                <FormFileUpload
                                    label={t("logoLabel")}
                                    file={imageFile}
                                    setFile={setImageFile}
                                    url={imageUrl}
                                    onRemoveUrl={handleRemoveImage}
                                    maxSize={200_000}
                                    disabled={disabled}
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
                                disabled={disabled}
                                className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isPendingUpdate ? (
                                    <>
                                        <FaSpinner className="animate-spin" /> {tc("updating")}
                                    </>
                                ) : (
                                    tc("update")
                                )}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>,
        document.body
    );
}
