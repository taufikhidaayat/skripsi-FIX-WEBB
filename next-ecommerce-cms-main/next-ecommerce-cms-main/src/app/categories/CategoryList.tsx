"use client";

import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import CategoryListSkeleton from "@/components/skeletons/list/CategoryListSkeleton";
import { SORT_ORDER_ASC, SORT_ORDER_DESC } from "@/lib/constant";
import { Category } from "@/types/category/category";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { truncateDescription } from "@/utils/truncateDescription";
import { FaEdit, FaInfoCircle } from "react-icons/fa";
import { filterSortPaginate } from "@/utils/dataUtils";
import { useTranslations } from "next-intl";

type CategoryListProps = {
    onUpdate: (categoryId: string | undefined) => void;
    onClickDetail: (productId: string | undefined) => void;
    onLoading: boolean;
    categories: Category[];
    search: string;
    sortField: keyof Category;
    sortOrder: typeof SORT_ORDER_ASC | typeof SORT_ORDER_DESC;
    currentPage: number;
    pageSize: number;
};

export default function CategoryList({
    onUpdate,
    onClickDetail,
    onLoading,
    categories,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
}: CategoryListProps) {
    const t = useTranslations("pages.categories");
    const tc = useTranslations("common");

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colName"), key: "name", subtitle: t("colNameSub") },
        { label: t("colDescription"), key: "description", subtitle: t("colDescSub") },
        { label: t("colLatestUpdate"), key: "latestUpdate", subtitle: t("colLatestUpdateSub") },
        { label: t("colDetails"), key: "details", subtitle: t("colDetailsSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];

    const {
        pageData: paginatedCategories,
    } = filterSortPaginate(
        categories,
        search,
        ["name", "description"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    function renderRow(category: Category, index: number) {
        return (
            <tr key={category.id} className="hover:bg-orange-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-800">{(currentPage - 1) * pageSize + index + 1}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{category.name || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{truncateDescription(category.description, 100) || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col text-left">
                        <span>{category.updatedAt ? formatDate(category.updatedAt) : formatDate(category.createdAt)}</span>
                        <span className="text-xs text-gray-400">{category.updatedAt ? formatTime(category.updatedAt) : formatTime(category.createdAt)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-left">
                    <button
                        onClick={() => onClickDetail(category.id)}
                        className="bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 px-3 py-2 rounded-lg mx-2 transition-colors"
                    >
                        <FaInfoCircle />
                    </button>
                </td>
                <td className="px-6 py-4 text-right">
                    <button
                        onClick={() => onUpdate(category.id)}
                        className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded-lg mx-2 transition-colors"
                    >
                        <FaEdit />
                    </button>
                </td>
            </tr>
        );
    }

    return (
        <DataTable<Category>
            columns={columns}
            data={paginatedCategories}
            loading={onLoading}
            skeleton={<CategoryListSkeleton />}
            emptyText={t("noCategories")}
            renderRow={renderRow}
        />
    );
}
