import { FaEdit, FaInfoCircle, FaTrash } from "react-icons/fa";
import { Distributor } from "@/types/distributor/distributor";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { SORT_ORDER_ASC } from "@/lib/constant";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import { useDeleteDistributor } from "@/satelite/services/distributorService";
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
    const { mutate: deleteDistributor } = useDeleteDistributor();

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

    const handleDelete = (id: string | undefined) => {
        if (!id) return;
        if (!confirm(t("deleteConfirm"))) return;

        deleteDistributor(id, {
            onSuccess: () => {
                toast.success(t("deleteSuccess"));
                onRefetch();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    toast.error(t("deleteFailed") + (error.response?.data?.message || "Unknown error"));
                } else {
                    toast.error(t("deleteFailedGeneric"));
                }
            },
        });
    };

    function renderRow(distributor: Distributor, index: number) {
        return (
            <tr key={distributor.id} className={`hover:bg-blue-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"} border-t`}>
                <td className="px-6 py-4 text-sm text-gray-800">{(currentPage - 1) * pageSize + index + 1}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{distributor.name || "N/A"}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {distributor.transactionDate ? formatDate(distributor.transactionDate) : "N/A"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 font-semibold">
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
                        className="bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 px-3 py-2 rounded mx-1"
                    >
                        <FaInfoCircle />
                    </button>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                        <button
                            onClick={() => onUpdate(distributor.id)}
                            className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded"
                        >
                            <FaEdit />
                        </button>
                        <button
                            onClick={() => handleDelete(distributor.id)}
                            className="bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-700 px-3 py-2 rounded"
                        >
                            <FaTrash />
                        </button>
                    </div>
                </td>
            </tr>
        );
    }

    return (
        <DataTable<Distributor>
            columns={columns}
            data={paginatedDistributors}
            loading={onLoading}
            skeleton={<BrandListSkeleton />}
            emptyText={t("noDistributors")}
            renderRow={renderRow}
        />
    );
}
