"use client";

import { FaSpinner, FaTimes } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import React, { useRef, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Product } from "@/types/product/product";
import { useDebounce } from "@/satelite/hook/useDebounce";
import { useAllProducts } from "@/satelite/services/productService";
import { DataNotFound } from "@/components/ui/feedback/DataNotFound";
import ProductItemCard from "@/components/card/ProductItemCard";
import ErrorComponent from "@/components/ui/feedback/Error";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import { useTranslations } from "next-intl";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    onSelectProduct: (product: Product) => void;
};

export default function SearchProductModal({
    isOpen,
    onClose,
    onSelectProduct,
}: Props) {
    const t = useTranslations("pages.orders");
    const tc = useTranslations("common");

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const [search, setSearch] = useState("");
    const [pendingScan, setPendingScan] = useState(false);

    const debouncedSearch = useDebounce(search, 500);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const handleSelect = useCallback(
        (product: Product) => {
            onSelectProduct(product);
            setSearch("");
            setPendingScan(false);
            onClose();
        },
        [onSelectProduct, onClose]
    );

    const {
        data: pages,
        isPending,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetch,
    } = useAllProducts({
        limit: 10,
        search: debouncedSearch,
        sortOrder: "asc",
        sortField: "name",
        precise: true, // POS: pencarian persis (substring), tanpa fuzzy
    });

    const products: Product[] =
        debouncedSearch === ""
            ? []
            : pages?.pages?.flatMap((page) => page.data.data) ?? [];

    const loader = useRef<HTMLDivElement | null>(null);
    const handleObserver = useCallback(
        (entries: IntersectionObserverEntry[]) => {
            const target = entries[0];
            if (target.isIntersecting && hasNextPage && !isFetchingNextPage) {
                fetchNextPage();
            }
        },
        [hasNextPage, isFetchingNextPage, fetchNextPage]
    );

    useEffect(() => {
        const option = { root: null, rootMargin: "20px", threshold: 0 };
        const observer = new IntersectionObserver(handleObserver, option);
        const currentLoader = loader.current;
        if (currentLoader) observer.observe(currentLoader);

        return () => {
            if (currentLoader) observer.unobserve(currentLoader);
        };
    }, [handleObserver]);

    useEffect(() => {
        refetch();
    }, [debouncedSearch, refetch]);

    useEffect(() => {
        if (isOpen && searchInputRef.current) {
            searchInputRef.current.value = search;
            searchInputRef.current.focus();
        }
    }, [isOpen, search]);

    // Auto-select after a barcode scan (scanner types the code then presses Enter).
    useEffect(() => {
        if (!pendingScan || isPending || isFetchingNextPage) return;
        if (debouncedSearch.trim() === "") return;

        const scanned = debouncedSearch.trim().toLowerCase();
        const exactMatch = products.find(
            (p) => p.code && p.code.toLowerCase() === scanned
        );
        const target = exactMatch ?? (products.length === 1 ? products[0] : undefined);

        if (target) {
            handleSelect(target);
        } else {
            // No unique match (not found or ambiguous) — let the user pick manually.
            setPendingScan(false);
        }
    }, [pendingScan, isPending, isFetchingNextPage, debouncedSearch, products, handleSelect]);

    if (!isOpen || !mounted) return null;

    if (isError) return <ErrorComponent />;

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 pl-9 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition";

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-4xl flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[640px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("searchProductTitle")}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                {/* Search toolbar */}
                <div className="bg-white px-4 py-3 border-b border-gray-100">
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    if (search.trim() !== "") setPendingScan(true);
                                }
                            }}
                            placeholder={t("searchProductPlaceholder")}
                            className={inputClass}
                        />
                    </div>
                </div>

                {/* Results */}
                <div className={`flex-1 p-4 ${isPending || products.length === 0 ? "flex items-center justify-center" : "overflow-y-auto"}`}>
                    {isPending ? (
                        <StateIndicator isLoading />
                    ) : products.length === 0 ? (
                        <DataNotFound
                            title={debouncedSearch === "" ? t("searchEmptyTitle") : t("searchNotFoundTitle")}
                            description={debouncedSearch === "" ? t("searchEmptyDesc") : t("searchNotFoundDesc")}
                            className="max-w-md w-full mx-auto flex flex-col items-center justify-center text-center gap-4 p-6"
                        />
                    ) : (
                        <section className="rounded-2xl bg-white p-2 shadow-sm">
                            <div className="flex flex-col divide-y divide-gray-100">
                                {products.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => handleSelect(item)}
                                        className="w-full rounded-xl px-3 py-3 text-left transition-colors hover:bg-blue-50"
                                    >
                                        <ProductItemCard item={item} />
                                    </button>
                                ))}
                            </div>
                            {/* Infinite scroll loader */}
                            {hasNextPage && (
                                <div ref={loader} className="flex justify-center py-2">
                                    <FaSpinner className="animate-spin text-blue-400" />
                                </div>
                            )}
                        </section>
                    )}
                </div>

                {/* Footer */}
                <div className="flex border-t border-gray-100 bg-white px-4 py-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                        {tc("close")}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
