"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FaCalendarDay, FaBoxOpen, FaArrowRight, FaFileExcel } from "react-icons/fa";
import { GiReturnArrow } from "react-icons/gi";
import ErrorComponent from "@/components/ui/feedback/Error";
import InlineSelect from "@/components/ui/forms/InlineSelect";
import { useReturnSummary } from "@/satelite/services/returnService";
import { fetchReturnReportDetail } from "@/satelite/hook/return/useReturnSummary";
import { useAvailableYears } from "@/satelite/services/statisticService";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { ExcelColumn } from "@/utils/excel/exportExcel";
import { useTranslations } from "next-intl";

type ReturnRow = {
    orderId: string;
    date: string;
    product: string;
    customer: string;
    quantity: number;
    reason: string;
    resolution: string;
    refund: number;
    replaced: string;
};

// Kolom export laporan retur (daftar retur pada periode + baris TOTAL).
const RETURN_REPORT_COLUMNS: ExcelColumn<ReturnRow>[] = [
    { header: "No. Order", type: "text", width: 22, value: (r) => r.orderId },
    { header: "Tanggal", type: "date", width: 16, value: (r) => r.date },
    { header: "Produk", type: "text", width: 30, value: (r) => r.product },
    { header: "Pelanggan", type: "text", width: 22, value: (r) => r.customer },
    { header: "Qty", type: "number", width: 8, numFmt: "0", value: (r) => r.quantity },
    { header: "Alasan", type: "text", width: 28, value: (r) => r.reason },
    { header: "Hasil Retur", type: "text", width: 16, value: (r) => r.resolution },
    { header: "Refund (Rp)", type: "number", width: 16, value: (r) => r.refund },
    { header: "Diganti Distributor", type: "text", width: 18, value: (r) => r.replaced },
];

const formatCurrency = (amount: number | undefined) => {
    if (!amount) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

type Mode = "today" | "date" | "month" | "year" | "all";

const todayStr = () => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
};

export default function ReturnLossReport() {
    const t = useTranslations("pages.returnLossReport");
    const tExport = useTranslations("exportModal");
    const router = useRouter();

    const now = useMemo(() => new Date(), []);
    const [mode, setMode] = useState<Mode>("all");
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string>(todayStr());
    const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState<string>(String(now.getFullYear()));

    const { data: yearsData } = useAvailableYears();
    const years = useMemo(() => {
        const list = yearsData?.data?.availableYears ?? [];
        const current = now.getFullYear();
        return list.includes(current) ? list : [current, ...list];
    }, [yearsData, now]);

    const monthNames = useMemo(
        () =>
            Array.from({ length: 12 }, (_, i) =>
                new Intl.DateTimeFormat("id-ID", { month: "long" }).format(
                    new Date(2000, i, 1),
                ),
            ),
        [],
    );

    const { year, month, date } = useMemo(() => {
        if (mode === "today") return { year: "", month: undefined, date: todayStr() };
        if (mode === "date") return { year: "", month: undefined, date: selectedDate };
        if (mode === "month")
            return { year: selectedYear, month: String(selectedMonth), date: undefined };
        if (mode === "year") return { year: selectedYear, month: undefined, date: undefined };
        return { year: "all", month: undefined, date: undefined };
    }, [mode, selectedDate, selectedMonth, selectedYear]);

    const { data, isLoading, isError } = useReturnSummary(year, month, date);

    // Export = daftar retur pada periode terpilih + baris TOTAL.
    const fetchAllForExport = useCallback(async (): Promise<ReturnRow[]> => {
        const res = await fetchReturnReportDetail(year, month, date);
        const report = res.data.returnReport;
        const rows: ReturnRow[] = (report.returns ?? []).map((r) => ({
            orderId: r.orderId ?? "-",
            date: r.date,
            product: r.productName ?? "-",
            customer: r.customerName ?? "-",
            quantity: r.quantity,
            reason: r.reason ?? "-",
            resolution:
                r.resolution === "REPLACEMENT"
                    ? "Tukar Barang"
                    : r.resolution === "REFUND"
                      ? "Uang Kembali"
                      : "-",
            refund: r.refundAmount,
            replaced: r.replacedFromDistributor ? "Ya" : "Tidak",
        }));
        // Rincian mengikuti backend (netLoss = totalLoss - totalRecovered):
        // Total Refund (kotor) -> yang Diganti Distributor (balik) -> Kerugian Bersih.
        const recoveredQty = (report.returns ?? []).reduce(
            (sum, r) => sum + (r.replacedFromDistributor ? r.quantity : 0),
            0,
        );
        const summaryRow = (
            label: string,
            quantity: number,
            refund: number,
        ): ReturnRow => ({
            orderId: label,
            date: "",
            product: "",
            customer: "",
            quantity,
            reason: "",
            resolution: "",
            refund,
            replaced: "-",
        });
        rows.push(
            summaryRow("TOTAL REFUND", report.totalQuantity, report.totalLoss),
            summaryRow("Sudah Tertukar Distributor", recoveredQty, report.totalRecovered),
            summaryRow("REFUND BERSIH", 0, report.netLoss),
        );
        return rows;
    }, [year, month, date]);

    const periodLabel = useMemo(() => {
        if (mode === "today") return t("periodToday");
        if (mode === "date") {
            return new Intl.DateTimeFormat("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
            }).format(new Date(`${selectedDate}T00:00:00`));
        }
        if (mode === "month")
            return `${monthNames[selectedMonth - 1]} ${selectedYear}`;
        if (mode === "year") return t("periodYear", { year: selectedYear });
        return t("periodAll");
    }, [mode, selectedDate, selectedMonth, selectedYear, monthNames, t]);

    const subLabel = useMemo(() => {
        if (mode === "today") {
            return new Intl.DateTimeFormat("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
            }).format(now);
        }
        return null;
    }, [mode, now]);

    if (isError) return <ErrorComponent />;

    const summary = data?.data;

    const tabs: { key: Mode; label: string }[] = [
        { key: "today", label: t("tabToday") },
        { key: "date", label: t("tabDate") },
        { key: "month", label: t("tabMonth") },
        { key: "year", label: t("tabYear") },
        { key: "all", label: t("tabAll") },
    ];

    return (
        <>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">{t("title")}</h2>
                    <p className="text-gray-500 text-sm mt-1">{t("subtitle")}</p>
                </div>
                <button
                    type="button"
                    onClick={() => setIsExportOpen(true)}
                    className="group inline-flex shrink-0 items-center gap-2 rounded-lg border border-emerald-300 bg-white px-5 py-2.5 text-sm font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-50"
                >
                    <FaFileExcel className="text-emerald-500 transition-colors group-hover:text-emerald-600" />
                    <span>{tExport("button")}</span>
                </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setMode(tab.key)}
                            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition ${
                                mode === tab.key
                                    ? "bg-red-600 text-white shadow"
                                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => router.push("/orders#returns")}
                    className="flex items-center gap-2 text-red-700 font-medium text-sm group hover:text-red-800 bg-red-50 hover:bg-red-100 border border-red-400 px-4 py-2 rounded-lg transition-all duration-300"
                >
                    <span>{t("viewAllReturns")}</span>
                    <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
                </button>
            </div>

            {(mode === "date" || mode === "month" || mode === "year") && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-wrap items-end gap-4">
                    {mode === "date" && (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">
                                {t("selectDate")}
                            </label>
                            <input
                                type="date"
                                value={selectedDate}
                                max={todayStr()}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="p-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring focus:ring-red-300"
                            />
                        </div>
                    )}

                    {mode === "month" && (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">
                                {t("selectMonth")}
                            </label>
                            <InlineSelect
                                value={selectedMonth}
                                onChange={(v) => setSelectedMonth(Number(v))}
                                accent="red"
                                allValue={String(now.getMonth() + 1)}
                                options={monthNames.map((name, idx) => ({
                                    value: idx + 1,
                                    label: name,
                                }))}
                            />
                        </div>
                    )}

                    {(mode === "month" || mode === "year") && (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">
                                {t("selectYear")}
                            </label>
                            <InlineSelect
                                value={selectedYear}
                                onChange={(v) => setSelectedYear(v)}
                                accent="red"
                                allValue={String(now.getFullYear())}
                                options={years.map((y) => ({
                                    value: String(y),
                                    label: String(y),
                                }))}
                            />
                        </div>
                    )}
                </div>
            )}

            <div className="bg-gradient-to-r from-red-600 to-rose-500 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-white/80 text-sm font-medium uppercase tracking-wide flex items-center gap-2">
                            <FaCalendarDay /> {periodLabel}
                        </p>
                        {subLabel && (
                            <p className="text-white/90 text-sm font-medium mt-1">{subLabel}</p>
                        )}
                        <p className="text-white text-4xl font-bold mt-2">
                            {isLoading ? "..." : formatCurrency(summary?.netLoss)}
                        </p>
                        <p className="text-white/70 text-sm mt-2 flex items-center gap-1.5">
                            <FaBoxOpen className="text-xs" />
                            {isLoading
                                ? "..."
                                : t("returnCount", {
                                      count: summary?.totalReturns ?? 0,
                                      qty: summary?.totalQuantity ?? 0,
                                  })}
                        </p>
                    </div>
                    <div className="bg-white/20 rounded-full p-4">
                        <GiReturnArrow className="text-white text-4xl" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BreakdownCard
                    label={t("totalRecovered")}
                    value={formatCurrency(summary?.totalRecovered)}
                    color="text-green-600"
                    loading={isLoading}
                />
                <BreakdownCard
                    label={t("pendingReplacement")}
                    value={
                        isLoading
                            ? "..."
                            : t("pendingCount", { count: summary?.pendingReplacement ?? 0 })
                    }
                    color="text-red-600"
                    loading={isLoading}
                />
            </div>

            <p className="text-xs text-gray-400">{t("note")}</p>
        </div>

        <ExportPreviewModal<ReturnRow>
            isOpen={isExportOpen}
            onClose={() => setIsExportOpen(false)}
            entity={t("exportEntity")}
            columns={RETURN_REPORT_COLUMNS}
            fetchAll={fetchAllForExport}
            fileNamePrefix="laporan-retur"
            sheetName="Retur"
            searchTerm={periodLabel}
        />
        </>
    );
}

function BreakdownCard({
    label,
    value,
    color,
    loading,
    icon,
}: {
    label: string;
    value: string;
    color: string;
    loading?: boolean;
    icon?: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="text-xs text-gray-500 mb-1 flex items-center gap-1.5">
                {icon}
                {label}
            </div>
            <div className={`text-lg font-semibold ${color}`}>
                {loading ? "..." : value}
            </div>
        </div>
    );
}
