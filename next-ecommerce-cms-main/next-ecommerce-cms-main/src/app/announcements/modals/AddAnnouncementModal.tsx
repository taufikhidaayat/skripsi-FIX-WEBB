"use client";

import { useAddAnnouncement } from "@/satelite/services/announcementService";
import { AxiosError } from "axios";
import React, { useState } from "react";
import { toast } from "react-toastify";
import ErrorComponent from "@/components/ui/feedback/Error";
import ModalBox from "@/components/ui/modal/ModalBox";
import FormField from "@/components/ui/forms/FormField";
import Button from "@/components/ui/button/Button";
import { useTranslations } from "next-intl";

type AddAnnouncementModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
};

export default function AddAnnouncementModal({
    isOpen,
    onClose,
    onDone,
}: AddAnnouncementModalProps) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const { mutate: addAnnouncement, isPending, isError } = useAddAnnouncement();

    const t = useTranslations("pages.announcements");
    const tc = useTranslations("common");

    const handleClose = () => {
        resetValue();
        onClose();
    };

    const resetValue = () => {
        setTitle("");
        setContent("");
        setIsActive(true);
        setStartDate("");
        setEndDate("");
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!title) {
            toast.error(t("titleRequired"));
            return;
        }

        if (!content) {
            toast.error(t("contentRequired"));
            return;
        }

        const data = {
            title,
            content,
            isActive,
            startDate: startDate || undefined,
            endDate: endDate || undefined,
        };

        addAnnouncement(data, {
            onSuccess: () => {
                toast.success(t("addSuccess"));
                onDone();
                resetValue();
                onClose();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("addFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("addFailed") + t("unknownError"));
                }
            },
        });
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
                    label={t("titleLabel")}
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t("titlePlaceholder")}
                    required
                />

                <FormField
                    label={t("contentLabel")}
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={t("contentPlaceholder")}
                    type="textarea"
                    rows={4}
                    required
                />

                <div className="flex items-center gap-3">
                    <label htmlFor="isActive" className="text-sm font-bold text-gray-700">
                        {t("statusLabel")}
                    </label>
                    <button
                        type="button"
                        onClick={() => setIsActive(!isActive)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            isActive ? "bg-green-500" : "bg-gray-300"
                        }`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                isActive ? "translate-x-6" : "translate-x-1"
                            }`}
                        />
                    </button>
                    <span className={`text-sm ${isActive ? "text-green-600 font-medium" : "text-gray-500"}`}>
                        {isActive ? t("active") : t("inactive")}
                    </span>
                </div>

                <div>
                    <label htmlFor="startDate" className="block text-sm font-bold text-gray-700 pl-1">
                        {t("startDateLabel")} <span className="text-gray-400 font-normal">({t("optionalLabel")})</span>
                    </label>
                    <input
                        type="date"
                        id="startDate"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full mt-2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300 text-gray-900"
                    />
                </div>

                <div>
                    <label htmlFor="endDate" className="block text-sm font-bold text-gray-700 pl-1">
                        {t("endDateLabel")} <span className="text-gray-400 font-normal">({t("optionalLabel")})</span>
                    </label>
                    <input
                        type="date"
                        id="endDate"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full mt-2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300 text-gray-900"
                    />
                </div>
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPending}
                    disabled={isPending}
                    variant="primary"
                    className="w-full"
                >
                    {isPending ? tc("saving") : tc("save")}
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
    );
}
