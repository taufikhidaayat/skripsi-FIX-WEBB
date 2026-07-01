"use client";

import OrderListSkeleton from "@/components/skeletons/list/OrderListSkeleton";
import { OrderStatus } from "@/enum/orderStatus";
import { PaymentStatus } from "@/enum/paymentStatus";
import { SORT_ORDER_ASC, SORT_ORDER_DESC } from "@/lib/constant";
import { Order } from "@/types/order/order";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { capitalizeWords } from "@/utils/stringUtils";
import { FaEdit, FaInfoCircle } from "react-icons/fa";
import { useTranslations } from "next-intl";

const orderStatusLabel: Record<string, string> = {
    PENDING: "Menunggu",
    PAID: "Dibayar",
    PROCESSING: "Diproses",
    READY_FOR_PICKUP: "Siap Diambil",
    SHIPPED: "Dikirim",
    ON_DELIVERY: "Dalam Pengiriman",
    DELIVERED: "Terkirim",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
};

const paymentStatusLabel: Record<string, string> = {
    UNPAID: "Belum Bayar",
    PENDING: "Menunggu Verifikasi",
    CONFIRMED: "Terkonfirmasi",
    FAILED: "Gagal",
    CANCELLED: "Dibatalkan",
    REJECTED: "Ditolak",
};

type OrderListProps = {
    onUpdate: (orderId: string | undefined, paymentStatus: PaymentStatus, orderStatus: OrderStatus, orderType?: string) => void;
    onClickDetail: (productId: string | undefined) => void;
    onLoading: boolean;
    orders: Order[];
    search: string;
    sortField: keyof Order;
    sortOrder: typeof SORT_ORDER_ASC | typeof SORT_ORDER_DESC;
    currentPage: number;
    pageSize: number;
    isUnread?: (orderId: string | undefined) => boolean;
    onMarkAsRead?: (orderId: string | undefined) => void;
};

export default function OrderList({
    onUpdate,
    onClickDetail,
    onLoading,
    orders,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
    isUnread,
    onMarkAsRead,
}: OrderListProps) {
    const t = useTranslations("pages.orders");
    const tc = useTranslations("common");

    const filteredOrders = orders.filter((order) =>
        (order.user?.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (order.orderId?.toLowerCase() || "").includes(search.toLowerCase())
    );

    const sortedOrders = filteredOrders.sort((a, b) => {
        const valueA = a[sortField] || "";
        const valueB = b[sortField] || "";

        if (valueA === valueB) return 0;
        if (sortOrder === SORT_ORDER_ASC) return valueA > valueB ? 1 : -1;
        return valueA < valueB ? 1 : -1;
    });

    const validCurrentPage = currentPage > 0 ? currentPage : 1;
    const validPageSize = pageSize > 0 ? pageSize : 10;

    const maxPage = Math.ceil(sortedOrders.length / validPageSize);
    const finalPage = Math.min(validCurrentPage, maxPage);

    const startIndex = (finalPage - 1) * validPageSize;
    const endIndex = finalPage * validPageSize;

    const paginatedOrders = sortedOrders.slice(
        Math.max(0, startIndex),
        Math.min(sortedOrders.length, endIndex)
    );

    const handleClickDetail = (orderId: string | undefined) => {
        onMarkAsRead?.(orderId);
        onClickDetail(orderId);
    };

    const handleClickUpdate = (order: Order) => {
        onMarkAsRead?.(order.id);
        onUpdate(order.id, order.paymentStatus as PaymentStatus, order.orderStatus as OrderStatus, order.orderType);
    };

    return (
        <div className="bg-white rounded-2xl shadow-md border-2 border-green-200 overflow-hidden">
            <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
                <thead className="bg-gradient-to-r from-green-50 to-emerald-50/60 border-b-2 border-green-200">
                    <tr>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">#</th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                            {t("colOrderId")}
                            <span className="block text-xs text-gray-400 font-normal mt-0.5">{t("colOrderIdSub")}</span>
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                            {t("colCustomer")}
                            <span className="block text-xs text-gray-400 font-normal mt-0.5">{t("colCustomerSub")}</span>
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                            {t("colOrderStatus")}
                            <span className="block text-xs text-gray-400 font-normal mt-0.5">{t("colOrderStatusSub")}</span>
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                            {t("colTotalPrice")}
                            <span className="block text-xs text-gray-400 font-normal mt-0.5">{t("colTotalPriceSub")}</span>
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                            {t("colLatestUpdate")}
                            <span className="block text-xs text-gray-400 font-normal mt-0.5">{t("colLatestUpdateSub")}</span>
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                            {t("colDetails")}
                            <span className="block text-xs text-gray-400 font-normal mt-0.5">{t("colDetailsSub")}</span>
                        </th>
                        <th className="px-6 py-4 text-right text-sm font-bold text-gray-700">
                            {t("colActions")}
                            <span className="block text-xs text-gray-400 font-normal mt-0.5">{t("colActionsSub")}</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {onLoading ? (
                        <OrderListSkeleton />
                    ) : paginatedOrders.length > 0 ? (
                        paginatedOrders.map((order, index) => {
                            const isFinished = order.orderStatus === OrderStatus.COMPLETED || order.orderStatus === OrderStatus.DELIVERED;
                            // Order belum bayar yang sudah lewat 24 jam dianggap dibatalkan otomatis,
                            // walau cron/lazy-cancel di backend belum sempat mengubah statusnya.
                            const isExpired =
                                order.orderStatus === OrderStatus.PENDING &&
                                order.paymentStatus === PaymentStatus.UNPAID &&
                                !!order.createdAt &&
                                Date.now() - new Date(order.createdAt).getTime() > 24 * 60 * 60 * 1000;
                            const isFailed = order.orderStatus === OrderStatus.CANCELLED || isExpired;
                            const unread = !isFinished && !isFailed && (isUnread?.(order.id) ?? false);
                            const needsVerification = !unread && !isFinished && !isFailed;

                            return (
                                <tr
                                    key={order.id}
                                    className={`
                                        transition-all duration-500 ease-out border-l-4
                                        ${unread
                                            ? "bg-blue-50 hover:bg-blue-100 border-l-blue-500"
                                            : needsVerification
                                                ? "bg-amber-50 hover:bg-amber-100 border-l-amber-400"
                                                : "hover:bg-gray-100 border-l-transparent"
                                        }
                                        text-gray-800
                                    `}
                                >
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            {(currentPage - 1) * pageSize + index + 1}
                                            {unread && (
                                                <span className="relative flex h-2.5 w-2.5">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500" />
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium">
                                        <div className="flex items-center gap-2">
                                            {order.orderId || tc("na")}
                                            {unread && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500 text-white uppercase tracking-wider animate-pulse">
                                                    Baru
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium">
                                        {order.user?.name || tc("na")}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center space-x-2">
                                                <span className={`font-semibold text-sm ${
                                                    order.orderStatus === OrderStatus.CANCELLED || isExpired
                                                        ? "text-red-500 line-through"
                                                        : order.orderStatus === OrderStatus.COMPLETED || order.orderStatus === OrderStatus.DELIVERED
                                                            ? "text-green-600"
                                                            : "text-gray-800"
                                                }`}>
                                                    {isExpired
                                                        ? "Dibatalkan Otomatis"
                                                        : orderStatusLabel[order.orderStatus] || order.orderStatus || tc("na")}
                                                </span>
                                                <span className={`text-xs ${
                                                    order.paymentStatus === PaymentStatus.CANCELLED || isExpired
                                                        ? "text-red-400 line-through"
                                                        : "text-gray-500"
                                                }`}>
                                                    ({isExpired
                                                        ? "Pembayaran Kedaluwarsa"
                                                        : (order.paymentStatus && paymentStatusLabel[order.paymentStatus]) || (order.paymentStatus && capitalizeWords(order.paymentStatus)) || tc("na")})
                                                </span>
                                            </div>
                                            {order.orderType && (
                                                <span className={`inline-flex items-center gap-1 w-fit px-2 py-0.5 rounded-full text-xs font-semibold ${
                                                    order.orderType === "DELIVERY"
                                                        ? "bg-blue-100 text-blue-700"
                                                        : "bg-amber-100 text-amber-700"
                                                }`}>
                                                    {order.orderType === "DELIVERY" ? t("deliveryLabel") : t("pickupLabel")}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium">
                                        {order.totalPrice ? parseInt(order.totalPrice).toLocaleString('id-ID') : tc("na")}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium">
                                        <div className="flex flex-col text-left">
                                            <span>
                                                {order.updatedAt
                                                    ? formatDate(order.updatedAt)
                                                    : formatDate(order.createdAt)}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                {order.updatedAt
                                                    ? formatTime(order.updatedAt)
                                                    : formatTime(order.createdAt)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <button
                                            onClick={() => handleClickDetail(order.id)}
                                            className="bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 px-3 py-2 rounded-lg mx-2 transition-colors"
                                        >
                                            <FaInfoCircle />
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleClickUpdate(order)}
                                            className={`px-3 py-2 rounded-lg mx-2 transition-colors ${isFinished || isFailed
                                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                : unread
                                                    ? "bg-blue-500 text-white hover:bg-blue-600 shadow-md shadow-blue-200 animate-pulse"
                                                    : needsVerification
                                                        ? "bg-amber-500 text-white hover:bg-amber-600 shadow-md shadow-amber-200"
                                                        : "bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700"
                                            }`}
                                            disabled={isFinished || isFailed}
                                        >
                                            <FaEdit />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan={8} className="px-6 py-4 text-center text-sm text-gray-500">
                                {t("noOrders")}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
            </div>
        </div>
    );
}
