import { formatToRupiah } from "@/utils/formatToRupiah";
import Link from "next/link";
import { useState } from "react";
import OrderStatusBadge from "../ui/layout/OrderStatusBadge";
import { formatDateAndTimeForUser } from "@/utils/formatDateAndTimeForUser";
import { GiShoppingBag } from "react-icons/gi";
import { Order } from "@/types/order/order";
import { OrderStatus } from "@/enum/orderStatus";
import { OrderType } from "@/enum/orderType";
import { OrderItems } from "@/types/order/orderItems";
import OrderItemViewCard from "./OrderItemViewCard";
import ReviewModal from "../modal/ReviewModal";
import { FaRegStar, FaStar, FaTruck, FaStore } from "react-icons/fa";
import { useTranslations } from "next-intl";

type Props = {
    order: Order;
    orderItem?: OrderItems[];
    showLess?: boolean;
    withBorder?: boolean;
    withQuantity?: boolean;
};

export default function OrderItemView({
    order,
    orderItem,
    showLess = false,
    withBorder = true,
    withQuantity = true,
}: Props) {
    const t = useTranslations("orderList");
    const [showAll, setShowAll] = useState(false);
    const [isReviewOpen, setIsReviewOpen] = useState(false);
    const [isReviewResultOpen, setIsReviewResultOpen] = useState(false);

    const itemsToUse = orderItem && orderItem.length > 0 ? orderItem : order.items ?? [];
    const itemsToShow = showLess && !showAll ? itemsToUse.slice(0, 1) : itemsToUse;

    const totalItems = itemsToUse.length;
    const totalReviewed = itemsToUse.filter(item => item.isReviewed).length;
    const isAllItemsReviewed = totalItems > 0 && totalReviewed === totalItems;
    const itemsToReview = isAllItemsReviewed ? itemsToUse : itemsToUse.filter(item => !item.isReviewed);

    const renderItemList = () => (
        <div className="px-2 md:px-4 space-y-4 pr-1 md:pr-2 my-4">
            <div className="overflow-y-auto max-h-96 space-y-4">
                {itemsToShow.map((item) => (
                    <OrderItemViewCard
                        key={item.id}
                        orderItem={item}
                        withQuantity={withQuantity}
                    />
                ))}
            </div>
            {itemsToUse.length > 1 && (
                <div className="flex justify-center mt-2">
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="text-sm font-semibold text-green-700 hover:text-green-800 bg-green-100 hover:bg-green-200 transition-colors px-4 py-1.5 rounded-full shadow focus:outline-none focus:ring-2 focus:ring-green-400"
                    >
                        {showAll ? t("hide") : t("seeAll", { count: itemsToUse.length })}
                    </button>
                </div>
            )}
        </div>
    );

    return withBorder ? (
        <div className="bg-white border rounded-xl shadow p-6 mb-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-4 border-b gap-2 md:gap-0">
                {/* Order ID + Icon */}
                <div className="flex items-center space-x-2 md:space-x-4">
                    <GiShoppingBag className="hidden md:inline text-2xl text-green-700" />
                    <span className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <h2 className="font-semibold text-base md:text-lg text-green-700">
                                {order.orderId}
                            </h2>
                            {order.orderType && (
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                    order.orderType === OrderType.DELIVERY
                                        ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                                        : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                                }`}>
                                    {order.orderType === OrderType.DELIVERY
                                        ? <FaTruck className="text-[10px]" />
                                        : <FaStore className="text-[10px]" />
                                    }
                                    {order.orderType === OrderType.DELIVERY ? t("delivery") : t("pickup")}
                                </span>
                            )}
                        </div>
                        <span className="text-xs text-gray-500">
                            {formatDateAndTimeForUser(order.createdAt)}
                        </span>
                    </span>
                </div>
                {/* Status Badge */}
                <OrderStatusBadge
                    status={order.isExpired ? OrderStatus.CANCELLED : order.orderStatus}
                    payementStatus={order.paymentStatus}
                />
            </div>

            {/* Item List */}
            {renderItemList()}

            {/* Footer */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center pt-4 border-t gap-2 md:gap-0">
                <p className="font-bold text-gray-900 mb-2 md:mb-0">
                    {t("total")}: {formatToRupiah(order.totalPrice)}
                </p>
                <div className="flex flex-col md:flex-row gap-2 md:gap-4">
                    {order.orderStatus === OrderStatus.COMPLETED && !order.isExpired && (
                        <button
                            onClick={() =>
                                isAllItemsReviewed
                                    ? setIsReviewResultOpen(true)
                                    : setIsReviewOpen(true)
                            }
                            className={`flex items-center gap-2 px-4 py-2 rounded font-semibold shadow-md transition-transform hover:scale-105 text-sm md:text-base
                                ${isAllItemsReviewed
                                    ? "bg-green-700 hover:bg-green-800 text-white"
                                    : "bg-amber-600 hover:bg-amber-700 text-white"
                                }`}
                        >
                            {isAllItemsReviewed ? (
                                <FaRegStar className="text-white" />
                            ) : (
                                <FaStar className="text-white" />
                            )}
                            {isAllItemsReviewed ? t("editReview") : t("writeReview")}
                            <span>({totalReviewed}/{totalItems})</span>
                        </button>
                    )}
                    <Link href={`/orders/${order.id}`}>
                        <button className="border border-green-800 text-green-800 px-4 py-2 rounded hover:bg-green-100 transition text-sm md:text-base">
                            {t("details")} →
                        </button>
                    </Link>
                </div>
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
        </div>
    ) : (
        renderItemList()
    );
}