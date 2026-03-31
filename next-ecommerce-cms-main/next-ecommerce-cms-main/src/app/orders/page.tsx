"use client";

import { useEffect, useState } from "react";
import { Order } from "@/types/order/order";
import OrderList from "./OrderList";
import Pagination from "@/components/ui/table/Pagination";
import { useOrders } from "@/satelite/services/orderService";
import ErrorComponent from "@/components/ui/feedback/Error";
import DetailOrderModal from "./modals/DetailOrderModal";
import { PaymentStatus } from "@/enum/paymentStatus";
import { OrderStatus } from "@/enum/orderStatus";
import { PaymentMethod } from "@/enum/paymentMethod";
import { OrderSource } from "@/enum/orderSource";
import { OrderType } from "@/enum/orderType";
import PageHeader from "@/components/ui/layout/PageHeader";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import { ORDER_SORT_FIELDS } from "@/lib/constant";
import OrderVerificationWizard from "./modals/OrderVerificationWizard";
import { useReadOrders } from "@/satelite/hook/order/useReadOrders";
import { useTranslations } from "next-intl";

export default function OrderPage() {
    const t = useTranslations("pages.orders");
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof Order>("updatedAt");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(PaymentStatus.PENDING);
    const [orderStatus, setOrderStatus] = useState<OrderStatus>(OrderStatus.PENDING);
    const [orderType, setOrderType] = useState<string>("");
    const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
    const [orderIdDetail, setOrderIdDetail] = useState<string | undefined>("");
    const [orderIdToUpdate, setOrderIdToUpdate] = useState<string | undefined>("");

    const [filterOrderStatus, setOrderStatusFilter] = useState<OrderStatus | "">("");
    const [filterPaymentStatus, setPaymentStatusFilter] = useState<PaymentStatus | "">("");
    const [filterPaymentMethod, setPaymentMethodFilter] = useState<PaymentMethod | "">("");
    const [filterOrderSource, setOrderSourceFilter] = useState<OrderSource | "">("");
    const [filterOrderType, setOrderTypeFilter] = useState<OrderType | "">("");
    const { isUnread, markAsRead } = useReadOrders();

    const [orders, setOrders] = useState<Order[]>([]);
    const [totalItems, setTotalItems] = useState(0);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, sortField, sortOrder, pageSize, filterOrderStatus, filterPaymentStatus, filterPaymentMethod, filterOrderSource, filterOrderType]);

    const filters = {
        page: currentPage,
        limit: pageSize,
        search,
        sortField,
        sortOrder,
        filterOrderStatus: filterOrderStatus,
        filterPaymentStatus: filterPaymentStatus,
        filterPaymentMethod: filterPaymentMethod,
        filterOrderSource: filterOrderSource,
        filterOrderType: filterOrderType
    };

    const { data, isPending, isError, refetch } = useOrders(filters);

    useEffect(() => {
        if (data) {
            setOrders(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
        }
    }, [data]);

    const handleClickDetail = (orderId: string | undefined) => {
        setIsModalDetailOpen(true);
        setOrderIdDetail(orderId);
    };

    const handleUpdateOrder = (orderId: string | undefined, paymentStatus: PaymentStatus, orderStatus: OrderStatus, orderType?: string) => {
        setPaymentStatus(paymentStatus);
        setOrderStatus(orderStatus);
        setOrderType(orderType || "");
        setIsModalOpen(true);
        setOrderIdToUpdate(orderId);
    };

    const handleOnClickClose = () => {
        setIsModalOpen(false);
    }

    const handleOnClickCloseDetail = () => {
        setIsModalDetailOpen(false);
    }

    const orderStatusFilter = {
        label: t("orderStatus"),
        value: filterOrderStatus,
        options: [
            ...Object.values(OrderStatus).map((status) => ({
                key: status,
                label: status.charAt(0) + status.slice(1).toLowerCase(),
            })),
        ],
        onChange: (val: string) => setOrderStatusFilter(val as OrderStatus | ""),
    };

    const paymentStatusFilter = {
        label: t("paymentStatus"),
        value: filterPaymentStatus,
        options: [
            ...Object.values(PaymentStatus).map((status) => ({
                key: status,
                label: status.charAt(0) + status.slice(1).toLowerCase(),
            })),
        ],
        onChange: (val: string) => setPaymentStatusFilter(val as PaymentStatus | ""),
    };

    const paymentMethodFilter = {
        label: t("paymentMethod"),
        value: filterPaymentMethod,
        options: [
            ...Object.values(PaymentMethod).map((method) => ({
                key: method,
                label: method.charAt(0) + method.slice(1).toLowerCase(),
            })),
        ],
        onChange: (val: string) => setPaymentMethodFilter(val as PaymentMethod | ""),
    };

    const orderSourceFilter = {
        label: t("orderSource"),
        value: filterOrderSource,
        options: [
            ...Object.values(OrderSource).map((src) => ({
                key: src,
                label: src.charAt(0) + src.slice(1).toLowerCase(),
            })),
        ],
        onChange: (val: string) => setOrderSourceFilter(val as OrderSource | ""),
    };

    const orderTypeFilter = {
        label: t("orderType"),
        value: filterOrderType,
        options: [
            ...Object.values(OrderType).map((type) => ({
                key: type,
                label: type.charAt(0) + type.slice(1).toLowerCase(),
            })),
        ],
        onChange: (val: string) => setOrderTypeFilter(val as OrderType | ""),
    };

    if (isError) return <ErrorComponent />;

    return (
        <>
            <div className="p-8 min-h-screen space-y-8">
                <PageHeader
                    title={t("title")}
                    subtitle={t("subtitle")}
                />

                <SearchSortBar
                    search={search}
                    setSearch={setSearch}
                    sortFields={ORDER_SORT_FIELDS as (keyof Order)[]}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    setSortField={setSortField}
                    setSortOrder={setSortOrder}
                    setPageSize={setPageSize}
                    pageSizes={[5, 10, 15, 20, 50, 100]}
                    filters={[
                        orderStatusFilter,
                        paymentStatusFilter,
                        paymentMethodFilter,
                        orderSourceFilter,
                        orderTypeFilter,
                    ]}
                />

                <OrderList
                    onUpdate={handleUpdateOrder}
                    onClickDetail={handleClickDetail}
                    onLoading={isPending}
                    orders={orders}
                    search={search}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    isUnread={isUnread}
                    onMarkAsRead={markAsRead}
                />

                <Pagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalItems={totalItems}
                    pageSize={pageSize}
                />
            </div>

            {/* Order Verification Wizard - Unified modal for all steps */}
            <OrderVerificationWizard
                isOpen={isModalOpen}
                orderId={orderIdToUpdate}
                initialPaymentStatus={paymentStatus}
                initialOrderStatus={orderStatus}
                initialOrderType={orderType}
                onClose={handleOnClickClose}
                onDone={refetch}
            />

            <DetailOrderModal
                isOpen={isModalDetailOpen}
                orderId={orderIdDetail}
                onClose={handleOnClickCloseDetail}
            />
        </>
    );
}
