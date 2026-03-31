"use client";

import { useEffect, useState } from "react";
import { Distributor } from "@/types/distributor/distributor";
import { FaPlus } from "react-icons/fa";
import DistributorList from "./DistributorList";
import Pagination from "@/components/ui/table/Pagination";
import { useDistributors } from "@/satelite/services/distributorService";
import AddDistributorModal from "./modals/AddDistributorModal";
import ErrorComponent from "@/components/ui/feedback/Error";
import UpdateDistributorModal from "./modals/UpdateDistributorModal";
import DetailDistributorModal from "./modals/DetailDistributorModal";
import PageHeader from "@/components/ui/layout/PageHeader";
import { DISTRIBUTOR_SORT_FIELDS } from "@/lib/constant";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import { useTranslations } from "next-intl";

export default function DistributorPage() {
    const t = useTranslations("pages.distributors");
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof Distributor>("transactionDate");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [isModalAddOpen, setIsModalAddOpen] = useState(false);
    const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
    const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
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
                    title={t("title")}
                    subtitle={t("subtitle")}
                    actionLabel={t("addDistributor")}
                    onAction={handleAddDistributor}
                    actionIcon={<FaPlus />}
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
        </>
    );
}
