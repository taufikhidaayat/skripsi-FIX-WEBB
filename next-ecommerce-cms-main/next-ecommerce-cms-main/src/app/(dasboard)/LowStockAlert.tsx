"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FiAlertTriangle, FiArrowRight } from "react-icons/fi";
import { useTranslations } from "next-intl";
import { useLowStockProducts } from "@/satelite/services/productService";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";

const STOCK_THRESHOLD = 5;
const MAX_PREVIEW = 5;

export default function LowStockAlert() {
    const router = useRouter();
    const t = useTranslations("dashboard.lowStock");

    const { data, isPending, isError } = useLowStockProducts(STOCK_THRESHOLD);

    if (isPending || isError) return null;

    const products = data?.data ?? [];
    if (products.length === 0) return null;

    const previewProducts = products.slice(0, MAX_PREVIEW);
    const remaining = products.length - previewProducts.length;

    const goToEdit = (productId: string) => {
        router.push(`/products?edit=${encodeURIComponent(productId)}`);
    };

    const goToLowStockSection = () => {
        router.push("/restock#low-stock-section");
    };

    const stockBadgeClass = (stock: number) => {
        if (stock === 0) return "bg-red-100 text-red-700 ring-1 ring-red-200";
        if (stock <= 2) return "bg-orange-100 text-orange-700 ring-1 ring-orange-200";
        return "bg-amber-100 text-amber-700 ring-1 ring-amber-200";
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4 border-b border-amber-100">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                        <div className="bg-amber-500/10 text-amber-600 p-2.5 rounded-full">
                            <FiAlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-gray-800">
                                {t("title")}
                            </h2>
                            <p className="text-xs text-gray-600 mt-0.5">
                                {t("subtitle", {
                                    count: products.length,
                                    threshold: STOCK_THRESHOLD,
                                })}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={goToLowStockSection}
                            className="inline-flex items-center gap-2 text-amber-700 hover:text-amber-800 font-medium text-sm group bg-white hover:bg-amber-50 border border-amber-300 hover:border-amber-400 px-4 py-2 rounded-lg transition-all duration-200"
                        >
                            <span>{t("viewAll")}</span>
                            <FiArrowRight className="text-amber-500 group-hover:text-amber-700 group-hover:translate-x-0.5 transition-all duration-200 w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <ul className="divide-y divide-gray-100">
                {previewProducts.map((product) => (
                    <li
                        key={product.id}
                        className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50/70 transition cursor-pointer group"
                        onClick={() => goToEdit(product.id)}
                    >
                        <Image
                            src={product.imageUrl ?? DEFAULT_PRODUCT_URL}
                            alt={product.name}
                            width={48}
                            height={48}
                            className="rounded-lg object-cover border border-gray-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-semibold text-gray-900 truncate group-hover:text-amber-700 transition">
                                    {product.name}
                                </h3>
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5 truncate">
                                {product.code}
                                {product.category && ` • ${product.category.name}`}
                            </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${stockBadgeClass(
                                    product.stock,
                                )}`}
                            >
                                {product.stock === 0
                                    ? t("outOfStock")
                                    : t("stockLeft", {
                                          count: product.stock,
                                          unit: product.unit ?? "pcs",
                                      })}
                            </span>
                        </div>
                    </li>
                ))}

                {remaining > 0 && (
                    <li
                        onClick={goToLowStockSection}
                        className="px-6 py-2.5 text-center text-xs font-medium text-amber-700 hover:bg-amber-50/50 transition cursor-pointer"
                    >
                        {t("andMore", { count: remaining })} →
                    </li>
                )}
            </ul>
        </div>
    );
}
