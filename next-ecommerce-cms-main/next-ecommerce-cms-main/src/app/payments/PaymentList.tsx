"use client";

import { SORT_ORDER_ASC, SORT_ORDER_DESC } from "@/lib/constant";
import { Payment } from "@/types/payment/payment";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { FaEdit, FaEye, FaQrcode, FaRegCreditCard } from "react-icons/fa";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import PaymentListSkeleton from "@/components/skeletons/list/PaymentListSkeleton";
import { useState } from "react";
import ShowQrisImageModal from "./modals/ShowQrisImageModal";
import SwitchToggle from "@/components/ui/button/SwitchToggle";
import { ActivityStatus } from "@/enum/activityStatus";
import { useUpdatePaymentRaw } from "@/satelite/services/paymentService";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import { useTranslations } from "next-intl";

type PaymentListProps = {
    onUpdate: (paymentId: string | undefined) => void;
    onLoading: boolean;
    payments: Payment[];
    search: string;
    sortField: keyof Payment;
    sortOrder: typeof SORT_ORDER_ASC | typeof SORT_ORDER_DESC;
    currentPage: number;
    pageSize: number;
    refetch: () => void;
};

export default function PaymentList({
    onUpdate,
    onLoading,
    payments,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
    refetch
}: PaymentListProps) {
    const t = useTranslations("pages.payments");
    const tc = useTranslations("common");

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("paymentMethod"), key: "paymentType" },
        { label: t("accountInfo"), key: "accountInfo" },
        { label: tc("status"), key: "isActive" },
        { label: t("dateCreated"), key: "createdAt" },
        { label: t("latestUpdate"), key: "updatedAt" },
        { label: tc("actions"), key: "actions", align: "right" },
    ];

    const {
        pageData: paginatedPayments,
    } = filterSortPaginate(
        payments,
        search,
        ["bankName", "bankAccountNumber", "accountHolder"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    const [isOpenModal, setIsOpenModal] = useState(false);
    const [selectedQrisUrl, setSelectedQrisUrl] = useState("");

    const activityStatusOptions = [
        { value: ActivityStatus.INACTIVE, label: tc("inactive") },
        { value: ActivityStatus.ACTIVE, label: tc("active") },
    ];

    const { mutate: updatePayment, isPending: isPendingUpdate } = useUpdatePaymentRaw();

    const handleToggleStatus = (payment: Payment, newStatus: ActivityStatus) => {
        const updatedPayment = new FormData();
        updatedPayment.append("isActive", String(newStatus === ActivityStatus.ACTIVE));

        updatePayment(
            { paymentId: payment.id, data: updatedPayment },
            {
                onSuccess: () => {
                    toast.success(t("updateSuccess"));
                    refetch();
                },
                onError: (error: unknown) => {
                    if (error instanceof AxiosError && error.response?.data?.message) {
                        toast.error(t("updateFailed") + ": " + error.response.data.message);
                    } else {
                        toast.error(t("updateFailed") + ": " + t("unknownError"));
                    }
                },
            }
        );
    };

    const handleOpenModal = (paymentId: string | undefined) => {
        const payment = payments.find(p => p.id === paymentId);
        if (payment && payment.qrisMedia?.url) {
            setSelectedQrisUrl(payment.qrisMedia.url);
        } else {
            setSelectedQrisUrl("");
        }
        setIsOpenModal(true);
    };

    const isQris = (payment: Payment) => !!payment.qrisMedia?.url;

    function renderRow(payment: Payment, index: number) {
        const qris = isQris(payment);

        return (
            <tr key={payment.id} className={`hover:bg-blue-50/50 transition-colors ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"} border-t border-gray-100`}>
                {/* # */}
                <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                    {(currentPage - 1) * pageSize + index + 1}
                </td>

                {/* Payment Method - Type Badge + Icon */}
                <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${qris ? "bg-purple-100" : "bg-emerald-100"}`}>
                            {qris ? (
                                <FaQrcode className="text-lg text-purple-600" />
                            ) : (
                                <FaRegCreditCard className="text-lg text-emerald-600" />
                            )}
                        </div>
                        <div>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                qris
                                    ? "bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/20"
                                    : "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                            }`}>
                                {qris ? t("qris") : t("bankTransfer")}
                            </span>
                        </div>
                    </div>
                </td>

                {/* Account Info - Context-aware display */}
                <td className="px-6 py-4">
                    {qris ? (
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-800">{t("qrisPayment")}</span>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-medium text-gray-800">{payment.bankName || "-"}</span>
                            <span className="text-xs text-gray-500 font-mono">{payment.bankAccountNumber || "-"}</span>
                            <span className="text-xs text-gray-400">{payment.accountHolder || "-"}</span>
                        </div>
                    )}
                </td>

                {/* Status Toggle */}
                <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <SwitchToggle
                            value={payment.isActive ? ActivityStatus.ACTIVE : ActivityStatus.INACTIVE}
                            options={activityStatusOptions}
                            onChange={(val) => handleToggleStatus(payment, val as ActivityStatus)}
                            isMini={true}
                            disabled={isPendingUpdate || onLoading}
                        />
                        <span className={`text-xs font-medium ${payment.isActive ? "text-emerald-600" : "text-gray-400"}`}>
                            {payment.isActive ? tc("active") : tc("inactive")}
                        </span>
                    </div>
                </td>

                {/* Date Created */}
                <td className="px-6 py-4 text-sm text-gray-600">
                    <div className="flex flex-col">
                        <span className="font-medium">{formatDate(payment.createdAt)}</span>
                        <span className="text-xs text-gray-400">{formatTime(payment.createdAt)}</span>
                    </div>
                </td>

                {/* Latest Update */}
                <td className="px-6 py-4 text-sm text-gray-600">
                    <div className="flex flex-col">
                        <span className="font-medium">{formatDate(payment.updatedAt)}</span>
                        <span className="text-xs text-gray-400">{formatTime(payment.updatedAt)}</span>
                    </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                        {qris && (
                            <button
                                onClick={() => handleOpenModal(payment.id)}
                                className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-600 hover:bg-purple-100 hover:text-purple-700 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                                title={t("viewQrCode")}
                            >
                                <FaEye className="text-sm" />
                                <span className="hidden sm:inline">{tc("view")}</span>
                            </button>
                        )}

                        <button
                            onClick={() => onUpdate(payment.id)}
                            className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                            title={tc("edit")}
                        >
                            <FaEdit className="text-sm" />
                            <span className="hidden sm:inline">{tc("edit")}</span>
                        </button>
                    </div>
                </td>
            </tr>
        );
    }

    return (
        <>
            <DataTable<Payment>
                columns={columns}
                data={paginatedPayments}
                loading={onLoading}
                skeleton={<PaymentListSkeleton />}
                emptyText={t("noPayments")}
                renderRow={renderRow}
            />

            <ShowQrisImageModal
                isOpen={isOpenModal}
                onClose={setIsOpenModal}
                url={selectedQrisUrl}
            />
        </>
    );
}
