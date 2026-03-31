import React from "react";
import { FaSort } from "react-icons/fa";
import { useTranslations } from "next-intl";

interface FilterProps {
    label: string;
    value: string | number | undefined;
    options: { key: string; label: string }[];
    onChange: (val: string) => void;
}

interface SearchSortBarProps<TField extends string = string> {
    search: string;
    setSearch: (val: string) => void;
    sortFields: TField[];
    sortField: TField;
    sortOrder: "asc" | "desc";
    setSortField: React.Dispatch<React.SetStateAction<TField>>;
    setSortOrder: (order: "asc" | "desc") => void;
    pageSizes: number[];
    setPageSize: (size: number) => void;
    filters?: FilterProps[];
    sortFieldLabels?: Partial<Record<TField, string>>;
}

export default function SearchSortBar<TField extends string>({
    search,
    setSearch,
    sortFields,
    sortField,
    sortOrder,
    setSortField,
    setSortOrder,
    pageSizes,
    setPageSize,
    filters = [],
    sortFieldLabels = {},
}: SearchSortBarProps<TField>) {
    const tc = useTranslations("common");

    const commonFieldLabels: Record<string, string> = {
        updatedAt: tc("latest"),
        createdAt: tc("sortCreatedAt"),
        name: tc("sortName"),
        description: tc("sortDescription"),
        email: tc("sortEmail"),
        phone: tc("sortPhone"),
    };

    const getFieldLabel = (field: TField) => {
        return sortFieldLabels[field] || commonFieldLabels[field] || field.charAt(0).toUpperCase() + field.slice(1);
    };

    const toggleSortOrder = (field: TField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    }

    return (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 divide-y divide-gray-100">
            {/* Baris 1: Search + Sort + Page Size */}
            <div className="p-4 flex flex-wrap gap-4 items-center">
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={tc("searchPlaceholder")}
                    className="flex-1 min-w-[200px] px-4 py-2.5 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
                />
                <div className="flex items-center gap-2">
                    <span className="text-gray-500 text-sm font-medium">{tc("sortBy")}</span>
                    {sortFields.map(field => (
                        <button
                            key={field}
                            onClick={() => toggleSortOrder(field)}
                            className={`flex items-center px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                                sortField === field
                                    ? "bg-blue-100 text-blue-600"
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                        >
                            {getFieldLabel(field)}
                            {sortField === field && (
                                <FaSort
                                    className={`ml-1.5 transition-transform ${sortOrder === "asc" ? "rotate-180" : ""}`}
                                />
                            )}
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-gray-500 text-sm font-medium">{tc("pageSize")}</span>
                    <select
                        onChange={e => setPageSize(Number(e.target.value))}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {pageSizes.map(size => (
                            <option key={size} value={size}>{`${size} ${tc("items")}`}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Baris 2: Filters */}
            {filters.length > 0 && (
                <div className="px-4 py-3 flex flex-wrap items-center gap-3">
                    <span className="text-gray-500 text-sm font-medium">{tc("filters")}</span>
                    {filters.map((f, idx) => (
                        <select
                            key={idx}
                            value={f.value || ""}
                            onChange={e => f.onChange(e.target.value)}
                            className={`px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                                f.value
                                    ? "border-blue-400 bg-blue-50 text-blue-700"
                                    : "border-gray-300 bg-white text-gray-700"
                            }`}
                        >
                            <option value="">{`${tc("allPrefix")} ${f.label}`}</option>
                            {f.options.map(opt => (
                                <option key={opt.key} value={opt.key}>{opt.label}</option>
                            ))}
                        </select>
                    ))}
                </div>
            )}
        </div>
    );
}