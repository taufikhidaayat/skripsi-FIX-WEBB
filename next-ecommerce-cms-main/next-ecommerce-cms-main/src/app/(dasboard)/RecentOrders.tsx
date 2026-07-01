"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import RecentOrdersSkeleton from "@/components/skeletons/dashboard/RecentOrdersSkeleton";
import { OrderStatus } from "@/enum/orderStatus";
import { useOrders } from "@/satelite/services/orderService";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { capitalizeWords } from "@/utils/stringUtils";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaArrowRight } from "react-icons/fa";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { Order } from "@/types/order/order";
import { useTranslations } from "next-intl";
import { useReadOrders } from "@/satelite/hook/order/useReadOrders";
import DetailOrderModal from "@/app/orders/modals/DetailOrderModal";

export default function RecentOrders() {
    const router = useRouter();
    const t = useTranslations("dashboard");
    const tc = useTranslations("common");
    const { isUnread, markAsRead } = useReadOrders();

    const { data: order, isPending, isError } = useOrders({
        page: 1,
        sortField: "updatedAt",
        sortOrder: "desc",
        limit: 5,
    });

    // Preview detail (untuk pesanan yang sudah selesai/batal)
    const [detailOrderId, setDetailOrderId] = useState<string>();
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const handleRowClick = (order: Order) => {
        markAsRead(order.id);
        const isFinished =
            order.orderStatus === OrderStatus.COMPLETED || order.orderStatus === OrderStatus.DELIVERED;
        const isFailed = order.orderStatus === OrderStatus.CANCELLED;

        // Masih berjalan → pindah ke halaman Kelola Pesanan & buka wizard di sana.
        // Selesai/batal → preview detail langsung di dashboard.
        if (!isFinished && !isFailed) {
            const params = new URLSearchParams({
                orderId: order.id ?? "",
                paymentStatus: order.paymentStatus ?? "",
                orderStatus: order.orderStatus ?? "",
                orderType: order.orderType ?? "",
            });
            router.push(`/orders?${params.toString()}`);
        } else {
            setDetailOrderId(order.id);
            setIsDetailOpen(true);
        }
    };

    const handleClick = () => {
        router.push("/orders");
    };

    if (isError) return <ErrorComponent />;
    if (isPending) return <RecentOrdersSkeleton />;

    const columns: DataTableColumn[] = [
        {
            label: t("orderId"),
            key: "orderId",
            subtitle: t("orderIdSubtitle"),
        },
        {
            label: t("customer"),
            key: "customer",
            subtitle: t("customerSubtitle"),
        },
        {
            label: t("orderStatus"),
            key: "orderStatus",
            subtitle: t("orderStatusSubtitle"),
        },
        {
            label: t("latestUpdate"),
            key: "latestUpdate",
            subtitle: t("latestUpdateSubtitle"),
        },
        {
            label: t("totalPrice"),
            key: "totalPrice",
            subtitle: t("totalPriceSubtitle"),
            align: "right",
        },
    ];

    const renderOrderRow = (order: Order, index: number) => {
        const isFinished = order.orderStatus === OrderStatus.COMPLETED || order.orderStatus === OrderStatus.DELIVERED;
        const isFailed = order.orderStatus === OrderStatus.CANCELLED;
        const unread = !isFinished && !isFailed && isUnread(order.id);
        const needsVerification = !unread && !isFinished && !isFailed;

        return (
        <tr
            key={order.id}
            onClick={() => handleRowClick(order)}
            className={`
                border-l-4 transition-all duration-200 cursor-pointer text-gray-800
                ${unread
                    ? "bg-blue-50 hover:bg-blue-200 border-l-blue-500"
                    : needsVerification
                        ? "bg-amber-50 hover:bg-amber-200 border-l-amber-400"
                        : "hover:bg-gray-100 border-l-transparent"
                }
            `}
        >
            <td className="px-6 py-4 text-sm font-medium">
                <div className="flex items-center gap-2">
                    {order.orderId || tc("na")}
                    {unread && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500 text-white uppercase tracking-wider animate-pulse">
                            Baru
                        </span>
                    )}
                    {unread && (
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500" />
                        </span>
                    )}
                </div>
            </td>
            <td className="px-6 py-4 text-sm">
                {order.user?.name || tc("na")}
            </td>
            <td className="px-6 py-4">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm">{order.orderStatus || tc("na")}</span>
                        <span className="text-gray-500 text-xs">
                            ({order.paymentStatus
                                ? capitalizeWords(order.paymentStatus)
                                : tc("na")} {t("payment")})
                        </span>
                    </div>
                    {order.orderType && (
                        <span className={`inline-flex items-center gap-1 w-fit px-2 py-0.5 rounded-full text-xs font-semibold ${
                            order.orderType === "DELIVERY"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-amber-100 text-amber-700"
                        }`}>
                            {order.orderType === "DELIVERY" ? "Delivery" : "Pickup"}
                        </span>
                    )}
                </div>
            </td>
            <td className="px-6 py-4 text-sm">
                <div className="flex flex-col text-left">
                    <span>
                        {order.updatedAt
                            ? formatDate(order.updatedAt)
                            : formatDate(order.createdAt)}
                    </span>
                    <span className="text-xs">
                        {order.updatedAt
                            ? formatTime(order.updatedAt)
                            : formatTime(order.createdAt)}
                    </span>
                </div>
            </td>
            <td className="px-6 py-4 text-sm text-right font-semibold">
                Rp {order.totalPrice ? parseInt(order.totalPrice).toLocaleString('id-ID') : "0"}
            </td>
        </tr>
        );
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-5">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">{t("recentOrders")}</h2>
                    <p className="text-gray-500 text-sm mt-1">{t("recentOrdersSubtitle")}</p>
                </div>
                <button
                    className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium text-sm group bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 px-3.5 py-2 rounded-lg transition-all duration-200"
                    onClick={handleClick}
                >
                    <span>{t("viewAllOrders")}</span>
                    <FaArrowRight className="text-blue-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all duration-200 text-xs" />
                </button>
            </div>

            <DataTable
                columns={columns}
                data={order?.data?.data || []}
                loading={false}
                emptyText={t("noOrders")}
                renderRow={renderOrderRow}
            />

            <DetailOrderModal
                isOpen={isDetailOpen}
                orderId={detailOrderId}
                onClose={setIsDetailOpen}
            />
        </div>
    );
}
