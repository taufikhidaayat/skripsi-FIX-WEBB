"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
    FaFlag,
    FaChevronDown,
    FaChevronUp,
    FaChevronRight,
    FaEyeSlash,
    FaEye,
    FaTimes,
    FaStar,
    FaRegStar,
    FaExclamationTriangle,
} from "react-icons/fa";
import {
    useAllReviewReports,
    useDismissReviewReports,
    useSetReviewVisibility,
} from "@/satelite/services/reviewReportService";
import {
    ReviewReportGroup,
    ReviewReportReason,
} from "@/types/reviewReport/reviewReport";
import { formatDateAndTime } from "@/utils/formatDateAndTime";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";

const REASON_LABEL: Record<ReviewReportReason, string> = {
    SPAM: "Spam / Promosi",
    ABUSIVE: "Kata kasar",
    IRRELEVANT: "Tidak relevan",
    MISLEADING: "Menyesatkan",
    OTHER: "Lainnya",
};

const REASON_COLOR: Record<ReviewReportReason, string> = {
    SPAM: "bg-orange-100 text-orange-700 border-orange-200",
    ABUSIVE: "bg-red-100 text-red-700 border-red-200",
    IRRELEVANT: "bg-gray-100 text-gray-700 border-gray-200",
    MISLEADING: "bg-purple-100 text-purple-700 border-purple-200",
    OTHER: "bg-blue-100 text-blue-700 border-blue-200",
};

type Props = {
    onOpenProductDetail?: (productId: string) => void;
};

export default function AllReviewReportsSection({ onOpenProductDetail }: Props) {
    const { data, isPending, isError, refetch } = useAllReviewReports();
    const { mutate: setVisibility, isPending: isUpdatingVisibility } =
        useSetReviewVisibility();
    const { mutate: dismissReports, isPending: isDismissing } =
        useDismissReviewReports();

    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [showHidden, setShowHidden] = useState(false);
    const [confirmState, setConfirmState] = useState<
        | { type: "visibility"; reviewId: string; currentHidden: boolean }
        | { type: "dismiss"; reviewId: string }
        | null
    >(null);

    const allGroups: ReviewReportGroup[] = Array.isArray(data?.data) ? data!.data : [];

    const groups = useMemo(
        () => (showHidden ? allGroups : allGroups.filter((g) => !g.review.isHidden)),
        [allGroups, showHidden],
    );

    const totalReports = allGroups.reduce((sum, g) => sum + g.reportCount, 0);
    const hiddenCount = allGroups.filter((g) => g.review.isHidden).length;

    const handleConfirm = () => {
        if (!confirmState) return;

        if (confirmState.type === "visibility") {
            const { reviewId, currentHidden } = confirmState;
            setVisibility(
                { reviewId, isHidden: !currentHidden },
                {
                    onSuccess: () => {
                        toast.success(
                            currentHidden
                                ? "Ulasan ditampilkan kembali"
                                : "Ulasan disembunyikan dari publik",
                        );
                        refetch();
                        setConfirmState(null);
                    },
                    onError: () => {
                        toast.error("Gagal mengubah visibilitas ulasan");
                        setConfirmState(null);
                    },
                },
            );
        } else {
            dismissReports(confirmState.reviewId, {
                onSuccess: () => {
                    toast.success("Laporan dihapus");
                    refetch();
                    setConfirmState(null);
                },
                onError: () => {
                    toast.error("Gagal menghapus laporan");
                    setConfirmState(null);
                },
            });
        }
    };

    if (isError) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <p className="text-sm text-red-700">Gagal memuat laporan ulasan.</p>
            </div>
        );
    }

    return (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-red-50 to-orange-50">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                            <FaFlag className="w-4 h-4 text-red-600" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Ulasan Dilaporkan
                            </h2>
                            <p className="text-xs text-gray-600 mt-0.5">
                                {isPending
                                    ? "Memuat..."
                                    : allGroups.length === 0
                                        ? "Tidak ada ulasan yang dilaporkan"
                                        : `${allGroups.length} ulasan dilaporkan • total ${totalReports} laporan${hiddenCount > 0 ? ` • ${hiddenCount} disembunyikan` : ""}`}
                            </p>
                        </div>
                    </div>

                    {hiddenCount > 0 && (
                        <button
                            type="button"
                            role="switch"
                            aria-checked={showHidden}
                            onClick={() => setShowHidden((prev) => !prev)}
                            className="inline-flex items-center gap-2.5 text-xs font-medium text-gray-700 cursor-pointer select-none group"
                        >
                            <span
                                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                    showHidden ? "bg-red-500" : "bg-gray-300 group-hover:bg-gray-400"
                                }`}
                            >
                                <span
                                    className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 ${
                                        showHidden ? "translate-x-[18px]" : "translate-x-0.5"
                                    }`}
                                />
                            </span>
                            <span>Tampilkan yang disembunyikan</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="p-5">
                {isPending ? (
                    <div className="space-y-2">
                        {[1, 2].map((i) => (
                            <div
                                key={i}
                                className="h-24 bg-gray-100 rounded-xl animate-pulse"
                            />
                        ))}
                    </div>
                ) : groups.length === 0 ? (
                    <div className="px-4 py-10 text-center bg-gray-50 border border-dashed border-gray-200 rounded-xl">
                        <FaFlag className="w-7 h-7 text-gray-300 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">
                            {allGroups.length === 0
                                ? "Belum ada ulasan yang dilaporkan. Bagus!"
                                : "Tidak ada laporan aktif (semua sudah disembunyikan)"}
                        </p>
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {groups.map((g) => {
                            const isOpen = expandedId === g.review.id;
                            const review = g.review;
                            const product = review.product;

                            return (
                                <li
                                    key={review.id}
                                    className={`border rounded-xl overflow-hidden transition ${review.isHidden
                                        ? "bg-gray-50 border-gray-300 opacity-80"
                                        : "bg-white border-red-200"
                                        }`}
                                >
                                    <div className="p-3 sm:p-4">
                                        {/* Product info bar */}
                                        {product && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onOpenProductDetail?.(product.id)
                                                }
                                                className="w-full flex items-center gap-2 px-2 py-1.5 mb-3 -mt-1 rounded-lg bg-blue-50 hover:bg-blue-100 transition text-left group"
                                                title="Buka detail produk"
                                            >
                                                <div className="relative w-7 h-7 rounded-md overflow-hidden bg-white border border-blue-200 shrink-0">
                                                    <Image
                                                        src={
                                                            product.imageUrl ||
                                                            DEFAULT_PRODUCT_URL
                                                        }
                                                        alt={product.name}
                                                        fill
                                                        sizes="28px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <span className="text-xs font-semibold text-blue-700 truncate flex-1">
                                                    {product.name}
                                                </span>
                                                <FaChevronRight className="w-3 h-3 text-blue-400 shrink-0 transition group-hover:text-blue-600 group-hover:translate-x-0.5" />
                                            </button>
                                        )}

                                        {/* Reviewer row */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                                {review.user.profileImageUrl ? (
                                                    <Image
                                                        src={review.user.profileImageUrl}
                                                        alt={review.user.name}
                                                        width={36}
                                                        height={36}
                                                        className="w-9 h-9 rounded-full object-cover shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-full bg-gray-200 shrink-0" />
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                                            {review.user.name}
                                                        </p>
                                                        {review.isHidden && (
                                                            <span className="text-[10px] font-bold uppercase tracking-wide bg-gray-700 text-white px-1.5 py-0.5 rounded">
                                                                Disembunyikan
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-1 mt-0.5">
                                                        {Array.from({ length: 5 }).map((_, i) =>
                                                            i < review.rating ? (
                                                                <FaStar
                                                                    key={i}
                                                                    className="w-3 h-3 text-yellow-400"
                                                                />
                                                            ) : (
                                                                <FaRegStar
                                                                    key={i}
                                                                    className="w-3 h-3 text-gray-300"
                                                                />
                                                            ),
                                                        )}
                                                        <span className="text-[11px] text-gray-400 ml-1">
                                                            {formatDateAndTime(review.createdAt)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="shrink-0">
                                                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                                                    <FaExclamationTriangle className="w-3 h-3" />
                                                    {g.reportCount}x
                                                </div>
                                            </div>
                                        </div>

                                        {/* Comment */}
                                        {review.comment && (
                                            <blockquote className="mt-3 pl-3 border-l-2 border-gray-300 text-sm text-gray-700 italic line-clamp-3">
                                                &ldquo;{review.comment}&rdquo;
                                            </blockquote>
                                        )}

                                        {/* Reason chips */}
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {Object.entries(g.reasons).map(([reason, count]) => (
                                                <span
                                                    key={reason}
                                                    className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${REASON_COLOR[
                                                        reason as ReviewReportReason
                                                    ]
                                                        }`}
                                                >
                                                    {REASON_LABEL[reason as ReviewReportReason]} (
                                                    {count})
                                                </span>
                                            ))}
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setConfirmState({
                                                        type: "visibility",
                                                        reviewId: review.id,
                                                        currentHidden: review.isHidden,
                                                    })
                                                }
                                                disabled={isUpdatingVisibility}
                                                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition disabled:opacity-50 ${review.isHidden
                                                    ? "bg-green-600 text-white hover:bg-green-700"
                                                    : "bg-red-600 text-white hover:bg-red-700"
                                                    }`}
                                            >
                                                {review.isHidden ? (
                                                    <>
                                                        <FaEye className="w-3 h-3" />
                                                        Tampilkan
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaEyeSlash className="w-3 h-3" />
                                                        Sembunyikan
                                                    </>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setConfirmState({
                                                        type: "dismiss",
                                                        reviewId: review.id,
                                                    })
                                                }
                                                disabled={isDismissing}
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
                                            >
                                                <FaTimes className="w-3 h-3" />
                                                Tolak Laporan
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedId(isOpen ? null : review.id)
                                                }
                                                className="ml-auto inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition"
                                            >
                                                {isOpen ? (
                                                    <>
                                                        <FaChevronUp className="w-3 h-3" />
                                                        Tutup detail
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaChevronDown className="w-3 h-3" />
                                                        Lihat {g.reports.length} laporan
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Expanded */}
                                    {isOpen && (
                                        <div className="border-t border-gray-200 bg-gray-50 px-3 py-3 sm:px-4">
                                            <ul className="space-y-2">
                                                {g.reports.map((r) => (
                                                    <li
                                                        key={r.id}
                                                        className="bg-white border border-gray-200 rounded-lg p-3 text-xs"
                                                    >
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="flex items-center gap-2 min-w-0">
                                                                {r.reporter.profileImageUrl ? (
                                                                    <Image
                                                                        src={
                                                                            r.reporter
                                                                                .profileImageUrl
                                                                        }
                                                                        alt={r.reporter.name}
                                                                        width={24}
                                                                        height={24}
                                                                        className="w-6 h-6 rounded-full object-cover shrink-0"
                                                                    />
                                                                ) : (
                                                                    <div className="w-6 h-6 rounded-full bg-gray-200 shrink-0" />
                                                                )}
                                                                <div className="min-w-0">
                                                                    <p className="font-semibold text-gray-800 truncate">
                                                                        {r.reporter.name}
                                                                    </p>
                                                                    <p className="text-[10px] text-gray-400">
                                                                        {formatDateAndTime(r.createdAt)}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <span
                                                                className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${REASON_COLOR[r.reason]
                                                                    }`}
                                                            >
                                                                {REASON_LABEL[r.reason]}
                                                            </span>
                                                        </div>
                                                        {r.note && (
                                                            <p className="mt-2 text-gray-600 italic">
                                                                &ldquo;{r.note}&rdquo;
                                                            </p>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            <ConfirmModal
                isOpen={confirmState !== null}
                onClose={() => setConfirmState(null)}
                onConfirm={handleConfirm}
                isLoading={isUpdatingVisibility || isDismissing}
                variant={
                    confirmState?.type === "visibility" && !confirmState.currentHidden
                        ? "danger"
                        : "warning"
                }
                title={
                    confirmState?.type === "visibility"
                        ? confirmState.currentHidden
                            ? "Tampilkan ulasan?"
                            : "Sembunyikan ulasan?"
                        : "Tolak laporan?"
                }
                message={
                    confirmState?.type === "visibility"
                        ? confirmState.currentHidden
                            ? "Ulasan akan kembali ditampilkan kepada publik."
                            : "Ulasan akan disembunyikan dan tidak terlihat oleh publik."
                        : "Semua laporan untuk ulasan ini akan dihapus. Ulasan tetap tampil."
                }
                confirmLabel={
                    confirmState?.type === "visibility"
                        ? confirmState.currentHidden
                            ? "Ya, Tampilkan"
                            : "Ya, Sembunyikan"
                        : "Ya, Tolak Laporan"
                }
            />
        </section>
    );
}
