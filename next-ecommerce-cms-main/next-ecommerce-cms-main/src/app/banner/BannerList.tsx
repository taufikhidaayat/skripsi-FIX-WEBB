"use client";

import BannerListSkeleton from "@/components/skeletons/list/BannerListSkeleton";
import { SORT_ORDER_ASC, SORT_ORDER_DESC } from "@/lib/constant";
import { Banner } from "@/types/banner/banner";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { FaEdit, FaEye } from "react-icons/fa";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import { useState } from "react";
import ShowBannerImageModal from "./modals/ShowBannerImageModal";
import { useTranslations } from "next-intl";

type BannerListProps = {
    onUpdate: (bannerId: string | undefined) => void;
    onLoading: boolean;
    banners: Banner[];
    search: string;
    sortField: keyof Banner;
    sortOrder: typeof SORT_ORDER_ASC | typeof SORT_ORDER_DESC;
    currentPage: number;
    pageSize: number;
};

export default function BannerList({
    onUpdate,
    onLoading,
    banners,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
}: BannerListProps) {
    const t = useTranslations("pages.banner");
    const tc = useTranslations("common");

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colName"), key: "name", subtitle: t("colNameSub") },
        { label: t("colDescription"), key: "description", subtitle: t("colDescSub") },
        { label: t("colSequence"), key: "sequence", subtitle: t("colSequenceSub") },
        { label: t("colMediaType"), key: "mediaType", subtitle: t("colMediaTypeSub") },
        { label: t("colDateCreated"), key: "createdAt", subtitle: t("colDateCreatedSub") },
        { label: t("colLatestUpdate"), key: "updatedAt", subtitle: t("colLatestUpdateSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];
    const {
        pageData: paginatedBanners,
    } = filterSortPaginate(
        banners,
        search,
        ["name", "mediaType"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    const [isOpenModal, setIsOpenModal] = useState(false);
    const [selectedBannerUrl, setSelectedBannerUrl] = useState("");

    const handleOpenModal = (bannerId: string | undefined) => {
        const banner = banners.find(b => b.id === bannerId);
        if (banner && banner.url) {
            setSelectedBannerUrl(banner.url);
        } else {
            setSelectedBannerUrl("");
        }
        setIsOpenModal(true);
    };

    function renderRow(banner: Banner, index: number) {
        return (
            <tr key={banner.id} className={`hover:bg-blue-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"} border-t`}>
                <td className="px-6 py-4 text-sm text-gray-800">{(currentPage - 1) * pageSize + index + 1}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{banner.name}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{banner.description || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{banner.sequence || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{banner.mediaType || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col text-left">
                        <span>{formatDate(banner.createdAt)}</span>
                        <span className="text-xs text-gray-400">{formatTime(banner.createdAt)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex flex-col text-left">
                        <span>{formatDate(banner.updatedAt)}</span>
                        <span className="text-xs text-gray-400">{formatTime(banner.updatedAt)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-right">
                    {banner.url && (
                        <button
                            onClick={() => handleOpenModal(banner.id)}
                            className="bg-orange-100 text-orange-600 hover:bg-orange-200 hover:text-orange-700 px-3 py-2 rounded mx-2 mb-2"
                        >
                            <FaEye />
                        </button>
                    )}
                    <button
                        onClick={() => onUpdate(banner.id)}
                        className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded mx-2 mb-2"
                    >
                        <FaEdit />
                    </button>
                </td>
            </tr>
        );
    }

    return (
        <>
            <DataTable<Banner>
                columns={columns}
                data={paginatedBanners}
                loading={onLoading}
                skeleton={<BannerListSkeleton />}
                emptyText={t("noBanners")}
                renderRow={renderRow}
            />

            <ShowBannerImageModal
                isOpen={isOpenModal}
                onClose={setIsOpenModal}
                url={selectedBannerUrl}
            />
        </>
    );
}