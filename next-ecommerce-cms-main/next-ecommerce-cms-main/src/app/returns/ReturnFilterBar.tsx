import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useTranslations } from "next-intl";
import InlineSelect from "@/components/ui/forms/InlineSelect";

type Props = {
    search: string;
    setSearch: (v: string) => void;
    replacedFilter: "all" | "true" | "false";
    setReplacedFilter: (v: "all" | "true" | "false") => void;
    sortField: string;
    setSortField: (v: string) => void;
    sortOrder: "asc" | "desc";
    setSortOrder: (v: "asc" | "desc") => void;
    setPageSize: (v: number) => void;
};

export default function ReturnFilterBar({
    search,
    setSearch,
    replacedFilter,
    setReplacedFilter,
    sortField,
    setSortField,
    sortOrder,
    setSortOrder,
    setPageSize,
}: Props) {
    const t = useTranslations("pages.returns");
    const [currentPageSize, setCurrentPageSize] = useState<number>(5);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[240px]">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-700"
                />
            </div>

            <InlineSelect
                value={replacedFilter}
                onChange={(val) => setReplacedFilter(val as "all" | "true" | "false")}
                allValue="all"
                options={[
                    { value: "all", label: t("filterAll") },
                    { value: "false", label: t("filterPending") },
                    { value: "true", label: t("filterReplaced") },
                ]}
            />

            <InlineSelect
                value={sortField}
                onChange={(val) => setSortField(val)}
                options={[
                    { value: "createdAt", label: t("sortDate") },
                    { value: "refundAmount", label: t("sortAmount") },
                    { value: "quantity", label: t("sortQuantity") },
                ]}
            />

            <InlineSelect
                value={sortOrder}
                onChange={(val) => setSortOrder(val as "asc" | "desc")}
                options={[
                    { value: "desc", label: t("sortDesc") },
                    { value: "asc", label: t("sortAsc") },
                ]}
            />

            <InlineSelect
                value={String(currentPageSize)}
                onChange={(val) => {
                    const num = Number(val);
                    setCurrentPageSize(num);
                    setPageSize(num);
                }}
                options={[5, 10, 15, 20].map((n) => ({
                    value: String(n),
                    label: `${n}/page`,
                }))}
            />
        </div>
    );
}
