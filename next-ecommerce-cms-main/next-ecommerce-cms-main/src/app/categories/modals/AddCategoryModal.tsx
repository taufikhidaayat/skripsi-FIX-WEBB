"use client";

import { useAddCategory } from "@/satelite/services/categoryService";
import { Category } from "@/types/category/category";
import { AxiosError } from "axios";
import React, { useState } from "react";
import { FaSpinner } from "react-icons/fa";
import { toast } from "react-toastify";
import ErrorComponent from "@/components/ui/feedback/Error";
import FormField from "@/components/ui/forms/FormField";
import Button from "@/components/ui/button/Button";
import ModalBox from "@/components/ui/modal/ModalBox";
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

    const t = useTranslations("pages.categories");
    const tc = useTranslations("common");

    const { mutate: addCategory, isPending, isError } = useAddCategory();

    const handleClose = () => {
        resetValue()
        onClose(false);
    };

    const resetValue = () => {
        setName("");
        setDescription("");
    }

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
    );
}
