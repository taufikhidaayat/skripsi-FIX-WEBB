"use client";

import { useCallback, useEffect, useState } from "react";
import { Distributor } from "@/types/distributor/distributor";
import { FaPlus, FaFileExcel } from "react-icons/fa";
import DistributorList from "./DistributorList";
import Pagination from "@/components/ui/table/Pagination";
import { useDistributors } from "@/satelite/services/distributorService";
import { fetchDistributors } from "@/satelite/hook/distributor/useDistributors";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { ExcelColumn, fetchAllPaginated } from "@/utils/excel/exportExcel";
import AddDistributorModal from "./modals/AddDistributorModal";
import ErrorComponent from "@/components/ui/feedback/Error";
import UpdateDistributorModal from "./modals/UpdateDistributorModal";
import DetailDistributorModal from "./modals/DetailDistributorModal";
import PageHeader from "@/components/ui/layout/PageHeader";
import { DISTRIBUTOR_SORT_FIELDS } from "@/lib/constant";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import { useTranslations } from "next-intl";

// Kolom export distributor (catatan pembayaran ke distributor).
const DISTRIBUTOR_EXPORT_COLUMNS: ExcelColumn<Distributor>[] = [
    { header: "Nama Distributor", type: "text", width: 28, value: (d) => d.name },
    { header: "Tanggal Transaksi", type: "date", width: 16, value: (d) => d.transactionDate },
    { header: "Jumlah (Rp)", type: "number", width: 16, value: (d) => d.amount },
    { header: "Catatan", type: "text", width: 40, value: (d) => d.note },
];

export default function DistributorPage() {
    const t = useTranslations("pages.distributors");
    const tExport = useTranslations("exportModal");
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof Distributor>("transactionDate");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [isModalAddOpen, setIsModalAddOpen] = useState(false);
    const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
    const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [distributorIdDetail, setDistributorIdDetail] = useState<string | undefined>("");
    const [distributorIdToUpdate, setDistributorIdToUpdate] = useState<string | undefined>("");

    const [distributors, setDistributors] = useState<Distributor[]>([]);
    const [totalItems, setTotalItems] = useState(0);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, sortField, sortOrder, pageSize]);

    const filters = {
        page: currentPage,
        limit: pageSize,
        search,
        sortField,
        sortOrder,
    };

    const { data, isLoading, isError, refetch } = useDistributors(filters);

    const fetchAllForExport = useCallback(async (): Promise<Distributor[]> => {
        const rows = await fetchAllPaginated<Distributor>(fetchDistributors, {
            search,
            sortField,
            sortOrder,
        });
        if (rows.length === 0) return rows;

        // Baris TOTAL di akhir: jumlahkan kolom Jumlah (Rp).
        // Number() wajib: field uang datang dari API sebagai string, tanpa ini "+" malah concat.
        const totalAmount = rows.reduce((sum, d) => sum + Number(d.amount || 0), 0);
        return [
            ...rows,
            {
                id: "__total__",
                name: "TOTAL",
                transactionDate: "",
                amount: totalAmount,
                note: "",
            },
        ];
    }, [search, sortField, sortOrder]);

    useEffect(() => {
        if (data) {
            setDistributors(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
        }
    }, [data]);

    const handleAddDistributor = () => {
        setIsModalAddOpen(true);
    };

    const handleClickDetail = (id: string | undefined) => {
        setIsModalDetailOpen(true);
        setDistributorIdDetail(id);
    };

    const handleUpdateDistributor = (id: string | undefined) => {
        setIsModalUpdateOpen(true);
        setDistributorIdToUpdate(id);
    };

    if (isError) return <ErrorComponent />;

    return (
        <>
            <div className="p-8 min-h-screen space-y-8">
                <PageHeader
                    variant="full"
                    title={t("title")}
                    subtitle={t("subtitle")}
                    actionElement={
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsExportOpen(true)}
                                className="group inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-5 py-3 text-base font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-50"
                            >
                                <FaFileExcel className="text-emerald-500 transition-colors group-hover:text-emerald-600" />
                                <span>{tExport("button")}</span>
                            </button>
                            <button
                                onClick={handleAddDistributor}
                                className="group inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-6 py-3 text-base font-medium text-blue-600 transition-all duration-200 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                            >
                                <span className="text-blue-400 transition-colors group-hover:text-blue-600">
                                    <FaPlus />
                                </span>
                                <span>{t("addDistributor")}</span>
                            </button>
                        </div>
                    }
                />

                <SearchSortBar
                    search={search}
                    setSearch={setSearch}
                    sortFields={DISTRIBUTOR_SORT_FIELDS}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    setSortField={setSortField}
                    setSortOrder={setSortOrder}
                    pageSizes={[5, 10, 15, 20]}
                    setPageSize={setPageSize}
                    sortFieldLabels={{
                        transactionDate: t("sortTransactionDate"),
                        amount: t("sortAmount"),
                    }}
                />

                <DistributorList
                    onUpdate={handleUpdateDistributor}
                    onClickDetail={handleClickDetail}
                    onLoading={isLoading}
                    distributors={distributors}
                    search={search}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onRefetch={refetch}
                />

                <Pagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalItems={totalItems}
                    pageSize={pageSize}
                />
            </div>

            {/* MODAL */}
            <AddDistributorModal
                isOpen={isModalAddOpen}
                onClose={() => setIsModalAddOpen(false)}
                onDone={refetch}
            />
            <UpdateDistributorModal
                isOpen={isModalUpdateOpen}
                distributorIdToUpdate={distributorIdToUpdate}
                onClose={() => setIsModalUpdateOpen(false)}
                onDone={refetch}
            />
            <DetailDistributorModal
                isOpen={isModalDetailOpen}
                distributorId={distributorIdDetail}
                onClose={() => setIsModalDetailOpen(false)}
            />
            <ExportPreviewModal<Distributor>
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                entity={t("exportEntity")}
                columns={DISTRIBUTOR_EXPORT_COLUMNS}
                fetchAll={fetchAllForExport}
                fileNamePrefix="distributor"
                sheetName="Distributor"
                searchTerm={search}
            />
        </>
    );
}
