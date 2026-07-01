"use client"

import ErrorComponent from "@/components/ui/feedback/Error";
import { useBannerById, useUpdateBanner } from "@/satelite/services/bannerService";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { FaSpinner, FaTimes } from "react-icons/fa";
import FormField from "@/components/ui/forms/FormField";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import FormBannerSkeleton from "@/components/skeletons/inputForm/formBannerSkeleton";
import { LinkType } from "@/enum/linkType";
import { useProducts } from "@/satelite/services/productService";
import { useCategories } from "@/satelite/services/categoryService";
import { useBrands } from "@/satelite/services/brandService";
import FormSelect from "@/components/ui/forms/FormSelect";
import FormSearchableSelect from "@/components/ui/forms/FormSearchableSelect";
import { useTranslations } from "next-intl";

type UpdateBannerModalProps = {
    bannerIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function UpdateBannerModal({
    bannerIdToUpdate,
    isOpen,
    onClose,
    onDone
}: UpdateBannerModalProps) {
    const [name, setName] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
    const [description, setDescription] = useState("");
    const [sequence, setSequence] = useState(0);
    const [linkType, setLinkType] = useState<LinkType>(LinkType.PRODUCT)
    const [linkValue, setLinkValue] = useState("");

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const filters = { limit: 10000 };
    const { mutate: updateBanner, isPending: isPendingUpdate } = useUpdateBanner(bannerIdToUpdate);
    const { data: banner, isPending, isError } = useBannerById(bannerIdToUpdate);
    const { data: productData, isPending: isPendingProduct, isError: isErrorProduct } = useProducts(filters);
    const { data: categoryData, isPending: isPendingCategory, isError: isErrorCategory } = useCategories(filters);
    const { data: brandData, isPending: isPendingBrand, isError: isErrorBrand } = useBrands(filters);

    const t = useTranslations("pages.banner");
    const tc = useTranslations("common");

    const resetValue = () => {
        setName("");
        setLinkType(LinkType.PRODUCT);
        setLinkValue("");
        setImageFile(null);
        setDescription("");
        setSequence(0);
    }

    const handleClose = () => {
        resetValue();
        onClose(false);
    }

    useEffect(() => {
        if (isOpen && banner) {
            setName(banner.data.name || "");
            setLinkType(banner.data.linkType || LinkType.PRODUCT)
            setLinkValue(banner.data.linkValue || "");
            setDescription(banner.data.description || "");
            setSequence(banner.data.sequence || 0);
            setImageUrl(banner.data.url);
        }
    }, [isOpen, banner]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        const updatedBanner = new FormData();
        updatedBanner.append("name", name);
        updatedBanner.append("description", description);
        updatedBanner.append("sequence", sequence.toString());
        updatedBanner.append("linkType", linkType);
        updatedBanner.append("linkValue", linkValue);
        if (imageFile) {
            updatedBanner.append("file", imageFile);
        }

        updateBanner(updatedBanner, {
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
        })
    }

    if (!isOpen || !mounted) return null;

    if (isError || isErrorProduct || isErrorCategory || isErrorBrand) return <ErrorComponent />;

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

                {isPending ? (
                    <div className="flex-1 overflow-y-auto p-4">
                        <FormBannerSkeleton />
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
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder={t("namePlaceholder")}
                                    required
                                    disabled={disabled}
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

                            {/* Card: Link */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("linkSection")}
                                </p>
                                <FormSelect
                                    label={t("linkTypeLabel")}
                                    id="linkType"
                                    value={linkType}
                                    onChange={(e) => {
                                        setLinkType(e.target.value as LinkType);
                                        setLinkValue("");
                                    }}
                                    options={Object.values(LinkType).map((linkTypeOption) => ({
                                        value: linkTypeOption,
                                        label: linkTypeOption.charAt(0).toUpperCase() + linkTypeOption.slice(1),
                                    }))}
                                    required
                                    disabled={disabled}
                                    placeholder={t("selectLinkType")}
                                />

                                {linkType === LinkType.PRODUCT && (
                                    <FormSearchableSelect
                                        label={t("selectProduct")}
                                        id="linkValue"
                                        value={linkValue}
                                        onChange={(val) => setLinkValue(val)}
                                        options={productData?.data?.data?.map((p) => ({
                                            value: p.id,
                                            label: p.name,
                                        })) ?? []}
                                        required
                                        disabled={disabled}
                                        isLoading={isPendingProduct}
                                        searchPlaceholder={tc("searchPlaceholder")}
                                        noResultsText={tc("noData")}
                                    />
                                )}

                                {linkType === LinkType.CATEGORY && (
                                    <FormSearchableSelect
                                        label={t("selectCategory")}
                                        id="linkValue"
                                        value={linkValue}
                                        onChange={(val) => setLinkValue(val)}
                                        options={categoryData?.data?.data?.map((p) => ({
                                            value: p.name.toLowerCase(),
                                            label: p.name,
                                        })) ?? []}
                                        required
                                        disabled={disabled}
                                        isLoading={isPendingCategory}
                                        searchPlaceholder={tc("searchPlaceholder")}
                                        noResultsText={tc("noData")}
                                    />
                                )}

                                {linkType === LinkType.BRAND && (
                                    <FormSearchableSelect
                                        label={t("selectBrand")}
                                        id="linkValue"
                                        value={linkValue}
                                        onChange={(val) => setLinkValue(val)}
                                        options={brandData?.data?.data?.map((p) => ({
                                            value: p.name.toLowerCase(),
                                            label: p.name,
                                        })) ?? []}
                                        required
                                        disabled={disabled}
                                        isLoading={isPendingBrand}
                                        searchPlaceholder={tc("searchPlaceholder")}
                                        noResultsText={tc("noData")}
                                    />
                                )}

                                {linkType === LinkType.SEARCH && (
                                    <FormField
                                        label={t("searchKeywordLabel")}
                                        id="linkValue"
                                        value={linkValue}
                                        onChange={e => setLinkValue(e.target.value)}
                                        placeholder={t("searchKeywordPlaceholder")}
                                        disabled={disabled}
                                        required
                                    />
                                )}

                                {linkType === LinkType.CUSTOM && (
                                    <FormField
                                        label={t("customUrlLabel")}
                                        id="linkValue"
                                        value={linkValue}
                                        onChange={e => setLinkValue(e.target.value)}
                                        placeholder="https://example.com"
                                        disabled={disabled}
                                        required
                                    />
                                )}
                            </section>

                            {/* Card: Image */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("imageSection")}
                                </p>
                                <FormFileUpload
                                    label={t("bannerImageLabel")}
                                    file={imageFile}
                                    setFile={setImageFile}
                                    url={imageUrl}
                                    maxSize={7_000_000}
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
