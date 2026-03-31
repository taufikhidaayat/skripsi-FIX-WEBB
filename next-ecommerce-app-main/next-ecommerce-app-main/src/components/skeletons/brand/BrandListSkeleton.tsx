import { BrandCardSkeleton } from "./BrandCardSkeleton";

export const BrandListSkeleton = () => {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, idx) => (
                <BrandCardSkeleton key={idx} />
            ))}
        </div>
    );
};
