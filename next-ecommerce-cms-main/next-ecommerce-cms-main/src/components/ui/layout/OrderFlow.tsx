"use client";

import React from "react";
import { FaCheckCircle, FaClipboardCheck, FaClock, FaExclamationTriangle, FaShippingFast, FaStore, FaTruck } from "react-icons/fa";
import { useTranslations } from "next-intl";

interface OrderFlowProps {
    currentStep: number;
    orderType?: string;
    isCancelled?: boolean;
}

export default function OrderFlow({ currentStep, orderType, isCancelled = false }: OrderFlowProps) {
    const t = useTranslations("pages.orders");

    const getSteps = () => {
        const baseSteps = [
            { label: t("flowAwaitingPayment"), icon: <FaClock /> },
            { label: t("flowVerifyPayment"), icon: <FaClipboardCheck /> },
            { label: t("flowProcessing"), icon: <FaShippingFast /> },
        ];

        if (orderType === "DELIVERY") {
            baseSteps.push({ label: t("flowOnDelivery"), icon: <FaTruck /> });
            baseSteps.push({
                label: isCancelled ? t("flowCancelled") : t("flowDelivered"),
                icon: isCancelled ? <FaExclamationTriangle /> : <FaCheckCircle />,
            });
        } else if (orderType === "PICKUP") {
            baseSteps.push({ label: t("flowReadyForPickup"), icon: <FaStore /> });
            baseSteps.push({
                label: isCancelled ? t("flowCancelled") : t("flowCompleted"),
                icon: isCancelled ? <FaExclamationTriangle /> : <FaCheckCircle />,
            });
        } else {
            // Default/legacy flow
            baseSteps.push({
                label: isCancelled ? t("flowCancelled") : t("flowCompleted"),
                icon: isCancelled ? <FaExclamationTriangle /> : <FaCheckCircle />,
            });
        }

        return baseSteps;
    };

    const steps = getSteps();

    return (
        <div className="flex items-start w-full px-1 py-4">
            {steps.map((step, index) => {
                const isLast = index === steps.length - 1;
                const isPassed = index < currentStep;
                const isCurrent = index === currentStep;

                let circleStyle = "bg-gray-100 border-gray-300 text-gray-500";
                let textStyle = "text-gray-400";

                if (isCancelled && isLast) {
                    circleStyle = "bg-red-100 border-red-400 text-red-600";
                    textStyle = "text-red-600";
                } else if (isCancelled && index === 0) {
                    circleStyle = "bg-red-50 border-red-400 text-red-500";
                    textStyle = "text-red-500";
                } else if (isPassed) {
                    circleStyle = "bg-blue-200 border-blue-400 text-blue-800";
                    textStyle = "text-black";
                } else if (isCurrent) {
                    circleStyle = "bg-blue-500 border-blue-500 text-white";
                    textStyle = "text-black";
                }

                const lineStyle = index < steps.length - 1
                    ? isCancelled
                        ? (index === steps.length - 2 ? "border-red-300" : "border-gray-300")
                        : isPassed
                            ? "border-blue-400"
                            : "border-gray-300"
                    : "";

                return (
                    <React.Fragment key={index}>
                        <div className="flex flex-col items-center w-14 sm:w-[68px] shrink-0">
                            <div className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-300 ${circleStyle}`}>
                                {step.icon}
                            </div>
                            <p className={`mt-2 text-[10px] sm:text-xs font-medium leading-tight transition-all duration-300 ${textStyle} text-center`}>
                                {step.label}
                            </p>
                        </div>
                        {index < steps.length - 1 && (
                            <div className="flex-1 min-w-[8px] mt-[18px] sm:mt-5">
                                <div className={`h-0.5 w-full bg-transparent border-t-2 border-dashed ${lineStyle}`}></div>
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}
