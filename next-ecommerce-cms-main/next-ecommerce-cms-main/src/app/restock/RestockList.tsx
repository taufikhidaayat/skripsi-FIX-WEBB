import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaEdit } from "react-icons/fa";
import { useTranslations } from "next-intl";
import { SORT_ORDER_ASC, DEFAULT_PRODUCT_URL } from "@/lib/constant";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import BrandListSkeleton from "@/components/skeletons/list/BrandListSkeleton";
import { RestockItem } from "@/satelite/hook/product/useRestockRecommendations";

type RestockListProps = {
    onLoading: boolean;
    items: RestockItem[];
    search: string;
    sortField: keyof RestockItem;
    sortOrder: typeof SORT_ORDER_ASC | "desc";
    currentPage: number;
    pageSize: number;
};

const formatCurrency = (amount: number | undefined) => {
    if (!amount) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

// Warna badge sisa hari stok: makin sedikit makin mendesak (merah).
const daysBadgeClass = (days: number | null) => {
    if (days === null) return "bg-gray-100 text-gray-600 ring-1 ring-gray-200";
    if (days <= 3) return "bg-red-100 text-red-700 ring-1 ring-red-200";
    if (days <= 7) return "bg-orange-100 text-orange-700 ring-1 ring-orange-200";
    return "bg-amber-100 text-amber-700 ring-1 ring-amber-200";
};

export default function RestockList({
    onLoading,
    items,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
}: RestockListProps) {
    const t = useTranslations("pages.restock");
    const router = useRouter();

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colProduct"), key: "name", subtitle: t("colProductSub") },
        { label: t("colStock"), key: "stock", subtitle: t("colStockSub") },
        { label: t("colSold"), key: "totalSold", subtitle: t("colSoldSub") },
        { label: t("colAvgDaily"), key: "avgDailySales", subtitle: t("colAvgDailySub") },
        { label: t("colDaysLeft"), key: "daysOfStockLeft", subtitle: t("colDaysLeftSub") },
        { label: t("colSuggested"), key: "recommendedQty", subtitle: t("colSuggestedSub") },
        { label: t("colEstCost"), key: "estimatedCost", subtitle: t("colEstCostSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];

    const { pageData: paginatedItems } = filterSortPaginate(
        items,
        search,
        ["name", "code"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    const goToEdit = (productId: string) => {
        router.push(`/products?edit=${encodeURIComponent(productId)}`);
    };

    function renderRow(item: RestockItem, index: number) {
        // Days of Supply ditampilkan sebagai rentang (perkiraan), bukan desimal.
        const days = item.daysOfStockLeft;
        const daysLabel =
            days === null
                ? "-"
                : days < 1
                  ? t("lessThanDay")
                  : Math.floor(days) === Math.ceil(days)
                    ? t("daysValue", { count: Math.floor(days) })
                    : t("daysRange", { from: Math.floor(days), to: Math.ceil(days) });

        return (
            <tr key={item.id} className="hover:bg-orange-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-800">
                    {(currentPage - 1) * pageSize + index + 1}
                </td>
                <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                        <Image
                            src={item.imageUrl ?? DEFAULT_PRODUCT_URL}
                            alt={item.name}
                            width={44}
                            height={44}
                            className="rounded-lg object-cover border border-gray-100 shrink-0"
                        />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate max-w-[220px]">
                                {item.name}
                            </p>
                            <p className="text-xs text-gray-500 truncate max-w-[220px]">
                                {item.code || "-"}
                                {item.category && ` • ${item.category.name}`}
                            </p>
                        </div>
                    </div>
                </td>
                <td className="px-6 py-4 text-sm text-left">
                    <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            item.stock === 0
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-700"
                        }`}
                    >
                        {item.stock} {item.unit ?? "pcs"}
                    </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 text-left">
                    {item.totalSold}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 text-left">
                    {item.avgDailySales}
                </td>
                <td className="px-6 py-4 text-left">
                    <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${daysBadgeClass(
                            item.daysOfStockLeft
                        )}`}
                    >
                        {daysLabel}
                    </span>
                </td>
                <td className="px-6 py-4 text-left">
                    <span className="inline-flex items-center rounded-lg bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-700">
                        +{item.recommendedQty} {item.unit ?? "pcs"}
                    </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {item.hasPurchasePrice ? (
                        <span className="font-semibold">{formatCurrency(item.estimatedCost)}</span>
                    ) : (
                        <span className="text-xs text-gray-400">{t("noPurchasePrice")}</span>
                    )}
                </td>
                <td className="px-6 py-4 text-right">
                    <button
                        onClick={() => goToEdit(item.id)}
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
        <DataTable<RestockItem>
            columns={columns}
            data={paginatedItems}
            loading={onLoading}
            skeleton={<BrandListSkeleton />}
            emptyText={t("noItems")}
            renderRow={renderRow}
        />
    );
}
