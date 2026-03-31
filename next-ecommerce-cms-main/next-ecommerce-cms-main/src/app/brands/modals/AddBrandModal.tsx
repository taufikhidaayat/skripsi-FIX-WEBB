"use client";

import { useAddBrand } from "@/satelite/services/brandService";
import { AxiosError } from "axios";
import React, { useState } from "react";
import { FaSpinner } from "react-icons/fa";
import { toast } from "react-toastify";
import ErrorComponent from "@/components/ui/feedback/Error";
import ModalBox from "@/components/ui/modal/ModalBox";
import FormField from "@/components/ui/forms/FormField";
import Button from "@/components/ui/button/Button";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import { useTranslations } from "next-intl";

type AddBrandModalProps = {
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function AddBrandModal({
    isOpen,
    onClose,
    onDone,
}: AddBrandModalProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);

    const t = useTranslations("pages.brands");
    const tc = useTranslations("common");

    const { mutate: addBrand, isPending, isError } = useAddBrand();

    const handleClose = () => {
        resetValue()
        onClose(false);
    };

    const resetValue = () => {
        setName("");
        setDescription("");
        setImageFile(null);
    }

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name) {
            toast.error(t("nameRequired"));
            return;
        }

        const newBrand = new FormData();
        newBrand.append("name", name);
        newBrand.append("description", description);
        if (imageFile) {
            newBrand.append("file", imageFile);
        }

        addBrand(newBrand, {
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
        });;
    };

    if (!isOpen) return null;

    if (isError) return <ErrorComponent />;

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

                <FormFileUpload
                    label={t("logoLabel")}
                    file={imageFile}
                    setFile={setImageFile}
                    maxSize={200_000}
                />
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPending}
                    disabled={isPending}
                    variant="primary"
                    icon={!isPending ? undefined : <FaSpinner className="animate-spin" />}
                    className="w-full"
                >
                    {isPending ? tc("adding") : tc("add")}
                </Button>

                <Button
                    onClick={handleClose}
                    variant="secondary"
                    className="w-full"
                >
                    {tc("cancel")}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    )
}
