"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Chart,
    LineController,
    BarController,
    LineElement,
    BarElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Title,
    Tooltip,
    Legend,
    ChartTypeRegistry
} from "chart.js";

import {
    useMonthlySales,
    useTopCategories,
    useTopPaymentMethods,
    useTopSellingProducts,
    useMonthlyDistributorPayments,
    useTopDeliveryOptions,
    useAvailableYears,
    useRevenueReport,
    useDistributorPaymentsSummary,
} from "@/satelite/services/statisticService";
import ErrorComponent from "@/components/ui/feedback/Error";
import SalesChartSkeleton from "@/components/skeletons/dashboard/SalesChartSkeleton";
import PageHeader from "@/components/ui/layout/PageHeader";
import InlineSelect from "@/components/ui/forms/InlineSelect";
import { FaSyncAlt, FaFileExcel } from "react-icons/fa";
import { GiProfit } from "react-icons/gi";
import { useTranslations } from "next-intl";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { ExcelColumn, fetchAllPaginated } from "@/utils/excel/exportExcel";
import { fetchDistributors } from "@/satelite/hook/distributor/useDistributors";
import { fetchRevenueReport } from "@/satelite/hook/statistics/useRevenueReport";
import { fetchDistributorPaymentsSummary } from "@/satelite/hook/statistics/useDistributorPaymentsSummary";
import { fetchReturnSummary } from "@/satelite/hook/return/useReturnSummary";
import { Distributor } from "@/types/distributor/distributor";

Chart.register(
    LineController, BarController, LineElement, BarElement,
    CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend
);

// Kolom export distributor — disamakan dengan halaman Distributors agar formatnya konsisten.
const DISTRIBUTOR_EXPORT_COLUMNS: ExcelColumn<Distributor>[] = [
    { header: "Nama Distributor", type: "text", width: 28, value: (d) => d.name },
    { header: "Tanggal Transaksi", type: "date", width: 16, value: (d) => d.transactionDate },
    { header: "Jumlah (Rp)", type: "number", width: 16, value: (d) => d.amount },
    { header: "Catatan", type: "text", width: 40, value: (d) => d.note },
];

const pad2 = (n: number) => String(n).padStart(2, "0");

// Laporan keuntungan bersih: gabungan penjualan, pembayaran distributor, retur,
// dan keuntungan bersih untuk periode terpilih. Headers di-ID agar konsisten
// dengan modul export lain (produk/distributor/retur) yang juga hardcode ID.
type ProfitRow = { component: string; amount: number; note: string };

const PROFIT_REPORT_COLUMNS: ExcelColumn<ProfitRow>[] = [
    { header: "Komponen", type: "text", width: 34, value: (r) => r.component },
    { header: "Nilai (Rp)", type: "number", width: 20, value: (r) => r.amount },
    { header: "Keterangan", type: "text", width: 48, value: (r) => r.note },
];

function createChart(
    instances: Record<string, Chart | null>,
    key: string,
    ref: React.RefObject<HTMLCanvasElement>,
    type: keyof ChartTypeRegistry,
    labels: string[],
    dataset: { label: string; data: number[]; backgroundColor: string | string[]; borderColor?: string | string[]; tension?: number },
    title: string,
    tooltipFn: (ctx: { dataIndex: number; raw: number }) => string
) {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    if (instances[key]) instances[key]!.destroy();
    instances[key] = new Chart(ctx, {
        type,
        data: { labels, datasets: [dataset] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "top" },
                title: { display: true, text: title },
                tooltip: {
                    callbacks: {
                        label: (item) => tooltipFn({ dataIndex: item.dataIndex, raw: item.raw as number }),
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    // Hindari tick pecahan (0.5, 1.5, ...) untuk data berupa hitungan/jumlah
                    ticks: { precision: 0 },
                },
            },
        },
    });
}

function toMonthLabels(data: { month: number }[], monthNames: string[]) {
    return data.map((d) => monthNames[d.month - 1] || `Bulan ${d.month}`);
}

function LoadingSpinner() {
    return (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-10 h-10 border-t-4 border-b-4 border-gray-500 rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">Memuat data...</p>
        </div>
    );
}

export default function SalesChart() {
    const t = useTranslations("dashboard");
    const MONTH_NAMES = useMemo(() => t.raw("months") as string[], [t]);

    // ── Hydration fix: semua date-dependent state di-set HANYA di client ──
    const [ready, setReady] = useState(false);

    const [currentYear, setCurrentYear] = useState(0);
    const [currentMonth, setCurrentMonth] = useState(0);
    const [distributorYear, setDistributorYear] = useState("");
    const [detailYear, setDetailYear] = useState("");
    const [detailMonth, setDetailMonth] = useState(0);
    const [detailDate, setDetailDate] = useState("");

    // ── Filter kartu ringkasan (Penjualan/Distributor/Selisih): Tahun + Bulan + Tanggal ──
    // summaryMonth = 0 berarti "Semua Bulan"; summaryDate "" berarti tidak memilih hari spesifik
    const [summaryYear, setSummaryYear] = useState("");
    const [summaryMonth, setSummaryMonth] = useState(0);
    const [summaryDate, setSummaryDate] = useState("");

    // Export distributor (mengikuti periode kartu ringkasan: Tahun/Bulan/Tanggal)
    const [isExportOpen, setIsExportOpen] = useState(false);
    // Export laporan keuntungan bersih (penjualan − distributor − retur)
    const [isProfitExportOpen, setIsProfitExportOpen] = useState(false);

    useEffect(() => {
        const now = new Date();
        const y = now.getFullYear();
        const m = now.getMonth() + 1;
        setCurrentYear(y);
        setCurrentMonth(m);
        setDistributorYear(y.toString());
        setDetailYear(y.toString());
        setDetailMonth(m);
        setSummaryYear(y.toString());
        setSummaryMonth(m);
        setReady(true);
    }, []);

    // ── Refs ──
    const monthlySalesRef = useRef<HTMLCanvasElement>(null!);
    const distributorRef = useRef<HTMLCanvasElement>(null!);
    const topProductsRef = useRef<HTMLCanvasElement>(null!);
    const topCategoriesRef = useRef<HTMLCanvasElement>(null!);
    const topPaymentsRef = useRef<HTMLCanvasElement>(null!);
    const topDeliveryRef = useRef<HTMLCanvasElement>(null!);

    const charts = useRef<Record<string, Chart | null>>({
        monthly: null, distributor: null,
        topProducts: null, topCategories: null, topPayments: null, topDelivery: null,
    });

    // ── Available years ──
    const { data: yearsData } = useAvailableYears();
    const availableYears = yearsData?.data?.availableYears || [];
    const yearOptions = Array.from(
        new Set([...availableYears, ...(currentYear ? [currentYear] : [])])
    ).sort((a, b) => b - a);

    // ── Filter logic ──
    const isAllYearsDetail = detailYear === "all";

    const handleDetailYearChange = (val: string) => {
        setDetailYear(val);
        setDetailDate("");
        if (val === "all") setDetailMonth(0);
    };

    // ── Queries (HANYA fire setelah ready=true) ──
    const {
        data: monthlySales,
        isPending: isPendingMS,
        isError: isErrorMS,
    } = useMonthlySales({ year: distributorYear }, ready);

    const {
        data: distributorPayments,
        isPending: isPendingDP,
        isError: isErrorDP,
    } = useMonthlyDistributorPayments({ year: distributorYear }, ready);

    // ── Params periode untuk kartu ringkasan ──
    const summaryParams = useMemo(() => {
        if (summaryDate) return { date: summaryDate };
        if (summaryMonth > 0) return { month: summaryMonth, year: summaryYear };
        return { year: summaryYear };
    }, [summaryYear, summaryMonth, summaryDate]);

    // Ambil semua transaksi distributor lalu saring sesuai periode aktif (hari / bulan+tahun / tahun).
    // Endpoint distributor belum mendukung filter tanggal, jadi penyaringan dilakukan di sisi klien —
    // memakai komponen tanggal lokal agar sejalan dengan batas periode kartu ringkasan.
    const fetchDistributorsForExport = useCallback(async (): Promise<Distributor[]> => {
        const all = await fetchAllPaginated<Distributor>(fetchDistributors, {
            sortField: "transactionDate",
            sortOrder: "desc",
        });

        const inPeriod = all.filter((d) => {
            if (!d.transactionDate) return false;
            const dt = new Date(d.transactionDate);
            if (Number.isNaN(dt.getTime())) return false;
            if (summaryDate) {
                const iso = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
                return iso === summaryDate;
            }
            if (summaryMonth > 0) {
                return dt.getFullYear() === Number(summaryYear) && dt.getMonth() + 1 === summaryMonth;
            }
            return dt.getFullYear() === Number(summaryYear);
        });

        if (inPeriod.length === 0) return inPeriod;

        // Baris TOTAL di akhir. Number() wajib: field uang datang sebagai string dari API.
        const totalAmount = inPeriod.reduce((sum, d) => sum + Number(d.amount || 0), 0);
        return [
            ...inPeriod,
            { id: "__total__", name: "TOTAL", transactionDate: "", amount: totalAmount, note: "" },
        ];
    }, [summaryDate, summaryMonth, summaryYear]);

    // Laporan keuntungan bersih: ambil penjualan, pembayaran distributor, dan retur
    // untuk periode yang sama, lalu hitung selisih & keuntungan bersih.
    const fetchProfitReportForExport = useCallback(async (): Promise<ProfitRow[]> => {
        // Endpoint retur memakai argumen (year, month, date) terpisah — petakan dari periode.
        const returnArgs: [string, string | undefined, string | undefined] = summaryDate
            ? ["", undefined, summaryDate]
            : summaryMonth > 0
                ? [summaryYear, String(summaryMonth), undefined]
                : [summaryYear, undefined, undefined];

        const [rev, dist, ret] = await Promise.all([
            fetchRevenueReport(summaryParams),
            fetchDistributorPaymentsSummary(summaryParams),
            fetchReturnSummary(...returnArgs),
        ]);

        // Number() wajib: nilai uang dari API bisa datang sebagai string.
        const sales = Number(rev.data.revenue.totalRevenue || 0);
        const orders = Number(rev.data.revenue.totalOrders || 0);
        const distAmount = Number(dist.data.distributorSummary.totalAmount || 0);
        const distTx = Number(dist.data.distributorSummary.totalTransactions || 0);
        const netLoss = Number(ret.data.netLoss || 0);
        const totalReturns = Number(ret.data.totalReturns || 0);
        const returnQty = Number(ret.data.totalQuantity || 0);

        const margin = sales - distAmount;
        const netProfit = margin - netLoss;

        return [
            { component: "Penjualan (Pesanan Selesai)", amount: sales, note: `${orders} pesanan selesai` },
            { component: "Pembayaran Distributor", amount: distAmount, note: `${distTx} transaksi pembayaran` },
            { component: "Selisih (Penjualan − Distributor)", amount: margin, note: "Margin kotor sebelum retur" },
            { component: "Kerugian Retur (Bersih)", amount: netLoss, note: `${totalReturns} retur, ${returnQty} item (sudah dikurangi penggantian distributor)` },
            { component: "KEUNTUNGAN BERSIH", amount: netProfit, note: "Penjualan − Pembayaran Distributor − Kerugian Retur" },
        ];
    }, [summaryParams, summaryDate, summaryMonth, summaryYear]);

    const {
        data: salesSummary,
        isPending: isPendingSS,
        isError: isErrorSS,
    } = useRevenueReport(summaryParams, ready);

    const {
        data: distributorSummary,
        isPending: isPendingDS,
        isError: isErrorDS,
    } = useDistributorPaymentsSummary(summaryParams, ready);

    const detailFilter = detailDate
        ? { date: detailDate, topCount: 5 }
        : { year: detailYear, topCount: 5, month: detailMonth };

    const {
        data: topSellingProducts,
        isPending: isPendingTSP,
        isError: isErrorTSP,
    } = useTopSellingProducts(detailFilter, ready);

    const {
        data: topCategories,
        isPending: isPendingTC,
        isError: isErrorTC,
    } = useTopCategories(detailFilter, ready);

    const {
        data: topPaymentMethods,
        isPending: isPendingTPM,
        isError: isErrorTPM,
    } = useTopPaymentMethods(detailFilter, ready);

    const {
        data: topDeliveryOptions,
        isPending: isPendingTDO,
        isError: isErrorTDO,
    } = useTopDeliveryOptions(detailFilter, ready);

    // ── Chart rendering: Distributor section ──
    useEffect(() => {
        if (!monthlySales) return;
        const c = charts.current;
        const label = distributorYear === "all" ? t("allYears") : distributorYear;

        const ms = monthlySales.data.monthlySales;
        createChart(c, "monthly", monthlySalesRef, "line", toMonthLabels(ms, MONTH_NAMES), {
            label: t("salesIdr"),
            data: ms.map((i) => i.totalRevenue),
            backgroundColor: "rgba(16, 185, 129, 0.2)",
            borderColor: "rgba(16, 185, 129, 1)",
            tension: 0.4,
        }, t("monthlySalesChart", { label }),
            (ctx) => `${t("salesLabel")}: Rp ${ctx.raw.toLocaleString("id-ID")}`);

        if (distributorPayments) {
            const dp = distributorPayments.data.monthlyDistributorPayments;
            createChart(c, "distributor", distributorRef, "bar", toMonthLabels(dp, MONTH_NAMES), {
                label: t("distributorIdr"),
                data: dp.map((i) => i.totalAmount),
                backgroundColor: "rgba(245, 158, 11, 0.6)",
                borderColor: "rgba(245, 158, 11, 1)",
            }, t("monthlyDistributorChart", { label }),
                (ctx) => {
                    const d = dp[ctx.dataIndex];
                    return `Total: Rp ${ctx.raw.toLocaleString("id-ID")} (${d.totalTransactions} ${t("transactions")})`;
                });
        }

        return () => {
            ["monthly", "distributor"].forEach((k) => { if (c[k]) { c[k]!.destroy(); c[k] = null; } });
        };
    }, [monthlySales, distributorPayments, distributorYear, t, MONTH_NAMES]);

    // ── Chart rendering: Detail section ──
    useEffect(() => {
        if (!topSellingProducts || !topCategories || !topPaymentMethods || !topDeliveryOptions) return;
        const c = charts.current;

        const periodLabel = isAllYearsDetail
            ? t("allYears")
            : detailMonth === 0
                ? `${detailYear}`
                : `${MONTH_NAMES[detailMonth - 1]} ${detailYear}`;

        const products = topSellingProducts.data.topSellingProducts;
        if (products.length > 0) {
            createChart(c, "topProducts", topProductsRef, "bar",
                products.map((p) => p.name), {
                label: t("salesLabel"), data: products.map((p) => p.totalSales),
                backgroundColor: "rgba(139, 92, 246, 0.6)", borderColor: "rgba(139, 92, 246, 1)",
            }, t("bestSellingChart", { label: periodLabel }),
                (ctx) => {
                    const p = products[ctx.dataIndex];
                    return `Revenue: Rp ${p.totalRevenue.toLocaleString("id-ID")} | Harga: Rp ${p.price.toLocaleString("id-ID")}`;
                });
        } else if (c.topProducts) { c.topProducts.destroy(); c.topProducts = null; }

        const categories = topCategories.data.topCategories;
        if (categories.length > 0) {
            createChart(c, "topCategories", topCategoriesRef, "bar",
                categories.map((cat) => cat.category), {
                label: t("salesLabel"), data: categories.map((cat) => cat.totalSales),
                backgroundColor: "rgba(6, 182, 212, 0.6)", borderColor: "rgba(6, 182, 212, 1)",
            }, t("bestCategoryChart", { label: periodLabel }),
                (ctx) => `Revenue: Rp ${categories[ctx.dataIndex].totalRevenue.toLocaleString("id-ID")}`);
        } else if (c.topCategories) { c.topCategories.destroy(); c.topCategories = null; }

        const payments = topPaymentMethods.data.topPaymentMethods;
        if (payments.length > 0) {
            createChart(c, "topPayments", topPaymentsRef, "bar",
                payments.map((p) => p.paymentMethod === "BANK_TRANSFER" ? t("bankTransfer") : p.paymentMethod), {
                label: t("transactions"), data: payments.map((p) => p.totalTransactions),
                backgroundColor: "rgba(244, 63, 94, 0.6)", borderColor: "rgba(244, 63, 94, 1)",
            }, t("paymentMethodChart", { label: periodLabel }),
                (ctx) => `Revenue: Rp ${payments[ctx.dataIndex].totalRevenue.toLocaleString("id-ID")}`);
        } else if (c.topPayments) { c.topPayments.destroy(); c.topPayments = null; }

        const delivery = topDeliveryOptions.data.topDeliveryOptions;
        if (delivery.length > 0) {
            createChart(c, "topDelivery", topDeliveryRef, "bar",
                delivery.map((d) => d.orderType === "PICKUP" ? t("pickup") : d.orderType === "DELIVERY" ? t("delivery") : d.orderType), {
                label: t("transactions"), data: delivery.map((d) => d.totalTransactions),
                backgroundColor: "rgba(59, 130, 246, 0.6)",
                borderColor: "rgba(59, 130, 246, 1)",
            }, t("deliveryChart", { label: periodLabel }),
                (ctx) => `Revenue: Rp ${delivery[ctx.dataIndex].totalRevenue.toLocaleString("id-ID")}`);
        } else if (c.topDelivery) { c.topDelivery.destroy(); c.topDelivery = null; }

        return () => {
            ["topProducts", "topCategories", "topPayments", "topDelivery"].forEach((k) => {
                if (c[k]) { c[k]!.destroy(); c[k] = null; }
            });
        };
    }, [topSellingProducts, topCategories, topPaymentMethods, topDeliveryOptions, detailYear, detailMonth, isAllYearsDetail, t, MONTH_NAMES]);

    // ── Render ──
    if (!ready) return <SalesChartSkeleton />;

    // Kartu ringkasan → mengikuti mode periode
    const isSummaryLoading = isPendingSS || isPendingDS;
    const isSummaryError = isErrorSS || isErrorDS;
    // Grafik → mengikuti selector tahun grafik sendiri
    const isChartLoading = isPendingMS || isPendingDP;
    const isChartError = isErrorMS || isErrorDP;
    const isDetailLoading = isPendingTSP || isPendingTC || isPendingTPM || isPendingTDO;
    const isDetailError = isErrorTSP || isErrorTC || isErrorTPM || isErrorTDO;

    const totalSales = salesSummary?.data?.revenue?.totalRevenue || 0;
    const totalDistAmount = distributorSummary?.data?.distributorSummary?.totalAmount || 0;
    const totalDistTx = distributorSummary?.data?.distributorSummary?.totalTransactions || 0;

    const summaryPeriodLabel = summaryDate
        ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${summaryDate}T00:00:00`))
        : summaryMonth > 0
            ? `${MONTH_NAMES[summaryMonth - 1]} ${summaryYear}`
            : `${summaryYear}`;

    const distYearLabel = distributorYear === "all" ? t("allYears") : `${distributorYear}`;
    const detailPeriodLabel = detailDate
        ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${detailDate}T00:00:00`))
        : isAllYearsDetail
            ? t("allYears")
            : detailMonth === 0
                ? `${t("allMonths")} ${detailYear}`
                : `${MONTH_NAMES[detailMonth - 1]} ${detailYear}`;

    const hasProducts = (topSellingProducts?.data?.topSellingProducts?.length || 0) > 0;
    const hasCategories = (topCategories?.data?.topCategories?.length || 0) > 0;
    const hasPayments = (topPaymentMethods?.data?.topPaymentMethods?.length || 0) > 0;
    const hasDelivery = (topDeliveryOptions?.data?.topDeliveryOptions?.length || 0) > 0;
    const hasAnyDetail = hasProducts || hasCategories || hasPayments || hasDelivery;

    return (
        <div className="flex flex-col justify-between items-start mb-6 mx-2">
            <div className="grid gap-6 w-full">
                <PageHeader
                    title={t("salesSummary")}
                    subtitle={t("salesSummarySubtitle")}
                    className="mb-0 mx-2"
                    actionElement={
                        <div className="flex items-center gap-3 flex-wrap">
                            <button
                                type="button"
                                onClick={() => setIsProfitExportOpen(true)}
                                className="group inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-base font-medium text-white shadow-sm transition-all duration-200 hover:bg-emerald-700"
                            >
                                <GiProfit className="text-lg text-white/90 transition-colors group-hover:text-white" />
                                <span>{t("exportProfit")}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsExportOpen(true)}
                                className="group inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-5 py-3 text-base font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-50"
                            >
                                <FaFileExcel className="text-emerald-500 transition-colors group-hover:text-emerald-600" />
                                <span>{t("exportDistributor")}</span>
                            </button>
                        </div>
                    }
                />

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 1: PENJUALAN & DISTRIBUTOR         */}
                {/* ═══════════════════════════════════════════ */}
                <div className="flex items-center justify-between mx-2 flex-wrap gap-3">
                    <h2 className="text-lg font-bold text-gray-800">{t("salesAndDistributor")}</h2>
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-orange-600 font-medium">{t("yearLabel")}</label>
                            <InlineSelect
                                value={summaryYear}
                                onChange={(v) => { setSummaryYear(v); setSummaryDate(""); }}
                                accent="orange"
                                allValue={currentYear ? String(currentYear) : undefined}
                                options={yearOptions.map((y) => ({ value: String(y), label: String(y) }))}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-orange-600 font-medium">{t("monthLabel")}</label>
                            <InlineSelect
                                value={summaryMonth}
                                onChange={(v) => { setSummaryMonth(Number(v)); setSummaryDate(""); }}
                                accent="orange"
                                allValue={currentMonth ? String(currentMonth) : undefined}
                                options={[
                                    { value: 0, label: t("allMonths") },
                                    ...MONTH_NAMES.map((name, i) => ({ value: i + 1, label: name })),
                                ]}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-orange-600 font-medium">{t("dayLabel")}</label>
                            <input
                                type="date"
                                value={summaryDate}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    setSummaryDate(v);
                                    // Saat pakai date picker, kembalikan Tahun & Bulan ke default (netral)
                                    if (v) {
                                        setSummaryYear(String(currentYear));
                                        setSummaryMonth(currentMonth);
                                    }
                                }}
                                className={`px-3 py-2 border rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 ${summaryDate ? "border-orange-400 bg-orange-50 text-orange-700" : "border-gray-300 bg-white"}`}
                            />
                        </div>
                        {(!!summaryDate || String(summaryYear) !== String(currentYear) || summaryMonth !== currentMonth) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSummaryDate("");
                                    setSummaryYear(String(currentYear));
                                    setSummaryMonth(currentMonth);
                                }}
                                title={t("resetDate")}
                                aria-label={t("resetDate")}
                                className="flex items-center justify-center w-8 h-8 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition"
                            >
                                <FaSyncAlt size={13} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Kartu ringkasan → mengikuti mode periode */}
                {isSummaryError ? (
                    <ErrorComponent />
                ) : isSummaryLoading ? (
                    <LoadingSpinner />
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mx-2">
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-5">
                            <p className="text-xs text-orange-600 uppercase tracking-wide font-semibold">{t("salesLabel")} {summaryPeriodLabel}</p>
                            <p className="text-2xl font-bold text-orange-800 mt-1">Rp {totalSales.toLocaleString("id-ID")}</p>
                            <p className="text-xs text-orange-500 mt-1">{t("fromCompletedOrders")}</p>
                        </div>
                        <div className="bg-gradient-to-br from-orange-50 to-amber-100 border border-amber-200 rounded-xl p-5">
                            <p className="text-xs text-amber-600 uppercase tracking-wide font-semibold">{t("distributorPayments")} {summaryPeriodLabel}</p>
                            <p className="text-2xl font-bold text-amber-800 mt-1">Rp {totalDistAmount.toLocaleString("id-ID")}</p>
                            <p className="text-xs text-amber-500 mt-1">{totalDistTx} {t("transactions")}</p>
                        </div>
                        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-xl p-5">
                            <p className="text-xs text-emerald-600 uppercase tracking-wide font-semibold">{t("difference")} ({t("differenceDesc")})</p>
                            <p className="text-2xl font-bold text-emerald-800 mt-1">Rp {(totalSales - totalDistAmount).toLocaleString("id-ID")}</p>
                            <p className="text-xs text-emerald-500 mt-1">{t("estimatedMargin")}</p>
                        </div>
                    </div>
                )}

                {/* Grafik bulanan → selector tahun sendiri */}
                <div className="flex items-center justify-between mx-2 flex-wrap gap-3">
                    <h3 className="text-base font-semibold text-gray-700">{t("monthlySales")} &amp; {t("monthlyDistributorPayments")}</h3>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-orange-600 font-medium">{t("chartYearLabel")}</label>
                        <InlineSelect
                            value={distributorYear}
                            onChange={setDistributorYear}
                            accent="orange"
                            allValue={currentYear ? String(currentYear) : undefined}
                            options={[
                                { value: "all", label: t("allYears") },
                                ...yearOptions.map((y) => ({ value: String(y), label: String(y) })),
                            ]}
                        />
                    </div>
                </div>

                {isChartError ? (
                    <ErrorComponent />
                ) : isChartLoading ? (
                    <LoadingSpinner />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h2 className="text-base font-semibold text-gray-800 mb-3">{t("monthlySalesChart", { label: distYearLabel })}</h2>
                            <div className="w-full h-[400px]"><canvas ref={monthlySalesRef} /></div>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h2 className="text-base font-semibold text-gray-800 mb-3">{t("monthlyDistributorChart", { label: distYearLabel })}</h2>
                            <div className="w-full h-[400px]"><canvas ref={distributorRef} /></div>
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 2: DETAIL STATISTIK                */}
                {/* ═══════════════════════════════════════════ */}
                <div className="border-t border-gray-200 pt-6 mt-2" />

                <div className="flex items-center justify-between mx-2 flex-wrap gap-3">
                    <h2 className="text-lg font-bold text-gray-800">{t("detailedStatistics")} ({detailPeriodLabel})</h2>
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-orange-600 font-medium">{t("yearLabel")}</label>
                            <InlineSelect
                                value={detailYear}
                                onChange={handleDetailYearChange}
                                accent="orange"
                                allValue={currentYear ? String(currentYear) : undefined}
                                options={[
                                    { value: "all", label: t("allYears") },
                                    ...yearOptions.map((y) => ({ value: String(y), label: String(y) })),
                                ]}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className={`text-sm font-medium ${isAllYearsDetail ? "text-gray-400" : "text-orange-600"}`}>{t("monthLabel")}</label>
                            <InlineSelect
                                value={detailMonth}
                                onChange={(v) => { setDetailMonth(Number(v)); setDetailDate(""); }}
                                accent="orange"
                                disabled={isAllYearsDetail}
                                allValue={String(new Date().getMonth() + 1)}
                                options={[
                                    { value: 0, label: t("allMonths") },
                                    ...MONTH_NAMES.map((name, i) => ({ value: i + 1, label: name })),
                                ]}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-orange-600 font-medium">{t("dayLabel")}</label>
                            <input
                                type="date"
                                value={detailDate}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    setDetailDate(v);
                                    // Saat pakai date picker, kembalikan Tahun & Bulan ke default (netral)
                                    if (v) {
                                        setDetailYear(String(currentYear));
                                        setDetailMonth(currentMonth);
                                    }
                                }}
                                className={`px-3 py-2 border rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 ${detailDate ? "border-orange-400 bg-orange-50 text-orange-700" : "border-gray-300 bg-white"}`}
                            />
                        </div>
                        {(!!detailDate || detailYear !== String(currentYear) || detailMonth !== currentMonth) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setDetailDate("");
                                    setDetailYear(String(currentYear));
                                    setDetailMonth(currentMonth);
                                }}
                                title={t("resetDate")}
                                aria-label={t("resetDate")}
                                className="flex items-center justify-center w-8 h-8 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition"
                            >
                                <FaSyncAlt size={13} />
                            </button>
                        )}
                    </div>
                </div>

                {isDetailError ? (
                    <ErrorComponent />
                ) : isDetailLoading ? (
                    <LoadingSpinner />
                ) : !hasAnyDetail ? (
                    <div className="bg-orange-50 border border-orange-200 rounded-xl p-8 text-center mx-2">
                        <p className="text-orange-600 font-semibold text-lg">{t("noData")}</p>
                        <p className="text-orange-400 text-sm mt-1">{t("noDataDesc")}</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h2 className="text-base font-semibold text-gray-800 mb-3">{t("deliveryChart", { label: detailPeriodLabel })}</h2>
                                {hasDelivery ? (
                                    <div className="w-full h-[300px]"><canvas ref={topDeliveryRef} /></div>
                                ) : (
                                    <div className="flex items-center justify-center h-[300px] text-orange-400 text-sm">{t("noDeliveryData")}</div>
                                )}
                            </div>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h2 className="text-base font-semibold text-gray-800 mb-3">{t("paymentMethodChart", { label: detailPeriodLabel })}</h2>
                                {hasPayments ? (
                                    <div className="w-full h-[300px]"><canvas ref={topPaymentsRef} /></div>
                                ) : (
                                    <div className="flex items-center justify-center h-[300px] text-orange-400 text-sm">{t("noPaymentData")}</div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h2 className="text-base font-semibold text-gray-800 mb-3">{t("bestSellingChart", { label: detailPeriodLabel })}</h2>
                                {hasProducts ? (
                                    <div className="w-full h-[300px]"><canvas ref={topProductsRef} /></div>
                                ) : (
                                    <div className="flex items-center justify-center h-[300px] text-orange-400 text-sm">{t("noProductData")}</div>
                                )}
                            </div>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h2 className="text-base font-semibold text-gray-800 mb-3">{t("bestCategoryChart", { label: detailPeriodLabel })}</h2>
                                {hasCategories ? (
                                    <div className="w-full h-[300px]"><canvas ref={topCategoriesRef} /></div>
                                ) : (
                                    <div className="flex items-center justify-center h-[300px] text-orange-400 text-sm">{t("noCategoryData")}</div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            <ExportPreviewModal<Distributor>
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                entity={t("distributorEntity")}
                columns={DISTRIBUTOR_EXPORT_COLUMNS}
                fetchAll={fetchDistributorsForExport}
                fileNamePrefix="distributor"
                sheetName="Distributor"
                searchTerm={summaryPeriodLabel}
            />

            <ExportPreviewModal<ProfitRow>
                isOpen={isProfitExportOpen}
                onClose={() => setIsProfitExportOpen(false)}
                entity={t("profitEntity")}
                columns={PROFIT_REPORT_COLUMNS}
                fetchAll={fetchProfitReportForExport}
                fileNamePrefix="laporan-keuntungan"
                sheetName="Keuntungan"
                searchTerm={summaryPeriodLabel}
            />
        </div>
    );
}
