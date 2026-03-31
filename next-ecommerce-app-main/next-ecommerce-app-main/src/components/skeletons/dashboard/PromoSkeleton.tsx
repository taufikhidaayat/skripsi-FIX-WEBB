import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function PromoSkeleton() {
    return (
        <>
            <div className="col-span-3 row-span-1 h-72">
                <Skeleton height="100%" width="100%" borderRadius="0.75rem" />
            </div>
            <div className="col-span-1 row-span-1 h-72">
                <Skeleton height="100%" width="100%" borderRadius="0.75rem" />
            </div>
            <div className="col-span-2 row-span-1 h-48">
                <Skeleton height="100%" width="100%" borderRadius="0.75rem" />
            </div>
            <div className="col-span-2 row-span-1 h-48">
                <Skeleton height="100%" width="100%" borderRadius="0.75rem" />
            </div>
        </>
    );
}
