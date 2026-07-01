"use client";

import { useState } from "react";
import { FaEdit, FaInfoCircle, FaTrash } from "react-icons/fa";
import ProductListSkeleton from "@/components/skeletons/list/ProductListSkeleton";
import { Product } from "@/types/product/product";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { SORT_ORDER_ASC, SORT_ORDER_DESC } from "@/lib/constant";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import { useDeleteProduct } from "@/satelite/services/productService";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { useTranslations } from "next-intl";

type ProductListProps = {
    onUpdate: (productId: string | undefined) => void;
    onClickDetail: (productId: string | undefined) => void;
    onLoading: boolean;
    products: Product[];
    search: string;
    sortField: keyof Product;
    sortOrder: typeof SORT_ORDER_ASC | typeof SORT_ORDER_DESC;
    currentPage: number;
    pageSize: number;
};

export default function ProductList({
    onUpdate,
    onClickDetail,
    onLoading,
    products,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
}: ProductListProps) {
    const t = useTranslations("pages.products");
    const tc = useTranslations("common");

    const { mutate: deleteProduct, isPending: isDeleting } = useDeleteProduct();
    const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

    const confirmDelete = () => {
        if (!deleteTarget?.id) return;

        deleteProduct(deleteTarget.id, {
            onSuccess: () => {
                toast.success(t("deleteSuccess"));
                setDeleteTarget(null);
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    toast.error(t("deleteFailed") + (error.response?.data?.message || tc("unknownError")));
                } else {
                    toast.error(t("deleteFailedGeneric"));
                }
                setDeleteTarget(null);
            },
        });
    };

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colName"), key: "name", subtitle: t("colNameSub") },
        { label: t("colPrice"), key: "price", subtitle: t("colPriceSub") },
        { label: t("colBulkPricing"), key: "bulkDiscountPrice", subtitle: t("colBulkPricingSub") },
        { label: t("colStock"), key: "stock", subtitle: t("colStockSub") },
        { label: t("colCategory"), key: "categoryName", subtitle: t("colCategorySub") },
        { label: t("colBrand"), key: "brandName", subtitle: t("colBrandSub") },
        { label: t("colLatestUpdate"), key: "latestUpdate", subtitle: t("colLatestUpdateSub") },
        { label: t("colDetails"), key: "details", subtitle: t("colDetailsSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];

    const {
        pageData: paginatedProducts,
    } = filterSortPaginate(
        products,
        search,
        ["name", "description", "categoryName", "brandName"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    function renderRow(product: Product, index: number) {
        const hasBulk = product.bulkDiscountEnabled && product.bulkDiscountPrice > 0 && product.minQuantityForDiscount > 0;
        const bulkSavingPercent = hasBulk
            ? Math.round(((product.price - product.bulkDiscountPrice) / product.price) * 100)
            : 0;

        return (
            <tr key={product.id} className="hover:bg-orange-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-800">
                    {(currentPage - 1) * pageSize + index + 1}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.name || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col">
                        <span className="font-medium">{product.price.toLocaleString('id-ID')}</span>
                        {product.discountPercentage > 0 && (
                            <span className="text-xs text-orange-600 font-medium">-{product.discountPercentage}%</span>
                        )}
                    </div>
                </td>
                <td className="px-6 py-4 text-sm">
                    {hasBulk ? (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5">
                                <span className="font-medium text-emerald-700">
                                    {product.bulkDiscountPrice.toLocaleString('id-ID')}
                                </span>
                                <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full">
                                    -{bulkSavingPercent}%
                                </span>
                            </div>
                            <span className="text-xs text-gray-500">
                                {t("bulkMinQty", { qty: product.minQuantityForDiscount })}
                            </span>
                        </div>
                    ) : !product.bulkDiscountEnabled && product.bulkDiscountPrice > 0 ? (
                        <div className="flex flex-col gap-1">
                            <span className="text-xs text-gray-400 line-through">
                                {product.bulkDiscountPrice.toLocaleString('id-ID')}
                            </span>
                            <span className="text-[10px] font-medium bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full w-fit">
                                {t("bulkDisabled")}
                            </span>
                        </div>
                    ) : (
                        <span className="text-xs text-gray-400 italic">{t("noBulk")}</span>
                    )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{product.stock.toLocaleString('id-ID') || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{product.categoryName || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{product.brandName || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col text-left">
                        <span>
                            {product.updatedAt
                                ? formatDate(product.updatedAt)
                                : formatDate(product.createdAt)}
                        </span>
                        <span className="text-xs text-gray-400">
                            {product.updatedAt
                                ? formatTime(product.updatedAt)
                                : formatTime(product.createdAt)}
                        </span>
                    </div>
                </td>
                <td className="px-6 py-4 text-left">
                    <button
                        onClick={() => onClickDetail(product.id)}
                        className="bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 px-3 py-2 rounded-lg mx-2 transition-colors"
                    >
                        <FaInfoCircle />
                    </button>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                        <button
                            onClick={() => onUpdate(product.id)}
                            className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors"
                        >
                            <FaEdit />
                        </button>
                        <button
                            onClick={() => setDeleteTarget(product)}
                            className="bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-700 px-3 py-2 rounded-lg transition-colors"
                        >
                            <FaTrash />
                        </button>
                    </div>
                </td>
            </tr>
        );
    }

    return (
        <>
            <DataTable<Product>
                columns={columns}
                data={paginatedProducts}
                loading={onLoading}
                skeleton={<ProductListSkeleton />}
                emptyText={t("noProducts")}
                renderRow={renderRow}
            />

            <ConfirmModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={tc("delete")}
                message={
                    <>
                        {deleteTarget?.name && (
                            <span className="mb-3 inline-block rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-semibold text-blue-700">
                                {deleteTarget.name}
                            </span>
                        )}
                        <span className="block">{t("deleteConfirm")}</span>
                    </>
                }
                confirmLabel={tc("delete")}
                cancelLabel={tc("cancel")}
                variant="danger"
                isLoading={isDeleting}
            />
        </>
    );
}
