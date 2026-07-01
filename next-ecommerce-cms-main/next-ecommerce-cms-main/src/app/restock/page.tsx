"use client";

import { useCallback, useEffect, useState } from "react";
import { FaFileExcel, FaBoxOpen } from "react-icons/fa";
import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/layout/PageHeader";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import Pagination from "@/components/ui/table/Pagination";
import ErrorComponent from "@/components/ui/feedback/Error";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import NumberField from "@/components/NumberField";
import { ExcelColumn } from "@/utils/excel/exportExcel";
import { filterData } from "@/utils/dataUtils";
import { useRestockRecommendations } from "@/satelite/services/productService";
import {
    fetchRestockRecommendations,
    RestockItem,
} from "@/satelite/hook/product/useRestockRecommendations";
import RestockList from "./RestockList";
import LowStockSection from "./LowStockSection";

const formatCurrency = (amount: number | undefined) => {
    if (!amount) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

const RESTOCK_SORT_FIELDS: (keyof RestockItem)[] = [
    "recommendedQty",
    "daysOfStockLeft",
    "stock",
    "totalSold",
    "estimatedCost",
    "name",
];

export default function RestockPage() {
    const t = useTranslations("pages.restock");
    const tExport = useTranslations("exportModal");

    // Parameter perhitungan reorder point (disimpan string agar pas dengan NumberField).
    const [windowDays, setWindowDays] = useState("30");
    const [leadTimeDays, setLeadTimeDays] = useState("7");
    const [safetyDays, setSafetyDays] = useState("3");

    // Nilai numerik yang dipakai untuk query (fallback ke default kalau kosong).
    const numWindowDays = Number(windowDays) || 30;
    const numLeadTimeDays = Number(leadTimeDays) || 7;
    const numSafetyDays = Number(safetyDays) || 3;

    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof RestockItem>("recommendedQty");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isExportOpen, setIsExportOpen] = useState(false);

    const params = {
        windowDays: numWindowDays,
        leadTimeDays: numLeadTimeDays,
        safetyDays: numSafetyDays,
    };

    const { data, isLoading, isError } = useRestockRecommendations(params);

    const items = data?.data?.items ?? [];
    const totalProducts = data?.data?.summary?.totalProducts ?? 0;
    const totalEstimatedCost = data?.data?.summary?.totalEstimatedCost ?? 0;

    // Jumlah baris setelah filter pencarian (selaras dengan filter di RestockList)
    // supaya total halaman pagination akurat saat admin mencari.
    const filteredCount = filterData(items, search, ["name", "code"]).length;

    useEffect(() => {
        setCurrentPage(1);
    }, [search, sortField, sortOrder, pageSize, windowDays, leadTimeDays, safetyDays]);

    const RESTOCK_EXPORT_COLUMNS: ExcelColumn<RestockItem>[] = [
        { header: "Kode", type: "text", width: 16, value: (r) => r.code ?? "" },
        { header: "Nama Produk", type: "text", width: 36, value: (r) => r.name },
        { header: "Kategori", type: "text", width: 22, value: (r) => r.category?.name ?? "" },
        { header: "Stok", type: "number", width: 10, numFmt: "0", value: (r) => r.stock },
        { header: "Terjual", type: "number", width: 10, numFmt: "0", value: (r) => r.totalSold },
        { header: "Rata/Hari", type: "number", width: 12, value: (r) => r.avgDailySales },
        { header: "Sisa Hari Stok", type: "number", width: 14, value: (r) => r.daysOfStockLeft ?? 0 },
        { header: "Saran Pesan", type: "number", width: 14, numFmt: "0", value: (r) => r.recommendedQty },
        { header: "Harga Beli", type: "number", width: 16, value: (r) => r.purchasePrice },
        { header: "Estimasi Biaya", type: "number", width: 18, value: (r) => r.estimatedCost },
    ];

    const fetchAllForExport = useCallback(async (): Promise<RestockItem[]> => {
        const res = await fetchRestockRecommendations({
            windowDays: numWindowDays,
            leadTimeDays: numLeadTimeDays,
            safetyDays: numSafetyDays,
        });
        const rows = res.data?.items ?? [];
        if (rows.length === 0) return rows;

        // Baris TOTAL: jumlahkan kolom yang aditif (saran pesan & estimasi biaya).
        const totalQty = rows.reduce((sum, r) => sum + Number(r.recommendedQty || 0), 0);
        const totalCost = rows.reduce((sum, r) => sum + Number(r.estimatedCost || 0), 0);
        return [
            ...rows,
            {
                id: "__total__",
                code: "",
                name: "TOTAL",
                unit: null,
                imageUrl: null,
                category: null,
                stock: 0,
                totalSold: 0,
                avgDailySales: 0,
                reorderPoint: 0,
                recommendedQty: totalQty,
                daysOfStockLeft: null,
                purchasePrice: 0,
                estimatedCost: totalCost,
                hasPurchasePrice: true,
            },
        ];
    }, [numWindowDays, numLeadTimeDays, numSafetyDays]);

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

                {/* Kartu ringkasan */}
                <div className="bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white/80 text-sm font-medium uppercase tracking-wide">
                                {t("totalEstimatedCost")}
                            </p>
                            <p className="text-white text-3xl font-bold mt-1">
                                {formatCurrency(totalEstimatedCost)}
                            </p>
                            <p className="text-white/70 text-sm mt-2">
                                {t("productsNeedRestock", { count: totalProducts })}
                            </p>
                        </div>
                        <div className="bg-white/20 rounded-full p-4">
                            <FaBoxOpen className="text-white text-3xl" />
                        </div>
                    </div>
                </div>

                {/* Parameter perhitungan reorder point */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-7 space-y-5">
                    <div>
                        <h3 className="text-base font-semibold text-gray-900">{t("paramTitle")}</h3>
                        <p className="mt-1 text-sm text-gray-500">{t("paramSubtitle")}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {t("windowDays")}
                            </label>
                            <NumberField
                                value={windowDays}
                                onChange={setWindowDays}
                                step={1}
                                min={1}
                                placeholder="30"
                            />
                            <p className="mt-1 text-xs text-gray-400">{t("windowDaysHint")}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {t("leadTimeDays")}
                            </label>
                            <NumberField
                                value={leadTimeDays}
                                onChange={setLeadTimeDays}
                                step={1}
                                min={1}
                                placeholder="7"
                            />
                            <p className="mt-1 text-xs text-gray-400">{t("leadTimeDaysHint")}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {t("safetyDays")}
                            </label>
                            <NumberField
                                value={safetyDays}
                                onChange={setSafetyDays}
                                step={1}
                                min={1}
                                placeholder="3"
                            />
                            <p className="mt-1 text-xs text-gray-400">{t("safetyDaysHint")}</p>
                        </div>
                    </div>
                </div>

                <SearchSortBar
                    search={search}
                    setSearch={setSearch}
                    sortFields={RESTOCK_SORT_FIELDS}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    setSortField={setSortField}
                    setSortOrder={setSortOrder}
                    pageSizes={[10, 15, 20, 50]}
                    setPageSize={setPageSize}
                    sortFieldLabels={{
                        recommendedQty: t("sortSuggested"),
                        daysOfStockLeft: t("sortDaysLeft"),
                        stock: t("sortStock"),
                        totalSold: t("sortSold"),
                        estimatedCost: t("sortEstCost"),
                        name: t("sortName"),
                    }}
                />

                <RestockList
                    onLoading={isLoading}
                    items={items}
                    search={search}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    currentPage={currentPage}
                    pageSize={pageSize}
                />

                <Pagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalItems={filteredCount}
                    pageSize={pageSize}
                />

                {/* Section terpisah: daftar produk yang stoknya menipis (ambang bisa diatur) */}
                <LowStockSection />
            </div>

            <ExportPreviewModal<RestockItem>
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                entity={t("exportEntity")}
                columns={RESTOCK_EXPORT_COLUMNS}
                fetchAll={fetchAllForExport}
                fileNamePrefix="rekomendasi-restok"
                sheetName="Rekomendasi Restok"
                searchTerm={search}
            />
        </>
    );
}
