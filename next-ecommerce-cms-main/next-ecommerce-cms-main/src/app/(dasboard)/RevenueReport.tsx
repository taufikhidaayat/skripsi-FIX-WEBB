"use client";

import { useCallback, useMemo, useState } from "react";
import { FaCheckCircle, FaCalendarDay, FaFileExcel } from "react-icons/fa";
import { BiWallet } from "react-icons/bi";
import ErrorComponent from "@/components/ui/feedback/Error";
import InlineSelect from "@/components/ui/forms/InlineSelect";
import { useRevenueReport, useAvailableYears } from "@/satelite/services/statisticService";
import { RevenueReportParams, fetchRevenueDetail } from "@/satelite/hook/statistics/useRevenueReport";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { ExcelColumn } from "@/utils/excel/exportExcel";
import { useTranslations } from "next-intl";

type RevenueTxnRow = { orderId: string; date: string; customer: string; method: string; total: number };

const prettyEnum = (s?: string) => {
    if (!s) return "-";
    const text = s.replace(/_/g, " ").toLowerCase();
    return text.charAt(0).toUpperCase() + text.slice(1);
};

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

export default function RevenueReport() {
    const t = useTranslations("pages.revenue");
    const tExport = useTranslations("exportModal");

    const now = new Date();
    const [mode, setMode] = useState<Mode>("today");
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
                    new Date(2000, i, 1)
                )
            ),
        []
    );

    const params: RevenueReportParams = useMemo(() => {
        if (mode === "date") return { date: selectedDate };
        if (mode === "month") return { month: selectedMonth, year: selectedYear };
        if (mode === "year") return { year: selectedYear };
        if (mode === "all") return { all: "true" };
        return {};
    }, [mode, selectedDate, selectedMonth, selectedYear]);

    const { data, isLoading, isError } = useRevenueReport(params);

    const periodLabel = useMemo(() => {
        if (mode === "today") return t("periodToday");
        if (mode === "all") return t("periodAll");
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
        return t("periodYear", { year: selectedYear });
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

    // Export = daftar transaksi pada periode terpilih + baris TOTAL.
    const exportColumns: ExcelColumn<RevenueTxnRow>[] = useMemo(
        () => [
            { header: t("exportColOrderId"), type: "text", width: 22, value: (r) => r.orderId },
            { header: t("exportColDate"), type: "date", width: 14, value: (r) => r.date },
            { header: t("exportColCustomer"), type: "text", width: 24, value: (r) => r.customer },
            { header: t("exportColMethod"), type: "text", width: 16, value: (r) => r.method },
            { header: t("exportColTotal"), type: "number", width: 18, value: (r) => r.total },
        ],
        [t]
    );

    const fetchAllForExport = useCallback(async (): Promise<RevenueTxnRow[]> => {
        const res = await fetchRevenueDetail(params);
        const detail = res.data.revenueDetail;
        const rows: RevenueTxnRow[] = (detail.orders ?? []).map((o) => ({
            orderId: o.orderId,
            date: o.date,
            customer: o.customerName ?? "-",
            method: prettyEnum(o.paymentMethod),
            total: o.totalPrice,
        }));
        // Baris TOTAL di bawah
        rows.push({
            orderId: t("exportTotalRow"),
            date: "",
            customer: `${detail.totalOrders} ${t("exportTxnWord")}`,
            method: "",
            total: detail.totalRevenue,
        });
        return rows;
    }, [params, t]);

    if (isError) return <ErrorComponent />;

    const revenue = data?.data?.revenue;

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

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setMode(tab.key)}
                        className={`px-5 py-2.5 rounded-lg text-sm font-medium transition ${
                            mode === tab.key
                                ? "bg-blue-600 text-white shadow"
                                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Filter inputs */}
            {mode !== "today" && mode !== "all" && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-end gap-4 shadow-sm">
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
                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                                accent="blue"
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
                                accent="blue"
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

            {/* Revenue card */}
            <div className="relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-r from-white via-blue-50 to-sky-100 p-6 shadow-md ring-1 ring-blue-100">
                {/* Decorative color glow — mengisi ruang kosong dengan warna lembut */}
                <div className="pointer-events-none absolute -right-8 -top-12 h-44 w-44 rounded-full bg-blue-400/30 blur-3xl" />
                <div className="pointer-events-none absolute bottom-0 right-1/3 h-32 w-32 rounded-full bg-sky-300/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-10 right-10 h-28 w-28 rounded-full bg-indigo-300/20 blur-3xl" />

                <div className="relative flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-500">
                            <FaCalendarDay className="text-blue-400" /> {periodLabel}
                        </p>
                        {subLabel && (
                            <p className="mt-1 text-xs text-slate-400">
                                {subLabel}
                            </p>
                        )}
                        <p className="mt-2 bg-gradient-to-r from-blue-700 to-sky-500 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
                            {isLoading ? "..." : formatCurrency(revenue?.totalRevenue)}
                        </p>
                        <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 ring-1 ring-blue-100">
                            <FaCheckCircle className="text-[10px]" />
                            {isLoading
                                ? "..."
                                : t("orderCount", { count: revenue?.totalOrders ?? 0 })}
                        </span>
                    </div>
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-sky-400 text-white shadow-lg shadow-blue-500/30">
                        <BiWallet className="text-2xl" />
                    </div>
                </div>
            </div>

            <p className="text-xs text-gray-400">{t("note")}</p>
        </div>

        <ExportPreviewModal<RevenueTxnRow>
            isOpen={isExportOpen}
            onClose={() => setIsExportOpen(false)}
            entity={t("exportEntity")}
            columns={exportColumns}
            fetchAll={fetchAllForExport}
            fileNamePrefix="pendapatan"
            sheetName="Pendapatan"
            searchTerm={periodLabel}
        />
        </>
    );
}
