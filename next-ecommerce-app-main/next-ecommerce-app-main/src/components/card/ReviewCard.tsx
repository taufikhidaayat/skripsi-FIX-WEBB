import { useEffect, useRef, useState } from "react";
import RatingStars from "../ui/layout/RatingStar";
import { FiMoreVertical } from "react-icons/fi";
import { toast } from "react-toastify";
import { maskFirstLast } from "@/utils/maskFirstLast";
import { getTimeDifference } from "@/utils/getTimeDifference";
import Image from "next/image";
import { ProductReview } from "@/types/product/productReview";
import { FaUserCircle } from "react-icons/fa";
import { useTranslations } from "next-intl";

type ReviewCardProps = {
    review: ProductReview;
};

export default function ReviewCard({ review }: ReviewCardProps) {
    const [report, setReport] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);
    const t = useTranslations("reviewCard");

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                reportRef.current &&
                !reportRef.current.contains(event.target as Node)
            ) {
                setReport(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleReport = () => {
        setReport(false);
        toast.info(t("reported"));
    };

    return (
        <div className="relative bg-white/80 shadow-sm rounded-2xl p-6 sm:p-5 border border-green-100 hover:shadow-md transition-shadow">
            {/* Header: Avatar + Name + Time + Menu */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    {review.isPublic
                        ? (
                            <Image
                                src={review.user.avatar}
                                alt="User Avatar"
                                className="w-9 h-9 rounded-full object-cover"
                                width={36}
                                height={36}
                            />
                        )
                        : <FaUserCircle className="w-9 h-9 text-gray-400" />
                    }

                    <div className="leading-tight">
                        {review.user.name && (
                            <p className="font-semibold text-gray-900 text-sm">
                                {review.isPublic
                                    ? review.user.name
                                    : maskFirstLast(review.user.name)
                                }
                            </p>
                        )}
                        {review.createdAt && (
                            <p className="text-xs text-gray-400 mt-0.5">
                                {getTimeDifference(review.createdAt)}
                            </p>
                        )}
                    </div>
                </div>

                <div className="relative" ref={reportRef}>
                    <button
                        onClick={() => setReport(!report)}
                        className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                    >
                        <FiMoreVertical size={18} className="text-gray-500" />
                    </button>

                    {report && (
                        <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg text-sm">
                            <button
                                onClick={handleReport}
                                disabled
                                className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors disabled:cursor-not-allowed disabled:text-gray-400"
                            >
                                {t("report")}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-2">
                <RatingStars
                    value={review.rating}
                    className="flex gap-1 text-yellow-400 text-base"
                />

                {review.updatedAt > review.createdAt && (
                    <span className="text-xs text-gray-400 italic">
                        {t("edited")}
                    </span>
                )}
            </div>

            {/* Review Content */}
            <p className="text-gray-700 text-sm leading-relaxed">
                {review.review}
            </p>
        </div>
    );
}
