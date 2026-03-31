"use client"

import React, { useState } from "react";
import { useAddBanner } from "@/satelite/services/bannerService";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { FaSpinner } from "react-icons/fa";
import ErrorComponent from "@/components/ui/feedback/Error";
import ModalBox from "@/components/ui/modal/ModalBox";
import FormField from "@/components/ui/forms/FormField";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import Button from "@/components/ui/button/Button";
import FormSelect from "@/components/ui/forms/FormSelect";
import { LinkType } from "@/enum/linkType";
import { useProducts } from "@/satelite/services/productService";
import { useCategories } from "@/satelite/services/categoryService";
import { useBrands } from "@/satelite/services/brandService";
import { useTranslations } from "next-intl";

type AddBannerModalProps = {
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
}

export default function AddBannerModal({
    isOpen,
    onClose,
    onDone,
}: AddBannerModalProps) {
    const [name, setName] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [description, setDescription] = useState("");
    const [sequence, setSequence] = useState(0);
    const [linkType, setLinkType] = useState<LinkType>(LinkType.PRODUCT)
    const [linkValue, setLinkValue] = useState("");

    const filters = { limit: 10000 };
    const { mutate: addBanner, isPending, isError } = useAddBanner();
    const { data: productData, isPending: isPendingProduct, isError: isErrorProduct } = useProducts(filters);
    const { data: categoryData, isPending: isPendingCategory, isError: isErrorCategory } = useCategories(filters);
    const { data: brandData, isPending: isPendingBrand, isError: isErrorBrand } = useBrands(filters);

    const t = useTranslations("pages.banner");
    const tc = useTranslations("common");

    const handleClose = () => {
        resetValue();
        onClose(false);
    }

    const resetValue = () => {
        setName("");
        setLinkType(LinkType.PRODUCT);
        setImageFile(null);
        setDescription("");
        setSequence(0);
    }

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name || !linkType || !imageFile || !description || !sequence) {
            toast.error(t("fillAllFields"));
            return;
        }

        const newBanner = new FormData();
        newBanner.append("name", name);
        newBanner.append("description", description);
        newBanner.append("sequence", sequence.toString());
        newBanner.append("mediaType", "Banner");
        newBanner.append("linkType", linkType);
        newBanner.append("linkValue", linkValue);
        if (imageFile) {
            newBanner.append("file", imageFile);
        }

        addBanner(newBanner, {
            onSuccess: () => {
                toast.success(t("addSuccess"));
                onDone();
                resetValue();
                onClose(false);
            },
            onError: (error) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("addFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("addFailed") + t("unknownError"));
                }
            }
        })
    };

    if (!isOpen) return null;

    if (isError || isErrorProduct || isErrorCategory || isErrorBrand) return <ErrorComponent />;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            <ModalBox.Header>
                <h2>{t("addTitle")}</h2>
            </ModalBox.Header>

            <ModalBox.Body>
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

                <FormField
                    label={t("sequenceLabel")}
                    id="sequence"
                    type="number"
                    value={sequence}
                    onChange={(e) => setSequence(Number(e.target.value))}
                    placeholder={t("sequencePlaceholder")}
                    required
                    min={0}
                />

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
                    placeholder={t("selectLinkType")}
                />

                {linkType === LinkType.PRODUCT && (
                    <FormSelect
                        label={t("selectProduct")}
                        id="linkValue"
                        value={linkValue}
                        onChange={(e) => setLinkValue(e.target.value)}
                        options={productData?.data?.data?.map((p) => ({
                            value: p.id,
                            label: p.name,
                        })) ?? []}
                        required
                        isLoading={isPendingProduct}
                    />
                )}

                {linkType === LinkType.CATEGORY && (
                    <FormSelect
                        label={t("selectCategory")}
                        id="linkValue"
                        value={linkValue}
                        onChange={(e) => setLinkValue(e.target.value)}
                        options={categoryData?.data?.data?.map((p) => ({
                            value: p.name.toLowerCase(),
                            label: p.name,
                        })) ?? []}
                        required
                        isLoading={isPendingCategory}
                    />
                )}

                {linkType === LinkType.BRAND && (
                    <FormSelect
                        label={t("selectBrand")}
                        id="linkValue"
                        value={linkValue}
                        onChange={(e) => setLinkValue(e.target.value)}
                        options={brandData?.data?.data?.map((p) => ({
                            value: p.name.toLowerCase(),
                            label: p.name,
                        })) ?? []}
                        required
                        isLoading={isPendingBrand}
                    />
                )}

                {linkType === LinkType.SEARCH && (
                    <FormField
                        label={t("searchKeywordLabel")}
                        id="linkValue"
                        value={linkValue}
                        onChange={e => setLinkValue(e.target.value)}
                        placeholder={t("searchKeywordPlaceholder")}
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
                        required
                    />
                )}

                <FormFileUpload
                    label={t("bannerImageLabel")}
                    file={imageFile}
                    setFile={setImageFile}
                    maxSize={2_000_000}
                    required
                />
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPending}
                    disabled={isPending}
                    variant="primary"
                    icon={!isPending ? undefined : <FaSpinner className="animate-spin" />}
                >
                    {isPending ? tc("adding") : tc("add")}
                </Button>

                <Button
                    onClick={handleClose}
                    variant="secondary"
                >
                    {tc("cancel")}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    )
}