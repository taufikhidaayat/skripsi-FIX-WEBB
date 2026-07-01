"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import StatisticsSkeleton from "@/components/skeletons/dashboard/StatisticsSkeleton";
import { useStatistics } from "@/satelite/services/statisticService";
import Link from "next/link";
import { FaBox, FaShoppingCart, FaStore, FaUsers } from "react-icons/fa";
import { FaRupiahSign } from "react-icons/fa6";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

type StatCard = {
    name: string;
    value: string | number;
    link: string;
    scrollTo?: string;
    icon: ReactNode;
    color: string;
    bgLight: string;
    textColor: string;
};

export default function StatisticsOrders() {
    const t = useTranslations("dashboard");

    const { data: statistics, isPending, isError } = useStatistics();

    if (isError) return <ErrorComponent />;

    if (isPending || !statistics) return <StatisticsSkeleton />;

    const stats = statistics.data.statistics;

    const statisticsData: StatCard[] = [
        {
            name: t("totalProducts"),
            value: stats.totalProducts,
            link: "/products",
            icon: <FaBox className="text-2xl" />,
            color: "from-blue-500 to-blue-600",
            bgLight: "bg-blue-50",
            textColor: "text-blue-600",
        },
        {
            name: t("totalBrands"),
            value: stats.totalBrands,
            link: "/brands",
            icon: <FaStore className="text-2xl" />,
            color: "from-teal-500 to-teal-600",
            bgLight: "bg-teal-50",
            textColor: "text-teal-600",
        },
        {
            name: t("totalUsers"),
            value: stats.totalUsers,
            link: "/users",
            icon: <FaUsers className="text-2xl" />,
            color: "from-purple-500 to-purple-600",
            bgLight: "bg-purple-50",
            textColor: "text-purple-600",
        },
        {
            name: t("totalOrders"),
            value: stats.totalOrders,
            link: "/orders",
            icon: <FaShoppingCart className="text-2xl" />,
            color: "from-amber-500 to-amber-600",
            bgLight: "bg-amber-50",
            textColor: "text-amber-600",
        },
        {
            name: t("totalRevenue"),
            value: `Rp ${parseInt(stats.totalRevenue).toLocaleString('id-ID')}`,
            link: "/",
            scrollTo: "revenue-report",
            icon: <FaRupiahSign className="text-2xl" />,
            color: "from-rose-500 to-rose-600",
            bgLight: "bg-rose-50",
            textColor: "text-rose-600",
        },
    ];

    const handleScrollTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const cardClassName =
        "group flex items-center gap-4 p-5 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-300 text-left w-full";

    const cardInner = (stat: (typeof statisticsData)[number]) => (
        <>
            <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${stat.bgLight} ${stat.textColor} group-hover:scale-110 transition-transform duration-300`}>
                {stat.icon}
            </div>
            <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{stat.name}</p>
                <p className="text-xl font-bold text-gray-900 mt-0.5">
                    {typeof stat.value === "number" ? stat.value.toLocaleString("id-ID") : stat.value}
                </p>
            </div>
        </>
    );

    return (
        <>
            {
                statisticsData.map((stat, index) =>
                    stat.scrollTo ? (
                        <button
                            key={index}
                            type="button"
                            onClick={() => handleScrollTo(stat.scrollTo as string)}
                            className={cardClassName}
                        >
                            {cardInner(stat)}
                        </button>
                    ) : (
                        <Link
                            key={index}
                            href={stat.link}
                            className={cardClassName}
                        >
                            {cardInner(stat)}
                        </Link>
                    )
                )
            }
        </>
    );
}
