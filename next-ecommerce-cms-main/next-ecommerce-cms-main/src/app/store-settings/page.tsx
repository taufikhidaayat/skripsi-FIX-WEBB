"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useStoreSettings, useUpdateStoreSettings } from "@/satelite/services/storeSettingsService";
import { useQueryClient } from "@tanstack/react-query";
import PageHeader from "@/components/ui/layout/PageHeader";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import { toast } from "react-toastify";
import { FaSave, FaCheckCircle, FaExternalLinkAlt } from "react-icons/fa";
import { formatCurrency } from "@/utils/formatCurrency";
import { useTranslations } from "next-intl";

import GoogleMapsPasteInput from "@/components/GoogleMapsPasteInput";
import AddressSearchInput from "@/components/AddressSearchInput";
import NumberField from "@/components/NumberField";

// Leaflet needs the browser, so load the interactive map client-side only.
const StoreLocationMap = dynamic(() => import("@/components/StoreLocationMap"), {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse bg-gray-100" />,
});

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
    const [firstPurchaseDiscountEnabled, setFirstPurchaseDiscountEnabled] = useState(true);
    const [firstPurchaseDiscountPercent, setFirstPurchaseDiscountPercent] = useState<string>("5");
    const [mapPickerKey, setMapPickerKey] = useState(0);
    const [searchPush, setSearchPush] = useState<{ text: string; nonce: number }>({ text: "", nonce: 0 });
    const geoReqIdRef = useRef(0);
    const [justSaved, setJustSaved] = useState(false);
    const initializedRef = useRef(false);

    useEffect(() => {
        if (!justSaved) return;
        const timer = setTimeout(() => setJustSaved(false), 3000);
        return () => clearTimeout(timer);
    }, [justSaved]);

    useEffect(() => {
        // Only initialize form once when data first loads — don't overwrite while user is typing
        if (data?.data && !initializedRef.current) {
            const s = data.data;
            setStoreName(s.storeName || "");
            setStoreAddress(s.storeAddress || "");
            setStoreLatitude(s.storeLatitude != null ? String(s.storeLatitude) : "");
            setStoreLongitude(s.storeLongitude != null ? String(s.storeLongitude) : "");
            setMaxDeliveryRadius(String(s.maxDeliveryRadius ?? 5));
            setMinPurchaseDelivery(String(s.minPurchaseDelivery ?? 500000));
            setFirstPurchaseDiscountEnabled(s.firstPurchaseDiscountEnabled ?? true);
            setFirstPurchaseDiscountPercent(String(s.firstPurchaseDiscountPercent ?? 5));
            initializedRef.current = true;
        }
    }, [data]);

    // Set the store point AND reflect its address in the search box (reverse geocode).
    // Used when the location comes from the map (click/drag) or a pasted Google link.
    const applyLocationWithAddress = (lat: number, lng: number) => {
        setStoreLatitude(String(lat));
        setStoreLongitude(String(lng));
        const reqId = ++geoReqIdRef.current;
        fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            { headers: { "Accept-Language": "id" } }
        )
            .then((res) => res.json())
            .then((data) => {
                if (reqId !== geoReqIdRef.current) return; // superseded by a newer move
                const name = data?.display_name
                    ? String(data.display_name)
                          .split(",")
                          .slice(0, 3)
                          .map((s: string) => s.trim())
                          .join(", ")
                    : "";
                setSearchPush({ text: name, nonce: Date.now() });
            })
            .catch(() => {
                /* network error — leave the search box as is */
            });
    };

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
            firstPurchaseDiscountEnabled,
            firstPurchaseDiscountPercent: parseFloat(firstPurchaseDiscountPercent) || 5,
        };

        updateSettings(payload, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ["storeSettings"] });
                setMapPickerKey((prev) => prev + 1);
                setJustSaved(true);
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
                variant="full"
                title={t("title")}
                subtitle={t("subtitle")}
            />

            <div className="flex flex-col xl:flex-row gap-8">
                {/* Left: Form */}
                <div className="flex-1 min-w-0 space-y-8">
                    {/* Store Information Section */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-7 space-y-5">
                        <h3 className="text-base font-semibold text-gray-900">{t("storeInfo")}</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t("storeName")} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={storeName}
                                    onChange={(e) => setStoreName(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-green-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-green-500/15 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    placeholder={t("storeNamePlaceholder")}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t("storeAddress")}</label>
                                <textarea
                                    value={storeAddress}
                                    onChange={(e) => setStoreAddress(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-green-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-green-500/15 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    rows={3}
                                    placeholder={t("storeAddressPlaceholder")}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Location Section */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-7 space-y-5">
                        <h3 className="text-base font-semibold text-gray-900">{t("storeLocation")}</h3>

                        <p className="text-sm text-gray-500">{t("mapPickerHint")}</p>
                        <AddressSearchInput
                            pushValue={searchPush}
                            onSelect={(lat, lng) => {
                                setStoreLatitude(String(lat));
                                setStoreLongitude(String(lng));
                            }}
                        />
                        <div className="w-full h-[520px] rounded-lg border border-gray-300 overflow-hidden">
                            <StoreLocationMap
                                key={mapPickerKey}
                                latitude={storeLatitude ? parseFloat(storeLatitude) : null}
                                longitude={storeLongitude ? parseFloat(storeLongitude) : null}
                                radiusKm={parseFloat(maxDeliveryRadius) || 0}
                                onLocationSelect={applyLocationWithAddress}
                            />
                        </div>

                        {/* Coordinates display (right below the map) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t("latitude")}</label>
                                <input
                                    type="text"
                                    value={storeLatitude}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-600"
                                    placeholder={t("autoFilled")}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t("longitude")}</label>
                                <input
                                    type="text"
                                    value={storeLongitude}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-600"
                                    placeholder={t("autoFilled")}
                                    readOnly
                                />
                            </div>
                        </div>

                        {/* Fallback: paste a Google Maps link/coordinates (for places not in OSM) */}
                        <GoogleMapsPasteInput onResolved={applyLocationWithAddress} />
                        <a
                            href={
                                hasLocation
                                    ? `https://www.google.com/maps/search/?api=1&query=${storeLatitude},${storeLongitude}`
                                    : "https://www.google.com/maps"
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-4 py-2 text-sm font-medium text-blue-600 shadow-sm transition-all duration-200 hover:border-blue-400 hover:bg-blue-50 hover:shadow"
                        >
                            <FaExternalLinkAlt size={12} className="text-blue-400 transition-colors group-hover:text-blue-600" />
                            {t("openGoogleMaps")}
                        </a>
                    </div>

                    {/* Delivery Settings Section */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-7 space-y-5">
                        <h3 className="text-base font-semibold text-gray-900">{t("deliverySettings")}</h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t("maxDeliveryRadius")}
                                </label>
                                <NumberField
                                    value={maxDeliveryRadius}
                                    onChange={setMaxDeliveryRadius}
                                    step={0.1}
                                    min={0}
                                    placeholder="5"
                                />
                                <p className="mt-1 text-xs text-gray-400">{t("maxDistanceHint")}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t("minPurchase")}
                                </label>
                                <NumberField
                                    value={minPurchaseDelivery}
                                    onChange={setMinPurchaseDelivery}
                                    step={1000}
                                    min={0}
                                    placeholder="500000"
                                />
                                <p className="mt-1 text-xs text-gray-400">
                                    {t("current")}: {formatCurrency(parseInt(minPurchaseDelivery) || 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* First Purchase Discount Section */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-7 space-y-5">
                        <h3 className="text-base font-semibold text-gray-900">{t("firstPurchaseTitle")}</h3>

                        <div className="space-y-4">
                            {/* Toggle */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        {t("firstPurchaseEnabled")}
                                    </label>
                                    <p className="text-xs text-gray-400">{t("firstPurchaseHint")}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFirstPurchaseDiscountEnabled(!firstPurchaseDiscountEnabled)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        firstPurchaseDiscountEnabled ? "bg-amber-500" : "bg-gray-300"
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                            firstPurchaseDiscountEnabled ? "translate-x-6" : "translate-x-1"
                                        }`}
                                    />
                                </button>
                            </div>

                            {/* Percent Input */}
                            {firstPurchaseDiscountEnabled && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {t("firstPurchasePercent")}
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <NumberField
                                            value={firstPurchaseDiscountPercent}
                                            onChange={setFirstPurchaseDiscountPercent}
                                            step={1}
                                            min={1}
                                            max={50}
                                            placeholder="5"
                                            accent="amber"
                                            className="w-32"
                                        />
                                        <span className="text-sm text-gray-500 font-medium">%</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={isUpdating}
                            className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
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
                        <div className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-colors duration-300 ${justSaved ? "border-green-400 animate-pulse-ring" : "border-gray-100"}`}>
                            <div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-3">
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
                                <div className="border-t border-gray-100 pt-3">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t("firstPurchaseTitle")}</p>
                                    <p className="text-sm font-semibold text-gray-800">
                                        {data?.data?.firstPurchaseDiscountEnabled
                                            ? `${data?.data?.firstPurchaseDiscountPercent ?? 5}%`
                                            : t("disabled")}
                                    </p>
                                </div>

                                {/* Mini Map Preview — clickable, opens Google Maps in a new tab */}
                                {hasLocation && (
                                    <div className="border-t border-gray-100 pt-3">
                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">{t("locationPreview")}</p>
                                        <a
                                            href={`https://www.google.com/maps/search/?api=1&query=${data?.data?.storeLatitude},${data?.data?.storeLongitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={t("openGoogleMaps")}
                                            className="group relative block w-full h-36 rounded-lg border border-gray-200 overflow-hidden transition-all duration-200 hover:border-green-400 hover:shadow-md"
                                        >
                                            <iframe
                                                src={`https://www.google.com/maps?q=${data?.data?.storeLatitude},${data?.data?.storeLongitude}&z=15&output=embed`}
                                                width="100%"
                                                height="100%"
                                                style={{ border: 0 }}
                                                className="pointer-events-none transition-transform duration-200 group-hover:scale-105"
                                                loading="lazy"
                                                referrerPolicy="no-referrer-when-downgrade"
                                                title="Store Location"
                                            />
                                            {/* Hover overlay — affordance that the preview is clickable */}
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/40 group-hover:opacity-100">
                                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-800 shadow">
                                                    <FaExternalLinkAlt size={11} className="text-green-600" />
                                                    {t("openGoogleMaps")}
                                                </span>
                                            </div>
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        {justSaved && (
                            <div className="flex justify-center">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm font-medium animate-fade-in">
                                    <FaCheckCircle className="text-green-600" />
                                    <span>{t("savedSuccess")}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
