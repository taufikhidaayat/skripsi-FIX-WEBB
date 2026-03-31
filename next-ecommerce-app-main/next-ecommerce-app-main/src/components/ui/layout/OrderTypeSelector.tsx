"use client";

import { OrderType } from "@/enum/orderType";
import { StoreSettings } from "@/types/storeSettings";
import { UserAddress } from "@/types/user/userAddress";
import { FaStore, FaTruck } from "react-icons/fa";
import { FiMapPin, FiAlertCircle } from "react-icons/fi";
import LocationPicker from "../map/LocationPicker";
import { useTranslations } from "next-intl";
import Link from "next/link";

export interface DeliveryData {
    address: string;
    phone: string;
    notes: string;
    latitude: number | null;
    longitude: number | null;
}

interface OrderTypeSelectorProps {
    orderType: OrderType;
    onOrderTypeChange: (type: OrderType) => void;
    deliveryData: DeliveryData;
    onDeliveryDataChange: (data: DeliveryData) => void;
    storeSettings: StoreSettings | null;
    totalPrice: number;
    isDisable?: boolean;
    savedAddresses?: UserAddress[];
    isLoadingAddresses?: boolean;
}

export default function OrderTypeSelector({
    orderType,
    onOrderTypeChange,
    deliveryData,
    onDeliveryDataChange,
    storeSettings,
    totalPrice,
    isDisable,
    savedAddresses = [],
    isLoadingAddresses = false,
}: OrderTypeSelectorProps) {
    const t = useTranslations("delivery");
    const disableClass = "opacity-50 cursor-not-allowed pointer-events-none";

    const handleSelectAddress = (addressId: string) => {
        const selected = savedAddresses.find((a) => a.id === addressId);
        if (selected) {
            onDeliveryDataChange({
                ...deliveryData,
                phone: selected.phone,
                address: selected.address,
                latitude: selected.latitude,
                longitude: selected.longitude,
            });
        }
    };

    return (
        <div className="space-y-3">
            <label className="font-semibold text-gray-700 block text-xs sm:text-sm">
                {t("orderType")}
            </label>

            {/* Toggle buttons */}
            <div className="flex gap-2">
                {/* Pickup */}
                <button
                    type="button"
                    onClick={() => !isDisable && onOrderTypeChange(OrderType.PICKUP)}
                    className={`flex items-center justify-center gap-2 flex-1 border px-3 py-2 rounded-xl font-medium transition shadow-sm text-xs sm:text-sm ${
                        orderType === OrderType.PICKUP
                            ? "bg-emerald-100 text-emerald-700 border-emerald-400"
                            : "bg-white text-gray-700 hover:bg-gray-100 border-gray-300"
                    } ${isDisable ? disableClass : ""}`}
                >
                    <FaStore size={14} />
                    {t("pickup")}
                </button>

                {/* Delivery */}
                <button
                    type="button"
                    onClick={() => !isDisable && onOrderTypeChange(OrderType.DELIVERY)}
                    className={`flex items-center justify-center gap-2 flex-1 border px-3 py-2 rounded-xl font-medium transition shadow-sm text-xs sm:text-sm ${
                        orderType === OrderType.DELIVERY
                            ? "bg-emerald-100 text-emerald-700 border-emerald-400"
                            : "bg-white text-gray-700 hover:bg-gray-100 border-gray-300"
                    } ${isDisable ? disableClass : ""}`}
                >
                    <FaTruck size={14} />
                    {t("delivery")}
                </button>
            </div>

            {/* Delivery form - only shown when DELIVERY is selected */}
            {orderType === OrderType.DELIVERY && (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                    {/* Saved Address Selector */}
                    <div>
                        <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">
                            {t("selectSavedAddress")}
                        </label>

                        {isLoadingAddresses ? (
                            <div className="animate-pulse bg-gray-100 rounded-xl h-10" />
                        ) : savedAddresses.length > 0 ? (
                            <div className="space-y-2">
                                {savedAddresses.map((addr) => {
                                    const isSelected =
                                        deliveryData.latitude === addr.latitude &&
                                        deliveryData.longitude === addr.longitude &&
                                        deliveryData.address === addr.address;

                                    return (
                                        <button
                                            key={addr.id}
                                            type="button"
                                            onClick={() => !isDisable && handleSelectAddress(addr.id)}
                                            disabled={isDisable}
                                            className={`w-full text-left p-2.5 sm:p-3 border rounded-xl transition text-xs sm:text-sm ${
                                                isSelected
                                                    ? "border-emerald-400 bg-emerald-50 ring-1 ring-emerald-400"
                                                    : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                                            } ${isDisable ? disableClass : ""}`}
                                        >
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <FiMapPin size={13} className={isSelected ? "text-emerald-600" : "text-gray-400"} />
                                                <span className="font-semibold text-gray-800">{addr.label}</span>
                                                {addr.isDefault && (
                                                    <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-semibold">
                                                        Default
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-gray-500 line-clamp-1 pl-5">{addr.address}</p>
                                            <p className="text-gray-400 text-[11px] pl-5">{addr.recipientName} - {addr.phone}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2 py-4 px-3 border border-dashed border-amber-300 rounded-xl bg-amber-50/50">
                                <FiAlertCircle className="text-amber-500" size={20} />
                                <p className="text-xs sm:text-sm text-amber-700 font-medium text-center">
                                    {t("noSavedAddress")}
                                    <br />
                                    {t("setupAddressFirst")}
                                </p>
                                <Link
                                    href="/profile"
                                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition"
                                >
                                    {t("goToProfile")}
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">
                            {t("phone")}
                        </label>
                        <input
                            type="tel"
                            placeholder="08xxxxxxxxxx"
                            value={deliveryData.phone}
                            onChange={(e) =>
                                !isDisable &&
                                onDeliveryDataChange({ ...deliveryData, phone: e.target.value })
                            }
                            disabled={isDisable}
                            className={`w-full p-2 sm:p-3 border rounded-xl text-xs sm:text-sm text-gray-700 placeholder-gray-400 shadow-sm transition ${
                                isDisable
                                    ? "bg-gray-100 opacity-50 cursor-not-allowed"
                                    : "bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            }`}
                        />
                    </div>

                    {/* Address */}
                    <div>
                        <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">
                            {t("address")}
                        </label>
                        <textarea
                            placeholder={t("addressPlaceholder")}
                            value={deliveryData.address}
                            onChange={(e) =>
                                !isDisable &&
                                onDeliveryDataChange({ ...deliveryData, address: e.target.value })
                            }
                            disabled={isDisable}
                            rows={2}
                            className={`w-full p-2 sm:p-3 border rounded-xl text-xs sm:text-sm text-gray-700 placeholder-gray-400 shadow-sm resize-none transition ${
                                isDisable
                                    ? "bg-gray-100 opacity-50 cursor-not-allowed"
                                    : "bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            }`}
                        />
                    </div>

                    {/* Delivery notes */}
                    <div>
                        <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">
                            {t("deliveryNotes")}
                        </label>
                        <textarea
                            placeholder={t("deliveryNotesPlaceholder")}
                            value={deliveryData.notes}
                            onChange={(e) =>
                                !isDisable &&
                                onDeliveryDataChange({ ...deliveryData, notes: e.target.value })
                            }
                            disabled={isDisable}
                            rows={2}
                            className={`w-full p-2 sm:p-3 border rounded-xl text-xs sm:text-sm text-gray-700 placeholder-gray-400 shadow-sm resize-none transition ${
                                isDisable
                                    ? "bg-gray-100 opacity-50 cursor-not-allowed"
                                    : "bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            }`}
                        />
                    </div>

                    {/* Location Picker */}
                    {storeSettings && (
                        <div>
                            <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">
                                {t("selectLocation")}
                            </label>
                            <LocationPicker
                                storeLatitude={storeSettings.storeLatitude}
                                storeLongitude={storeSettings.storeLongitude}
                                maxRadius={storeSettings.maxDeliveryRadius}
                                minPurchase={storeSettings.minPurchaseDelivery}
                                totalPrice={totalPrice}
                                selectedLat={deliveryData.latitude}
                                selectedLng={deliveryData.longitude}
                                onLocationSelect={(lat, lng) =>
                                    onDeliveryDataChange({ ...deliveryData, latitude: lat, longitude: lng })
                                }
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
