'use client';

import OrderItemView from '@/components/card/OrderItemView';
import ModalPaymentProof from '@/components/modal/ModalPaymentProof';
import { PaymentStatus } from '@/enum/paymentStatus';
import { OrderItems } from '@/types/order/orderItems';
import { Order } from '@/types/order/order';
import React, { useState } from 'react';
import ReviewModal from '@/components/modal/ReviewModal';
import { OrderStatus } from '@/enum/orderStatus';
import { FaRegStar, FaStar } from 'react-icons/fa';
import { useReorderByOrderId } from '@/satelite/services/cartService';
import { toast } from 'react-toastify';
import ConfirmModal from '@/components/modal/ConfirmModal';
import { useTranslations } from "next-intl";

type OrderSummaryProps = {
    order: Order;
    items: OrderItems[];
    showPaymentModal: boolean;
    setShowPaymentModal: (show: boolean) => void;
    refetch: () => void;
};

export default function OrderSummary({ order, items, showPaymentModal, setShowPaymentModal, refetch }: OrderSummaryProps) {
    const t = useTranslations("orderDetail.summary");
    const modalT = useTranslations("orderDetail.modal");
    const toastT = useTranslations("orderDetail.toast");

    const [isReviewOpen, setIsReviewOpen] = useState(false);
    const [isReviewResultOpen, setIsReviewResultOpen] = useState(false);
    const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);

    const total = Number(order.totalPrice ?? 0);
    const isUnpaid = order.paymentStatus === PaymentStatus.UNPAID;

    const { mutate: reorder, isPending } = useReorderByOrderId(order.id);

    const itemsToUse = items && items.length > 0 ? items : order.items ?? [];
    const totalItems = itemsToUse.length;
    const totalReviewed = itemsToUse.filter(item => item.isReviewed).length;
    const isAllItemsReviewed = Number(totalItems) > 0 && Number(totalReviewed) === Number(totalItems)
    const itemsToReview = isAllItemsReviewed ? itemsToUse : itemsToUse.filter(item => !item.isReviewed);

    const handleReorder = () => {
        reorder(undefined, {
            onSuccess: () => {
                setIsReorderModalOpen(false);
                toast.success(toastT("reorderSuccess"));
            },
            onError: () => {
                toast.error(toastT("reorderFailed"));
            },
        });
    };

    const handlePaymentClick = () => {
        setShowPaymentModal(true);
    };

    const OrderAgainButton = ({ onClick }: { onClick: () => void }) => (
        <button
            className={`flex-1 py-2 rounded font-semibold transition text-white bg-green-700 hover:bg-green-800`}
            onClick={onClick}
            disabled={isPending}
        >
            {t("orderAgain")}
        </button>
    );

    return (
        <>
            <div className="p-4 sm:p-6 bg-white rounded-2xl shadow-md border space-y-6">
                <div>
                    <h2 className="text-base sm:text-lg font-bold text-green-700">{t("title")}</h2>
                    <hr className="mt-2 border-gray-200" />
                </div>

                <div className="px-2 sm:px-4 space-y-4 pr-1 sm:pr-2">
                    {items && (
                        <OrderItemView
                            order={order}
                            orderItem={items}
                            showLess={true}
                            withBorder={false}
                            withQuantity={false}
                        />
                    )}
                </div>

                <div className="px-1 text-xs sm:text-sm text-gray-700 space-y-2 font-bold">
                    <div className="flex justify-between">
                        <span className="font-medium">{t("totalPrice")}</span>
                        <span>Rp {total.toLocaleString('id-ID')}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="font-medium">{t("deliveryFee")}</span>
                        <span>Rp 0</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="font-medium">{t("couponDiscount")}</span>
                        <span>Rp 0</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="font-medium">{t("tax")}</span>
                        <span>Rp 0</span>
                    </div>
                </div>

                <div className="px-1 flex justify-between text-base text-gray-800 font-bold border-t border-gray-200 pt-3">
                    <span>{t("total")}</span>
                    <span>Rp {total.toLocaleString('id-ID')}</span>
                </div>

                {(order.orderStatus === OrderStatus.COMPLETED || order.orderStatus === OrderStatus.CANCELLED) && (
                    <div className={`flex flex-col sm:flex-row ${order.orderStatus === OrderStatus.COMPLETED ? 'gap-2' : ''}`}>
                        {order.orderStatus === OrderStatus.COMPLETED && (
                            <button
                                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded font-semibold shadow-md transition 
                                    ${isAllItemsReviewed
                                        ? 'bg-green-700 hover:bg-green-800 text-white'
                                        : 'bg-amber-600 hover:bg-amber-700 text-white'
                                    }`}
                                onClick={() =>
                                    isAllItemsReviewed
                                        ? setIsReviewResultOpen(true)
                                        : setIsReviewOpen(true)
                                }
                            >
                                {isAllItemsReviewed ? <FaRegStar className="text-lg" /> : <FaStar className="text-lg" />}
                                <span>{isAllItemsReviewed ? t("updateReview") : t("leaveReview")}</span>
                                <span className="ml-1 text-sm">({totalReviewed}/{totalItems})</span>
                            </button>
                        )}
                        <OrderAgainButton onClick={() => setIsReorderModalOpen(true)} />
                    </div>
                )}

                {isUnpaid && (
                    <button
                        className="w-full py-2 rounded transition font-semibold bg-green-700 text-white hover:bg-green-800"
                        onClick={handlePaymentClick}
                    >
                        {t("completePayment")}
                    </button>
                )}
            </div>

            <ReviewModal
                onClose={() => {
                    setIsReviewOpen(false);
                    setIsReviewResultOpen(false);
                }}
                isOpen={isReviewOpen || isReviewResultOpen}
                orderItem={itemsToReview}
                isResult={isReviewResultOpen}
            />

            <ConfirmModal
                open={isReorderModalOpen}
                onCancel={() => setIsReorderModalOpen(false)}
                onConfirm={handleReorder}
                loading={isPending}
                title={modalT("reorderTitle")}
                message={modalT("reorderMessage")}
                confirmButtonText={modalT("reorderConfirmButton")}
            />

            {showPaymentModal && (
                <ModalPaymentProof
                    orderId={order.id}
                    paymentMethod={order.paymentMethod}
                    onClose={() => setShowPaymentModal(false)}
                    refetch={refetch}
                />
            )}
        </>
    );
}