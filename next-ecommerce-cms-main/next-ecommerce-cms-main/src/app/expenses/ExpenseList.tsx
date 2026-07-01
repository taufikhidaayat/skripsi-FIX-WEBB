import { useState } from "react";
import { FaEdit, FaInfoCircle, FaTrash } from "react-icons/fa";
import { Expense } from "@/types/expense/expense";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { SORT_ORDER_ASC } from "@/lib/constant";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import { useDeleteExpense } from "@/satelite/services/expenseService";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import BrandListSkeleton from "@/components/skeletons/list/BrandListSkeleton";
import { useTranslations } from "next-intl";

type ExpenseListProps = {
    onUpdate: (id: string | undefined) => void;
    onClickDetail: (id: string | undefined) => void;
    onLoading: boolean;
    expenses: Expense[];
    search: string;
    sortField: keyof Expense;
    sortOrder: typeof SORT_ORDER_ASC | "desc";
    currentPage: number;
    pageSize: number;
    onRefetch: () => void;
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

export default function ExpenseList({
    onUpdate,
    onClickDetail,
    onLoading,
    expenses,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
    onRefetch,
}: ExpenseListProps) {
    const t = useTranslations("pages.expenses");
    const tc = useTranslations("common");
    const { mutate: deleteExpense, isPending: isDeleting } = useDeleteExpense();
    const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colName"), key: "name", subtitle: t("colNameSub") },
        { label: t("colDate"), key: "transactionDate", subtitle: t("colDateSub") },
        { label: t("colQuantity"), key: "quantity", subtitle: t("colQuantitySub") },
        { label: t("colUnitPrice"), key: "unitPrice", subtitle: t("colUnitPriceSub") },
        { label: t("colTotalPrice"), key: "totalPrice", subtitle: t("colTotalPriceSub") },
        { label: t("colNote"), key: "note", subtitle: t("colNoteSub") },
        { label: t("colLatestUpdate"), key: "latestUpdate", subtitle: t("colLatestUpdateSub") },
        { label: t("colDetails"), key: "details", subtitle: t("colDetailsSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];

    const {
        pageData: paginatedExpenses,
    } = filterSortPaginate(
        expenses,
        search,
        ["name", "note"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    const confirmDelete = () => {
        if (!deleteTarget?.id) return;

        deleteExpense(deleteTarget.id, {
            onSuccess: () => {
                toast.success(t("deleteSuccess"));
                setDeleteTarget(null);
                onRefetch();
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

    function renderRow(expense: Expense, index: number) {
        return (
            <tr key={expense.id} className="hover:bg-orange-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-800">{(currentPage - 1) * pageSize + index + 1}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{expense.name || "N/A"}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {expense.transactionDate ? formatDate(expense.transactionDate) : "N/A"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 font-semibold text-center">
                    {expense.quantity}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {formatCurrency(Number(expense.unitPrice))}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 font-semibold">
                    {formatCurrency(Number(expense.totalPrice))}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {expense.note || "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col text-left">
                        <span>{expense.updatedAt ? formatDate(expense.updatedAt) : formatDate(expense.createdAt)}</span>
                        <span className="text-xs text-gray-400">{expense.updatedAt ? formatTime(expense.updatedAt) : formatTime(expense.createdAt)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-left">
                    <button
                        onClick={() => onClickDetail(expense.id)}
                        className="bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 px-3 py-2 rounded-lg mx-1 transition-colors"
                    >
                        <FaInfoCircle />
                    </button>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                        <button
                            onClick={() => onUpdate(expense.id)}
                            className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors"
                        >
                            <FaEdit />
                        </button>
                        <button
                            onClick={() => setDeleteTarget(expense)}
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
            <DataTable<Expense>
                columns={columns}
                data={paginatedExpenses}
                loading={onLoading}
                skeleton={<BrandListSkeleton />}
                emptyText={t("noExpenses")}
                renderRow={renderRow}
            />

            <ConfirmModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={t("deleteTitle")}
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
