"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useBrandById, useUpdateBrand } from "@/satelite/services/brandService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { FaSpinner } from "react-icons/fa";
import { toast } from "react-toastify";
import ModalBox from "@/components/ui/modal/ModalBox";
import Button from "@/components/ui/button/Button";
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
        }
    }, [isOpen, brand]);

    const handleClose = () => {
        resetValue();
        onClose(false);
    };

    const resetValue = () => {
        setName("");
        setDescription("");
        setImageFile(null);
        setImageUrl(undefined)
    }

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

    if (!isOpen) return null;

    if (isError) return <ErrorComponent />;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            <ModalBox.Header>
                <h2>{t("editTitle")}</h2>
            </ModalBox.Header>

            <ModalBox.Body>
                {isPending ? (
                    <FormBrandSkeleton />
                ) : (
                    <>
                        <FormField
                            label={t("nameLabel")}
                            id="name"
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder={t("namePlaceholder")}
                            disabled={isPendingUpdate || isPending}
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
                            disabled={isPendingUpdate || isPending}
                        />

                        <FormFileUpload
                            label={t("logoLabel")}
                            file={imageFile}
                            setFile={setImageFile}
                            url={imageUrl}
                            onRemoveUrl={handleRemoveImage}
                            maxSize={200_000}
                            disabled={isPendingUpdate}
                        />
                    </>
                )}
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPendingUpdate}
                    disabled={isPending || isPendingUpdate}
                    variant="primary"
                    icon={isPendingUpdate ? <FaSpinner className="animate-spin" /> : undefined}
                >
                    {isPendingUpdate ? tc("updating") : tc("update")}
                </Button>

                <Button
                    onClick={handleClose}
                    variant="secondary"
                >
                    {tc("cancel")}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
