"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaEdit } from "react-icons/fa";
import { useTranslations } from "next-intl";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import BrandListSkeleton from "@/components/skeletons/list/BrandListSkeleton";
import NumberField from "@/components/NumberField";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";
import { useLowStockProducts } from "@/satelite/services/productService";
import { LowStockProduct } from "@/satelite/hook/product/useLowStockProducts";

export default function LowStockSection() {
    const t = useTranslations("pages.restock");
    const router = useRouter();

    // Batas stok bisa diatur admin (default 5).
    const [threshold, setThreshold] = useState("5");
    const numThreshold = Number(threshold) || 5;

    const { data, isLoading } = useLowStockProducts(numThreshold);
    const products = data?.data ?? [];

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colProduct"), key: "name", subtitle: t("colProductSub") },
        { label: t("colStock"), key: "stock", subtitle: t("colStockSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];

    const goToEdit = (productId: string) => {
        router.push(`/products?edit=${encodeURIComponent(productId)}`);
    };

    const stockBadgeClass = (stock: number) => {
        if (stock === 0) return "bg-red-100 text-red-700";
        if (stock <= 2) return "bg-orange-100 text-orange-700";
        return "bg-amber-100 text-amber-700";
    };

    function renderRow(product: LowStockProduct, index: number) {
        return (
            <tr key={product.id} className="hover:bg-orange-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-800">{index + 1}</td>
                <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                        <Image
                            src={product.imageUrl ?? DEFAULT_PRODUCT_URL}
                            alt={product.name}
                            width={44}
                            height={44}
                            className="rounded-lg object-cover border border-gray-100 shrink-0"
                        />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate max-w-[260px]">
                                {product.name}
                            </p>
                            <p className="text-xs text-gray-500 truncate max-w-[260px]">
                                {product.code || "-"}
                                {product.category && ` • ${product.category.name}`}
                            </p>
                        </div>
                    </div>
                </td>
                <td className="px-6 py-4 text-left">
                    <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${stockBadgeClass(
                            product.stock
                        )}`}
                    >
                        {product.stock} {product.unit ?? "pcs"}
                    </span>
                </td>
                <td className="px-6 py-4 text-right">
                    <button
                        onClick={() => goToEdit(product.id)}
                        title={t("editStock")}
                        className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors"
                    >
                        <FaEdit />
                    </button>
                </td>
            </tr>
        );
    }

    return (
        <section id="low-stock-section" className="scroll-mt-8 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-bold text-gray-800">{t("lowStockTitle")}</h2>
                    <p className="mt-0.5 text-sm text-gray-500">
                        {t("lowStockSubtitle", { count: products.length })}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600">
                        {t("lowStockThresholdLabel")}
                    </span>
                    <NumberField
                        value={threshold}
                        onChange={setThreshold}
                        step={1}
                        min={1}
                        className="w-28"
                    />
                </div>
            </div>

            <DataTable<LowStockProduct>
                columns={columns}
                data={products}
                loading={isLoading}
                skeleton={<BrandListSkeleton />}
                emptyText={t("lowStockEmpty")}
                renderRow={renderRow}
            />
        </section>
    );
}
