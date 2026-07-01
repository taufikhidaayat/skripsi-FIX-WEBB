"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useUpdateThisUser, useUser } from "@/satelite/services/userService";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { FaTimes } from "react-icons/fa";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { Gender } from "@/enum/gender";
import { Language } from "@/enum/language";
import PersonalSection from "../dashboard/PersonalSection";
import StateIndicator from "../ui/feedback/StateIndicator";

type UpdateUserModalProps = {
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function UpdateUserModal({
    isOpen,
    onClose,
}: UpdateUserModalProps) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "",
        birthDate: "",
        gender: Gender.MALE,
        languagePreference: Language.EN,
    });

    const { data: user, isPending, isError, refetch } = useUser();
    const { mutate: updateUser, isPending: isPendingUpdateUser } = useUpdateThisUser();

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const handleClose = () => {
        onClose(false);
    };

    useEffect(() => {
        if (user?.data) {
            setFormData({
                name: user.data.name || "",
                phone: user.data.phone || "",
                address: user.data.address || "",
                birthDate: user.data.birthDate?.slice(0, 10) || "",
                gender: user.data.gender || Gender.MALE,
                languagePreference: user.data.languagePreference || Language.EN,
            });
        }
    }, [user]);

    const isFormChanged =
        formData.name !== (user?.data.name || "") ||
        formData.phone !== (user?.data.phone || "") ||
        formData.address !== (user?.data.address || "") ||
        formData.birthDate !== (user?.data.birthDate?.slice(0, 10) || "") ||
        formData.gender !== (user?.data.gender || Gender.MALE) ||
        formData.languagePreference !== (user?.data.languagePreference || Language.EN);

    const validateForm = () => {
        if (!formData.name.trim()) {
            toast.error("Name cannot be empty.");
            return false;
        }

        const phoneRegex = /^[0-9]+$/;
        if (!phoneRegex.test(formData.phone)) {
            toast.error("Phone must be a valid number.");
            return false;
        }

        if (!formData.address.trim()) {
            toast.error("Address cannot be empty.");
            return false;
        }

        if (!formData.birthDate) {
            toast.error("Birth date is required.");
            return false;
        }

        return true;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        updateUser(formData, {
            onSuccess: () => {
                toast.success("User profile updated successfully.");
                // Terapkan preferensi bahasa ke UI CMS: locale dibaca dari cookie
                // "language", lalu refresh agar next-intl me-render ulang.
                Cookies.set("language", formData.languagePreference, {
                    path: "/",
                    expires: 365,
                });
                refetch();
                router.refresh();
            },
            onError: () => {
                toast.error("Failed to update user profile.");
            },
        });
    };

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
            <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-gray-50 shadow-2xl sm:rounded-3xl">
                {/* Header */}
                <div className="relative flex shrink-0 items-center justify-center border-b border-gray-100 bg-white px-5 pb-5 pt-6">
                    <h3 className="text-center text-xl font-bold text-blue-600">Update User</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                {/* Content */}
                {isError ? (
                    <div className="p-6">
                        <ErrorComponent />
                    </div>
                ) : isPending ? (
                    <div className="p-6">
                        <StateIndicator isLoading={true} isError={false} className="my-12" />
                    </div>
                ) : user ? (
                    <PersonalSection
                        userEmail={user.data.email || ""}
                        formData={formData}
                        handleChange={handleChange}
                        handleSubmit={handleSubmit}
                        isPendingUpdateUser={isPendingUpdateUser}
                        isFormChanged={isFormChanged}
                    />
                ) : (
                    <div className="p-6">
                        <ErrorComponent />
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
