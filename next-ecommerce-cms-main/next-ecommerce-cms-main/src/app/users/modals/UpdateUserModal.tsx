"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useUserById, useUpdateUser } from "@/satelite/services/userService";
import { useAuth } from "@/satelite/services/authService";
import { User } from "@/types/user/user";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { FaSpinner, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import { UserRole } from "@/enum/userRole";
import FormSelect from "@/components/ui/forms/FormSelect";
import FormUserSkeleton from "@/components/skeletons/inputForm/formUserSkeleton";
import { useTranslations } from "next-intl";

type UpdateUserModalProps = {
    userIdToUpdate: string;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function UpdateUserModal({
    userIdToUpdate,
    isOpen,
    onClose,
    onDone,
}: UpdateUserModalProps) {
    const [role, setRole] = useState<UserRole>(UserRole.USER);
    const [isActive, setIsActive] = useState<boolean>(true);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const { mutate: updateUser, isPending: isPendingUpdate } = useUpdateUser();
    const { data: user, isPending, isError } = useUserById(userIdToUpdate);
    const { data: currentAdmin } = useAuth();

    const t = useTranslations("pages.users");
    const tc = useTranslations("common");

    const isSelf = currentAdmin?.sub === userIdToUpdate;

    useEffect(() => {
        if (isOpen && user) {
            setRole(user.data.role || UserRole.USER);
            setIsActive(user.data.isActive);
        }
    }, [isOpen, user]);

    const handleClose = () => {
        resetValue();
        onClose(false);
    };

    const resetValue = () => {
        setRole(UserRole.USER);
        setIsActive(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        const updatedUser: Partial<User> = {
            id: userIdToUpdate,
            role: role,
            isActive: isActive,
        };

        updateUser(updatedUser, {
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

    if (!isOpen || !mounted) return null;

    if (isError) return <ErrorComponent />;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-[40rem] flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[520px] overflow-hidden">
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

                <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-4">
                        {isPending ? (
                            <div className="rounded-2xl bg-white p-4 shadow-sm">
                                <FormUserSkeleton />
                            </div>
                        ) : (
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("settingsSection")}
                                </p>

                                <FormSelect
                                    label={t("roleLabel")}
                                    id="role"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value as UserRole)}
                                    options={Object.values(UserRole).map((r) => ({ value: r, label: r }))}
                                    required
                                    placeholder={t("selectRole")}
                                    disabled={isPending || isPendingUpdate}
                                    isLoading={isPendingUpdate}
                                />

                                <div>
                                    <FormSelect
                                        label={t("statusLabel")}
                                        id="status"
                                        value={isActive ? "active" : "inactive"}
                                        onChange={(e) => setIsActive(e.target.value === "active")}
                                        options={[
                                            { value: "active", label: t("activeOption") },
                                            { value: "inactive", label: t("inactiveOption") },
                                        ]}
                                        required
                                        placeholder={t("selectStatus")}
                                        disabled={isPending || isPendingUpdate || isSelf}
                                        isLoading={isPendingUpdate}
                                    />
                                    {isSelf && (
                                        <p className="mt-1 text-xs text-amber-600">
                                            {t("cannotDeactivateSelf")}
                                        </p>
                                    )}
                                </div>
                            </section>
                        )}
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
                            disabled={isPending || isPendingUpdate}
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
            </div>
        </div>,
        document.body
    );
}
