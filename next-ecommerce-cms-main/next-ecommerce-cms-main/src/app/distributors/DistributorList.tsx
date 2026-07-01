import { useState } from "react";
import { FaEdit, FaInfoCircle, FaTrash } from "react-icons/fa";
import { Distributor } from "@/types/distributor/distributor";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { SORT_ORDER_ASC } from "@/lib/constant";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import { useDeleteDistributor } from "@/satelite/services/distributorService";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import BrandListSkeleton from "@/components/skeletons/list/BrandListSkeleton";
import { useTranslations } from "next-intl";

type DistributorListProps = {
    onUpdate: (id: string | undefined) => void;
    onClickDetail: (id: string | undefined) => void;
    onLoading: boolean;
    distributors: Distributor[];
    search: string;
    sortField: keyof Distributor;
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

export default function DistributorList({
    onUpdate,
    onClickDetail,
    onLoading,
    distributors,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
    onRefetch,
}: DistributorListProps) {
    const t = useTranslations("pages.distributors");
    const tc = useTranslations("common");
    const { mutate: deleteDistributor, isPending: isDeleting } = useDeleteDistributor();
    const [deleteTarget, setDeleteTarget] = useState<Distributor | null>(null);

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colName"), key: "name", subtitle: t("colNameSub") },
        { label: t("colTransactionDate"), key: "transactionDate", subtitle: t("colTransactionDateSub") },
        { label: t("colAmount"), key: "amount", subtitle: t("colAmountSub") },
        { label: t("colNote"), key: "note", subtitle: t("colNoteSub") },
        { label: t("colLatestUpdate"), key: "latestUpdate", subtitle: t("colLatestUpdateSub") },
        { label: t("colDetails"), key: "details", subtitle: t("colDetailsSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];

    const {
        pageData: paginatedDistributors,
    } = filterSortPaginate(
        distributors,
        search,
        ["name", "note"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    const confirmDelete = () => {
        if (!deleteTarget?.id) return;

        deleteDistributor(deleteTarget.id, {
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

    function renderRow(distributor: Distributor, index: number) {
        return (
            <tr key={distributor.id} className="hover:bg-orange-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-800">{(currentPage - 1) * pageSize + index + 1}</td>
                <td className="px-6 py-4 text-sm font-semibold text-gray-900">{distributor.name || "N/A"}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {distributor.transactionDate ? formatDate(distributor.transactionDate) : "N/A"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800 font-semibold">
                    {formatCurrency(distributor.amount)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {distributor.note || "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col text-left">
                        <span>{distributor.updatedAt ? formatDate(distributor.updatedAt) : formatDate(distributor.createdAt)}</span>
                        <span className="text-xs text-gray-400">{distributor.updatedAt ? formatTime(distributor.updatedAt) : formatTime(distributor.createdAt)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-left">
                    <button
                        onClick={() => onClickDetail(distributor.id)}
                        className="bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 px-3 py-2 rounded-lg transition-colors"
                    >
                        <FaInfoCircle />
                    </button>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                        <button
                            onClick={() => onUpdate(distributor.id)}
                            className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors"
                        >
                            <FaEdit />
                        </button>
                        <button
                            onClick={() => setDeleteTarget(distributor)}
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
            <DataTable<Distributor>
                columns={columns}
                data={paginatedDistributors}
                loading={onLoading}
                skeleton={<BrandListSkeleton />}
                emptyText={t("noDistributors")}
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
