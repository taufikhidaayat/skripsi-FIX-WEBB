import React from "react";

export type DataTableColumn = {
    label: string;
    key: string;
    subtitle?: string;
    align?: "left" | "right";
};

export type DataTableProps<T> = {
    columns: DataTableColumn[];
    data: T[];
    loading?: boolean;
    skeleton?: React.ReactNode;
    emptyText?: string;
    renderRow: (item: T, index: number) => React.ReactNode;
    /** Konten footer di dalam kartu tabel (mis. pagination). */
    footer?: React.ReactNode;
};

const DataTable = <T,>({
    columns,
    data,
    loading = false,
    skeleton,
    emptyText = "No data found.",
    renderRow,
    footer,
}: DataTableProps<T>) => {
    return (
        <div className="bg-white rounded-2xl shadow-md border-2 border-green-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                    <thead className="bg-gradient-to-r from-green-50 to-emerald-50/60 border-b-2 border-green-200">
                        <tr>
                            {columns.map((col, idx) => (
                                <th
                                    key={col.key || idx}
                                    className={`px-6 py-4 text-sm font-bold text-gray-700 ${col.align === "right" ? "text-right" : "text-left"}`}
                                >
                                    {col.label}
                                    {col.subtitle && (
                                        <span className="block text-xs text-gray-400 font-normal mt-0.5">{col.subtitle}</span>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            skeleton
                        ) : data.length > 0 ? (
                            data.map((item, idx) => renderRow(item, idx))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="px-6 py-12 text-center text-sm text-gray-400">
                                    {emptyText}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {footer && (
                <div className="border-t-2 border-gray-200 px-6 py-4">{footer}</div>
            )}
        </div>
    );
};

export default DataTable;
