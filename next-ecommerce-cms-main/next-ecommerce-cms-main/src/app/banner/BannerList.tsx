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

    // Rekomendasi ukuran sesuai slot tempat banner tampil di halaman pelanggan (berdasarkan urutan/sequence).
    const pixelRecommendation = (sequence?: number): { size: string; hintKey: string } | null => {
        switch (sequence) {
            case 1: return { size: "1200 × 580 px", hintKey: "pxLandscape" };   // Promo utama (atas-kiri)
            case 2: return { size: "600 × 600 px", hintKey: "pxSquare" };       // Promo samping (persegi)
            case 3:
            case 4: return { size: "800 × 400 px", hintKey: "pxLandscape" };    // Promo bawah
            case 5: return { size: "1600 × 450 px", hintKey: "pxWide" };        // Penawaran (banner lebar)
            case 6: return { size: "600 × 640 px", hintKey: "pxPortrait" };     // Gambar FAQ
            case 7:
            case 8: return { size: "600 × 600 px", hintKey: "pxProductPng" };   // Slide carousel (produk)
            default: return null;
        }
    };

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colName"), key: "name", subtitle: t("colNameSub") },
        { label: t("colDescription"), key: "description", subtitle: t("colDescSub") },
        { label: t("colMediaType"), key: "mediaType", subtitle: t("colMediaTypeSub") },
        { label: t("colPixel"), key: "pixel", subtitle: t("colPixelSub") },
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
            <tr key={banner.id} className="hover:bg-orange-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-800">{(currentPage - 1) * pageSize + index + 1}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{banner.name}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{banner.description || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{banner.mediaType || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-800">
                    {(() => {
                        const rec = pixelRecommendation(banner.sequence);
                        return rec ? (
                            <div className="flex flex-col text-left">
                                <span className="font-medium">{rec.size}</span>
                                <span className="text-xs text-gray-400">{t(rec.hintKey)}</span>
                            </div>
                        ) : (
                            <span className="text-gray-400">{tc("na")}</span>
                        );
                    })()}
                </td>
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
                    <div className="flex items-center justify-end gap-2">
                        {banner.url && (
                            <button
                                onClick={() => handleOpenModal(banner.id)}
                                className="bg-orange-100 text-orange-600 hover:bg-orange-200 hover:text-orange-700 px-3 py-2 rounded-lg transition-colors"
                            >
                                <FaEye />
                            </button>
                        )}
                        <button
                            onClick={() => onUpdate(banner.id)}
                            className="bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors"
                        >
                            <FaEdit />
                        </button>
                    </div>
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