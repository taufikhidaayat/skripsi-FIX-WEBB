"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Order } from "@/types/order/order";
import OrderList from "./OrderList";
import Pagination from "@/components/ui/table/Pagination";
import { useOrders } from "@/satelite/services/orderService";
import { fetchOrders } from "@/satelite/hook/order/useOrders";
import { FetchParamsOrders } from "@/types/fetchParamsOrders";
import { FaFileExcel } from "react-icons/fa";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { ExcelColumn, fetchAllPaginated } from "@/utils/excel/exportExcel";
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
import ReturnsSection from "../returns/ReturnsSection";
import { SectionDivider } from "@/components/ui/layout/SectionDivider";

// Rapikan enum (mis. "ON_DELIVERY" -> "On delivery") untuk Excel.
const prettyEnum = (s?: string) => {
    if (!s) return "-";
    const text = s.replace(/_/g, " ").toLowerCase();
    return text.charAt(0).toUpperCase() + text.slice(1);
};

// Kolom export pesanan (1 baris per order, level header).
const ORDER_EXPORT_COLUMNS: ExcelColumn<Order>[] = [
    { header: "No. Order", type: "text", width: 22, value: (o) => o.orderId },
    { header: "Tanggal", type: "date", width: 16, value: (o) => o.createdAt },
    { header: "Pelanggan", type: "text", width: 24, value: (o) => o.user?.name },
    { header: "Status Order", type: "text", width: 16, value: (o) => prettyEnum(o.orderStatus) },
    { header: "Status Bayar", type: "text", width: 16, value: (o) => prettyEnum(o.paymentStatus) },
    { header: "Metode Bayar", type: "text", width: 16, value: (o) => prettyEnum(o.paymentMethod) },
    { header: "Tipe", type: "text", width: 14, value: (o) => prettyEnum(o.orderType) },
    { header: "Total", type: "number", width: 16, value: (o) => o.totalPrice },
];

export default function OrderPage() {
    const router = useRouter();
    const t = useTranslations("pages.orders");
    const tExport = useTranslations("exportModal");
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
    const [isExportOpen, setIsExportOpen] = useState(false);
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

    // Export ikut semua filter aktif (struktur param sama dengan list).
    const fetchAllForExport = useCallback(async (): Promise<Order[]> => {
        const rows = await fetchAllPaginated<Order, FetchParamsOrders>(
            fetchOrders,
            {
                search,
                sortField,
                sortOrder,
                filterOrderStatus,
                filterPaymentStatus,
                filterPaymentMethod,
                filterOrderSource,
                filterOrderType,
            } as unknown as FetchParamsOrders
        );
        if (rows.length === 0) return rows;

        // Baris TOTAL di akhir: jumlahkan kolom Total (totalPrice tersimpan sebagai string).
        const totalPrice = rows.reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);
        return [
            ...rows,
            {
                orderId: "TOTAL",
                orderStatus: "" as Order["orderStatus"],
                totalPrice: String(totalPrice),
            },
        ];
    }, [search, sortField, sortOrder, filterOrderStatus, filterPaymentStatus, filterPaymentMethod, filterOrderSource, filterOrderType]);

    useEffect(() => {
        if (data) {
            setOrders(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
        }
    }, [data]);

    // Auto-buka wizard saat datang dari dashboard (klik baris pesanan yang masih
    // berjalan → /orders?orderId=...). Lalu bersihkan query agar tidak terbuka
    // lagi ketika refresh / navigasi balik.
    useEffect(() => {
        const sp = new URLSearchParams(window.location.search);
        const oid = sp.get("orderId");
        if (!oid) return;
        setPaymentStatus((sp.get("paymentStatus") as PaymentStatus) || PaymentStatus.PENDING);
        setOrderStatus((sp.get("orderStatus") as OrderStatus) || OrderStatus.PENDING);
        setOrderType(sp.get("orderType") || "");
        setOrderIdToUpdate(oid);
        markAsRead(oid);
        setIsModalOpen(true);
        router.replace("/orders");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
                    variant="full"
                    title={t("title")}
                    subtitle={t("subtitle")}
                    actionElement={
                        <button
                            onClick={() => setIsExportOpen(true)}
                            className="group inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-5 py-3 text-base font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-50"
                        >
                            <FaFileExcel className="text-emerald-500 transition-colors group-hover:text-emerald-600" />
                            <span>{tExport("button")}</span>
                        </button>
                    }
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

                <SectionDivider label={t("returnsSection")} className="pt-6" />

                <section id="returns" className="scroll-mt-6">
                    <ReturnsSection />
                </section>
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
            <ExportPreviewModal<Order>
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                entity={t("exportEntity")}
                columns={ORDER_EXPORT_COLUMNS}
                fetchAll={fetchAllForExport}
                fileNamePrefix="pesanan"
                sheetName="Pesanan"
                searchTerm={search}
            />
        </>
    );
}
