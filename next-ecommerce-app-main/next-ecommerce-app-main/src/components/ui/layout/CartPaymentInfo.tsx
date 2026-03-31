"use client";

import { PaymentMethod } from "@/enum/paymentMethod";
import { OrderType } from "@/enum/orderType";
import { StoreSettings } from "@/types/storeSettings";
import { UserAddress } from "@/types/user/userAddress";
import { DeliveryData } from "./OrderTypeSelector";
import { formatCurrency } from "@/utils/formatCurrency";
import { calculateEuclideanDistance } from "@/utils/distance";
import { FiCreditCard } from "react-icons/fi";
import { RiQrCodeLine, RiBankCardLine, RiTruckLine } from "react-icons/ri";
import { useTranslations } from "next-intl";
import OrderTypeSelector from "./OrderTypeSelector";

type CartPaymentInfoProps = {
    initialTotalPrice: number;
    actualTotalPrice: number;
    isPending?: boolean;
    onCheckout?: () => void;
    paymentMethod: PaymentMethod;
    setPaymentMethod: (method: PaymentMethod) => void;
    note: string;
    setNote: (note: string) => void;
    isDisable?: boolean;
    orderType: OrderType;
    onOrderTypeChange: (type: OrderType) => void;
    deliveryData: DeliveryData;
    onDeliveryDataChange: (data: DeliveryData) => void;
    storeSettings: StoreSettings | null;
    savedAddresses?: UserAddress[];
    isLoadingAddresses?: boolean;
};

interface CheckoutButtonProps {
    onClick?: () => void;
    isPending?: boolean;
}

export default function CartPaymentInfo({
    initialTotalPrice,
    actualTotalPrice,
    onCheckout,
    isPending,
    paymentMethod,
    setPaymentMethod,
    note,
    setNote,
    isDisable,
    orderType,
    onOrderTypeChange,
    deliveryData,
    onDeliveryDataChange,
    storeSettings,
    savedAddresses,
    isLoadingAddresses,
}: CartPaymentInfoProps) {
    const t = useTranslations("cartPayment");

    // Check delivery eligibility
    let isDeliveryEligible = true;
    if (orderType === OrderType.DELIVERY && storeSettings) {
        const hasLocation = deliveryData.latitude != null && deliveryData.longitude != null;
        const hasRequiredFields = deliveryData.address.trim() !== "" && deliveryData.phone.trim() !== "";

        if (hasLocation) {
            const distance = calculateEuclideanDistance(
                storeSettings.storeLatitude,
                storeSettings.storeLongitude,
                deliveryData.latitude!,
                deliveryData.longitude!
            );
            const withinRadius = distance <= storeSettings.maxDeliveryRadius;
            const meetsMinPurchase = actualTotalPrice >= storeSettings.minPurchaseDelivery;
            isDeliveryEligible = withinRadius && meetsMinPurchase && hasRequiredFields;
        } else {
            isDeliveryEligible = false;
        }
    }

    const checkoutDisabled = isDisable || isPending || (orderType === OrderType.DELIVERY && !isDeliveryEligible);

    return (
        <div className="w-full bg-white p-2 sm:p-5 rounded-2xl shadow-xl border border-gray-200 flex flex-col overflow-y-auto">
            <h3 className="text-base sm:text-xl font-bold text-gray-900 mb-2 sm:mb-6 border-b pb-1 sm:pb-2 flex items-center gap-2">
                <FiCreditCard className="inline-block text-emerald-600 text-lg sm:text-2xl" />
                {t("title")}
            </h3>
            <div className="space-y-4 sm:space-y-6 text-xs sm:text-sm">
                <OrderTypeSelector
                    orderType={orderType}
                    onOrderTypeChange={onOrderTypeChange}
                    deliveryData={deliveryData}
                    onDeliveryDataChange={onDeliveryDataChange}
                    storeSettings={storeSettings}
                    totalPrice={actualTotalPrice}
                    isDisable={isDisable}
                    savedAddresses={savedAddresses}
                    isLoadingAddresses={isLoadingAddresses}
                />
                <PaymentMethodSelector
                    selected={paymentMethod}
                    onChange={setPaymentMethod}
                    isDisable={isDisable}
                />
                <NoteInput
                    value={note}
                    onChange={setNote}
                    isDisable={isDisable}
                />
                <TotalPriceDisplay
                    initialTotalPrice={initialTotalPrice}
                    actualTotalPrice={actualTotalPrice}
                />
            </div>
            <div className="mt-4 sm:mt-6">
                <CheckoutButton
                    onClick={onCheckout}
                    isPending={isPending}
                    isDisable={checkoutDisabled}
                />
            </div>
        </div>
    );
}

function PaymentMethodSelector({
    selected,
    onChange,
    isDisable
}: {
    selected: PaymentMethod;
    onChange: (method: PaymentMethod) => void;
    isDisable?: boolean;
}) {
    const t = useTranslations("cartPayment");
    const disableClass = "opacity-50 cursor-not-allowed pointer-events-none";

    return (
        <div>
            <label className="font-semibold text-gray-700 mb-2 block">{t("methodLabel")}</label>
            <div className="flex gap-2 sm:gap-3 items-stretch min-w-0 overflow-x-hidden">
                {/* COD */}
                <button
                    disabled
                    className="flex items-center justify-center gap-2 flex-1 min-w-0 border border-gray-300 px-2 sm:px-4 py-1 sm:py-2 rounded-xl font-medium bg-gray-100 text-gray-400 cursor-not-allowed h-full text-xs sm:text-base"
                    aria-label={t("cod")}
                >
                    <RiTruckLine size={16} /> {t("cod")}
                </button>

                {/* Bank Transfer */}
                <button
                    onClick={() => !isDisable && onChange(PaymentMethod.BANK_TRANSFER)}
                    className={`flex items-center justify-center gap-2 flex-1 min-w-0 border px-2 sm:px-4 py-1 sm:py-2 rounded-xl font-medium transition shadow-sm h-full text-xs sm:text-base ${selected === PaymentMethod.BANK_TRANSFER
                        ? "bg-emerald-100 text-emerald-700 border-emerald-400"
                        : "bg-white text-gray-700 hover:bg-gray-100 border-gray-300"
                        } ${isDisable ? disableClass : ""}`}
                    aria-label={t("bank")}
                >
                    <RiBankCardLine size={16} /> {t("bank")}
                </button>

                {/* QRIS */}
                <button
                    onClick={() => !isDisable && onChange(PaymentMethod.QRIS)}
                    className={`flex items-center justify-center gap-2 flex-1 min-w-0 border px-2 sm:px-4 py-1 sm:py-2 rounded-xl font-medium transition shadow-sm h-full text-xs sm:text-base ${selected === PaymentMethod.QRIS
                        ? "bg-emerald-100 text-emerald-700 border-emerald-400"
                        : "bg-white text-gray-700 hover:bg-gray-100 border-gray-300"
                        } ${isDisable ? disableClass : ""}`}
                    aria-label={t("qris")}
                >
                    <RiQrCodeLine size={16} /> {t("qris")}
                </button>
            </div>
        </div>
    );
}

function NoteInput({
    value,
    onChange,
    isDisable
}: {
    value: string;
    onChange: (val: string) => void;
    isDisable?: boolean;
}) {
    const t = useTranslations("cartPayment");
    return (
        <div>
            <label className="font-semibold text-gray-700 mb-2 block">{t("noteLabel")}</label>
            <textarea
                placeholder={t("notePlaceholder")}
                value={value}
                onChange={(e) => !isDisable && onChange(e.target.value)}
                disabled={isDisable}
                className={`w-full p-2 sm:p-4 border rounded-xl text-xs sm:text-sm text-gray-700 placeholder-gray-500 shadow-sm resize-none transition ${isDisable
                    ? "bg-gray-100 opacity-50 cursor-not-allowed"
                    : "bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    }`}
                rows={2}
                aria-label={t("noteLabel")}
            />
        </div>
    );
}

function TotalPriceDisplay({
    initialTotalPrice,
    actualTotalPrice
}: {
    initialTotalPrice: number;
    actualTotalPrice: number;
}) {
    const t = useTranslations("cartPayment");
    return (
        <div className="p-3 sm:p-5 bg-white border border-gray-200 rounded-2xl shadow-sm w-full">
            {/* Original Price */}
            <div className="flex justify-between text-gray-600 mb-2 text-xs sm:text-sm">
                <span>{t("originalPrice")}</span>
                <span className="font-medium">
                    {formatCurrency(Number(initialTotalPrice))}
                </span>
            </div>

            {/* Discount */}
            <div className="flex justify-between text-red-500 mb-2 sm:mb-3 text-xs sm:text-sm">
                <span>{t("discount")}</span>
                <span className="font-medium">
                    -{formatCurrency(Math.max(0, Number(initialTotalPrice) - Number(actualTotalPrice)))}
                </span>
            </div>

            {/* Delivery Fee */}
            <div className="flex justify-between text-gray-600 mb-2 sm:mb-3 text-xs sm:text-sm">
                <span>{t("deliveryFee") || "Ongkir"}</span>
                <span className="font-medium text-emerald-600">
                    {t("free") || "Gratis"}
                </span>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center pt-2 sm:pt-3 border-t border-gray-200">
                <span className="text-base sm:text-lg font-semibold text-gray-800">{t("total")}</span>
                <span className="text-lg sm:text-2xl font-bold text-emerald-600">
                    {formatCurrency(Number(actualTotalPrice))}
                </span>
            </div>
        </div>
    );
}

function CheckoutButton({
    onClick = () => { },
    isPending,
    isDisable
}: CheckoutButtonProps & { isDisable?: boolean }) {
    const t = useTranslations("cartPayment");
    const disabled = isPending || isDisable;
    return (
        <button
            onClick={() => !disabled && onClick()}
            disabled={disabled}
            className={`w-full py-2 sm:py-3 rounded-xl transition-all shadow-md font-semibold text-xs sm:text-base ${disabled
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}
        >
            {isPending ? t("processing") : t("checkout")}
        </button>
    );
}
