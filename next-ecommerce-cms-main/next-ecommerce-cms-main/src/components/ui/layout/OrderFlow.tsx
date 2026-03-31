import React from "react";
import { FaCheckCircle, FaClipboardCheck, FaClock, FaExclamationTriangle, FaShippingFast, FaStore, FaTruck } from "react-icons/fa";

interface OrderFlowProps {
    currentStep: number;
    orderType?: string;
    isCancelled?: boolean;
    isDeliveryFailed?: boolean;
}

export default function OrderFlow({ currentStep, orderType, isCancelled = false, isDeliveryFailed = false }: OrderFlowProps) {
    const getSteps = () => {
        const baseSteps = [
            { label: "Awaiting Payment", icon: <FaClock /> },
            { label: "Verify Payment", icon: <FaClipboardCheck /> },
            { label: "Processing", icon: <FaShippingFast /> },
        ];

        if (orderType === "DELIVERY") {
            baseSteps.push({ label: "On Delivery", icon: <FaTruck /> });
            if (isDeliveryFailed) {
                baseSteps.push({ label: "Delivery Failed", icon: <FaExclamationTriangle /> });
            } else {
                baseSteps.push({
                    label: isCancelled ? "Cancelled" : "Delivered",
                    icon: isCancelled ? <FaExclamationTriangle /> : <FaCheckCircle />,
                });
            }
        } else if (orderType === "PICKUP") {
            baseSteps.push({ label: "Ready for Pickup", icon: <FaStore /> });
            baseSteps.push({
                label: isCancelled ? "Cancelled" : "Completed",
                icon: isCancelled ? <FaExclamationTriangle /> : <FaCheckCircle />,
            });
        } else {
            // Default/legacy flow
            baseSteps.push({
                label: isCancelled ? "Cancelled" : "Completed",
                icon: isCancelled ? <FaExclamationTriangle /> : <FaCheckCircle />,
            });
        }

        return baseSteps;
    };

    const steps = getSteps();

    return (
        <div className="flex items-center w-full max-w-4xl mx-auto px-6 py-8">
            {steps.map((step, index) => {
                const isLast = index === steps.length - 1;
                const isPassed = index < currentStep;
                const isCurrent = index === currentStep;

                let circleStyle = "bg-gray-100 border-gray-300 text-gray-500";
                let textStyle = "text-gray-400";

                if ((isCancelled || isDeliveryFailed) && isLast) {
                    circleStyle = "bg-red-100 border-red-400 text-red-600";
                    textStyle = "text-red-600";
                } else if (isPassed) {
                    circleStyle = "bg-blue-200 border-blue-400 text-blue-800";
                    textStyle = "text-black";
                } else if (isCurrent) {
                    circleStyle = "bg-blue-500 border-blue-500 text-white";
                    textStyle = "text-black";
                }

                const lineStyle = index < steps.length - 1
                    ? (isCancelled || isDeliveryFailed)
                        ? "border-gray-300"
                        : isPassed
                            ? "border-blue-400"
                            : "border-gray-300"
                    : "";

                return (
                    <React.Fragment key={index}>
                        <div className="flex flex-col items-center">
                            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${circleStyle}`}>
                                {step.icon}
                            </div>
                            <p className={`mt-2 text-sm font-medium transition-all duration-300 ${textStyle} text-center`}>
                                {step.label}
                            </p>
                        </div>
                        {index < steps.length - 1 && (
                            <div className="flex-1 flex items-center">
                                <div className={`mt-[-22px] h-1 w-full bg-transparent border-t-2 border-dashed ${lineStyle}`}></div>
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}
