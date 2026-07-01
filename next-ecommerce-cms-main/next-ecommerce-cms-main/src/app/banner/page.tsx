"use client"

import { Banner } from "@/types/banner/banner";
import { useEffect, useState } from "react";
import BannerList from "./BannerList";
import { useBanner } from "@/satelite/services/bannerService";
import Pagination from "@/components/ui/table/Pagination";
import ErrorComponent from "@/components/ui/feedback/Error";
import UpdateBannerModal from "./modals/UpdateBannerModal";
import PageHeader from "@/components/ui/layout/PageHeader";
import { BANNER_SORT_FIELDS } from "@/lib/constant";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import { useTranslations } from "next-intl";

export default function BannerPage() {
    const t = useTranslations("pages.banner");
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof Banner>("name");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
    const [bannerIdToUpdate, setBannerIdToUpdate] = useState<string | undefined>("");

    const [banners, setBanners] = useState<Banner[]>([]);
    const [totalItems, setTotalItems] = useState(0);

    const filters = {
        page: currentPage,
        limit: pageSize,
        search,
        sortField,
        sortOrder,
        mediaType: "Banner",
    };

    const { data, isLoading, isError, refetch } = useBanner(filters);

    useEffect(() => {
        if (data) {
            setBanners(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
        }
    }, [data]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, sortField, sortOrder, pageSize]);

    const handleUpdateBanner = (bannerId: string | undefined) => {
        setBannerIdToUpdate(bannerId);
        setIsModalUpdateOpen(true);
    }

    if (isError) return <ErrorComponent />

    return (
        <>
            <div className="p-8 min-h-screen space-y-8">
                <PageHeader
                    variant="full"
                    title={t("title")}
                    subtitle={t("subtitle")}
                />

                <SearchSortBar
                    search={search}
                    setSearch={setSearch}
                    sortFields={BANNER_SORT_FIELDS}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    setSortField={setSortField}
                    setSortOrder={setSortOrder}
                    pageSizes={[5, 10, 15, 20]}
                    setPageSize={setPageSize}
                />

                <BannerList
                    onUpdate={handleUpdateBanner}
                    onLoading={isLoading}
                    banners={banners}
                    search={search}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    currentPage={currentPage}
                    pageSize={pageSize}
                />

                <Pagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalItems={totalItems}
                    pageSize={pageSize}
                />
            </div>

            <UpdateBannerModal
                isOpen={isModalUpdateOpen}
                onClose={() => setIsModalUpdateOpen(false)}
                onDone={refetch}
                bannerIdToUpdate={bannerIdToUpdate}
            />
        </>
    )
}