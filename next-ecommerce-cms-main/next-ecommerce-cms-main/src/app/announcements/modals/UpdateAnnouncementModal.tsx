"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useAnnouncementById, useUpdateAnnouncement } from "@/satelite/services/announcementService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import ModalBox from "@/components/ui/modal/ModalBox";
import Button from "@/components/ui/button/Button";
import FormField from "@/components/ui/forms/FormField";
import { useTranslations } from "next-intl";

type UpdateAnnouncementModalProps = {
    announcementIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
};

export default function UpdateAnnouncementModal({
    announcementIdToUpdate,
    isOpen,
    onClose,
    onDone,
}: UpdateAnnouncementModalProps) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const { mutate: updateAnnouncement, isPending: isPendingUpdate } = useUpdateAnnouncement(announcementIdToUpdate);
    const { data: announcement, isPending, isError } = useAnnouncementById(announcementIdToUpdate);

    const t = useTranslations("pages.announcements");
    const tc = useTranslations("common");

    useEffect(() => {
        if (isOpen && announcement) {
            setTitle(announcement.data.title || "");
            setContent(announcement.data.content || "");
            setIsActive(announcement.data.isActive ?? true);
            setStartDate(
                announcement.data.startDate
                    ? new Date(announcement.data.startDate).toISOString().split("T")[0]
                    : ""
            );
            setEndDate(
                announcement.data.endDate
                    ? new Date(announcement.data.endDate).toISOString().split("T")[0]
                    : ""
            );
        }
    }, [isOpen, announcement]);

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

        updateAnnouncement(data, {
            onSuccess: () => {
                toast.success(t("updateSuccess"));
                onDone();
                resetValue();
                onClose();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("updateFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("updateFailed") + t("unknownError"));
                }
            },
        });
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
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <>
                        <FormField
                            label={t("titleLabel")}
                            id="title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={t("titlePlaceholder")}
                            disabled={isPendingUpdate || isPending}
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
                            disabled={isPendingUpdate || isPending}
                            required
                        />

                        <div className="flex items-center gap-3">
                            <label htmlFor="isActive" className="text-sm font-bold text-gray-700">
                                {t("statusLabel")}
                            </label>
                            <button
                                type="button"
                                onClick={() => setIsActive(!isActive)}
                                disabled={isPendingUpdate || isPending}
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
                                disabled={isPendingUpdate || isPending}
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
                                disabled={isPendingUpdate || isPending}
                            />
                        </div>
                    </>
                )}
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPendingUpdate}
                    disabled={isPending || isPendingUpdate}
                    variant="primary"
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
