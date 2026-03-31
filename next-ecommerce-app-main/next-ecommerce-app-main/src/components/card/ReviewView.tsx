import { ProductReview } from "@/types/product/productReview";
import ReviewCard from "./ReviewCard";
import { DataNotFound } from "../ui/feedback/DataNotFound";
import { useTranslations } from "next-intl";

type ReviewViewProps = {
    reviews: ProductReview[];
};

export default function ReviewView({ reviews }: ReviewViewProps) {
    const t = useTranslations("reviewView");

    if (!reviews?.length) {
        return (
            <div className="col-span-full">
                <DataNotFound
                    title={t("notFoundTitle")}
                    description={t("notFoundDesc")}
                />
            </div>
        );
    }

    return (
        <div className="w-full mx-auto space-y-3">
            {reviews.map((review, index) => (
                <ReviewCard
                    key={index}
                    review={review}
                />
            ))}
        </div>
    );
}
