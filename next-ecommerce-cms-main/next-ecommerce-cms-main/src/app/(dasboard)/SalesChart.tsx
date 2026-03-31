"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
} from "@/satelite/services/statisticService";
import ErrorComponent from "@/components/ui/feedback/Error";
import SalesChartSkeleton from "@/components/skeletons/dashboard/SalesChartSkeleton";
import PageHeader from "@/components/ui/layout/PageHeader";
import { useTranslations } from "next-intl";

Chart.register(
    LineController, BarController, LineElement, BarElement,
    CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend
);

const ORDER_TYPE_LABELS: Record<string, string> = {
    PICKUP: "Ambil di Tempat",
    DELIVERY: "Pengantaran",
};

const SELECT_CLASS = "bg-white border border-orange-200 text-orange-800 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-300 cursor-pointer";
const SELECT_DISABLED_CLASS = "bg-gray-100 border border-gray-200 text-gray-400 text-sm rounded-lg px-3 py-1.5 cursor-not-allowed";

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
    const [distributorYear, setDistributorYear] = useState("");
    const [detailYear, setDetailYear] = useState("");
    const [detailMonth, setDetailMonth] = useState(0);

    useEffect(() => {
        const now = new Date();
        const y = now.getFullYear();
        const m = now.getMonth() + 1;
        setCurrentYear(y);
        setDistributorYear(y.toString());
        setDetailYear(y.toString());
        setDetailMonth(m);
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

    const detailFilter = { year: detailYear, topCount: 5, month: detailMonth };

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
            backgroundColor: "rgba(249, 115, 22, 0.2)",
            borderColor: "rgba(249, 115, 22, 1)",
            tension: 0.4,
        }, t("monthlySalesChart", { label }),
            (ctx) => `${t("salesLabel")}: Rp ${ctx.raw.toLocaleString("id-ID")}`);

        if (distributorPayments) {
            const dp = distributorPayments.data.monthlyDistributorPayments;
            createChart(c, "distributor", distributorRef, "bar", toMonthLabels(dp, MONTH_NAMES), {
                label: t("distributorIdr"),
                data: dp.map((i) => i.totalAmount),
                backgroundColor: "rgba(249, 115, 22, 0.6)",
                borderColor: "rgba(249, 115, 22, 1)",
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
                ? `${t("yearLabel").replace(":", "")} ${detailYear}`
                : `${MONTH_NAMES[detailMonth - 1]} ${detailYear}`;

        const products = topSellingProducts.data.topSellingProducts;
        if (products.length > 0) {
            createChart(c, "topProducts", topProductsRef, "bar",
                products.map((p) => p.name), {
                label: t("salesLabel"), data: products.map((p) => p.totalSales),
                backgroundColor: "rgba(249, 115, 22, 0.6)", borderColor: "rgba(249, 115, 22, 1)",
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
                backgroundColor: "rgba(234, 88, 12, 0.6)", borderColor: "rgba(234, 88, 12, 1)",
            }, t("bestCategoryChart", { label: periodLabel }),
                (ctx) => `Revenue: Rp ${categories[ctx.dataIndex].totalRevenue.toLocaleString("id-ID")}`);
        } else if (c.topCategories) { c.topCategories.destroy(); c.topCategories = null; }

        const payments = topPaymentMethods.data.topPaymentMethods;
        if (payments.length > 0) {
            createChart(c, "topPayments", topPaymentsRef, "bar",
                payments.map((p) => p.paymentMethod), {
                label: t("transactions"), data: payments.map((p) => p.totalTransactions),
                backgroundColor: "rgba(251, 146, 60, 0.6)", borderColor: "rgba(251, 146, 60, 1)",
            }, t("paymentMethodChart", { label: periodLabel }),
                (ctx) => `Revenue: Rp ${payments[ctx.dataIndex].totalRevenue.toLocaleString("id-ID")}`);
        } else if (c.topPayments) { c.topPayments.destroy(); c.topPayments = null; }

        const delivery = topDeliveryOptions.data.topDeliveryOptions;
        if (delivery.length > 0) {
            createChart(c, "topDelivery", topDeliveryRef, "bar",
                delivery.map((d) => ORDER_TYPE_LABELS[d.orderType] || d.orderType), {
                label: t("transactions"), data: delivery.map((d) => d.totalTransactions),
                backgroundColor: ["rgba(249, 115, 22, 0.6)", "rgba(234, 88, 12, 0.6)"],
                borderColor: ["rgba(249, 115, 22, 1)", "rgba(234, 88, 12, 1)"],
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

    const isDistributorLoading = isPendingMS || isPendingDP;
    const isDistributorError = isErrorMS || isErrorDP;
    const isDetailLoading = isPendingTSP || isPendingTC || isPendingTPM || isPendingTDO;
    const isDetailError = isErrorTSP || isErrorTC || isErrorTPM || isErrorTDO;

    const totalSales = monthlySales?.data?.monthlySales?.reduce((s, i) => s + i.totalRevenue, 0) || 0;
    const totalDistAmount = distributorPayments?.data?.monthlyDistributorPayments?.reduce((s, i) => s + i.totalAmount, 0) || 0;
    const totalDistTx = distributorPayments?.data?.monthlyDistributorPayments?.reduce((s, i) => s + i.totalTransactions, 0) || 0;

    const distYearLabel = distributorYear === "all" ? t("allYears") : `${t("yearLabel").replace(":", "")} ${distributorYear}`;
    const detailPeriodLabel = isAllYearsDetail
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
                />

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 1: PENJUALAN & DISTRIBUTOR         */}
                {/* ═══════════════════════════════════════════ */}
                <div className="flex items-center justify-between mx-2 flex-wrap gap-3">
                    <h2 className="text-lg font-bold text-gray-800">{t("salesAndDistributor")}</h2>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-orange-600 font-medium">{t("yearLabel")}</label>
                        <select value={distributorYear} onChange={(e) => setDistributorYear(e.target.value)} className={SELECT_CLASS}>
                            <option value="all">{t("allYears")}</option>
                            {yearOptions.map((y) => <option key={y} value={String(y)}>{y}</option>)}
                        </select>
                    </div>
                </div>

                {isDistributorError ? (
                    <ErrorComponent />
                ) : isDistributorLoading ? (
                    <LoadingSpinner />
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mx-2">
                            <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-5">
                                <p className="text-xs text-orange-600 uppercase tracking-wide font-semibold">{t("salesLabel")} {distYearLabel}</p>
                                <p className="text-2xl font-bold text-orange-800 mt-1">Rp {totalSales.toLocaleString("id-ID")}</p>
                                <p className="text-xs text-orange-500 mt-1">{t("fromCompletedOrders")}</p>
                            </div>
                            <div className="bg-gradient-to-br from-orange-50 to-amber-100 border border-amber-200 rounded-xl p-5">
                                <p className="text-xs text-amber-600 uppercase tracking-wide font-semibold">{t("distributorPayments")} {distYearLabel}</p>
                                <p className="text-2xl font-bold text-amber-800 mt-1">Rp {totalDistAmount.toLocaleString("id-ID")}</p>
                                <p className="text-xs text-amber-500 mt-1">{totalDistTx} {t("transactions")}</p>
                            </div>
                            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-xl p-5">
                                <p className="text-xs text-emerald-600 uppercase tracking-wide font-semibold">{t("difference")} ({t("differenceDesc")})</p>
                                <p className="text-2xl font-bold text-emerald-800 mt-1">Rp {(totalSales - totalDistAmount).toLocaleString("id-ID")}</p>
                                <p className="text-xs text-emerald-500 mt-1">{t("estimatedMargin")}</p>
                            </div>
                        </div>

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
                    </>
                )}

                {/* ═══════════════════════════════════════════ */}
                {/* SECTION 2: DETAIL STATISTIK                */}
                {/* ═══════════════════════════════════════════ */}
                <div className="border-t border-gray-200 pt-6 mt-2" />

                <div className="flex items-center justify-between mx-2 flex-wrap gap-3">
                    <h2 className="text-lg font-bold text-gray-800">{t("detailedStatistics")} — {detailPeriodLabel}</h2>
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-orange-600 font-medium">{t("yearLabel")}</label>
                            <select value={detailYear} onChange={(e) => handleDetailYearChange(e.target.value)} className={SELECT_CLASS}>
                                <option value="all">{t("allYears")}</option>
                                {yearOptions.map((y) => <option key={y} value={String(y)}>{y}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className={`text-sm font-medium ${isAllYearsDetail ? "text-gray-400" : "text-orange-600"}`}>{t("monthLabel")}</label>
                            <select
                                value={detailMonth}
                                onChange={(e) => setDetailMonth(Number(e.target.value))}
                                disabled={isAllYearsDetail}
                                className={isAllYearsDetail ? SELECT_DISABLED_CLASS : SELECT_CLASS}
                            >
                                <option value={0}>{t("allMonths")}</option>
                                {MONTH_NAMES.map((name, i) => <option key={i} value={i + 1}>{name}</option>)}
                            </select>
                        </div>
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
        </div>
    );
}
