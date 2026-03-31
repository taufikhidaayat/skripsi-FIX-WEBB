"use client";

import ProductCard from "@/components/card/ProductCard";
import Breadcrumbs from "@/components/ui/layout/Breadcrumb";
import { useAllProducts } from "@/satelite/services/productService";
import { useEffect, useMemo, useRef } from "react";
import { Product } from "@/types/product/product";
import { useCategories } from "@/satelite/services/categoryService";
import { useBrands } from "@/satelite/services/brandService";
import ProductFilterSkeleton from "@/components/skeletons/product/ProductFilterSkeleton";
import { ProductListSkeleton } from "@/components/skeletons/product/ProductListSkeleton";
import { DataNotFound } from "@/components/ui/feedback/DataNotFound";
import ProductFilterBar from "./ProductFilterBar";
import ErrorComponent from "@/components/ui/feedback/Error";
import LoadingSpinner from "@/components/ui/layout/LoadingSpinner";
import { SortOrder } from "@/enum/sortOrder";
import { useQueryParamManager } from "@/satelite/hook/common/useQueryParamManager";
import { useTranslations } from "next-intl";

const priceRanges = [
    { label: "", value: "under-10000" },
    { label: "", value: "10000-50000" },
    { label: "", value: "50000-100000" },
    { label: "", value: "above-100000" },
];

const sortOptions: { label: string; value: SortOrder }[] = [
    { label: "", value: SortOrder.DESC }, // "DESC"
    { label: "", value: SortOrder.ASC }   // "ASC"
];

export default function Products() {
    const t = useTranslations("products.page");
    const filterT = useTranslations("products.filter");
    const observerRef = useRef<HTMLDivElement | null>(null);

    const { data: categories, isPending: isPendingCategories } = useCategories({
        page: 1,
        limit: 100,
    });

    const { data: brands, isPending: isPendingBrands } = useBrands({
        page: 1,
        limit: 100,
    });

    const categoryList = useMemo(
        () => categories?.data?.data.map((c) => c.name.toLowerCase()) ?? [],
        [categories]
    );

    const brandList = useMemo(
        () => brands?.data?.data.map((b) => b.name.toLowerCase()) ?? [],
        [brands]
    );

    const {
        value: category,
        setValue: setCategory,
    } = useQueryParamManager({
        key: "category",
        validValues: categoryList,
        initialValue: "",
        isReady: !isPendingCategories && !!categories?.data?.data,
    });

    const {
        value: brand,
        setValue: setBrand,
    } = useQueryParamManager({
        key: "brand",
        validValues: brandList,
        initialValue: "",
        isReady: !isPendingBrands && !!brands?.data?.data,
    });

    const {
        value: priceRange,
        setValue: setPriceRange,
    } = useQueryParamManager({
        key: "priceRange",
        validValues: priceRanges.map((p) => p.value),
        initialValue: "",
    });

    const {
        value: sortOrder,
        setValue: setSortOrder,
    } = useQueryParamManager<SortOrder>({
        key: "sort",
        validValues: sortOptions.map((s) => s.value),
        initialValue: SortOrder.DESC,
        normalize: (v) => v as SortOrder,
    });

    const {
        value: search,
        setValue: setSearch,
    } = useQueryParamManager({
        key: "search",
        initialValue: "",
    });

    const {
        data: products,
        isPending,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useAllProducts({
        limit: 10,
        sortOrder,
        category,
        priceRange,
        brand,
        search,
    });

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const first = entries[0];
                if (first.isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            { threshold: 1 }
        );

        const currentElement = observerRef.current;
        if (currentElement) observer.observe(currentElement);

        return () => {
            if (currentElement) observer.unobserve(currentElement);
        };
    }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [sortOrder, category, priceRange, brand]);

    if (isError) return <ErrorComponent />;

    return (
        <div className="w-full max-w-screen-2xl mx-auto px-2 sm:px-6 lg:px-8 mt-2">
            <div className="container w-full px-2 sm:px-4 py-5 mx-auto">
                <Breadcrumbs
                    items={[
                        { label: t("breadcrumb.dashboard"), href: "/" },
                        { label: t("breadcrumb.products") }
                    ]}
                />

                <div className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-green-800 mb-2">{t("title")}</h2>
                        <p className="text-gray-600 text-sm sm:text-base">
                            {t("subtitle")}
                        </p>
                    </div>
                </div>

                {isPendingCategories || isPendingBrands ? (
                    <ProductFilterSkeleton />
                ) : (
                    <ProductFilterBar
                        categories={categories?.data.data || []}
                        brands={brands?.data.data || []}
                        priceRanges={priceRanges.map(pr => ({
                            ...pr,
                            label: filterT.raw(`priceRange.${pr.value}`)
                        }))}
                        sortOptions={sortOptions.map(so => ({
                            ...so,
                            label: filterT.raw(`sort.${so.value.toUpperCase()}`)
                        }))}
                        sortOrder={sortOrder}
                        category={category}
                        brand={brand}
                        priceRange={priceRange}
                        onCategoryChange={setCategory}
                        onBrandChange={setBrand}
                        onPriceRangeChange={setPriceRange}
                        onSortChange={(v) => setSortOrder(v as SortOrder)}
                    />
                )}

                {search && (
                    <div className="my-6 px-3 py-2 sm:px-4 sm:py-3 bg-yellow-100 border border-yellow-300 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 shadow-sm">
                        <span className="text-gray-800 text-xs sm:text-base">
                            {t("searching")}{" "}
                            <span className="font-semibold text-green-800">
                                “{search}”
                            </span>
                        </span>
                        <button
                            onClick={() => setSearch("")}
                            className="px-3 py-2 sm:px-4 sm:py-2 bg-green-600 text-white text-xs sm:text-sm font-medium rounded-md shadow hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1 transition"
                        >
                            {t("clearSearch")}
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
                    {isPending ? (
                        <div className="col-span-full">
                            <ProductListSkeleton />
                        </div>
                    ) : products?.pages[0]?.data?.data.length === 0 ? (
                        <div className="col-span-full">
                            <DataNotFound
                                title={t("notfound.title")}
                                description={t("notfound.description")}
                            />
                        </div>
                    ) : (
                        products?.pages.flatMap((page, pageIdx) =>
                            page.data.data.map((product: Product, prodIdx: number) => (
                                <ProductCard key={`${product.id}-${pageIdx}-${prodIdx}`} product={product} />
                            ))
                        )
                    )}
                </div>

                <div ref={observerRef} className="h-10" />
                {isFetchingNextPage && (
                    <div className="flex justify-center">
                        <LoadingSpinner />
                    </div>
                )}
            </div>
        </div>
    );
}