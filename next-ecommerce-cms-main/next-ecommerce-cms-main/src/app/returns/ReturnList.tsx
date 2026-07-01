import { FaCheckCircle, FaClock, FaEdit, FaExchangeAlt, FaMoneyBillWave } from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import Image from "next/image";
import { Return } from "@/types/return/return";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import BrandListSkeleton from "@/components/skeletons/list/BrandListSkeleton";
import { useTranslations } from "next-intl";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";

type ReturnListProps = {
    onClickDetail: (ret: Return) => void;
    onClickEdit: (ret: Return) => void;
    onLoading: boolean;
    returns: Return[];
    currentPage: number;
    pageSize: number;
};

const formatCurrency = (amount: number | string | undefined) => {
    if (!amount) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(Number(amount));
};

export default function ReturnList({
    onClickDetail,
    onClickEdit,
    onLoading,
    returns,
    currentPage,
    pageSize,
}: ReturnListProps) {
    const t = useTranslations("pages.returns");

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colProduct"), key: "product" },
        { label: t("colOrder"), key: "order" },
        { label: t("colQuantity"), key: "quantity" },
        { label: t("colRefund"), key: "refund" },
        { label: t("colReason"), key: "reason" },
        { label: t("colResolution"), key: "resolution" },
        { label: t("colStatus"), key: "status" },
        { label: t("colDate"), key: "date" },
        { label: t("colActions"), key: "actions", align: "right" },
    ];

    function renderRow(ret: Return, index: number) {
        const productName = ret.orderItem?.productName ?? "N/A";
        const productImage = ret.orderItem?.productImageUrl ?? DEFAULT_PRODUCT_URL;
        const orderCode = ret.orderItem?.order?.orderId ?? "N/A";
        const customerName = ret.orderItem?.order?.user?.name ?? "-";

        return (
            <tr
                key={ret.id}
                className="hover:bg-orange-50 transition-colors"
            >
                <td className="px-6 py-4 text-sm text-gray-800">
                    {(currentPage - 1) * pageSize + index + 1}
                </td>
                <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-3">
                        <Image
                            src={productImage}
                            alt={productName}
                            width={40}
                            height={40}
                            className="rounded object-cover"
                        />
                        <span className="font-medium text-gray-900">{productName}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col">
                        <span className="font-mono text-xs">{orderCode}</span>
                        <span className="text-xs text-gray-500">{customerName}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{ret.quantity}</td>
                <td className="px-6 py-4 text-sm font-semibold text-red-600">
                    {formatCurrency(ret.refundAmount)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 max-w-xs">
                    <span className="line-clamp-2" title={ret.reason || undefined}>
                        {ret.reason || <span className="text-gray-300">—</span>}
                    </span>
                </td>
                <td className="px-6 py-4 text-sm">
                    {ret.resolution === "REPLACEMENT" ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                            <FaExchangeAlt className="shrink-0" /> {t("resolutionReplacement")}
                        </span>
                    ) : ret.resolution === "REFUND" ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-700">
                            <FaMoneyBillWave className="shrink-0" /> {t("resolutionRefund")}
                        </span>
                    ) : (
                        <span className="text-gray-300">—</span>
                    )}
                </td>
                <td className="px-6 py-4 text-sm">
                    {ret.replacedFromDistributor ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                            <FaCheckCircle className="shrink-0" /> {t("statusReplaced")}
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-700">
                            <FaClock className="shrink-0" /> {t("statusPending")}
                        </span>
                    )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col">
                        <span className="whitespace-nowrap">{formatDate(ret.createdAt)}</span>
                        <span className="text-xs text-gray-400">{formatTime(ret.createdAt)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                        <button
                            onClick={() => onClickDetail(ret)}
                            className="bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 px-3 py-2 rounded-lg transition-colors"
                        >
                            <MdVerified />
                        </button>
                        {!ret.replacedFromDistributor && (
                            <button
                                onClick={() => onClickEdit(ret)}
                                className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors"
                            >
                                <FaEdit />
                            </button>
                        )}
                    </div>
                </td>
            </tr>
        );
    }

    return (
        <DataTable<Return>
            columns={columns}
            data={returns}
            loading={onLoading}
            skeleton={<BrandListSkeleton />}
            emptyText={t("noReturns")}
            renderRow={renderRow}
        />
    );
}
