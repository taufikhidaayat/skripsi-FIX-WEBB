"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useDistributorById } from "@/satelite/services/distributorService";
import { FaTimes } from "react-icons/fa";
import { formatDateAndTime } from "@/utils/formatDateAndTime";
import { formatDate } from "@/utils/formatDate";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type DetailDistributorModalProps = {
    distributorId: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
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

export default function DetailDistributorModal({
    distributorId,
    isOpen,
    onClose,
}: DetailDistributorModalProps) {
    const [mounted, setMounted] = useState(false);

    const { data: distributor, isPending, isError } = useDistributorById(distributorId);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted || !isOpen) return null;

    if (isError) return <ErrorComponent />;

    return createPortal(
        <div
            className={`fixed inset-y-0 right-0 bg-white shadow-xl z-50 border-l border-gray-300 transform ${isOpen ? "translate-x-0" : "translate-x-full"
                } transition-transform duration-300 w-full md:w-1/3`}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gray-100 border-b border-gray-300">
                <h2 className="text-lg font-medium text-gray-700">Detail Distributor</h2>
                <button
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded-full transition"
                    onClick={() => onClose(false)}
                    aria-label="Close Modal"
                >
                    <FaTimes className="text-lg" />
                </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 overflow-y-auto h-[calc(100%-72px)]">
                {isPending ? (
                    <StateIndicator
                        isLoading={isPending}
                        isError={isError}
                        className="my-12"
                    />
                ) : (
                    <>
                        {/* Icon Section */}
                        <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                            <span className="text-white text-3xl font-bold">
                                {distributor?.data.name?.charAt(0)?.toUpperCase() || "D"}
                            </span>
                        </div>

                        {/* Distributor Information */}
                        {distributor && (
                            <div className="space-y-5">
                                {/* Nama */}
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Nama Distributor</p>
                                    <h1 className="text-xl font-semibold text-gray-800">{distributor.data.name}</h1>
                                </div>

                                {/* Tanggal Transaksi */}
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Tanggal Transaksi</p>
                                    <p className="text-gray-800 font-medium">{formatDate(distributor.data.transactionDate)}</p>
                                </div>

                                {/* Jumlah Pembayaran */}
                                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                                    <p className="text-xs text-green-600 uppercase tracking-wide font-semibold mb-1">Jumlah Pembayaran</p>
                                    <p className="text-2xl font-bold text-green-700">{formatCurrency(distributor.data.amount)}</p>
                                </div>

                                {/* Catatan */}
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Catatan</p>
                                    <p className="text-gray-700">{distributor.data.note || "Tidak ada catatan."}</p>
                                </div>
                            </div>
                        )}

                        {/* Metadata */}
                        {distributor && (
                            <div className="mt-6 pt-4 border-t border-gray-200 text-sm text-gray-600">
                                <div className="grid gap-4">
                                    {/* Created Metadata */}
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-gray-800">Dibuat:</span>
                                        <div className="text-right">
                                            <p className="text-gray-700">{distributor.data.createdBy || "Unknown"}</p>
                                            <p className="text-gray-500">{formatDateAndTime(distributor.data.createdAt)}</p>
                                        </div>
                                    </div>
                                    {/* Updated Metadata */}
                                    <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                                        <span className="font-medium text-gray-800">Terakhir Diperbarui:</span>
                                        <div className="text-right">
                                            <p className="text-gray-700">
                                                {distributor.data.updatedBy || distributor.data.createdBy || "Belum ada pembaruan"}
                                            </p>
                                            {distributor.data.updatedAt && (
                                                <p className="text-gray-500">{formatDateAndTime(distributor.data.updatedAt)}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>,
        document.body
    );
}
