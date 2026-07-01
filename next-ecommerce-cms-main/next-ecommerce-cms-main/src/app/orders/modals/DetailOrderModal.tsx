"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useOrderById } from "@/satelite/services/orderService";
import { useStoreSettings } from "@/satelite/services/storeSettingsService";
import { FaTimes, FaTruck, FaStore, FaBan, FaInfoCircle, FaUser, FaBoxOpen, FaReceipt, FaHistory } from "react-icons/fa";
import { formatDateAndTime } from "@/utils/formatDateAndTime";
import OrderFlow from "@/components/ui/layout/OrderFlow";
import { PaymentStatus } from "@/enum/paymentStatus";
import { OrderStatus } from "@/enum/orderStatus";
import { DEFAULT_IMAGE_URL } from "@/lib/constant";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatPaymentMethod } from "@/utils/formatPaymentMethod";
import PopupImage from "@/components/ui/modal/PopupImage";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import OrderItemView from "@/components/card/OrderItemView";
import { useTranslations } from "next-intl";

type DetailOrderModalProps = {
    orderId: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
};

/* ── Reusable bits ─────────────────────────────────────────── */

function SectionCard({
    icon,
    iconClass = "bg-blue-50 text-blue-600",
    title,
    children,
}: {
    icon: React.ReactNode;
    iconClass?: string;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2.5 mb-3">
                <span className={`flex items-center justify-center w-8 h-8 rounded-lg ${iconClass}`}>
                    {icon}
                </span>
                <h2 className="text-base font-bold text-gray-800">{title}</h2>
            </div>
            {children}
        </section>
    );
}

/**
 * Hitung node aktif pada OrderFlow (5 langkah) dari status pesanan sebenarnya.
 * Node: 0 Menunggu Pembayaran · 1 Verifikasi · 2 Diproses · 3 Dikirim/Siap Diambil · 4 Terkirim/Selesai
 */
function getFlowStep(o?: { orderStatus?: string; paymentStatus?: string }): number {
    if (!o) return 0;
    if (o.orderStatus === OrderStatus.CANCELLED) return 0;
    if (o.paymentStatus === PaymentStatus.UNPAID) return 0;
    if (o.paymentStatus === PaymentStatus.PENDING) return 1;
    switch (o.orderStatus) {
        case OrderStatus.PAID:
        case OrderStatus.PROCESSING:
            return 2;
        case OrderStatus.ON_DELIVERY:
        case OrderStatus.READY_FOR_PICKUP:
        case OrderStatus.SHIPPED:
            return 3;
        case OrderStatus.DELIVERED:
        case OrderStatus.COMPLETED:
            return 4;
        default:
            return 2;
    }
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-sm text-gray-500 shrink-0">{label}</span>
            <span className="text-sm font-medium text-gray-800 text-right">{children}</span>
        </div>
    );
}

export default function DetailOrderModal({
    orderId,
    isOpen,
    onClose,
}: DetailOrderModalProps) {
    const [mounted, setMounted] = useState(false);

    const [isPopupVisible, setPopupVisible] = useState(false);
    const [popupImageUrl, setPopupImageUrl] = useState<string>("");

    const { data: order, isPending, isError } = useOrderById(orderId);
    const { data: storeSettingsData } = useStoreSettings();
    const t = useTranslations("pages.orders");
    const tc = useTranslations("common");

    const orderStatusLabel: Record<string, string> = {
        PENDING: t("statusPending"),
        PAID: t("statusPaid"),
        PROCESSING: t("statusProcessing"),
        READY_FOR_PICKUP: t("statusReadyForPickup"),
        SHIPPED: t("statusShipped"),
        ON_DELIVERY: t("statusOnDelivery"),
        DELIVERED: t("statusDelivered"),
        COMPLETED: t("statusCompleted"),
        CANCELLED: t("statusCancelled"),
    };

    const paymentStatusLabel: Record<string, string> = {
        UNPAID: t("payStatusUnpaid"),
        PENDING: t("payStatusPending"),
        CONFIRMED: t("payStatusConfirmed"),
        FAILED: t("payStatusFailed"),
        CANCELLED: t("payStatusCancelled"),
        REJECTED: t("payStatusRejected"),
    };

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const handleClose = () => {
        onClose(false);
        setPopupVisible(false);
    };

    if (!mounted || !isOpen) return null;

    if (isError) return <ErrorComponent />;

    const o = order?.data?.order;

    return createPortal(
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-gray-900/40 backdrop-blur-[2px] z-40 transition-opacity"
                onClick={handleClose}
                aria-hidden="true"
            />

            {/* Drawer */}
            <div className="fixed inset-y-0 right-0 z-50 flex flex-col bg-gray-50 shadow-2xl w-full sm:w-[520px] md:w-[640px] lg:w-[720px]">
                {/* Header */}
                <div className="shrink-0 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">{t("detailTitle")}</h2>
                        <p className="text-xs text-gray-400">{t("orderInfoSub")}</p>
                    </div>
                    <button
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                        onClick={handleClose}
                        aria-label="Close Modal"
                    >
                        <FaTimes className="text-lg" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                    {isPending ? (
                        <StateIndicator isLoading={isPending} isError={isError} fillParent />
                    ) : (
                        <>
                            {/* Order Flow */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                <OrderFlow
                                    currentStep={getFlowStep(o)}
                                    orderType={o?.orderType}
                                    isCancelled={o?.orderStatus === OrderStatus.CANCELLED}
                                />
                            </div>

                            {/* Cancelled Banner */}
                            {o?.orderStatus === OrderStatus.CANCELLED && (
                                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl">
                                    <FaBan className="w-5 h-5 text-red-500 shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-red-700">{t("orderCancelled")}</p>
                                        <p className="text-xs text-red-600">
                                            {order?.data?.histories?.find(
                                                (h: { status: string; notes?: string }) => h.status === "CANCELLED"
                                            )?.notes || t("orderCancelledDefault")}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Order Information */}
                            <SectionCard icon={<FaInfoCircle size={15} />} title={t("orderInfo")}>
                                <div className="divide-y divide-gray-100">
                                    <InfoRow label={t("orderStatusLabel")}>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                            o?.orderStatus === OrderStatus.CANCELLED
                                                ? "bg-red-100 text-red-700"
                                                : o?.orderStatus === OrderStatus.COMPLETED
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-blue-100 text-blue-700"
                                        }`}>{(o?.orderStatus && orderStatusLabel[o.orderStatus]) || o?.orderStatus || tc("na")}</span>
                                    </InfoRow>
                                    <InfoRow label={t("paymentStatusLabel")}>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                            o?.paymentStatus === PaymentStatus.CANCELLED
                                                ? "bg-red-100 text-red-700"
                                                : o?.paymentStatus === PaymentStatus.CONFIRMED
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-700"
                                        }`}>{(o?.paymentStatus && paymentStatusLabel[o.paymentStatus]) || o?.paymentStatus || tc("na")}</span>
                                    </InfoRow>
                                    <InfoRow label={t("paymentMethodLabel")}>
                                        {formatPaymentMethod(o?.paymentMethod, tc("na"))}
                                    </InfoRow>
                                    <InfoRow label={t("orderTypeLabel")}>
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            o?.orderType === "DELIVERY"
                                                ? "bg-blue-100 text-blue-700"
                                                : "bg-amber-100 text-amber-700"
                                        }`}>
                                            {o?.orderType === "DELIVERY" ? (
                                                <><FaTruck size={10} /> Delivery</>
                                            ) : (
                                                <><FaStore size={10} /> Pickup</>
                                            )}
                                        </span>
                                    </InfoRow>
                                    <div className="flex items-center justify-between gap-4 pt-3 mt-1">
                                        <span className="text-sm font-semibold text-gray-700">{t("totalPriceLabel")}</span>
                                        <span className="text-lg font-extrabold text-green-700">
                                            {o?.totalPrice ? formatCurrency(parseInt(o.totalPrice)) : "N/A"}
                                        </span>
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Delivery Information */}
                            {o?.orderType === "DELIVERY" && (
                                <SectionCard
                                    icon={<FaTruck size={14} />}
                                    iconClass="bg-indigo-50 text-indigo-600"
                                    title={t("deliveryInfo")}
                                >
                                    <div className="divide-y divide-gray-100">
                                        {order?.data?.order?.deliveryPhone && (
                                            <InfoRow label={t("phoneLabel")}>{order.data.order.deliveryPhone}</InfoRow>
                                        )}
                                        {order?.data?.order?.deliveryAddress && (
                                            <div className="py-2.5">
                                                <span className="text-sm text-gray-500">{t("addressLabel")}</span>
                                                <p className="mt-1 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{order.data.order.deliveryAddress}</p>
                                            </div>
                                        )}
                                        {order?.data?.order?.deliveryNotes && (
                                            <div className="py-2.5">
                                                <span className="text-sm text-gray-500">{t("deliveryNotesLabel")}</span>
                                                <p className="mt-1 text-sm text-gray-700 bg-amber-50 p-3 rounded-lg italic">{order.data.order.deliveryNotes}</p>
                                            </div>
                                        )}
                                        {order?.data?.order?.deliveryLatitude != null && order?.data?.order?.deliveryLongitude != null && (
                                            <div className="py-2.5">
                                                <a
                                                    href={(() => {
                                                        const dest = `${order.data.order.deliveryLatitude},${order.data.order.deliveryLongitude}`;
                                                        const storeLat = storeSettingsData?.data?.storeLatitude;
                                                        const storeLng = storeSettingsData?.data?.storeLongitude;
                                                        return storeLat != null && storeLng != null
                                                            ? `https://www.google.com/maps/dir/?api=1&origin=${storeLat},${storeLng}&destination=${dest}`
                                                            : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
                                                    })()}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition shadow-sm"
                                                >
                                                    <FaTruck size={14} />
                                                    {t("openGoogleMaps")}
                                                </a>
                                            </div>
                                        )}
                                        {order?.data?.order?.deliveryDistance != null && (
                                            <InfoRow label={t("distanceToStore")}>{order.data.order.deliveryDistance} km</InfoRow>
                                        )}
                                        {order?.data?.order?.deliveryProofUrl && (
                                            <div className="py-2.5">
                                                <span className="text-sm text-gray-500">{t("deliveryProofLabel")}</span>
                                                <img
                                                    src={order.data.order.deliveryProofUrl}
                                                    alt="Delivery proof"
                                                    className="mt-2 max-w-xs rounded-xl border shadow-sm cursor-pointer hover:opacity-80"
                                                    onClick={() => {
                                                        setPopupImageUrl(order.data.order.deliveryProofUrl!);
                                                        setPopupVisible(true);
                                                    }}
                                                />
                                            </div>
                                        )}
                                        {order?.data?.order?.deliveredAt && (
                                            <InfoRow label={t("deliveredAtLabel")}>{formatDateAndTime(order.data.order.deliveredAt)}</InfoRow>
                                        )}
                                    </div>
                                </SectionCard>
                            )}

                            {/* User Information */}
                            <SectionCard
                                icon={<FaUser size={13} />}
                                iconClass="bg-emerald-50 text-emerald-600"
                                title={t("userInfo")}
                            >
                                {order?.data?.user ? (
                                    <div className="divide-y divide-gray-100">
                                        <InfoRow label={t("nameLabel")}>{order.data.user.name || tc("na")}</InfoRow>
                                        <InfoRow label={t("emailLabel")}>{order.data.user.email || tc("na")}</InfoRow>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500">{t("noUserData")}</p>
                                )}
                            </SectionCard>

                            {/* Items Information */}
                            <SectionCard
                                icon={<FaBoxOpen size={14} />}
                                iconClass="bg-amber-50 text-amber-600"
                                title={t("itemsTitle")}
                            >
                                {order?.data.items ? (
                                    <OrderItemView orderItems={order.data.items} showLess={true} />
                                ) : (
                                    <p className="text-sm text-gray-500">{t("noItems")}</p>
                                )}
                            </SectionCard>

                            {/* Payment Information */}
                            <SectionCard
                                icon={<FaReceipt size={14} />}
                                iconClass="bg-violet-50 text-violet-600"
                                title={t("paymentInfoTitle")}
                            >
                                {order?.data?.payment ? (
                                    <div className="divide-y divide-gray-100">
                                        <InfoRow label={t("paymentStatusLabel")}>
                                            {paymentStatusLabel[order.data.payment.paymentStatus] || order.data.payment.paymentStatus || tc("na")}
                                        </InfoRow>
                                        <InfoRow label={t("paymentProofLabel")}>
                                            {order.data.payment.paymentProof ? (
                                                <button
                                                    onClick={() => {
                                                        setPopupImageUrl(order.data.payment.paymentProof || DEFAULT_IMAGE_URL);
                                                        setPopupVisible(true);
                                                    }}
                                                    className="text-blue-600 underline hover:text-blue-800 cursor-pointer font-semibold transition-colors"
                                                    type="button"
                                                >
                                                    {t("viewProof")}
                                                </button>
                                            ) : "N/A"}
                                        </InfoRow>
                                        <InfoRow label={t("transactionIdLabel")}>
                                            {order.data.payment.transactionId || "N/A"}
                                        </InfoRow>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500">{t("noPaymentData")}</p>
                                )}
                                <PopupImage
                                    visible={isPopupVisible}
                                    onClose={() => setPopupVisible(false)}
                                    imageUrl={popupImageUrl || DEFAULT_IMAGE_URL}
                                    alt="Proof Image"
                                    width={600}
                                    height={600}
                                />
                            </SectionCard>

                            {/* Histories */}
                            <SectionCard
                                icon={<FaHistory size={13} />}
                                iconClass="bg-gray-100 text-gray-600"
                                title={t("historiesTitle")}
                            >
                                {(order?.data?.histories?.length ?? 0) > 0 ? (
                                    <div className="relative">
                                        {order?.data.histories.map((history: { id: string; status: string; notes?: string; changedAt: string }, index: number) => (
                                            <div key={history.id} className="flex items-start relative">
                                                <div className="flex flex-col items-center">
                                                    <div
                                                        className={`w-3 h-3 rounded-full ${
                                                            history.status === "CANCELLED"
                                                                ? "bg-red-500"
                                                                : index === order.data.histories.length - 1
                                                                    ? "bg-blue-500"
                                                                    : "bg-gray-300"
                                                        }`}
                                                    ></div>
                                                    {index !== order.data.histories.length - 1 && (
                                                        <div className="w-px bg-gray-300" style={{ height: "2rem" }}></div>
                                                    )}
                                                </div>
                                                <div className="ml-4 flex-1 pb-6 last:pb-0">
                                                    <div className="flex justify-between text-sm">
                                                        <span className={`font-medium ${history.status === "CANCELLED" ? "text-red-700" : "text-gray-800"}`}>
                                                            {orderStatusLabel[history.status] || history.status}
                                                        </span>
                                                        <span className="text-gray-500">{formatDateAndTime(history.changedAt)}</span>
                                                    </div>
                                                    {history.notes && (
                                                        <p className={`text-xs mt-0.5 ${history.status === "CANCELLED" ? "text-red-500 font-medium" : "text-gray-400 italic"}`}>
                                                            {history.notes}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500">{t("noHistory")}</p>
                                )}
                            </SectionCard>
                        </>
                    )}
                </div>
            </div>
        </>,
        document.body
    );
}
