"use client";

import { Brand } from "@/types/brand/brand";
import { Category } from "@/types/category/category";
import { FilterSelect } from "./FilterSelect";
import { SortOrder } from "@/enum/sortOrder";
import { useTranslations } from "next-intl";

type ProductFilterProps = {
    categories: Category[];
    category: string;
    onCategoryChange: (category: string) => void;

    brands: Brand[];
    brand: string;
    onBrandChange: (brand: string) => void;

    priceRanges: { value: string; label: string }[];
    priceRange: string;
    onPriceRangeChange: (priceRange: string) => void;

    sortOptions: { label: string; value: SortOrder }[];
    sortOrder: string;
    onSortChange: (sortVal: string) => void;
};

export default function ProductFilterBar({
    categories,
    category,
    onCategoryChange,
    brands,
    brand,
    onBrandChange,
    priceRanges,
    priceRange,
    onPriceRangeChange,
    sortOptions,
    sortOrder,
    onSortChange,
}: ProductFilterProps) {
    const t = useTranslations("products.filter");
    return (
        <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
            <div className="flex flex-wrap gap-4">
                <FilterSelect
                    label={t("category")}
                    value={category}
                    options={categories.map((c) => ({ label: c.name, value: c.name.toLowerCase() }))}
                    onChange={onCategoryChange}
                />
                <FilterSelect
                    label={t("brand")}
                    value={brand}
                    options={brands.map((b) => ({ label: b.name, value: b.name.toLowerCase() }))}
                    onChange={onBrandChange}
                />
                <FilterSelect
                    label={t("priceRange.label")}
                    value={priceRange}
                    options={priceRanges}
                    onChange={onPriceRangeChange}
                />
            </div>

            <div className="ml-auto">
                <FilterSelect
                    label={t("sort.label")}
                    isSort
                    value={sortOrder}
                    options={sortOptions}
                    onChange={onSortChange}
                />
            </div>
        </div>
    );
}