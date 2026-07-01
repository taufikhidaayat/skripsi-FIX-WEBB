"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FaSpinner, FaTimes, FaCheck } from "react-icons/fa";
import { FiSearch, FiTrash2 } from "react-icons/fi";
import NumberField from "@/components/NumberField";
import FormSelect from "@/components/ui/forms/FormSelect";
import { useDebounce } from "@/satelite/hook/useDebounce";
import { useOrders } from "@/satelite/services/orderService";
import { fetchItemsOrderById } from "@/satelite/hook/order/useItemsOrderById";
import { addReturn } from "@/satelite/hook/return/useAddReturn";
import { useQueryClient } from "@tanstack/react-query";
import { OrderStatus } from "@/enum/orderStatus";
import { Order } from "@/types/order/order";
import { ItemsOrder } from "@/types/order/itemsOrder";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    onDone: () => void;
};

type ReturnDetail = {
    quantity: number;
    reason: string;
    adminNotes: string;
    resolution: "REPLACEMENT" | "REFUND" | "";
    photoFile: File | null;
    photoPreview: string;
};

const emptyDetail = (): ReturnDetail => ({
    quantity: 1,
    reason: "",
    adminNotes: "",
    resolution: "",
    photoFile: null,
    photoPreview: "",
});

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition";

export default function AddReturnModal({ isOpen, onClose, onDone }: Props) {
    const t = useTranslations("pages.returns");
    const tc = useTranslations("common");
    const queryClient = useQueryClient();

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 400);

    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [items, setItems] = useState<ItemsOrder[]>([]);
    const [loadingItems, setLoadingItems] = useState(false);

    const [returnDetails, setReturnDetails] = useState<Record<string, ReturnDetail>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Ambil banyak hasil lalu saring di klien: retur hanya untuk order yang sudah
    // DELIVERED/COMPLETED. Limit kecil (5) sebelumnya bikin order yang layak ke-skip
    // karena ke-5 hasil teratas bisa berstatus lain → "tidak semua keluar".
    const { data: ordersData, isLoading: searchingOrders } = useOrders({
        search: debouncedSearch,
        limit: 50,
        page: 1,
    });

    const eligibleOrders: Order[] = (ordersData?.data?.data ?? []).filter(
        (o: Order) =>
            o.orderStatus === OrderStatus.COMPLETED ||
            o.orderStatus === OrderStatus.DELIVERED
    );

    // Status + keterangan ramah: DELIVERED = diantar, COMPLETED = ambil di tempat.
    const statusLabel = (status?: string) => {
        if (status === OrderStatus.DELIVERED) return `${status} (${t("statusDeliveredHint")})`;
        if (status === OrderStatus.COMPLETED) return `${status} (${t("statusCompletedHint")})`;
        return status ?? "-";
    };

    const selectedItemIds = Object.keys(returnDetails);
    const hasSelection = selectedItemIds.length > 0;

    const resetAll = () => {
        setSearch("");
        setSelectedOrder(null);
        setItems([]);
        setReturnDetails({});
        setIsSubmitting(false);
    };

    useEffect(() => {
        if (!isOpen) {
            resetAll();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    const handleSelectOrder = async (order: Order) => {
        if (!order.id) return;
        setSelectedOrder(order);
        setLoadingItems(true);
        try {
            const res = await fetchItemsOrderById(order.id);
            setItems(res.data?.items ?? []);
        } catch (err) {
            console.error("Failed to fetch order items:", err);
            toast.error(t("fetchItemsFailed"));
        } finally {
            setLoadingItems(false);
        }
    };

    const toggleItemSelection = (itemId: string) => {
        setReturnDetails((prev) => {
            const next = { ...prev };
            if (next[itemId]) {
                delete next[itemId];
            } else {
                next[itemId] = emptyDetail();
            }
            return next;
        });
    };

    const updateDetail = (itemId: string, patch: Partial<ReturnDetail>) => {
        setReturnDetails((prev) => ({
            ...prev,
            [itemId]: { ...prev[itemId], ...patch },
        }));
    };

    const handleFileChange = (
        itemId: string,
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;
        updateDetail(itemId, {
            photoFile: file,
            photoPreview: URL.createObjectURL(file),
        });
    };

    const validate = (): string | null => {
        if (!selectedOrder) return t("selectOrderFirst");
        if (!hasSelection) return t("selectItemFirst");

        for (const itemId of selectedItemIds) {
            const detail = returnDetails[itemId];
            const sourceItem = items.find((i) => i.id === itemId);
            if (!sourceItem) continue;

            if (detail.quantity < 1 || detail.quantity > sourceItem.quantity) {
                return t("quantityOutOfRange", { max: sourceItem.quantity });
            }
            if (!detail.reason || detail.reason.trim().length < 3) {
                return t("reasonTooShort");
            }
            if (!detail.resolution) {
                return t("resolutionRequired");
            }
            if (!detail.photoFile) {
                return t("photoRequired");
            }
        }
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errorMsg = validate();
        if (errorMsg) {
            toast.error(errorMsg);
            return;
        }

        setIsSubmitting(true);

        const submissions = selectedItemIds.map((itemId) => {
            const detail = returnDetails[itemId];
            const formData = new FormData();
            formData.append("orderItemId", itemId);
            formData.append("quantity", String(detail.quantity));
            formData.append("reason", detail.reason);
            if (detail.resolution) formData.append("resolution", detail.resolution);
            if (detail.adminNotes) formData.append("adminNotes", detail.adminNotes);
            if (detail.photoFile) formData.append("file", detail.photoFile);
            return addReturn(formData).then(
                () => ({ itemId, ok: true as const }),
                (err) => ({ itemId, ok: false as const, err }),
            );
        });

        const results = await Promise.all(submissions);
        const successes = results.filter((r) => r.ok).length;
        const failures = results.filter((r) => !r.ok);

        queryClient.invalidateQueries({ queryKey: ["returns"] });
        queryClient.invalidateQueries({ queryKey: ["return-summary"] });

        if (failures.length === 0) {
            toast.success(t("addSuccessMulti", { count: successes }));
            onDone();
            resetAll();
            onClose();
        } else if (successes === 0) {
            const first = failures[0];
            const err = (first as { err: unknown }).err;
            const message =
                err instanceof AxiosError
                    ? err.response?.data?.message ||
                      err.response?.data?.error ||
                      tc("unknownError")
                    : tc("unknownError");
            toast.error(t("addFailed") + message);
            setIsSubmitting(false);
        } else {
            toast.warning(
                t("addPartial", {
                    success: successes,
                    failed: failures.length,
                }),
            );
            setReturnDetails((prev) => {
                const next: Record<string, ReturnDetail> = {};
                failures.forEach((f) => {
                    if (prev[f.itemId]) next[f.itemId] = prev[f.itemId];
                });
                return next;
            });
            onDone();
            setIsSubmitting(false);
        }
    };

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-3xl flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[740px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("addTitle")}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex flex-1 flex-col space-y-3 overflow-y-auto p-4">
                        {/* Card: Pilih Order */}
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {t("step1OrderLabel")} <span className="text-red-500">*</span>
                            </p>

                            {selectedOrder ? (
                                <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 p-3">
                                    <div>
                                        <div className="font-mono text-sm font-medium text-blue-700">
                                            {selectedOrder.orderId}
                                        </div>
                                        <div className="text-xs text-gray-600">
                                            {selectedOrder.user?.name ?? "-"} • {statusLabel(selectedOrder.orderStatus)}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setSelectedOrder(null);
                                            setItems([]);
                                            setReturnDetails({});
                                        }}
                                        className="text-xs font-medium text-blue-600 hover:underline"
                                        type="button"
                                    >
                                        {tc("change")}
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="relative">
                                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder={t("searchOrderPlaceholder")}
                                            className={`${inputClass} pl-9`}
                                        />
                                        {/* Hasil sebagai overlay (absolut) — jangan mendorong konten ke bawah */}
                                        {debouncedSearch && (
                                            <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                                                {searchingOrders ? (
                                                    <div className="p-3 text-sm text-gray-500">{tc("loading")}</div>
                                                ) : eligibleOrders.length === 0 ? (
                                                    <div className="p-3 text-sm text-gray-500">
                                                        {t("noEligibleOrders")}
                                                    </div>
                                                ) : (
                                                    <div className="max-h-48 overflow-y-auto">
                                                        {eligibleOrders.map((order) => (
                                                            <button
                                                                key={order.id}
                                                                type="button"
                                                                onClick={() => handleSelectOrder(order)}
                                                                className="w-full border-b border-gray-100 p-3 text-left last:border-b-0 hover:bg-blue-50"
                                                            >
                                                                <div className="font-mono text-sm font-medium text-gray-800">
                                                                    {order.orderId}
                                                                </div>
                                                                <div className="text-xs text-gray-600">
                                                                    {order.user?.name ?? "-"} • {statusLabel(order.orderStatus)}
                                                                </div>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </section>

                        {/* Empty state: ilustrasi + panduan saat belum ada order dipilih */}
                        {!selectedOrder && (
                            <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border border-blue-100/60 bg-gradient-to-b from-blue-50/60 via-white to-white px-6 py-10 text-center">
                                {/* ilustrasi + glow hangat tepat di belakangnya */}
                                <div className="relative mb-3">
                                    <div className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/30 blur-3xl" />
                                    <Image
                                        src="/images/empty-retur.png"
                                        alt={t("emptyStateTitle")}
                                        width={300}
                                        height={160}
                                        className="relative h-auto w-52 object-contain drop-shadow-sm"
                                    />
                                </div>
                                <p className="text-lg font-bold text-gray-800">
                                    {t("emptyStateTitle")}
                                </p>
                                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-gray-500">
                                    {t("emptyStateDesc")}
                                </p>
                                <div className="mt-6 grid w-full max-w-md gap-2.5 sm:grid-cols-3">
                                    {[t("emptyStep1"), t("emptyStep2"), t("emptyStep3")].map(
                                        (step, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-white/70 p-3 text-left shadow-sm backdrop-blur-sm"
                                            >
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-xs font-bold text-white shadow-sm shadow-blue-500/30">
                                                    {idx + 1}
                                                </span>
                                                <span className="text-xs font-medium text-gray-600">
                                                    {step}
                                                </span>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Card: Pilih Item (multi-select) */}
                        {selectedOrder && (
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                        {t("step2ItemLabelMulti")} <span className="text-red-500">*</span>
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">{t("step2HelperMulti")}</p>
                                </div>
                                {loadingItems ? (
                                    <div className="p-3 text-sm text-gray-500">{tc("loading")}</div>
                                ) : items.length === 0 ? (
                                    <div className="p-3 text-sm text-gray-500">{t("noItems")}</div>
                                ) : (
                                    <div className="max-h-60 space-y-2 overflow-y-auto">
                                        {items.map((item) => {
                                            const checked = !!returnDetails[item.id];
                                            return (
                                                <label
                                                    key={item.id}
                                                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                                                        checked
                                                            ? "border-blue-500 bg-blue-50"
                                                            : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleItemSelection(item.id)}
                                                        className="sr-only"
                                                    />
                                                    <span
                                                        aria-hidden
                                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-150 ${
                                                            checked
                                                                ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                                                                : "border-gray-300 bg-white text-transparent"
                                                        }`}
                                                    >
                                                        <FaCheck size={11} />
                                                    </span>
                                                    <Image
                                                        src={item.product?.imageUrl ?? DEFAULT_PRODUCT_URL}
                                                        alt={item.product?.name ?? ""}
                                                        width={40}
                                                        height={40}
                                                        className="rounded-lg object-cover"
                                                    />
                                                    <div className="flex-1 text-left">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {item.product?.name ?? "N/A"}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {t("qtyBought")}: {item.quantity}
                                                        </div>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Card: Detail per item terpilih */}
                        {hasSelection && (
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("step3DetailHeader", { count: selectedItemIds.length })}
                                </p>

                                {selectedItemIds.map((itemId) => {
                                    const sourceItem = items.find((i) => i.id === itemId);
                                    if (!sourceItem) return null;
                                    const detail = returnDetails[itemId];
                                    return (
                                        <div
                                            key={itemId}
                                            className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-3"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Image
                                                    src={sourceItem.product?.imageUrl ?? DEFAULT_PRODUCT_URL}
                                                    alt={sourceItem.product?.name ?? ""}
                                                    width={36}
                                                    height={36}
                                                    className="rounded-lg object-cover"
                                                />
                                                <div className="flex-1">
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {sourceItem.product?.name ?? "N/A"}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {t("qtyBought")}: {sourceItem.quantity}
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleItemSelection(itemId)}
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                                                >
                                                    <FiTrash2 size={13} /> {tc("delete")}
                                                </button>
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                                    {t("quantityLabel")} <span className="text-red-500">*</span>
                                                </label>
                                                <NumberField
                                                    value={String(detail.quantity)}
                                                    onChange={(v) =>
                                                        updateDetail(itemId, { quantity: Number(v) })
                                                    }
                                                    min={1}
                                                    max={sourceItem.quantity}
                                                    step={1}
                                                    accent="blue"
                                                    className="bg-white"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                                    {t("reasonLabel")} <span className="text-red-500">*</span>
                                                </label>
                                                <textarea
                                                    value={detail.reason}
                                                    onChange={(e) =>
                                                        updateDetail(itemId, { reason: e.target.value })
                                                    }
                                                    placeholder={t("reasonPlaceholder")}
                                                    rows={2}
                                                    className={`${inputClass} resize-none bg-white`}
                                                />
                                            </div>

                                            <FormSelect
                                                label={t("resolutionLabel")}
                                                id={`resolution-${itemId}`}
                                                value={detail.resolution}
                                                onChange={(e) =>
                                                    updateDetail(itemId, {
                                                        resolution: e.target.value as ReturnDetail["resolution"],
                                                    })
                                                }
                                                options={[
                                                    { value: "REPLACEMENT", label: t("resolutionReplacement") },
                                                    { value: "REFUND", label: t("resolutionRefund") },
                                                ]}
                                                required
                                                placeholder={t("resolutionPlaceholder")}
                                            />

                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                                    {t("adminNotesLabel")}
                                                </label>
                                                <input
                                                    type="text"
                                                    value={detail.adminNotes}
                                                    onChange={(e) =>
                                                        updateDetail(itemId, { adminNotes: e.target.value })
                                                    }
                                                    placeholder={t("adminNotesPlaceholder")}
                                                    className={`${inputClass} bg-white`}
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                                    {t("photoLabel")} <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => handleFileChange(itemId, e)}
                                                    className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-sm text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-600 hover:file:bg-blue-100"
                                                />
                                                {detail.photoPreview && (
                                                    <Image
                                                        src={detail.photoPreview}
                                                        alt="preview"
                                                        width={160}
                                                        height={160}
                                                        className="mt-2 rounded-xl object-cover"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </section>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex gap-3 border-t border-gray-100 bg-white px-4 py-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            {tc("cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || !hasSelection}
                            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <>
                                    <FaSpinner className="animate-spin" /> {tc("saving")}
                                </>
                            ) : selectedItemIds.length > 1 ? (
                                t("saveMulti", { count: selectedItemIds.length })
                            ) : (
                                tc("save")
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
