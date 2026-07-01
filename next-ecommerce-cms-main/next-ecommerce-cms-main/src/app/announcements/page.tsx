"use client";

import { useEffect, useState } from "react";
import { Announcement } from "@/types/announcement/announcement";
import { FaPlus } from "react-icons/fa";
import AnnouncementList from "./AnnouncementList";
import Pagination from "@/components/ui/table/Pagination";
import { useAnnouncements } from "@/satelite/services/announcementService";
import AddAnnouncementModal from "./modals/AddAnnouncementModal";
import ErrorComponent from "@/components/ui/feedback/Error";
import UpdateAnnouncementModal from "./modals/UpdateAnnouncementModal";
import PageHeader from "@/components/ui/layout/PageHeader";
import { ANNOUNCEMENT_SORT_FIELDS } from "@/lib/constant";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import { useTranslations } from "next-intl";

export default function AnnouncementPage() {
    const t = useTranslations("pages.announcements");
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof Announcement>("createdAt");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [isModalAddOpen, setIsModalAddOpen] = useState(false);
    const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
    const [announcementIdToUpdate, setAnnouncementIdToUpdate] = useState<string | undefined>("");

    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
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

    const { data, isLoading, isError, refetch } = useAnnouncements(filters);

    useEffect(() => {
        if (data) {
            setAnnouncements(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
        }
    }, [data]);

    const handleAddAnnouncement = () => {
        setIsModalAddOpen(true);
    };

    const handleUpdateAnnouncement = (id: string | undefined) => {
        setIsModalUpdateOpen(true);
        setAnnouncementIdToUpdate(id);
    };

    if (isError) return <ErrorComponent />;

    return (
        <>
            <div className="p-8 min-h-screen space-y-8">
                <PageHeader
                    variant="full"
                    title={t("title")}
                    subtitle={t("subtitle")}
                    actionLabel={t("addAnnouncement")}
                    onAction={handleAddAnnouncement}
                    actionIcon={<FaPlus />}
                />

                <SearchSortBar
                    search={search}
                    setSearch={setSearch}
                    sortFields={ANNOUNCEMENT_SORT_FIELDS}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    setSortField={setSortField}
                    setSortOrder={setSortOrder}
                    pageSizes={[5, 10, 15, 20]}
                    setPageSize={setPageSize}
                    sortFieldLabels={{
                        title: t("sortTitle"),
                        isActive: t("sortIsActive"),
                        startDate: t("sortStartDate"),
                        endDate: t("sortEndDate"),
                    }}
                />

                <AnnouncementList
                    onUpdate={handleUpdateAnnouncement}
                    onLoading={isLoading}
                    announcements={announcements}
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
            <AddAnnouncementModal
                isOpen={isModalAddOpen}
                onClose={() => setIsModalAddOpen(false)}
                onDone={refetch}
            />
            <UpdateAnnouncementModal
                isOpen={isModalUpdateOpen}
                announcementIdToUpdate={announcementIdToUpdate}
                onClose={() => setIsModalUpdateOpen(false)}
                onDone={refetch}
            />
        </>
    );
}
