"use client";

import { useState } from "react";
import { FaSpinner, FaTruck, FaExclamationTriangle } from "react-icons/fa";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import OrderFlow from "@/components/ui/layout/OrderFlow";
import AgreementCheckbox from "@/components/ui/forms/AgreementCheckbox";
import ModalBox from "@/components/ui/modal/ModalBox";
import Button from "@/components/ui/button/Button";
import { useMarkAsDelivered, useMarkAsDeliveryFailed } from "@/satelite/services/orderService";

type DeliveryCompletionModalProps = {
    orderIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function DeliveryCompletionModal({
    orderIdToUpdate,
    isOpen,
    onClose,
    onDone,
}: DeliveryCompletionModalProps) {
    const [mode, setMode] = useState<"delivered" | "failed">("delivered");
    const [statusAgreement, setStatusAgreement] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [failNotes, setFailNotes] = useState("");

    const { mutate: markDelivered, isPending: isDelivering } = useMarkAsDelivered();
    const { mutate: markFailed, isPending: isFailing } = useMarkAsDeliveryFailed();

    const handleClose = () => {
        onClose(false);
        setStatusAgreement(false);
        setFile(null);
        setFailNotes("");
        setMode("delivered");
    };

    const handleMarkAsDelivered = (e: React.FormEvent) => {
        e.preventDefault();
        if (!statusAgreement) {
            toast.error("Please check the agreement box to proceed.");
            return;
        }

        const formData = new FormData();
        if (file) {
            formData.append("file", file);
        }

        markDelivered(
            { orderId: orderIdToUpdate!, formData },
            {
                onSuccess: () => {
                    toast.success("Order marked as delivered.");
                    onDone();
                    handleClose();
                },
                onError: (error: unknown) => {
                    if (error instanceof AxiosError && error.response?.data?.message) {
                        toast.error("Failed: " + error.response.data.message);
                    } else {
                        toast.error("Failed to mark as delivered.");
                    }
                },
            }
        );
    };

    const handleMarkAsFailed = (e: React.FormEvent) => {
        e.preventDefault();
        if (!statusAgreement) {
            toast.error("Please check the agreement box to proceed.");
            return;
        }

        markFailed(
            { orderId: orderIdToUpdate!, notes: failNotes },
            {
                onSuccess: () => {
                    toast.success("Order marked as delivery failed.");
                    onDone();
                    handleClose();
                },
                onError: (error: unknown) => {
                    if (error instanceof AxiosError && error.response?.data?.message) {
                        toast.error("Failed: " + error.response.data.message);
                    } else {
                        toast.error("Failed to mark delivery as failed.");
                    }
                },
            }
        );
    };

    if (!isOpen) return null;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            <ModalBox.Header>
                <h2>Delivery Completion</h2>
            </ModalBox.Header>

            <ModalBox.Body>
                <OrderFlow currentStep={3} orderType="DELIVERY" />

                {/* Mode Toggle */}
                <div className="flex gap-3 mx-6 mt-4">
                    <button
                        onClick={() => setMode("delivered")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold transition ${
                            mode === "delivered"
                                ? "border-green-500 bg-green-50 text-green-700"
                                : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                    >
                        <FaTruck /> Mark as Delivered
                    </button>
                    <button
                        onClick={() => setMode("failed")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold transition ${
                            mode === "failed"
                                ? "border-red-500 bg-red-50 text-red-700"
                                : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                    >
                        <FaExclamationTriangle /> Mark as Failed
                    </button>
                </div>

                {mode === "delivered" ? (
                    <div className="mx-6 mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Delivery Proof Photo <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                            />
                            {!file && (
                                <p className="mt-1 text-xs text-red-500">Wajib upload bukti pengiriman sebelum konfirmasi</p>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="mx-6 mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Failure Notes
                            </label>
                            <textarea
                                value={failNotes}
                                onChange={(e) => setFailNotes(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
                                rows={3}
                                placeholder="Describe why the delivery failed..."
                            />
                        </div>
                    </div>
                )}

                <AgreementCheckbox
                    status={statusAgreement}
                    onStatusChange={setStatusAgreement}
                />
            </ModalBox.Body>

            <ModalBox.Footer>
                {mode === "delivered" ? (
                    <Button
                        onClick={handleMarkAsDelivered}
                        loading={isDelivering}
                        disabled={isDelivering || !file}
                        variant="primary"
                        icon={isDelivering ? <FaSpinner className="animate-spin" /> : undefined}
                    >
                        {isDelivering ? "Processing..." : "Confirm Delivered"}
                    </Button>
                ) : (
                    <button
                        onClick={handleMarkAsFailed}
                        disabled={isFailing}
                        className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg hover:bg-red-700 transition font-semibold disabled:opacity-50"
                    >
                        {isFailing ? <FaSpinner className="animate-spin" /> : <FaExclamationTriangle />}
                        {isFailing ? "Processing..." : "Confirm Failed"}
                    </button>
                )}
            </ModalBox.Footer>
        </ModalBox>
    );
}
