"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useAnnouncementById, useUpdateAnnouncement } from "@/satelite/services/announcementService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { FiFileText, FiCalendar } from "react-icons/fi";
import { FaSpinner, FaTimes } from "react-icons/fa";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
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
    // True setelah nilai dari server disinkron → cegah toggle "bergerak sendiri" dari default.
    const [initialized, setInitialized] = useState(false);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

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
            setInitialized(true);
        }
    }, [isOpen, announcement]);

    const resetValue = () => {
        setTitle("");
        setContent("");
        setIsActive(true);
        setStartDate("");
        setEndDate("");
        setInitialized(false);
    };

    const handleClose = () => {
        resetValue();
        onClose();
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

    if (!isOpen || !mounted) return null;

    if (isError) return <ErrorComponent />;

    const disabled = isPendingUpdate || isPending;
    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition disabled:opacity-60";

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
                    <div className="flex flex-1 items-center justify-center">
                        <StateIndicator isLoading />
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                        <div className="flex-1 space-y-3 overflow-y-auto p-4">
                            {/* Card: Detail */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("detailSection")}
                                </p>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        {t("titleLabel")} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder={t("titlePlaceholder")}
                                        disabled={disabled}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        {t("contentLabel")} <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <FiFileText className="absolute left-3 top-3 text-gray-400" size={15} />
                                        <textarea
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            placeholder={t("contentPlaceholder")}
                                            rows={4}
                                            disabled={disabled}
                                            className={`${inputClass} pl-9 resize-none`}
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Card: Settings */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("settingsSection")}
                                </p>

                                {/* Active toggle */}
                                <button
                                    type="button"
                                    onClick={() => setIsActive((v) => !v)}
                                    disabled={disabled}
                                    className="flex w-full items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-3.5 py-3 disabled:opacity-60"
                                >
                                    <span className="text-sm font-medium text-gray-700">{t("statusLabel")}</span>
                                    <span className="flex items-center gap-2">
                                        <span className={`text-xs font-medium ${isActive ? "text-green-600" : "text-gray-400"}`}>
                                            {isActive ? t("active") : t("inactive")}
                                        </span>
                                        <span className={`relative h-6 w-11 rounded-full transition ${isActive ? "bg-green-500" : "bg-gray-300"}`}>
                                            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${isActive ? "left-[1.375rem]" : "left-0.5"}`} />
                                        </span>
                                    </span>
                                </button>

                                {/* Dates */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700">
                                            {t("startDateLabel")} <span className="text-gray-400 font-normal">({t("optionalLabel")})</span>
                                        </label>
                                        <div className="relative">
                                            <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                disabled={disabled}
                                                className={`${inputClass} pl-9`}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700">
                                            {t("endDateLabel")} <span className="text-gray-400 font-normal">({t("optionalLabel")})</span>
                                        </label>
                                        <div className="relative">
                                            <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                            <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                disabled={disabled}
                                                className={`${inputClass} pl-9`}
                                            />
                                        </div>
                                    </div>
                                </div>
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
