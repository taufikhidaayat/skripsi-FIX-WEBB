"use client";

import { useCallback, useEffect, useState } from "react";
import { FaPlus, FaFileExcel } from "react-icons/fa";
import { useReturns, useReturnSummary } from "@/satelite/services/returnService";
import { fetchReturns } from "@/satelite/hook/return/useReturns";
import { Return, ReturnQuery } from "@/types/return/return";
import ErrorComponent from "@/components/ui/feedback/Error";
import Pagination from "@/components/ui/table/Pagination";
import ReturnList from "./ReturnList";
import ReturnFilterBar from "./ReturnFilterBar";
import AddReturnModal from "./modals/AddReturnModal";
import DetailReturnModal from "./modals/DetailReturnModal";
import UpdateReturnModal from "./modals/UpdateReturnModal";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { ExcelColumn, fetchAllPaginated } from "@/utils/excel/exportExcel";
import { useTranslations } from "next-intl";

// Kolom export retur (untuk laporan retur & kerugian).
const RETURN_EXPORT_COLUMNS: ExcelColumn<Return>[] = [
    { header: "No. Order", type: "text", width: 22, value: (r) => r.orderItem?.order?.orderId },
    { header: "Tanggal", type: "date", width: 16, value: (r) => r.createdAt },
    { header: "Produk", type: "text", width: 30, value: (r) => r.orderItem?.product?.name || r.orderItem?.productName },
    { header: "Pelanggan", type: "text", width: 22, value: (r) => r.orderItem?.order?.user?.name },
    { header: "Qty", type: "number", width: 8, numFmt: "0", value: (r) => r.quantity },
    { header: "Alasan", type: "text", width: 30, value: (r) => r.reason },
    { header: "Hasil Retur", type: "text", width: 16, value: (r) => (r.resolution === "REPLACEMENT" ? "Tukar Barang" : r.resolution === "REFUND" ? "Uang Kembali" : "-") },
    { header: "Refund (Rp)", type: "number", width: 16, value: (r) => r.refundAmount },
    { header: "Diganti Distributor", type: "text", width: 18, value: (r) => (typeof r.replacedFromDistributor === "boolean" ? (r.replacedFromDistributor ? "Ya" : "Tidak") : "-") },
    { header: "Catatan Admin", type: "text", width: 36, value: (r) => r.adminNotes },
];

export default function ReturnsSection() {
    const t = useTranslations("pages.returns");
    const tExport = useTranslations("exportModal");

    const [search, setSearch] = useState("");
    const [replacedFilter, setReplacedFilter] = useState<"all" | "true" | "false">("all");
    const [sortField, setSortField] = useState<string>("createdAt");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedReturn, setSelectedReturn] = useState<Return | null>(null);
    const [editReturn, setEditReturn] = useState<Return | null>(null);

    const [returns, setReturns] = useState<Return[]>([]);
    const [totalItems, setTotalItems] = useState(0);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, sortField, sortOrder, pageSize, replacedFilter]);

    const filters = {
        page: currentPage,
        limit: pageSize,
        search,
        replaced: replacedFilter,
        sortField,
        sortOrder,
    };

    const { data, isLoading, isError, refetch } = useReturns(filters);
    const { data: summaryData } = useReturnSummary("all");

    const fetchAllForExport = useCallback(async (): Promise<Return[]> => {
        const rows = await fetchAllPaginated<Return, ReturnQuery>(fetchReturns, {
            search,
            replaced: replacedFilter,
            sortField,
            sortOrder,
        });
        if (rows.length === 0) return rows;

        // Rincian di akhir mengikuti logika backend (netLoss = totalLoss - totalRecovered):
        // Total Refund (kotor) -> yang Diganti Distributor (balik) -> Kerugian Bersih.
        // Number() wajib: field uang datang dari API sebagai string, tanpa ini "+" malah concat.
        const totalQuantity = rows.reduce((sum, r) => sum + Number(r.quantity || 0), 0);
        const totalRefund = rows.reduce((sum, r) => sum + Number(r.refundAmount || 0), 0);
        const recoveredQty = rows.reduce(
            (sum, r) => sum + (r.replacedFromDistributor ? Number(r.quantity || 0) : 0),
            0,
        );
        const recoveredRefund = rows.reduce(
            (sum, r) => sum + (r.replacedFromDistributor ? Number(r.refundAmount || 0) : 0),
            0,
        );

        // Baris ringkasan: label ditaruh di kolom No. Order; replacedFromDistributor
        // sengaja undefined supaya kolom "Diganti Distributor" tampil "-".
        const summaryRow = (label: string, qty: number, refund: number) =>
            ({
                orderItem: { order: { orderId: label } },
                quantity: qty,
                refundAmount: refund,
            } as unknown as Return);

        return [
            ...rows,
            summaryRow("TOTAL REFUND", totalQuantity, totalRefund),
            summaryRow("Sudah Tertukar Distributor", recoveredQty, recoveredRefund),
            summaryRow("REFUND BERSIH", 0, totalRefund - recoveredRefund),
        ];
    }, [search, replacedFilter, sortField, sortOrder]);

    useEffect(() => {
        if (data) {
            setReturns(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
        }
    }, [data]);

    if (isError) return <ErrorComponent />;

    const summary = summaryData?.data;

    const formatRp = (n: number) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(n);

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">{t("title")}</h2>
                        <p className="text-sm text-gray-500 mt-1">{t("subtitle")}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setIsExportOpen(true)}
                            className="group inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-5 py-3 text-base font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-50"
                        >
                            <FaFileExcel className="text-emerald-500 transition-colors group-hover:text-emerald-600" />
                            <span>{tExport("button")}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsAddOpen(true)}
                            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-base group bg-white hover:bg-blue-50 border border-blue-300 hover:border-blue-400 px-6 py-3 rounded-lg transition-all duration-200"
                        >
                            <FaPlus className="text-blue-400 group-hover:text-blue-600 transition-colors" />
                            <span>{t("addReturn")}</span>
                        </button>
                    </div>
                </div>

                {summary && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <SummaryCard
                            label={t("totalCases")}
                            value={`${summary.totalReturns} (${summary.totalQuantity} item)`}
                            color="text-gray-800"
                        />
                        <SummaryCard
                            label={t("totalRecovered")}
                            value={formatRp(summary.totalRecovered)}
                            color="text-green-600"
                        />
                        <SummaryCard
                            label={t("netLoss")}
                            value={formatRp(summary.netLoss)}
                            color="text-red-600"
                        />
                    </div>
                )}

                <ReturnFilterBar
                    search={search}
                    setSearch={setSearch}
                    replacedFilter={replacedFilter}
                    setReplacedFilter={setReplacedFilter}
                    sortField={sortField}
                    setSortField={setSortField}
                    sortOrder={sortOrder}
                    setSortOrder={setSortOrder}
                    setPageSize={setPageSize}
                />

                <ReturnList
                    returns={returns}
                    onLoading={isLoading}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onClickDetail={(ret) => {
                        setSelectedReturn(ret);
                        setIsDetailOpen(true);
                    }}
                    onClickEdit={(ret) => {
                        setEditReturn(ret);
                        setIsEditOpen(true);
                    }}
                />

                <Pagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalItems={totalItems}
                    pageSize={pageSize}
                />
            </div>

            <AddReturnModal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                onDone={refetch}
            />

            <ExportPreviewModal<Return>
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                entity={t("exportEntity")}
                columns={RETURN_EXPORT_COLUMNS}
                fetchAll={fetchAllForExport}
                fileNamePrefix="retur"
                sheetName="Retur"
                searchTerm={search}
            />

            <DetailReturnModal
                isOpen={isDetailOpen}
                returnData={selectedReturn}
                onClose={() => {
                    setIsDetailOpen(false);
                    setSelectedReturn(null);
                }}
                onDone={refetch}
            />

            <UpdateReturnModal
                isOpen={isEditOpen}
                returnData={editReturn}
                onClose={() => {
                    setIsEditOpen(false);
                    setEditReturn(null);
                }}
                onDone={refetch}
            />
        </>
    );
}

function SummaryCard({
    label,
    value,
    color,
}: {
    label: string;
    value: string;
    color: string;
}) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="text-xs text-gray-500 mb-1">{label}</div>
            <div className={`text-lg font-semibold ${color}`}>{value}</div>
        </div>
    );
}
