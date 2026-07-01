"use client";

import Image from "next/image";
import ErrorComponent from "@/components/ui/feedback/Error";
import { useProductById } from "@/satelite/services/productService";
import { formatDateAndTime } from "@/utils/formatDateAndTime";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import ProductReviewReportsSection from "../sections/ProductReviewReportsSection";
import DetailDrawer from "@/components/ui/modal/DetailDrawer";

type DetailProductModalProps = {
    productId: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
};

const formatIDR = (value: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(value);

export default function DetailProductModal({
    productId,
    isOpen,
    onClose,
}: DetailProductModalProps) {
    const { data: product, isPending, isError } = useProductById(productId);

    if (isError) return <ErrorComponent />;

    return (
        <DetailDrawer isOpen={isOpen} onClose={() => onClose(false)} size="lg">
            <DetailDrawer.Header>Product Details</DetailDrawer.Header>
            <DetailDrawer.Body>
                {isPending ? (
                    <StateIndicator isLoading={isPending} isError={isError} fillParent />
                ) : (
                    product && (
                        <div className="space-y-6">
                            {/* Hero: title + code */}
                            <div className="text-center">
                                <h1 className="text-xl font-bold text-gray-900">
                                    {product.data.name}
                                </h1>
                                <p className="text-sm text-gray-500 italic mt-1">
                                    {product.data.code}
                                </p>
                            </div>

                            {/* Image */}
                            <div className="w-full h-64 bg-gradient-to-br from-gray-50 to-gray-100 relative rounded-xl overflow-hidden ring-1 ring-gray-200">
                                <Image
                                    src={product.data.imageUrl || DEFAULT_PRODUCT_URL}
                                    alt={product.data.name}
                                    fill
                                    style={{ objectFit: "contain" }}
                                    className="hover:scale-105 transition-transform duration-300"
                                />
                            </div>

                            {/* Quick stats */}
                            <div className="grid grid-cols-4 gap-2">
                                {[
                                    {
                                        label: "Stock",
                                        value: `${product.data.stock} ${(product.data.unit || "").toUpperCase()}`,
                                    },
                                    {
                                        label: "Category",
                                        value: product.data.categoryName || "N/A",
                                    },
                                    {
                                        label: "Brand",
                                        value: product.data.brandName || "N/A",
                                    },
                                    {
                                        label: "Weight",
                                        value:
                                            product.data.weight && product.data.weightUnit
                                                ? `${product.data.weight} ${product.data.weightUnit.toUpperCase()}`
                                                : "N/A",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-xl border border-gray-200 bg-white p-3 text-center"
                                    >
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                            {item.label}
                                        </p>
                                        <p className="text-xs font-semibold text-gray-800 mt-1 truncate">
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Description */}
                            {product.data.description && (
                                <p className="text-sm text-gray-600 text-center px-3">
                                    {product.data.description}
                                </p>
                            )}

                            {/* Pricing Cards */}
                            <div className="grid grid-cols-2 gap-3">
                                {/* Selling Price */}
                                <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 rounded-xl p-4">
                                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
                                        Selling Price
                                    </p>
                                    <p className="text-lg font-bold text-blue-900">
                                        {formatIDR(product.data.price)}
                                    </p>
                                    {product.data.discountPercentage > 0 && (
                                        <span className="inline-block mt-1.5 text-[10px] font-semibold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                                            Discount {product.data.discountPercentage}%
                                        </span>
                                    )}
                                </div>

                                {/* Purchase Price */}
                                <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 border border-gray-200 rounded-xl p-4">
                                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                                        Purchase Price
                                    </p>
                                    <p className="text-lg font-bold text-gray-800">
                                        {product.data.purchasePrice
                                            ? formatIDR(parseFloat(product.data.purchasePrice))
                                            : "N/A"}
                                    </p>
                                    {product.data.purchasePrice && product.data.price > 0 && (
                                        <span className="inline-block mt-1.5 text-[10px] font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                                            Margin{" "}
                                            {Math.round(
                                                ((product.data.price -
                                                    parseFloat(product.data.purchasePrice)) /
                                                    product.data.price) *
                                                    100,
                                            )}
                                            %
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Wholesale Pricing */}
                            {product.data.bulkDiscountEnabled &&
                            product.data.bulkDiscountPrice > 0 &&
                            product.data.minQuantityForDiscount > 0 ? (
                                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                                                Wholesale Pricing
                                            </p>
                                        </div>
                                        <span className="text-[10px] font-bold bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full">
                                            ACTIVE
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-[11px] text-emerald-600 mb-0.5">
                                                Bulk Price
                                            </p>
                                            <p className="text-base font-bold text-emerald-800">
                                                {formatIDR(product.data.bulkDiscountPrice)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-emerald-600 mb-0.5">
                                                Min. Quantity
                                            </p>
                                            <p className="text-base font-bold text-emerald-800">
                                                {product.data.minQuantityForDiscount}{" "}
                                                {product.data.unit || "pcs"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-emerald-200">
                                        <p className="text-[11px] text-emerald-600">
                                            Savings:{" "}
                                            <span className="font-bold text-emerald-800">
                                                {Math.round(
                                                    ((product.data.price -
                                                        product.data.bulkDiscountPrice) /
                                                        product.data.price) *
                                                        100,
                                                )}
                                                %
                                            </span>{" "}
                                            per unit vs regular price
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-gray-50 border border-gray-200 border-dashed rounded-xl p-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-gray-300" />
                                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                                            Wholesale Pricing
                                        </p>
                                        <span className="text-[10px] font-medium bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full ml-auto">
                                            NOT SET
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">
                                        No wholesale pricing configured for this product.
                                    </p>
                                </div>
                            )}

                            {/* Metadata card */}
                            <div className="rounded-xl border border-gray-200 bg-gray-50/40 divide-y divide-gray-200">
                                <div className="flex items-center justify-between px-4 py-3">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Created
                                    </span>
                                    <span className="text-sm text-gray-700">
                                        {formatDateAndTime(product.data.createdAt)}
                                    </span>
                                </div>
                                {product.data.updatedAt && (
                                    <div className="flex items-center justify-between px-4 py-3">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Last Updated
                                        </span>
                                        <span className="text-sm text-gray-700">
                                            {formatDateAndTime(product.data.updatedAt)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Review Reports */}
                            {productId && <ProductReviewReportsSection productId={productId} />}
                        </div>
                    )
                )}
            </DetailDrawer.Body>
        </DetailDrawer>
    );
}
