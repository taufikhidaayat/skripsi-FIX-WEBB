import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export const ProductCardSkeleton = () => {
    return (
        <div className="group bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden relative">
            {/* Labels */}
            <div className="absolute top-2 left-2 z-10">
                <Skeleton width={40} height={20} />
            </div>
            <div className="absolute top-2 right-2 z-10">
                <Skeleton width={60} height={20} />
            </div>

            {/* Image Area */}
            <div className="relative w-full h-36 flex items-center justify-center bg-gray-50 p-3">
                <Skeleton width={100} height={100} />
            </div>

            {/* Info Section */}
            <div className="p-3 space-y-2">
                {/* Brand */}
                <div>
                    <Skeleton width={40} height={10} />
                    <Skeleton width={120} height={14} />
                </div>

                {/* Weight & Rating */}
                <div className="flex items-center justify-between">
                    <Skeleton width={60} height={10} />
                    <Skeleton width={40} height={12} />
                </div>

                {/* Price */}
                <div className="flex items-center gap-2">
                    <Skeleton width={80} height={18} />
                    <Skeleton width={50} height={12} />
                </div>
            </div>
        </div>
    );
};
