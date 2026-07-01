"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FiFlag, FiAlertTriangle, FiArrowRight } from "react-icons/fi";
import { useTranslations } from "next-intl";
import { useAllReviewReports } from "@/satelite/services/reviewReportService";
import { ReviewReportGroup } from "@/types/reviewReport/reviewReport";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";

const MAX_PREVIEW = 5;

export default function ReviewReportAlert() {
    const router = useRouter();
    const t = useTranslations("dashboard.reviewReports");

    const { data, isPending, isError } = useAllReviewReports();

    if (isPending || isError) return null;

    const allGroups: ReviewReportGroup[] = Array.isArray(data?.data) ? data!.data : [];
    const activeGroups = allGroups.filter((g) => !g.review.isHidden);
    if (activeGroups.length === 0) return null;

    const previewGroups = activeGroups.slice(0, MAX_PREVIEW);
    const remaining = activeGroups.length - previewGroups.length;

    const goToModeration = () => {
        router.push("/products#review-reports");
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-red-100 overflow-hidden">
            <div className="bg-gradient-to-r from-red-50 to-orange-50 px-6 py-4 border-b border-red-100">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-500/10 text-red-600 p-2.5 rounded-full">
                            <FiFlag className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-gray-800">
                                {t("title")}
                            </h2>
                            <p className="text-xs text-gray-600 mt-0.5">
                                {t("subtitle", { count: activeGroups.length })}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={goToModeration}
                        className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 font-medium text-sm group bg-white hover:bg-red-50 border border-red-300 hover:border-red-400 px-4 py-2 rounded-lg transition-all duration-200"
                    >
                        <span>{t("viewAll")}</span>
                        <FiArrowRight className="text-red-500 group-hover:text-red-700 group-hover:translate-x-0.5 transition-all duration-200 w-4 h-4" />
                    </button>
                </div>
            </div>

            <ul className="divide-y divide-gray-100">
                {previewGroups.map((g) => {
                    const review = g.review;
                    const product = review.product;
                    return (
                        <li
                            key={review.id}
                            onClick={goToModeration}
                            className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50/70 transition cursor-pointer group"
                        >
                            <Image
                                src={product?.imageUrl ?? DEFAULT_PRODUCT_URL}
                                alt={product?.name ?? "Product"}
                                width={48}
                                height={48}
                                className="rounded-lg object-cover border border-gray-100 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                                <h3 className="text-sm font-semibold text-gray-900 truncate group-hover:text-red-700 transition">
                                    {product?.name ?? "—"}
                                </h3>
                                {review.comment && (
                                    <p className="text-xs text-gray-500 mt-0.5 truncate italic">
                                        &ldquo;{review.comment}&rdquo;
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 ring-1 ring-red-200">
                                    <FiAlertTriangle className="w-3 h-3" />
                                    {t("reportCount", { count: g.reportCount })}
                                </span>
                            </div>
                        </li>
                    );
                })}

                {remaining > 0 && (
                    <li
                        onClick={goToModeration}
                        className="px-6 py-2.5 text-center text-xs font-medium text-red-700 hover:bg-red-50/50 transition cursor-pointer"
                    >
                        {t("andMore", { count: remaining })} →
                    </li>
                )}
            </ul>
        </div>
    );
}
