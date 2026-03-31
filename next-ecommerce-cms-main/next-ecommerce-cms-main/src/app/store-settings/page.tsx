"use client";

import { useEffect, useState } from "react";
import { useStoreSettings, useUpdateStoreSettings } from "@/satelite/services/storeSettingsService";
import { useQueryClient } from "@tanstack/react-query";
import PageHeader from "@/components/ui/layout/PageHeader";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import { toast } from "react-toastify";
import { FaSave, FaMapMarkerAlt, FaStore, FaTruck, FaCheckCircle } from "react-icons/fa";
import { formatCurrency } from "@/utils/formatCurrency";
import MapPicker from "@/components/MapPicker";
import { useTranslations } from "next-intl";

export default function StoreSettingsPage() {
    const t = useTranslations("pages.storeSettings");
    const queryClient = useQueryClient();
    const { data, isPending, isError } = useStoreSettings();
    const { mutate: updateSettings, isPending: isUpdating } = useUpdateStoreSettings();

    const [storeName, setStoreName] = useState("");
    const [storeAddress, setStoreAddress] = useState("");
    const [storeLatitude, setStoreLatitude] = useState<string>("");
    const [storeLongitude, setStoreLongitude] = useState<string>("");
    const [maxDeliveryRadius, setMaxDeliveryRadius] = useState<string>("5");
    const [minPurchaseDelivery, setMinPurchaseDelivery] = useState<string>("500000");
    const [mapPickerKey, setMapPickerKey] = useState(0);
    const [lastSaved, setLastSaved] = useState<Record<string, string> | null>(null);

    useEffect(() => {
        if (data?.data) {
            const s = data.data;
            setStoreName(s.storeName || "");
            setStoreAddress(s.storeAddress || "");
            setStoreLatitude(s.storeLatitude != null ? String(s.storeLatitude) : "");
            setStoreLongitude(s.storeLongitude != null ? String(s.storeLongitude) : "");
            setMaxDeliveryRadius(String(s.maxDeliveryRadius ?? 5));
            setMinPurchaseDelivery(String(s.minPurchaseDelivery ?? 500000));
        }
    }, [data]);

    const handleSave = () => {
        if (!storeName.trim()) {
            toast.error(t("storeNameRequired"));
            return;
        }

        const payload = {
            storeName: storeName.trim(),
            storeAddress: storeAddress.trim(),
            storeLatitude: storeLatitude ? parseFloat(storeLatitude) : null,
            storeLongitude: storeLongitude ? parseFloat(storeLongitude) : null,
            maxDeliveryRadius: parseFloat(maxDeliveryRadius) || 5,
            minPurchaseDelivery: parseFloat(minPurchaseDelivery) || 500000,
        };

        updateSettings(payload, {
            onSuccess: () => {
                toast.success(t("savedSuccess"));
                queryClient.invalidateQueries({ queryKey: ["storeSettings"] });
                setMapPickerKey((prev) => prev + 1);
                setLastSaved({
                    storeName: payload.storeName,
                    storeAddress: payload.storeAddress || "-",
                    storeLatitude: payload.storeLatitude != null ? String(payload.storeLatitude) : "Not set",
                    storeLongitude: payload.storeLongitude != null ? String(payload.storeLongitude) : "Not set",
                    maxDeliveryRadius: `${payload.maxDeliveryRadius} km`,
                    minPurchaseDelivery: formatCurrency(payload.minPurchaseDelivery),
                });
            },
            onError: (error: Error & { response?: { data?: { message?: string } } }) => {
                const msg = error?.response?.data?.message || t("savedFailed");
                toast.error(msg);
                console.error("Update store settings error:", error?.response?.data || error);
            },
        });
    };

    if (isPending) return (
        <div className="p-8 min-h-screen flex items-center justify-center">
            <StateIndicator isLoading={true} isError={false} />
        </div>
    );

    if (isError) return (
        <div className="p-8 min-h-screen flex items-center justify-center">
            <StateIndicator isLoading={false} isError={true} />
        </div>
    );

    const hasLocation = storeLatitude && storeLongitude &&
        parseFloat(storeLatitude) !== 0 && parseFloat(storeLongitude) !== 0;

    return (
        <div className="p-8 min-h-screen space-y-8">
            <PageHeader
                title={t("title")}
                subtitle={t("subtitle")}
            />

            <div className="flex flex-col xl:flex-row gap-8">
                {/* Left: Form */}
                <div className="flex-1 min-w-0 space-y-8">
                    {/* Store Information Section */}
                    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 space-y-5">
                        <div className="flex items-center gap-2 text-gray-800">
                            <FaStore className="text-blue-600" />
                            <h3 className="text-lg font-semibold">{t("storeInfo")}</h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t("storeName")} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={storeName}
                                    onChange={(e) => setStoreName(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                                    placeholder={t("storeNamePlaceholder")}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t("storeAddress")}</label>
                                <textarea
                                    value={storeAddress}
                                    onChange={(e) => setStoreAddress(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                                    rows={3}
                                    placeholder={t("storeAddressPlaceholder")}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Location Section */}
                    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 space-y-5">
                        <div className="flex items-center gap-2 text-gray-800">
                            <FaMapMarkerAlt className="text-red-500" />
                            <h3 className="text-lg font-semibold">{t("storeLocation")}</h3>
                        </div>

                        <MapPicker
                            key={mapPickerKey}
                            latitude={storeLatitude ? parseFloat(storeLatitude) : null}
                            longitude={storeLongitude ? parseFloat(storeLongitude) : null}
                            onLocationSelect={(lat, lng) => {
                                setStoreLatitude(String(lat));
                                setStoreLongitude(String(lng));
                            }}
                        />

                        {/* Coordinates display */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t("latitude")}</label>
                                <input
                                    type="text"
                                    value={storeLatitude}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-gray-50 text-gray-600"
                                    placeholder={t("autoFilled")}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t("longitude")}</label>
                                <input
                                    type="text"
                                    value={storeLongitude}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-gray-50 text-gray-600"
                                    placeholder={t("autoFilled")}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>

                    {/* Delivery Settings Section */}
                    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 space-y-5">
                        <div className="flex items-center gap-2 text-gray-800">
                            <FaTruck className="text-green-600" />
                            <h3 className="text-lg font-semibold">{t("deliverySettings")}</h3>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t("maxDeliveryRadius")}
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    value={maxDeliveryRadius}
                                    onChange={(e) => setMaxDeliveryRadius(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                                    placeholder="e.g., 5"
                                />
                                <p className="mt-1 text-xs text-gray-400">{t("maxDistanceHint")}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t("minPurchase")}
                                </label>
                                <input
                                    type="number"
                                    step="1000"
                                    min="0"
                                    value={minPurchaseDelivery}
                                    onChange={(e) => setMinPurchaseDelivery(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                                    placeholder="e.g., 500000"
                                />
                                <p className="mt-1 text-xs text-gray-400">
                                    {t("current")}: {formatCurrency(parseInt(minPurchaseDelivery) || 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={isUpdating}
                            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FaSave />
                            {isUpdating ? t("savingButton") : t("saveButton")}
                        </button>
                    </div>
                </div>

                {/* Right: Current Settings Summary (sticky) */}
                <div className="xl:w-80 shrink-0">
                    <div className="xl:sticky xl:top-8 space-y-5">
                        {/* Current Settings Card */}
                        <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-3">
                                <h4 className="text-white font-semibold text-sm">{t("currentSettings")}</h4>
                            </div>
                            <div className="p-5 space-y-4">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t("storeName")}</p>
                                    <p className="text-sm font-semibold text-gray-800 truncate">{data?.data?.storeName || "-"}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t("address")}</p>
                                    <p className="text-sm text-gray-700 line-clamp-2">{data?.data?.storeAddress || "-"}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t("latitude")}</p>
                                        <p className="text-sm font-mono text-gray-700">{data?.data?.storeLatitude || "0"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t("longitude")}</p>
                                        <p className="text-sm font-mono text-gray-700">{data?.data?.storeLongitude || "0"}</p>
                                    </div>
                                </div>
                                <div className="border-t border-gray-100 pt-3 grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t("radius")}</p>
                                        <p className="text-sm font-semibold text-gray-800">{data?.data?.maxDeliveryRadius ?? 5} km</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t("minOrder")}</p>
                                        <p className="text-sm font-semibold text-gray-800">{formatCurrency(data?.data?.minPurchaseDelivery ?? 0)}</p>
                                    </div>
                                </div>

                                {/* Mini Map Preview */}
                                {hasLocation && (
                                    <div className="border-t border-gray-100 pt-3">
                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">{t("locationPreview")}</p>
                                        <div className="w-full h-36 rounded-lg border border-gray-200 overflow-hidden">
                                            <iframe
                                                src={`https://www.google.com/maps?q=${data?.data?.storeLatitude},${data?.data?.storeLongitude}&z=15&output=embed`}
                                                width="100%"
                                                height="100%"
                                                style={{ border: 0 }}
                                                loading="lazy"
                                                referrerPolicy="no-referrer-when-downgrade"
                                                title="Store Location"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Last Saved Notification */}
                        {lastSaved && (
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200 overflow-hidden">
                                <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-5 py-3 flex items-center gap-2">
                                    <FaCheckCircle className="text-white" size={14} />
                                    <h4 className="text-white font-semibold text-sm">{t("savedSuccess")}</h4>
                                </div>
                                <div className="p-5 space-y-3 text-sm">
                                    {Object.entries(lastSaved).map(([key, value]) => (
                                        <div key={key} className="flex justify-between gap-2">
                                            <span className="text-gray-500 capitalize text-xs">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                            <span className="text-gray-800 font-medium text-xs text-right truncate max-w-[140px]">{value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
