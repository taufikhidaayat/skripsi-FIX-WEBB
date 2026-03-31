"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { FiMapPin, FiEdit2, FiTrash2, FiPlus, FiPhone, FiUser, FiNavigation } from "react-icons/fi";
import { FaStar, FaRegStar } from "react-icons/fa";
import { SectionDivider } from "@/components/ui/layout/SectionDivider";
import {
    useUserAddresses,
    useCreateUserAddress,
    useUpdateUserAddress,
    useDeleteUserAddress,
    useSetDefaultUserAddress,
} from "@/satelite/services/userAddressService";
import { UserAddress, UserAddressInput } from "@/types/user/userAddress";
import AddressFormModal from "./AddressFormModal";

export default function AddressSection() {
    const t = useTranslations("profile.address");
    const queryClient = useQueryClient();

    const { data: addressesData, isPending: isLoadingAddresses } = useUserAddresses();
    const { mutate: createAddress, isPending: isCreating } = useCreateUserAddress();
    const { mutate: updateAddress, isPending: isUpdating } = useUpdateUserAddress();
    const { mutate: deleteAddress } = useDeleteUserAddress();
    const { mutate: setDefault } = useSetDefaultUserAddress();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);

    const addresses = addressesData?.data ?? [];

    const handleOpenAdd = () => {
        if (addresses.length >= 5) {
            toast.warning(t("maxReached"));
            return;
        }
        setEditingAddress(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (address: UserAddress) => {
        setEditingAddress(address);
        setIsModalOpen(true);
    };

    const handleSubmit = (data: UserAddressInput) => {
        if (editingAddress) {
            updateAddress(
                { id: editingAddress.id, data },
                {
                    onSuccess: () => {
                        toast.success(t("updateSuccess"));
                        queryClient.invalidateQueries({ queryKey: ["user-addresses"] });
                        setIsModalOpen(false);
                    },
                    onError: (error: Error) => {
                        const msg = error?.message || t("updateFail");
                        toast.error(msg);
                    },
                }
            );
        } else {
            createAddress(data, {
                onSuccess: () => {
                    toast.success(t("addSuccess"));
                    queryClient.invalidateQueries({ queryKey: ["user-addresses"] });
                    setIsModalOpen(false);
                },
                onError: (error: Error) => {
                    const msg = error?.message || t("addFail");
                    toast.error(msg);
                },
            });
        }
    };

    const handleDelete = (id: string) => {
        if (!confirm(t("deleteConfirm"))) return;
        deleteAddress(id, {
            onSuccess: () => {
                toast.success(t("deleteSuccess"));
                queryClient.invalidateQueries({ queryKey: ["user-addresses"] });
            },
            onError: () => toast.error(t("deleteFail")),
        });
    };

    const handleSetDefault = (id: string) => {
        setDefault(id, {
            onSuccess: () => {
                toast.success(t("defaultSuccess"));
                queryClient.invalidateQueries({ queryKey: ["user-addresses"] });
            },
            onError: () => toast.error(t("defaultFail")),
        });
    };

    return (
        <div className="w-full space-y-6 pt-2">
            <SectionDivider label={t("title")} />
            <p className="text-sm text-gray-500">{t("subtitle")}</p>

            {/* Add button */}
            <button
                type="button"
                onClick={handleOpenAdd}
                className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-emerald-400 rounded-xl text-emerald-700 font-medium text-sm hover:bg-emerald-50 transition w-full justify-center"
            >
                <FiPlus size={16} />
                {t("addNew")}
            </button>

            {/* Address list */}
            {isLoadingAddresses ? (
                <div className="space-y-3">
                    {[1, 2].map((i) => (
                        <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-28" />
                    ))}
                </div>
            ) : addresses.length === 0 ? (
                <div className="text-center py-8">
                    <FiMapPin className="mx-auto text-gray-300 mb-3" size={40} />
                    <p className="text-gray-500 font-medium">{t("empty")}</p>
                    <p className="text-gray-400 text-sm">{t("emptyDesc")}</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {addresses.map((addr) => (
                        <div
                            key={addr.id}
                            className={`border rounded-xl p-4 transition ${
                                addr.isDefault
                                    ? "border-emerald-400 bg-emerald-50/30"
                                    : "border-gray-200 hover:border-gray-300"
                            }`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    {/* Label + default badge */}
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-semibold text-gray-800 text-sm">{addr.label}</span>
                                        {addr.isDefault && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                                                <FaStar size={10} />
                                                {t("default")}
                                            </span>
                                        )}
                                    </div>

                                    {/* Recipient */}
                                    <div className="flex items-center gap-1.5 text-sm text-gray-600 mb-0.5">
                                        <FiUser size={13} className="shrink-0" />
                                        <span>{addr.recipientName}</span>
                                    </div>

                                    {/* Phone */}
                                    <div className="flex items-center gap-1.5 text-sm text-gray-600 mb-0.5">
                                        <FiPhone size={13} className="shrink-0" />
                                        <span>{addr.phone}</span>
                                    </div>

                                    {/* Address */}
                                    <div className="flex items-start gap-1.5 text-sm text-gray-500 mb-0.5">
                                        <FiMapPin size={13} className="shrink-0 mt-0.5" />
                                        <span className="line-clamp-2">{addr.address}</span>
                                    </div>

                                    {/* Location coordinates */}
                                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                        <FiNavigation size={11} className="shrink-0" />
                                        <span>{addr.latitude.toFixed(6)}, {addr.longitude.toFixed(6)}</span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-1.5 shrink-0">
                                    {!addr.isDefault && (
                                        <button
                                            type="button"
                                            onClick={() => handleSetDefault(addr.id)}
                                            className="p-1.5 text-gray-400 hover:text-amber-500 transition"
                                            title={t("setDefault")}
                                        >
                                            <FaRegStar size={16} />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => handleOpenEdit(addr)}
                                        className="p-1.5 text-gray-400 hover:text-blue-500 transition"
                                        title={t("edit")}
                                    >
                                        <FiEdit2 size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(addr.id)}
                                        className="p-1.5 text-gray-400 hover:text-red-500 transition"
                                        title={t("delete")}
                                    >
                                        <FiTrash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Mini map preview */}
                            {addr.latitude !== 0 && addr.longitude !== 0 && (
                                <div className="mt-3 w-full h-28 rounded-lg border border-gray-200 overflow-hidden">
                                    <iframe
                                        src={`https://www.google.com/maps?q=${addr.latitude},${addr.longitude}&z=16&output=embed`}
                                        width="100%"
                                        height="100%"
                                        style={{ border: 0 }}
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        title={`Location - ${addr.label}`}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Address Form Modal */}
            <AddressFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSubmit}
                editingAddress={editingAddress}
                isPending={isCreating || isUpdating}
            />
        </div>
    );
}
