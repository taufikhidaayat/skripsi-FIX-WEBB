"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { calculateEuclideanDistance } from "@/utils/distance";
import { formatCurrency } from "@/utils/formatCurrency";
import { FiMapPin, FiNavigation } from "react-icons/fi";
import { useTranslations } from "next-intl";

const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
    ssr: false,
    loading: () => (
        <div className="h-full w-full bg-gray-100 rounded-xl flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
        </div>
    ),
});

interface LocationPickerProps {
    storeLatitude: number;
    storeLongitude: number;
    maxRadius: number;
    minPurchase: number;
    totalPrice: number;
    selectedLat: number | null;
    selectedLng: number | null;
    onLocationSelect: (lat: number, lng: number) => void;
}

export default function LocationPicker({
    storeLatitude,
    storeLongitude,
    maxRadius,
    minPurchase,
    totalPrice,
    selectedLat,
    selectedLng,
    onLocationSelect,
}: LocationPickerProps) {
    const t = useTranslations("delivery");
    const [isLocating, setIsLocating] = useState(false);

    const distance =
        selectedLat != null && selectedLng != null
            ? calculateEuclideanDistance(storeLatitude, storeLongitude, selectedLat, selectedLng)
            : null;

    const withinRadius = distance !== null && distance <= maxRadius;
    const meetsMinPurchase = totalPrice >= minPurchase;
    const isEligible = withinRadius && meetsMinPurchase;

    const handleUseMyLocation = useCallback(() => {
        if (!navigator.geolocation) {
            alert(t("geolocationNotSupported"));
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                onLocationSelect(position.coords.latitude, position.coords.longitude);
                setIsLocating(false);
            },
            () => {
                alert(t("geolocationDenied"));
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, [onLocationSelect, t]);

    const position: [number, number] | null =
        selectedLat != null && selectedLng != null ? [selectedLat, selectedLng] : null;

    return (
        <div className="space-y-3">
            {/* Use My Location button */}
            <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={isLocating}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-700 font-medium text-xs sm:text-sm hover:bg-emerald-100 transition disabled:opacity-50"
            >
                <FiNavigation className={isLocating ? "animate-spin" : ""} />
                {isLocating ? t("detecting") : t("useMyLocation")}
            </button>

            {/* Map */}
            <div className="h-48 sm:h-64 w-full rounded-xl overflow-hidden border border-gray-200">
                <LocationPickerMap
                    position={position}
                    storePosition={[storeLatitude, storeLongitude]}
                    maxRadius={maxRadius}
                    onPositionChange={onLocationSelect}
                />
            </div>

            {/* Instruction */}
            <p className="text-xs text-gray-500 flex items-center gap-1">
                <FiMapPin size={12} />
                {t("tapToSelect")}
            </p>

            {/* Distance & eligibility indicators */}
            {distance !== null && (
                <div className="space-y-1.5">
                    <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm ${withinRadius ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                        <span>{t("distanceToStore")}</span>
                        <span className="font-semibold">{distance} km</span>
                    </div>

                    {!withinRadius && (
                        <p className="text-xs text-red-500 px-1">
                            {t("tooFar", { radius: maxRadius })}
                        </p>
                    )}
                </div>
            )}

            {!meetsMinPurchase && (
                <div className="px-3 py-2 rounded-lg bg-amber-50 text-amber-700 text-xs sm:text-sm">
                    <p>
                        {t("minPurchaseNotMet", { amount: formatCurrency(minPurchase) })}
                    </p>
                    <p className="font-semibold mt-0.5">
                        {t("remaining", { amount: formatCurrency(minPurchase - totalPrice) })}
                    </p>
                </div>
            )}

            {isEligible && distance !== null && (
                <div className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs sm:text-sm font-medium">
                    {t("eligible")}
                </div>
            )}
        </div>
    );
}
