"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import RecentOrdersSkeleton from "@/components/skeletons/dashboard/RecentOrdersSkeleton";
import { OrderStatus } from "@/enum/orderStatus";
import { useOrders } from "@/satelite/services/orderService";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { capitalizeWords } from "@/utils/stringUtils";
import { useRouter } from "next/navigation";
import { FaArrowRight } from "react-icons/fa";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { Order } from "@/types/order/order";
import { useTranslations } from "next-intl";
import { useReadOrders } from "@/satelite/hook/order/useReadOrders";

export default function RecentOrders() {
    const router = useRouter();
    const t = useTranslations("dashboard");
    const tc = useTranslations("common");
    const { isUnread } = useReadOrders();

    const { data: order, isPending, isError } = useOrders({
        page: 1,
        sortField: "updatedAt",
        sortOrder: "desc",
        limit: 5,
    });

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
        const isFailed = order.orderStatus === OrderStatus.CANCELLED || order.orderStatus === OrderStatus.DELIVERY_FAILED;
        const unread = !isFinished && !isFailed && isUnread(order.id);
        const needsVerification = !unread && !isFinished && !isFailed;

        return (
        <tr
            key={order.id}
            className={`
                border-t border-l-4 transition-all duration-200 cursor-pointer text-gray-800
                ${unread
                    ? "bg-blue-50 hover:bg-blue-200 border-l-blue-500"
                    : needsVerification
                        ? "bg-amber-50 hover:bg-amber-200 border-l-amber-400"
                        : `hover:bg-gray-100 border-l-transparent ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}`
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
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-5">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">{t("recentOrders")}</h2>
                    <p className="text-gray-500 text-sm mt-1">{t("recentOrdersSubtitle")}</p>
                </div>
                <button
                    className="flex items-center gap-2 text-blue-600 font-medium text-sm group hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-all duration-300"
                    onClick={handleClick}
                >
                    <span>{tc("viewAll")}</span>
                    <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
                </button>
            </div>

            <DataTable
                columns={columns}
                data={order?.data?.data || []}
                loading={false}
                emptyText={t("noOrders")}
                renderRow={renderOrderRow}
            />
        </div>
    );
}
