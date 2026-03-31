import ReviewView from "@/components/card/ReviewView";
import { SortOrder } from "@/enum/sortOrder";
import { useAllProductReviews } from "@/satelite/services/productService";
import { Product } from "@/types/product/product";
import { useEffect, useRef, useState } from "react";
import { ReviewFilterSection } from "./ReviewFilterSection";
import { getSatisfactionLabel } from "@/utils/getSatisfactionLabel";
import ErrorComponent from "@/components/ui/feedback/Error";
import { ProductRatingSkeleton } from "@/components/skeletons/product/rating/ProductRatingSkeleton";
import { RatingDistributionSkeleton } from "@/components/skeletons/product/rating/RatingDistributionSkeleton";
import LoadingSpinner from "@/components/ui/layout/LoadingSpinner";
import { ReviewSkeleton } from "@/components/skeletons/product/rating/ReviewSkeleton";
import { useTranslations } from "next-intl";

type ReviewSectionProps = {
    product?: Product;
    isLoading: boolean;
};

export function ReviewSection({ product, isLoading }: ReviewSectionProps) {
    const t = useTranslations("products.review");
    const observerRef = useRef<HTMLDivElement | null>(null);
    const [selectedRatings, setSelectedRatings] = useState<string[]>([]);
    const [hasMedia, setHasMedia] = useState<boolean>(false);

    const {
        data: productReviews,
        isPending,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useAllProductReviews(product?.id ?? "", {
        limit: 10,
        sortOrder: SortOrder.DESC,
        rating: selectedRatings.length > 0 ? selectedRatings.join(",") : undefined,
        hasReview: hasMedia ? true : undefined,
    });

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const first = entries[0];
                if (first.isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            { threshold: 1 }
        );

        const currentElement = observerRef.current;
        if (currentElement) observer.observe(currentElement);

        return () => {
            if (currentElement) observer.unobserve(currentElement);
        };
    }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

    if (isError) return <ErrorComponent />;

    const ratingDistribution =
        productReviews?.pages?.[0]?.data?.data?.ratingDistribution || {
            5: 0,
            4: 0,
            3: 0,
            2: 0,
            1: 0,
        };

    const reviews =
        productReviews?.pages?.flatMap((page) => page.data.data.reviews) || [];

    return (
        <section className="w-full mx-auto mt-6 sm:mt-10">
            {/* Title */}
            <div className="mb-3 sm:mb-5">
                <h2 className="text-lg sm:text-2xl font-extrabold text-green-800 mb-1">
                    {t("title")}
                </h2>
                <p className="text-sm sm:text-base text-gray-600">
                    {t("subtitle")}
                </p>
            </div>

            {/* Rating Summary */}
            <div className="bg-white/80 rounded-2xl p-4 sm:p-6 shadow-md border border-green-200 mb-5 sm:mb-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                    {/* Left Side */}
                    {!isLoading && product ? (
                        <div className="flex flex-col items-start md:items-center md:w-1/5">
                            <div className="flex items-center text-yellow-500 text-2xl font-bold">
                                ★ {product?.averageRating?.toFixed(1) || "0"}
                                <span className="text-gray-500 text-base font-normal ml-1">
                                    / 5.0
                                </span>
                            </div>
                            <p className="text-gray-700 mt-1 italic font-bold text-base">
                                {getSatisfactionLabel(
                                    product?.averageRating || 0,
                                    product?.ratingCount || 0,
                                    t
                                )}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                {product?.ratingCount ?? 0} {t("ratingCount")}
                            </p>
                        </div>
                    ) : (
                        <ProductRatingSkeleton />
                    )}

                    {/* Right Side */}
                    {!isPending && productReviews ? (
                        <div className="flex-1 mt-5 md:mt-0 md:ml-8 grid grid-cols-1 gap-2 w-full">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count = ratingDistribution[star] || 0;
                                const max = Math.max(...Object.values(ratingDistribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }));
                                const percentage = max > 0 ? (count / max) * 100 : 0;
                                return (
                                    <div
                                        key={star}
                                        className="flex items-center text-sm text-gray-600"
                                    >
                                        <span className="text-yellow-500 mr-2">★</span>
                                        <span className="w-4">{star}</span>
                                        <div className="flex-1 h-2 mx-2 bg-gray-200 rounded-full">
                                            <div
                                                className="h-2 bg-green-500 rounded-full"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                        <span className="text-gray-500 ml-2">({count})</span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <RatingDistributionSkeleton />
                    )}
                </div>
            </div>

            {/* Filter + Review Section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-6 mt-5 items-start">
                {/* Filter Section */}
                <div className="md:col-span-1 w-full">
                    <ReviewFilterSection
                        isPending={isPending || isLoading}
                        selectedRatings={selectedRatings}
                        onRatingChange={setSelectedRatings}
                        hasMedia={hasMedia}
                        onMediaChange={setHasMedia}
                    />
                </div>
                {/* Review List */}
                <div className="md:col-span-3 w-full">
                    {isPending ? (
                        <ReviewSkeleton />
                    ) : (
                        <div className="w-full">
                            <ReviewView reviews={reviews} />
                        </div>
                    )}
                    <div ref={observerRef} className="h-6" />
                    {isFetchingNextPage && (
                        <div className="flex justify-center">
                            <LoadingSpinner />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}