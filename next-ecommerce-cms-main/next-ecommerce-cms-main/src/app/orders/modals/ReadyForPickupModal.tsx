"use client";

import { useItemsOrderById, useMarkAsReadyForPickup } from "@/satelite/services/orderService";
import { useState } from "react";
import { FaSpinner } from "react-icons/fa";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { Order } from "@/types/order/order";
import { OrderStatus } from "@/enum/orderStatus";
import OrderFlow from "@/components/ui/layout/OrderFlow";
import AgreementCheckbox from "@/components/ui/forms/AgreementCheckbox";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import ItemOrderView from "@/components/card/ItemOrderView";
import ModalBox from "@/components/ui/modal/ModalBox";
import Button from "@/components/ui/button/Button";
import ErrorComponent from "@/components/ui/feedback/Error";

type ReadyForPickupModalProps = {
    orderIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function ReadyForPickupModal({
    orderIdToUpdate,
    isOpen,
    onClose,
    onDone
}: ReadyForPickupModalProps) {
    const [statusAgreement, setStatusAgreement] = useState(false);

    const handleClose = () => {
        onClose(false);
        setStatusAgreement(false);
    };

    const { mutate: updateOrder, isPending: isPendingUpdate } = useMarkAsReadyForPickup();

    const { data: itemsOrder, isPending, isError } = useItemsOrderById(orderIdToUpdate);

    const handleReadyForPickup = (e: React.FormEvent) => {
        e.preventDefault();

        if (!statusAgreement) {
            toast.error("Please check the agreement box to proceed.");
            return;
        }

        const updatedOrder: Order = {
            id: orderIdToUpdate,
            orderStatus: OrderStatus.READY_FOR_PICKUP
        };

        updateOrder(updatedOrder, {
            onSuccess: () => {
                toast.success("Order marked as ready for pickup.");
                onDone();
                setStatusAgreement(false);
                onClose(false);
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error("Failed to mark as ready for pickup: " + error.response.data.message);
                    }
                } else {
                    toast.error("Failed to mark as ready for pickup: Unknown error");
                }
                setStatusAgreement(false);
            }
        });
    };

    if (!isOpen) return null;

    if (isError) return <ErrorComponent />

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            <ModalBox.Header>
                <h2>Ready for Pickup</h2>
            </ModalBox.Header>

            <ModalBox.Body>
                {isPending ? (
                    <StateIndicator
                        isLoading={isPending}
                        isError={isError}
                        className="my-12"
                    />
                ) : (
                    <>
                        <OrderFlow currentStep={3} orderType="PICKUP" />
                        {itemsOrder?.data.items && (
                            <ItemOrderView
                                itemsOrder={itemsOrder.data.items}
                                showLess={true}
                            />
                        )}

                        {/* Agreement Checkbox */}
                        <AgreementCheckbox
                            status={statusAgreement}
                            onStatusChange={setStatusAgreement}
                        />
                    </>
                )}
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleReadyForPickup}
                    loading={isPendingUpdate}
                    disabled={isPendingUpdate || isPending}
                    variant="primary"
                    icon={isPendingUpdate ? <FaSpinner className="animate-spin" /> : undefined}
                >
                    {isPendingUpdate ? "Processing..." : "Mark as Ready for Pickup"}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
