"use client";

import { FaEdit, FaTrash } from "react-icons/fa";
import { Announcement } from "@/types/announcement/announcement";
import { formatDate } from "@/utils/formatDate";
import { formatTime } from "@/utils/formatTime";
import { SORT_ORDER_ASC } from "@/lib/constant";
import DataTable, { DataTableColumn } from "@/components/ui/table/DataTable";
import { filterSortPaginate } from "@/utils/dataUtils";
import { useDeleteAnnouncement, useUpdateAnnouncementStatus } from "@/satelite/services/announcementService";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import BrandListSkeleton from "@/components/skeletons/list/BrandListSkeleton";
import SwitchToggle from "@/components/ui/button/SwitchToggle";
import { ActivityStatus } from "@/enum/activityStatus";
import { useTranslations } from "next-intl";

type AnnouncementListProps = {
    onUpdate: (id: string | undefined) => void;
    onLoading: boolean;
    announcements: Announcement[];
    search: string;
    sortField: keyof Announcement;
    sortOrder: typeof SORT_ORDER_ASC | "desc";
    currentPage: number;
    pageSize: number;
    onRefetch: () => void;
};

export default function AnnouncementList({
    onUpdate,
    onLoading,
    announcements,
    search,
    sortField,
    sortOrder,
    currentPage,
    pageSize,
    onRefetch,
}: AnnouncementListProps) {
    const t = useTranslations("pages.announcements");
    const tc = useTranslations("common");

    const { mutate: deleteAnnouncement } = useDeleteAnnouncement();
    const { mutate: updateStatus, isPending: isPendingStatus } = useUpdateAnnouncementStatus();

    const columns: DataTableColumn[] = [
        { label: "#", key: "no" },
        { label: t("colTitle"), key: "title", subtitle: t("colTitleSub") },
        { label: t("colContent"), key: "content", subtitle: t("colContentSub") },
        { label: t("colStatus"), key: "isActive", subtitle: t("colStatusSub") },
        { label: t("colStartDate"), key: "startDate", subtitle: t("colStartDateSub") },
        { label: t("colEndDate"), key: "endDate", subtitle: t("colEndDateSub") },
        { label: t("colLatestUpdate"), key: "latestUpdate", subtitle: t("colLatestUpdateSub") },
        { label: t("colActions"), key: "actions", subtitle: t("colActionsSub"), align: "right" },
    ];

    const {
        pageData: paginatedAnnouncements,
    } = filterSortPaginate(
        announcements,
        search,
        ["title", "content"],
        sortField,
        sortOrder,
        currentPage,
        pageSize
    );

    const activityStatusOptions = [
        { value: ActivityStatus.INACTIVE, label: tc("inactive") },
        { value: ActivityStatus.ACTIVE, label: tc("active") },
    ];

    const handleToggleStatus = (announcement: Announcement, newStatus: ActivityStatus) => {
        if (!announcement.id) return;
        updateStatus(
            { id: announcement.id, isActive: newStatus === ActivityStatus.ACTIVE },
            {
                onSuccess: () => {
                    toast.success(t("colStatus") + " " + tc("success").toLowerCase());
                    onRefetch();
                },
                onError: (error: unknown) => {
                    if (error instanceof AxiosError) {
                        toast.error(t("deleteFailed") + " " + (error.response?.data?.message || tc("unknownError")));
                    } else {
                        toast.error(t("deleteFailedGeneric"));
                    }
                },
            }
        );
    };

    const handleDelete = (id: string | undefined) => {
        if (!id) return;
        if (!confirm(t("deleteConfirm"))) return;

        deleteAnnouncement(id, {
            onSuccess: () => {
                toast.success(t("deleteSuccess"));
                onRefetch();
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    toast.error(t("deleteFailed") + " " + (error.response?.data?.message || tc("unknownError")));
                } else {
                    toast.error(t("deleteFailedGeneric"));
                }
            },
        });
    };

    function renderRow(announcement: Announcement, index: number) {
        return (
            <tr key={announcement.id} className={`hover:bg-blue-50/50 transition-colors ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"} border-t border-gray-100`}>
                <td className="px-6 py-4 text-sm text-gray-500 font-medium">{(currentPage - 1) * pageSize + index + 1}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{announcement.title || tc("na")}</td>
                <td className="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">
                    {announcement.content || "-"}
                </td>
                <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <SwitchToggle
                            value={announcement.isActive ? ActivityStatus.ACTIVE : ActivityStatus.INACTIVE}
                            options={activityStatusOptions}
                            onChange={(val) => handleToggleStatus(announcement, val as ActivityStatus)}
                            isMini={true}
                            disabled={isPendingStatus || onLoading}
                        />
                        <span className={`text-xs font-medium ${announcement.isActive ? "text-emerald-600" : "text-gray-400"}`}>
                            {announcement.isActive ? t("active") : t("inactive")}
                        </span>
                    </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                    {announcement.startDate ? formatDate(announcement.startDate) : "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                    {announcement.endDate ? formatDate(announcement.endDate) : "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                    <div className="flex flex-col text-left">
                        <span className="font-medium">{announcement.updatedAt ? formatDate(announcement.updatedAt) : formatDate(announcement.createdAt)}</span>
                        <span className="text-xs text-gray-400">{announcement.updatedAt ? formatTime(announcement.updatedAt) : formatTime(announcement.createdAt)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                        <button
                            onClick={() => onUpdate(announcement.id)}
                            className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                            title={tc("edit")}
                        >
                            <FaEdit className="text-sm" />
                            <span className="hidden sm:inline">{tc("edit")}</span>
                        </button>
                        <button
                            onClick={() => handleDelete(announcement.id)}
                            className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                            title={tc("delete")}
                        >
                            <FaTrash className="text-sm" />
                            <span className="hidden sm:inline">{tc("delete")}</span>
                        </button>
                    </div>
                </td>
            </tr>
        );
    }

    return (
        <DataTable<Announcement>
            columns={columns}
            data={paginatedAnnouncements}
            loading={onLoading}
            skeleton={<BrandListSkeleton />}
            emptyText={t("noAnnouncements")}
            renderRow={renderRow}
        />
    );
}
