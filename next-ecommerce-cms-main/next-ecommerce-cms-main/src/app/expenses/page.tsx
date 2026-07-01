"use client";

import { useCallback, useEffect, useState } from "react";
import { Expense } from "@/types/expense/expense";
import { FaPlus, FaFileExcel } from "react-icons/fa";
import { GiExpense } from "react-icons/gi";
import ExpenseList from "./ExpenseList";
import Pagination from "@/components/ui/table/Pagination";
import { useExpenses } from "@/satelite/services/expenseService";
import { fetchExpenses } from "@/satelite/hook/expense/useExpenses";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { ExcelColumn, fetchAllPaginated } from "@/utils/excel/exportExcel";
import AddExpenseModal from "./modals/AddExpenseModal";
import ErrorComponent from "@/components/ui/feedback/Error";
import UpdateExpenseModal from "./modals/UpdateExpenseModal";
import DetailExpenseModal from "./modals/DetailExpenseModal";
import PageHeader from "@/components/ui/layout/PageHeader";
import { EXPENSE_SORT_FIELDS } from "@/lib/constant";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import { useTranslations } from "next-intl";

const formatCurrency = (amount: number | undefined) => {
    if (!amount) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

// Kolom export pengeluaran.
const EXPENSE_EXPORT_COLUMNS: ExcelColumn<Expense>[] = [
    { header: "Nama Pengeluaran", type: "text", width: 32, value: (e) => e.name },
    { header: "Tanggal", type: "date", width: 14, value: (e) => e.transactionDate },
    { header: "Jumlah", type: "number", width: 10, numFmt: "0", value: (e) => e.quantity },
    { header: "Harga Satuan", type: "number", width: 16, value: (e) => e.unitPrice },
    { header: "Total", type: "number", width: 16, value: (e) => e.totalPrice },
    { header: "Catatan", type: "text", width: 40, value: (e) => e.note },
];

export default function ExpensePage() {
    const t = useTranslations("pages.expenses");
    const tExport = useTranslations("exportModal");
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof Expense>("transactionDate");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [isModalAddOpen, setIsModalAddOpen] = useState(false);
    const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
    const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [expenseIdDetail, setExpenseIdDetail] = useState<string | undefined>("");
    const [expenseIdToUpdate, setExpenseIdToUpdate] = useState<string | undefined>("");

    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [totalItems, setTotalItems] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);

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

    const { data, isLoading, isError, refetch } = useExpenses(filters);

    const fetchAllForExport = useCallback(async (): Promise<Expense[]> => {
        const rows = await fetchAllPaginated<Expense>(fetchExpenses, {
            search,
            sortField,
            sortOrder,
        });
        if (rows.length === 0) return rows;

        // Baris TOTAL di akhir: jumlahkan kolom yang memang aditif (Jumlah & Total).
        // Number() wajib: field uang datang dari API sebagai string, tanpa ini "+" malah concat.
        const totalQuantity = rows.reduce((sum, e) => sum + Number(e.quantity || 0), 0);
        const totalPrice = rows.reduce((sum, e) => sum + Number(e.totalPrice || 0), 0);
        return [
            ...rows,
            {
                id: "__total__",
                name: "TOTAL",
                quantity: totalQuantity,
                unitPrice: 0,
                totalPrice,
                transactionDate: "",
                note: "",
            },
        ];
    }, [search, sortField, sortOrder]);

    useEffect(() => {
        if (data) {
            setExpenses(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
            setTotalExpense(Number(data.data.summary?.totalExpense) || 0);
        }
    }, [data]);

    const handleAddExpense = () => {
        setIsModalAddOpen(true);
    };

    const handleClickDetail = (id: string | undefined) => {
        setIsModalDetailOpen(true);
        setExpenseIdDetail(id);
    };

    const handleUpdateExpense = (id: string | undefined) => {
        setIsModalUpdateOpen(true);
        setExpenseIdToUpdate(id);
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
                                onClick={handleAddExpense}
                                className="group inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-6 py-3 text-base font-medium text-blue-600 transition-all duration-200 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                            >
                                <span className="text-blue-400 transition-colors group-hover:text-blue-600">
                                    <FaPlus />
                                </span>
                                <span>{t("addExpense")}</span>
                            </button>
                        </div>
                    }
                />

                {/* Total Pengeluaran Card */}
                <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white/80 text-sm font-medium uppercase tracking-wide">
                                {t("totalExpenses")} {search ? t("searchResult") : ""}
                            </p>
                            <p className="text-white text-3xl font-bold mt-1">
                                {formatCurrency(totalExpense)}
                            </p>
                            <p className="text-white/70 text-sm mt-2">
                                {totalItems} {t("expenseItems")}
                            </p>
                        </div>
                        <div className="bg-white/20 rounded-full p-4">
                            <GiExpense className="text-white text-3xl" />
                        </div>
                    </div>
                </div>

                <SearchSortBar
                    search={search}
                    setSearch={setSearch}
                    sortFields={EXPENSE_SORT_FIELDS}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    setSortField={setSortField}
                    setSortOrder={setSortOrder}
                    pageSizes={[5, 10, 15, 20]}
                    setPageSize={setPageSize}
                    sortFieldLabels={{
                        transactionDate: t("sortTransactionDate"),
                        quantity: t("sortQuantity"),
                        unitPrice: t("sortUnitPrice"),
                        totalPrice: t("sortTotalPrice"),
                    }}
                />

                <ExpenseList
                    onUpdate={handleUpdateExpense}
                    onClickDetail={handleClickDetail}
                    onLoading={isLoading}
                    expenses={expenses}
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
            <AddExpenseModal
                isOpen={isModalAddOpen}
                onClose={() => setIsModalAddOpen(false)}
                onDone={refetch}
            />
            <UpdateExpenseModal
                isOpen={isModalUpdateOpen}
                expenseIdToUpdate={expenseIdToUpdate}
                onClose={() => setIsModalUpdateOpen(false)}
                onDone={refetch}
            />
            <DetailExpenseModal
                isOpen={isModalDetailOpen}
                expenseId={expenseIdDetail}
                onClose={() => setIsModalDetailOpen(false)}
            />
            <ExportPreviewModal<Expense>
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                entity={t("exportEntity")}
                columns={EXPENSE_EXPORT_COLUMNS}
                fetchAll={fetchAllForExport}
                fileNamePrefix="pengeluaran"
                sheetName="Pengeluaran"
                searchTerm={search}
            />
        </>
    );
}
