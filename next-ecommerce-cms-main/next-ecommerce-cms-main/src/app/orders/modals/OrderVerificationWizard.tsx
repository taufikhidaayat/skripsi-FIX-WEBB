"use client";

import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import Image from "next/image";
import {
    FaSpinner, FaCheckCircle, FaClock, FaClipboardCheck,
    FaShippingFast, FaTruck, FaStore, FaExclamationTriangle,
    FaExclamationCircle, FaBoxOpen, FaBan, FaCloudUploadAlt, FaTimes,
    FaUser, FaPhoneAlt, FaMapMarkerAlt, FaStickyNote, FaRoute
} from "react-icons/fa";

import { OrderStatus } from "@/enum/orderStatus";
import { PaymentStatus } from "@/enum/paymentStatus";
import { Order } from "@/types/order/order";
import { Payment } from "@/types/order/payment";
import { DEFAULT_IMAGE_URL } from "@/lib/constant";

import {
    useOrderById,
    useItemsOrderById,
    useVerifyPayment,
    useRejectPayment,
    useMarkAsProcessing,
    useMarkAsReadyForPickup,
    useMarkAsOnDelivery,
    useMarkAsDelivered,
    useMarkAsDoneOrder,
    useCancelOrder,
} from "@/satelite/services/orderService";

import { useStoreSettings } from "@/satelite/services/storeSettingsService";
import AgreementCheckbox from "@/components/ui/forms/AgreementCheckbox";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import ItemOrderView from "@/components/card/ItemOrderView";
import PopupImage from "@/components/ui/modal/PopupImage";
import Button from "@/components/ui/button/Button";
import { formatPaymentMethod } from "@/utils/formatPaymentMethod";
import { formatPaymentStatus } from "@/utils/formatPaymentStatus";

// ─── Types ───────────────────────────────────────────────────────────────────

type WizardStep =
    | "awaiting_payment"
    | "verify_payment"
    | "processing"
    | "ready_for_pickup"
    | "on_delivery"
    | "delivery_completion"
    | "finalization"
    | "completed";

type OrderVerificationWizardProps = {
    isOpen: boolean;
    orderId: string | undefined;
    initialPaymentStatus: PaymentStatus;
    initialOrderStatus: OrderStatus;
    initialOrderType: string;
    onClose: () => void;
    onDone: () => void;
};

// ─── Helper: determine wizard step from order state ──────────────────────────

function getWizardStep(
    paymentStatus: PaymentStatus,
    orderStatus: OrderStatus,
    orderType: string
): WizardStep {
    if (paymentStatus === PaymentStatus.UNPAID) return "awaiting_payment";
    if (paymentStatus === PaymentStatus.PENDING) return "verify_payment";

    if (paymentStatus === PaymentStatus.CONFIRMED || paymentStatus === (PaymentStatus as Record<string, string>).PAID) {
        if (orderStatus === OrderStatus.PAID) return "processing";
        if (orderStatus === OrderStatus.PROCESSING) {
            if (orderType === "PICKUP") return "ready_for_pickup";
            if (orderType === "DELIVERY") return "on_delivery";
            return "processing";
        }
        if (orderStatus === OrderStatus.ON_DELIVERY) return "delivery_completion"; // confirm delivery with proof photo
        if (orderStatus === OrderStatus.READY_FOR_PICKUP || orderStatus === OrderStatus.SHIPPED) return "finalization";
        if (orderStatus === OrderStatus.COMPLETED || orderStatus === OrderStatus.DELIVERED) return "completed";
    }

    return "awaiting_payment";
}

function getStepIndex(step: WizardStep, orderType: string): number {
    const map: Record<string, number> = {
        awaiting_payment: 0,
        verify_payment: 1,
        processing: 2,
        ready_for_pickup: 3,
        on_delivery: 3,
        delivery_completion: 4,
        finalization: orderType === "PICKUP" ? 3 : 4,
        completed: orderType === "DELIVERY" ? 5 : 4,
    };
    return map[step] ?? 0;
}

// ─── Stepper steps definition ────────────────────────────────────────────────

function getStepperSteps(orderType: string) {
    const base = [
        { label: "Menunggu Pembayaran", icon: <FaClock /> },
        { label: "Verifikasi Pembayaran", icon: <FaClipboardCheck /> },
        { label: "Diproses", icon: <FaShippingFast /> },
    ];

    if (orderType === "DELIVERY") {
        base.push({ label: "Dikirim", icon: <FaTruck /> });
        base.push({ label: "Konfirmasi Pengiriman", icon: <FaBoxOpen /> });
        base.push({ label: "Selesai", icon: <FaCheckCircle /> });
    } else if (orderType === "PICKUP") {
        base.push({ label: "Siap Diambil", icon: <FaStore /> });
        base.push({ label: "Selesai", icon: <FaCheckCircle /> });
    } else {
        base.push({ label: "Selesai", icon: <FaCheckCircle /> });
    }

    return base;
}

// ─── Google Maps Logo (pin warna-warni resmi) ───────────────────────────────

function GoogleMapsLogo({ size = 18 }: { size?: number }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            height={size}
            width={(size * 92.3) / 132.3}
            viewBox="0 0 92.3 132.3"
            aria-hidden="true"
            className="shrink-0"
        >
            <path fill="#1a73e8" d="M60.2 2.2C55.8.8 51 0 46.1 0 32 0 19.3 6.4 10.8 16.5l21.8 18.3L60.2 2.2z" />
            <path fill="#ea4335" d="M10.8 16.5C4.1 24.5 0 34.9 0 46.1c0 8.7 1.7 15.7 4.6 22l27.9-33.3-21.7-18.3z" />
            <path fill="#4285f4" d="M46.2 28.5c9.8 0 17.7 7.9 17.7 17.7 0 4.3-1.6 8.3-4.2 11.4 0 0 13.9-16.6 27.5-32.7-5.6-10.8-15.3-19-27-22.7L32.4 34.8c3.3-3.8 8.1-6.3 13.8-6.3" />
            <path fill="#fbbc04" d="M46.2 63.8c-9.8 0-17.7-7.9-17.7-17.7 0-4.3 1.5-8.3 4.1-11.3L4.6 68.1c4.8 10.6 12.8 19.2 21 29.9l34.8-41.3c-3.3 4.3-8.5 7.1-14.2 7.1" />
            <path fill="#34a853" d="M59.1 109.2c15.4-24.1 33.3-35 33.3-63 0-7.7-1.9-14.9-5.2-21.3L25.6 98c2.6 3.4 5.3 7.3 7.9 11.3 9.4 14.5 6.8 23.1 12.8 23.1s3.4-8.7 12.8-23.2" />
        </svg>
    );
}

// ─── Success Celebration Component ───────────────────────────────────────────

function SuccessCelebration({ message, onContinue }: { message: string; onContinue: () => void }) {
    const [show, setShow] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setShow(true));
        const timer = setTimeout(onContinue, 1600);
        return () => clearTimeout(timer);
    }, [onContinue]);

    return (
        <div className={`flex flex-col items-center justify-center py-14 transition-all duration-600 ${show ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}>
            {/* Clean checkmark circle with subtle ring */}
            <div className="relative">
                <div className={`absolute -inset-3 rounded-full bg-green-100 transition-all duration-700 ${show ? "opacity-100 scale-100" : "opacity-0 scale-50"}`} />
                <div className={`relative w-20 h-20 rounded-full bg-green-500 flex items-center justify-center shadow-lg transition-all duration-500 delay-200 ${show ? "scale-100" : "scale-0"}`}>
                    <FaCheckCircle className="text-white text-3xl" />
                </div>
            </div>

            <p className={`mt-6 text-lg font-semibold text-gray-800 transition-all duration-500 delay-300 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
                {message}
            </p>
            <p className={`text-sm text-gray-400 mt-1.5 transition-all duration-500 delay-400 ${show ? "opacity-100" : "opacity-0"}`}>
                Melanjutkan ke tahap berikutnya...
            </p>

            {/* Subtle progress bar */}
            <div className="w-32 h-1 bg-gray-100 rounded-full mt-5 overflow-hidden">
                <div className={`h-full bg-green-500 rounded-full transition-all duration-[1400ms] ease-linear ${show ? "w-full" : "w-0"}`} />
            </div>
        </div>
    );
}

// ─── Final Completed Component ───────────────────────────────────────────────

function FinalCompleted({ onClose }: { onClose: () => void }) {
    const [show, setShow] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setShow(true));
    }, []);

    return (
        <div className={`flex flex-col items-center justify-center py-14 transition-all duration-700 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
            {/* Clean success icon */}
            <div className="relative mb-5">
                <div className={`absolute -inset-3 rounded-full bg-green-50 transition-all duration-700 ${show ? "opacity-100 scale-100" : "opacity-0 scale-50"}`} />
                <div className={`relative w-24 h-24 rounded-full bg-green-500 flex items-center justify-center shadow-lg transition-all duration-500 delay-200 ${show ? "scale-100" : "scale-0"}`}>
                    <FaCheckCircle className="text-white text-4xl" />
                </div>
            </div>

            <h3 className={`text-xl font-bold text-gray-800 transition-all duration-500 delay-300 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
                Pesanan Selesai!
            </h3>
            <p className={`text-gray-500 mt-2 text-center max-w-sm text-sm transition-all duration-500 delay-400 ${show ? "opacity-100" : "opacity-0"}`}>
                Semua proses verifikasi telah berhasil diselesaikan.
            </p>

            <Button
                onClick={onClose}
                variant="primary"
                className={`mt-8 w-full max-w-xs transition-all duration-500 delay-500 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
            >
                Tutup
            </Button>
        </div>
    );
}

// ─── Animated Stepper ────────────────────────────────────────────────────────

function AnimatedStepper({ steps, currentIndex }: { steps: { label: string; icon: React.ReactNode }[]; currentIndex: number }) {
    return (
        <div className="flex items-center w-full max-w-4xl mx-auto px-4 py-6">
            {steps.map((step, index) => {
                const isLast = index === steps.length - 1;
                const isPassed = index < currentIndex;
                const isCurrent = index === currentIndex;

                let circleStyle = "bg-gray-100 border-gray-300 text-gray-400 scale-90";
                let textStyle = "text-gray-400";
                let lineStyle = "border-gray-300";

                if (isPassed) {
                    circleStyle = "bg-gradient-to-br from-blue-400 to-blue-600 border-blue-500 text-white scale-100 shadow-md shadow-blue-200";
                    textStyle = "text-blue-700 font-semibold";
                    lineStyle = "border-blue-400";
                } else if (isCurrent) {
                    circleStyle = "bg-gradient-to-br from-blue-500 to-indigo-600 border-blue-600 text-white scale-110 shadow-lg shadow-blue-300 ring-4 ring-blue-100";
                    textStyle = "text-blue-800 font-bold";
                }

                return (
                    <React.Fragment key={index}>
                        <div className="flex flex-col items-center min-w-0">
                            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-700 ease-out ${circleStyle}`}>
                                {isPassed ? <FaCheckCircle className="text-sm" /> : step.icon}
                            </div>
                            <p className={`mt-2 text-xs transition-all duration-500 ${textStyle} text-center leading-tight max-w-[80px]`}>
                                {step.label}
                            </p>
                        </div>
                        {!isLast && (
                            <div className="flex-1 flex items-center mx-1">
                                <div className="relative h-1 w-full mt-[-22px]">
                                    <div className="absolute inset-0 border-t-2 border-dashed border-gray-200" />
                                    <div
                                        className={`absolute inset-y-0 left-0 border-t-2 border-solid transition-all duration-700 ease-out ${isPassed ? "w-full " + lineStyle : "w-0 border-transparent"}`}
                                    />
                                </div>
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}

// ─── Wizard Footer ───────────────────────────────────────────────────────

function WizardFooter({
    currentStep, deliveryFile,
    isMutating, isVerifying, isRejecting, isProcessing, isReadying,
    isSending, isDelivering, isCompleting, isCancelling,
    onClose, onVerify, onReject, onProcess, onReadyForPickup,
    onDelivery, onDelivered, onDone, onCancel,
}: {
    currentStep: WizardStep;
    deliveryFile: File | null;
    isMutating: boolean;
    isVerifying: boolean; isRejecting: boolean; isProcessing: boolean;
    isReadying: boolean; isSending: boolean; isDelivering: boolean;
    isCompleting: boolean; isCancelling: boolean;
    onClose: () => void; onVerify: () => void; onReject: () => void;
    onProcess: () => void; onReadyForPickup: () => void;
    onDelivery: () => void; onDelivered: () => void;
    onDone: () => void; onCancel: () => void;
}) {
    // Verify payment: buttons (reject, verify) - no cancel because payment is in progress
    if (currentStep === "verify_payment") {
        return (
            <div className="my-4 px-1 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                    <Button onClick={onReject} loading={isRejecting} disabled={isMutating} variant="danger" className="w-full">
                        Tolak
                    </Button>
                    <Button onClick={onVerify} loading={isVerifying} disabled={isMutating} variant="primary" className="w-full">
                        Verifikasi
                    </Button>
                </div>
            </div>
        );
    }

    // All other steps: primary action (cancel only available on awaiting_payment)
    const renderButton = () => {
        switch (currentStep) {
            case "awaiting_payment":
                return (
                    <div className="space-y-3">
                        <Button onClick={onClose} variant="secondary" className="w-full">
                            Tutup
                        </Button>
                        <Button onClick={onCancel} loading={isCancelling} disabled={isMutating} variant="danger" className="w-full opacity-80"
                            icon={isCancelling ? <FaSpinner className="animate-spin" /> : <FaBan />}
                        >
                            Batalkan Pesanan
                        </Button>
                    </div>
                );
            case "processing":
                return (
                    <Button onClick={onProcess} loading={isProcessing} disabled={isMutating} variant="primary" className="w-full">
                        Proses Pesanan
                    </Button>
                );
            case "ready_for_pickup":
                return (
                    <Button onClick={onReadyForPickup} loading={isReadying} disabled={isMutating} variant="primary" className="w-full">
                        Tandai Siap Diambil
                    </Button>
                );
            case "on_delivery":
                return (
                    <Button onClick={onDelivery} loading={isSending} disabled={isMutating} variant="primary" className="w-full">
                        Kirim Pesanan
                    </Button>
                );
            case "delivery_completion":
                return (
                    <Button onClick={onDelivered} loading={isDelivering} disabled={isMutating || !deliveryFile} variant="primary" className="w-full">
                        Konfirmasi Terkirim
                    </Button>
                );
            case "finalization":
                return (
                    <Button onClick={onDone} loading={isCompleting} disabled={isMutating} variant="primary" className="w-full">
                        Selesaikan Pesanan
                    </Button>
                );
            default:
                return null;
        }
    };

    return (
        <div className="my-4 px-1">
            {renderButton()}
        </div>
    );
}

// ─── Main Wizard Component ───────────────────────────────────────────────────

export default function OrderVerificationWizard({
    isOpen,
    orderId,
    initialPaymentStatus,
    initialOrderStatus,
    initialOrderType,
    onClose,
    onDone,
}: OrderVerificationWizardProps) {
    // Current wizard step state
    const [currentStep, setCurrentStep] = useState<WizardStep>("awaiting_payment");
    const [orderType, setOrderType] = useState(initialOrderType);
    const [statusAgreement, setStatusAgreement] = useState(false);
    const [isPopupVisible, setPopupVisible] = useState(false);
    const [showCelebration, setShowCelebration] = useState(false);
    const [celebrationMessage, setCelebrationMessage] = useState("");
    const [slideDirection, setSlideDirection] = useState<"left" | "right">("left");
    const [isAnimating, setIsAnimating] = useState(false);
    const [contentVisible, setContentVisible] = useState(true);

    // Delivery completion specific
    const [deliveryFile, setDeliveryFile] = useState<File | null>(null);

    // Portal mount guard (replaces ModalBox's internal mount handling).
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    // Hooks for data fetching
    const { data: orderData, isPending: isOrderLoading, isError: isOrderError, refetch: refetchOrder } = useOrderById(orderId);
    const { data: itemsData, isPending: isItemsLoading, refetch: refetchItems } = useItemsOrderById(orderId);
    const { data: storeSettingsData } = useStoreSettings();

    // Hooks for mutations
    const { mutate: verifyPayment, isPending: isVerifying } = useVerifyPayment();
    const { mutate: rejectPayment, isPending: isRejecting } = useRejectPayment();
    const { mutate: markProcessing, isPending: isProcessing } = useMarkAsProcessing();
    const { mutate: markReadyForPickup, isPending: isReadying } = useMarkAsReadyForPickup();
    const { mutate: markOnDelivery, isPending: isSending } = useMarkAsOnDelivery();
    const { mutate: markDelivered, isPending: isDelivering } = useMarkAsDelivered();
    const { mutate: markDone, isPending: isCompleting } = useMarkAsDoneOrder();
    const { mutate: cancelOrderMutate, isPending: isCancelling } = useCancelOrder();

    const isMutating = isVerifying || isRejecting || isProcessing || isReadying || isSending || isDelivering || isCompleting || isCancelling;

    // Initialize step on open
    useEffect(() => {
        if (isOpen) {
            const step = getWizardStep(initialPaymentStatus, initialOrderStatus, initialOrderType);
            setCurrentStep(step);
            setOrderType(initialOrderType);
            setShowCelebration(false);
            setContentVisible(true);
            setIsAnimating(false);
            // The wizard stays mounted, so opening it again won't auto-refetch the
            // cached order detail. Force a fresh fetch so a status that changed
            // server-side (e.g. customer just paid) shows without a manual refresh.
            refetchOrder();
            refetchItems();
        }
    }, [isOpen, initialPaymentStatus, initialOrderStatus, initialOrderType, refetchOrder, refetchItems]);

    // Transition to next step with animation
    const transitionToStep = useCallback((nextStep: WizardStep, message: string) => {
        setStatusAgreement(false);
        setContentVisible(false);
        setIsAnimating(true);

        setTimeout(() => {
            setCelebrationMessage(message);
            setShowCelebration(true);
            setSlideDirection("left");
        }, 400);
    }, []);

    const handleCelebrationDone = useCallback(() => {
        // Refetch order data to get latest state
        refetchOrder();
        refetchItems();
        onDone();

        // Determine next step from updated order data
        setTimeout(() => {
            setShowCelebration(false);

            if (orderData?.data) {
                const order = orderData.data.order;
                const payment = orderData.data.payment;
                if (order && payment) {
                    const newOrderType = order.orderType || orderType;
                    setOrderType(newOrderType);
                    const nextStep = getWizardStep(
                        payment.paymentStatus as PaymentStatus,
                        order.orderStatus as OrderStatus,
                        newOrderType
                    );
                    setCurrentStep(nextStep);
                }
            }

            // Show content with slide-in animation
            setTimeout(() => {
                setContentVisible(true);
                setIsAnimating(false);
            }, 100);
        }, 200);
    }, [refetchOrder, refetchItems, onDone, orderData, orderType]);

    // Keep the step in sync with the actual fetched order whenever data arrives
    // (initial load, open-refetch, or window-focus refetch) and we're not mid
    // animation. The initial* props only seed the step for instant display before
    // the fresh fetch resolves — once real data is in, it always wins.
    useEffect(() => {
        if (isOpen && orderData?.data && !showCelebration && !isAnimating) {
            const order = orderData.data.order;
            const payment = orderData.data.payment;
            if (order && payment) {
                const newOrderType = order.orderType || orderType;
                setOrderType(newOrderType);
                const newStep = getWizardStep(
                    payment.paymentStatus as PaymentStatus,
                    order.orderStatus as OrderStatus,
                    newOrderType
                );
                setCurrentStep(newStep);
            }
        }
    }, [orderData, isOpen, showCelebration, isAnimating, orderType]);

    const handleClose = () => {
        setStatusAgreement(false);
        setDeliveryFile(null);
        setShowCelebration(false);
        setContentVisible(true);
        setIsAnimating(false);
        onClose();
    };

    // ─── Action Handlers ─────────────────────────────────────────────────────

    const checkAgreement = (): boolean => {
        if (!statusAgreement) {
            toast.error("Centang checkbox persetujuan terlebih dahulu.");
            return false;
        }
        return true;
    };

    const handleVerify = () => {
        if (!checkAgreement()) return;
        const updatedPayment: Payment = {
            id: orderData?.data.payment?.id,
            paymentStatus: PaymentStatus.CONFIRMED,
        };
        verifyPayment(updatedPayment, {
            onSuccess: () => {
                toast.success("Pembayaran berhasil diverifikasi!");
                transitionToStep("processing", "Pembayaran Terverifikasi!");
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError && error.response?.data?.message) {
                    toast.error("Gagal verifikasi: " + error.response.data.message);
                } else {
                    toast.error("Gagal verifikasi pembayaran.");
                }
                setStatusAgreement(false);
            },
        });
    };

    const handleReject = () => {
        if (!checkAgreement()) return;
        const updatedPayment: Payment = {
            id: orderData?.data.payment?.id,
            paymentStatus: PaymentStatus.CANCELLED,
        };
        rejectPayment(updatedPayment, {
            onSuccess: () => {
                toast.success("Pembayaran berhasil ditolak.");
                onDone();
                handleClose();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError && error.response?.data?.message) {
                    toast.error("Gagal menolak: " + error.response.data.message);
                } else {
                    toast.error("Gagal menolak pembayaran.");
                }
                setStatusAgreement(false);
            },
        });
    };

    const handleMarkProcessing = () => {
        if (!checkAgreement()) return;
        const updatedOrder: Order = { id: orderId, orderStatus: OrderStatus.PROCESSING };
        markProcessing(updatedOrder, {
            onSuccess: () => {
                toast.success("Pesanan sedang diproses!");
                const nextStep = orderType === "PICKUP" ? "ready_for_pickup" : "on_delivery";
                const msg = "Pesanan Sedang Diproses!";
                transitionToStep(nextStep, msg);
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError && error.response?.data?.message) {
                    toast.error("Gagal: " + error.response.data.message);
                } else {
                    toast.error("Gagal memproses pesanan.");
                }
                setStatusAgreement(false);
            },
        });
    };

    const handleMarkReadyForPickup = () => {
        if (!checkAgreement()) return;
        const updatedOrder: Order = { id: orderId, orderStatus: OrderStatus.READY_FOR_PICKUP };
        markReadyForPickup(updatedOrder, {
            onSuccess: () => {
                toast.success("Pesanan siap diambil!");
                transitionToStep("finalization", "Pesanan Siap Diambil!");
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError && error.response?.data?.message) {
                    toast.error("Gagal: " + error.response.data.message);
                } else {
                    toast.error("Gagal update pesanan.");
                }
                setStatusAgreement(false);
            },
        });
    };

    const handleMarkOnDelivery = () => {
        if (!checkAgreement()) return;
        const updatedOrder: Order = { id: orderId, orderStatus: OrderStatus.ON_DELIVERY };
        markOnDelivery(updatedOrder, {
            onSuccess: () => {
                toast.success("Pesanan sedang dikirim!");
                transitionToStep("delivery_completion", "Pesanan Dalam Pengiriman!");
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError && error.response?.data?.message) {
                    toast.error("Gagal: " + error.response.data.message);
                } else {
                    toast.error("Gagal update pesanan.");
                }
                setStatusAgreement(false);
            },
        });
    };

    const handleMarkDelivered = () => {
        if (!checkAgreement()) return;
        const formData = new FormData();
        if (deliveryFile) formData.append("file", deliveryFile);
        markDelivered(
            { orderId: orderId!, formData },
            {
                onSuccess: () => {
                    toast.success("Pesanan berhasil dikirim!");
                    setCurrentStep("completed");
                    setContentVisible(true);
                    setDeliveryFile(null);
                    setStatusAgreement(false);
                    onDone();
                },
                onError: (error: unknown) => {
                    if (error instanceof AxiosError && error.response?.data?.message) {
                        toast.error("Gagal: " + error.response.data.message);
                    } else {
                        toast.error("Gagal konfirmasi pengiriman.");
                    }
                    setStatusAgreement(false);
                },
            }
        );
    };

    const handleMarkDone = () => {
        if (!checkAgreement()) return;
        const updatedOrder: Order = { id: orderId, orderStatus: OrderStatus.COMPLETED };
        markDone(updatedOrder, {
            onSuccess: () => {
                toast.success("Pesanan selesai!");
                setCurrentStep("completed");
                setContentVisible(true);
                setStatusAgreement(false);
                onDone();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError && error.response?.data?.message) {
                    toast.error("Gagal: " + error.response.data.message);
                } else {
                    toast.error("Gagal menyelesaikan pesanan.");
                }
                setStatusAgreement(false);
            },
        });
    };

    const handleCancelOrder = () => {
        if (!checkAgreement()) return;
        const updatedOrder: Order = { id: orderId, orderStatus: OrderStatus.CANCELLED };
        cancelOrderMutate(updatedOrder, {
            onSuccess: () => {
                toast.success("Pesanan berhasil dibatalkan.");
                onDone();
                handleClose();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError && error.response?.data?.message) {
                    toast.error("Gagal membatalkan: " + error.response.data.message);
                } else {
                    toast.error("Gagal membatalkan pesanan.");
                }
                setStatusAgreement(false);
            },
        });
    };

    // ─── Render ──────────────────────────────────────────────────────────────

    if (!isOpen) return null;

    const stepperSteps = getStepperSteps(orderType);
    const stepIndex = getStepIndex(currentStep, orderType);

    const getStepTitle = (): string => {
        const titles: Record<WizardStep, string> = {
            awaiting_payment: "Menunggu Pembayaran",
            verify_payment: "Verifikasi Pembayaran",
            processing: "Proses Pesanan",
            ready_for_pickup: "Siap Diambil",
            on_delivery: "Kirim Pesanan",
            delivery_completion: "Konfirmasi Pengiriman",
            finalization: "Selesaikan Pesanan",
            completed: "Pesanan Selesai",
        };
        return titles[currentStep];
    };

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-3xl flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:h-[88vh] overflow-hidden">
                {/* Header */}
                <div className="relative flex flex-col items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{getStepTitle()}</h3>
                    {orderData?.data?.order?.orderId && (
                        <span className="mt-0.5 text-xs font-normal text-gray-400">
                            Order: {orderData.data.order.orderId}
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                {/* Animated Stepper */}
                <AnimatedStepper steps={stepperSteps} currentIndex={stepIndex} />

                {/* Loading state */}
                {(isOrderLoading || isItemsLoading) && !showCelebration ? (
                    <StateIndicator isLoading={true} isError={false} className="my-12" />
                ) : isOrderError ? (
                    <div className="flex flex-col items-center py-12 text-red-500">
                        <FaExclamationTriangle className="text-4xl mb-3" />
                        <p>Gagal memuat data pesanan.</p>
                    </div>
                ) : showCelebration ? (
                    /* Celebration animation between steps */
                    <SuccessCelebration message={celebrationMessage} onContinue={handleCelebrationDone} />
                ) : currentStep === "completed" ? (
                    /* Final completion screen */
                    <FinalCompleted onClose={handleClose} />
                ) : (
                    /* Step content with slide animation */
                    <div
                        className={`transition-all duration-500 ease-out ${
                            contentVisible
                                ? "opacity-100 translate-x-0"
                                : slideDirection === "left"
                                    ? "opacity-0 -translate-x-8"
                                    : "opacity-0 translate-x-8"
                        }`}
                    >
                        {/* ── STEP: Awaiting Payment ── */}
                        {currentStep === "awaiting_payment" && (
                            <div className="space-y-4 mx-4">
                                <div className="flex justify-center items-center py-8">
                                    <div className="w-full bg-white shadow-lg rounded-lg p-6 flex flex-col items-center justify-center border border-gray-200">
                                        <FaExclamationCircle className="text-gray-400 mb-4 text-4xl" />
                                        <p className="text-gray-600 text-lg font-semibold text-center">
                                            Belum ada informasi pembayaran
                                        </p>
                                        <p className="text-gray-500 text-sm font-bold text-center mt-2 italic">
                                            Customer belum melakukan pembayaran untuk pesanan ini.
                                        </p>
                                    </div>
                                </div>
                                <AgreementCheckbox
                                    status={statusAgreement}
                                    onStatusChange={setStatusAgreement}
                                    message="Saya memahami bahwa pesanan ini belum dibayar dan setuju untuk mengambil tindakan yang dipilih."
                                />
                            </div>
                        )}

                        {/* ── STEP: Verify Payment ── */}
                        {currentStep === "verify_payment" && orderData?.data?.payment && (
                            <div className="mt-4 space-y-5 mx-4">
                                {/* Info Pembayaran */}
                                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Informasi Pembayaran</h3>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="bg-white rounded-lg p-3 border border-gray-100">
                                            <p className="text-xs text-gray-400 mb-1">Metode</p>
                                            <p className="font-semibold text-gray-800 text-sm">{formatPaymentMethod(orderData.data.order.paymentMethod)}</p>
                                        </div>
                                        <div className="bg-white rounded-lg p-3 border border-gray-100">
                                            <p className="text-xs text-gray-400 mb-1">Total Harga</p>
                                            <p className="font-bold text-blue-600 text-sm">
                                                Rp {orderData.data.order.totalPrice
                                                    ? parseInt(orderData.data.order.totalPrice).toLocaleString("id-ID")
                                                    : "0"}
                                            </p>
                                        </div>
                                        <div className="bg-white rounded-lg p-3 border border-gray-100">
                                            <p className="text-xs text-gray-400 mb-1">Status</p>
                                            <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                                                {formatPaymentStatus(orderData.data.payment.paymentStatus)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Bukti Pembayaran - Redesigned */}
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Bukti Pembayaran</h3>
                                    <div className="relative group rounded-xl overflow-hidden border-2 border-gray-200 bg-white cursor-pointer hover:border-blue-300 transition-all duration-300"
                                        onClick={() => setPopupVisible(true)}
                                    >
                                        <div className="flex items-center justify-center p-3">
                                            <Image
                                                src={orderData.data.payment.paymentProof || DEFAULT_IMAGE_URL}
                                                alt="Bukti Pembayaran"
                                                width={400}
                                                height={300}
                                                className="object-contain max-h-52 rounded-lg"
                                            />
                                        </div>
                                        {/* Overlay on hover */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                                            <span className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm text-blue-600 font-semibold px-5 py-2.5 rounded-full shadow-lg text-sm">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                                </svg>
                                                Klik untuk Perbesar
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {isPopupVisible && (
                                    <PopupImage
                                        visible={isPopupVisible}
                                        onClose={() => setPopupVisible(false)}
                                        imageUrl={orderData.data.payment.paymentProof || DEFAULT_IMAGE_URL}
                                        alt="Bukti Pembayaran"
                                        width={600}
                                        height={600}
                                    />
                                )}

                                <AgreementCheckbox
                                    status={statusAgreement}
                                    onStatusChange={setStatusAgreement}
                                    message="Saya telah memeriksa bukti pembayaran dan setuju untuk memverifikasi atau menolak pembayaran ini."
                                />
                            </div>
                        )}

                        {/* ── STEP: Processing ── */}
                        {currentStep === "processing" && (
                            <div className="mt-4 space-y-4 mx-4">
                                <header>
                                    <h3 className="text-lg font-semibold text-gray-800">Item Pesanan</h3>
                                    <p className="text-sm text-gray-500 mt-1">Periksa item pesanan sebelum memproses</p>
                                </header>
                                {itemsData?.data?.items && (
                                    <ItemOrderView itemsOrder={itemsData.data.items} showLess={true} />
                                )}
                                <AgreementCheckbox
                                    status={statusAgreement}
                                    onStatusChange={setStatusAgreement}
                                    message="Saya telah memeriksa item pesanan dan setuju untuk memproses pesanan ini."
                                />
                            </div>
                        )}

                        {/* ── STEP: Ready for Pickup ── */}
                        {currentStep === "ready_for_pickup" && (
                            <div className="mt-4 space-y-4 mx-4">
                                <header>
                                    <h3 className="text-lg font-semibold text-gray-800">Tandai Siap Diambil</h3>
                                    <p className="text-sm text-gray-500 mt-1">Pesanan akan ditandai siap untuk diambil oleh customer</p>
                                </header>
                                {itemsData?.data?.items && (
                                    <ItemOrderView itemsOrder={itemsData.data.items} showLess={true} />
                                )}
                                <AgreementCheckbox
                                    status={statusAgreement}
                                    onStatusChange={setStatusAgreement}
                                    message="Saya telah memeriksa item dan setuju untuk menandai pesanan ini siap diambil oleh customer."
                                />
                            </div>
                        )}

                        {/* ── STEP: On Delivery ── */}
                        {currentStep === "on_delivery" && (
                            <div className="mt-4 space-y-4 mx-4">
                                <header>
                                    <h3 className="text-lg font-semibold text-gray-800">Kirim Pesanan</h3>
                                    <p className="text-sm text-gray-500 mt-1">Pesanan akan ditandai dalam pengiriman</p>
                                </header>
                                {itemsData?.data?.items && (
                                    <ItemOrderView itemsOrder={itemsData.data.items} showLess={true} />
                                )}
                                <AgreementCheckbox
                                    status={statusAgreement}
                                    onStatusChange={setStatusAgreement}
                                    message="Saya telah memeriksa item dan setuju untuk mengirimkan pesanan ini ke customer."
                                />
                            </div>
                        )}

                        {/* ── STEP: Delivery Completion ── */}
                        {currentStep === "delivery_completion" && (
                            <div className="mt-4 space-y-4 mx-4">
                                {/* Informasi pengiriman — biar admin gampang antar & hubungi pelanggan */}
                                {(() => {
                                    const dord = orderData?.data?.order;
                                    const recipient = orderData?.data?.user?.name;
                                    const lat = dord?.deliveryLatitude;
                                    const lng = dord?.deliveryLongitude;
                                    const mapsUrl =
                                        lat != null && lng != null
                                            ? (() => {
                                                  const dest = `${lat},${lng}`;
                                                  const sLat = storeSettingsData?.data?.storeLatitude;
                                                  const sLng = storeSettingsData?.data?.storeLongitude;
                                                  return sLat != null && sLng != null
                                                      ? `https://www.google.com/maps/dir/?api=1&origin=${sLat},${sLng}&destination=${dest}`
                                                      : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
                                              })()
                                            : null;

                                    return (
                                        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
                                            <h4 className="text-sm font-bold text-gray-800">Informasi Pengiriman</h4>

                                            <div className="space-y-2.5">
                                                <div className="flex items-start gap-3">
                                                    <FaUser className="mt-0.5 shrink-0 text-gray-400" size={13} />
                                                    <div className="min-w-0">
                                                        <p className="text-[11px] leading-none text-gray-400 mb-1">Penerima</p>
                                                        <p className="text-sm font-medium text-gray-800 break-words">{recipient || "-"}</p>
                                                    </div>
                                                </div>

                                                {dord?.deliveryPhone && (
                                                    <div className="flex items-start gap-3">
                                                        <FaPhoneAlt className="mt-0.5 shrink-0 text-gray-400" size={12} />
                                                        <div className="min-w-0">
                                                            <p className="text-[11px] leading-none text-gray-400 mb-1">Telepon / WhatsApp</p>
                                                            <a href={`tel:${dord.deliveryPhone}`} className="text-sm font-semibold text-indigo-600 hover:underline">
                                                                {dord.deliveryPhone}
                                                            </a>
                                                        </div>
                                                    </div>
                                                )}

                                                {dord?.deliveryAddress && (
                                                    <div className="flex items-start gap-3">
                                                        <FaMapMarkerAlt className="mt-0.5 shrink-0 text-gray-400" size={13} />
                                                        <div className="min-w-0">
                                                            <p className="text-[11px] leading-none text-gray-400 mb-1">Alamat</p>
                                                            <p className="text-sm text-gray-700 break-words">{dord.deliveryAddress}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {dord?.deliveryNotes && (
                                                    <div className="flex items-start gap-3">
                                                        <FaStickyNote className="mt-0.5 shrink-0 text-amber-400" size={12} />
                                                        <div className="min-w-0">
                                                            <p className="text-[11px] leading-none text-gray-400 mb-1">Catatan</p>
                                                            <p className="text-sm italic text-gray-600 break-words">{dord.deliveryNotes}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {dord?.deliveryDistance != null && (
                                                    <div className="flex items-start gap-3">
                                                        <FaRoute className="mt-0.5 shrink-0 text-gray-400" size={12} />
                                                        <div className="min-w-0">
                                                            <p className="text-[11px] leading-none text-gray-400 mb-1">Jarak dari toko</p>
                                                            <p className="text-sm text-gray-700">{dord.deliveryDistance} km</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {mapsUrl && (
                                                <a
                                                    href={mapsUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block w-full rounded-xl p-[1.5px] shadow-sm transition hover:shadow-md"
                                                    style={{
                                                        background:
                                                            "linear-gradient(to right, #4285F4, #EA4335, #FBBC05, #34A853)",
                                                    }}
                                                >
                                                    <span className="flex items-center justify-center gap-2.5 w-full rounded-[10px] bg-gray-50 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-blue-50 hover:text-blue-700">
                                                        <GoogleMapsLogo size={18} />
                                                        Buka Rute di Google Maps
                                                    </span>
                                                </a>
                                            )}
                                        </div>
                                    );
                                })()}

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                            Foto Bukti Pengiriman <span className="text-red-500">*</span>
                                        </label>
                                        <label
                                            className={`relative flex flex-col items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed px-4 py-6 cursor-pointer transition ${
                                                deliveryFile
                                                    ? "border-green-300 bg-green-50/60 hover:bg-green-50"
                                                    : "border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/40"
                                            }`}
                                        >
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setDeliveryFile(e.target.files?.[0] || null)}
                                                className="hidden"
                                            />
                                            {deliveryFile ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            setDeliveryFile(null);
                                                        }}
                                                        className="absolute top-2 right-2 z-10 flex items-center justify-center w-7 h-7 rounded-full bg-white text-red-500 shadow hover:bg-red-50 hover:text-red-700 transition"
                                                        aria-label="Hapus foto"
                                                    >
                                                        <FaTimes size={14} />
                                                    </button>
                                                    <Image
                                                        src={URL.createObjectURL(deliveryFile)}
                                                        alt="Bukti pengiriman"
                                                        width={160}
                                                        height={160}
                                                        unoptimized
                                                        onLoad={(e) => URL.revokeObjectURL((e.target as HTMLImageElement).src)}
                                                        className="h-40 w-auto max-w-full rounded-lg object-contain shadow-sm"
                                                    />
                                                    <span className="text-sm font-semibold text-gray-700 truncate max-w-[260px]">{deliveryFile.name}</span>
                                                    <span className="text-xs font-medium text-blue-600">Klik untuk ganti foto</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600">
                                                        <FaCloudUploadAlt size={20} />
                                                    </span>
                                                    <span className="text-sm font-semibold text-gray-600">Klik untuk pilih foto</span>
                                                    <span className="text-xs text-gray-400">Format PNG atau JPG</span>
                                                </>
                                            )}
                                        </label>
                                        {!deliveryFile && (
                                            <p className="mt-1.5 text-xs text-red-500">Wajib upload bukti pengiriman sebelum konfirmasi</p>
                                        )}
                                    </div>
                                </div>

                                <AgreementCheckbox
                                    status={statusAgreement}
                                    onStatusChange={setStatusAgreement}
                                    message="Saya setuju untuk mengonfirmasi pengiriman pesanan ini."
                                />
                            </div>
                        )}

                        {/* ── STEP: Finalization (PICKUP → Complete, or legacy) ── */}
                        {currentStep === "finalization" && (
                            <div className="mt-4 space-y-6 mx-4">
                                {orderData?.data?.payment && (
                                    <>
                                        <header>
                                            <h3 className="text-lg font-semibold text-gray-800">Informasi Pembayaran</h3>
                                        </header>
                                        <div className="grid gap-4 text-sm text-gray-600">
                                            <div className="flex justify-between">
                                                <span className="font-medium text-gray-800">Metode:</span>
                                                <span className="font-bold">{formatPaymentMethod(orderData.data.order.paymentMethod)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="font-medium text-gray-800">Total:</span>
                                                <span className="font-bold text-blue-600">
                                                    Rp {orderData.data.order.totalPrice
                                                        ? parseInt(orderData.data.order.totalPrice).toLocaleString("id-ID")
                                                        : "N/A"}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="font-medium text-gray-800">Status:</span>
                                                <span className="font-bold">{formatPaymentStatus(orderData.data.payment.paymentStatus)}</span>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {itemsData?.data?.items && (
                                    <div>
                                        <header>
                                            <h3 className="text-lg font-semibold text-gray-800">Item Pesanan</h3>
                                        </header>
                                        <ItemOrderView itemsOrder={itemsData.data.items} showLess={true} />
                                    </div>
                                )}

                                <AgreementCheckbox
                                    status={statusAgreement}
                                    onStatusChange={setStatusAgreement}
                                    message="Saya telah memverifikasi semua item dan setuju untuk menyelesaikan pesanan ini."
                                />
                            </div>
                        )}
                    </div>
                )}
                </div>

                {/* Footer - action buttons per step */}
                {!showCelebration && currentStep !== "completed" && !isOrderLoading && !isOrderError && (
                    <div className="border-t border-gray-100 bg-white px-4 py-2">
                        <WizardFooter
                            currentStep={currentStep}
                            deliveryFile={deliveryFile}
                            isMutating={isMutating}
                            isVerifying={isVerifying}
                            isRejecting={isRejecting}
                            isProcessing={isProcessing}
                            isReadying={isReadying}
                            isSending={isSending}
                            isDelivering={isDelivering}
                            isCompleting={isCompleting}
                            isCancelling={isCancelling}
                            onClose={handleClose}
                            onVerify={handleVerify}
                            onReject={handleReject}
                            onProcess={handleMarkProcessing}
                            onReadyForPickup={handleMarkReadyForPickup}
                            onDelivery={handleMarkOnDelivery}
                            onDelivered={handleMarkDelivered}
                            onDone={handleMarkDone}
                            onCancel={handleCancelOrder}
                        />
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
