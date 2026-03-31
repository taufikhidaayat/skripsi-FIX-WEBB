import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function ProductFilterSkeleton() {
    return (
        <div className="flex justify-between items-center mb-8">
            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                {Array(3).fill(null).map((_, idx) => (
                    <div key={idx}>
                        <Skeleton height={40} width={192} borderRadius={8} />
                    </div>
                ))}
            </div>

            {/* Sort By */}
            <div className="ml-auto">
                <Skeleton height={40} width={192} borderRadius={8} />
            </div>
        </div>
    );
}
