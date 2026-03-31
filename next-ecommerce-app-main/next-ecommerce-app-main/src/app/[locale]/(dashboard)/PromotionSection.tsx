"use client";

import PromoCard from "@/components/card/PromoCard";
import PromoSkeleton from "@/components/skeletons/dashboard/PromoSkeleton";
import { PromoPosition } from "@/enum/promoPosition";
import { DEFAULT_PROMO_IMAGE } from "@/lib/constant";
import { Banner } from "@/types/banner/banner";

type PromotionsSectionProps = {
    banners?: Banner[];
    isPending?: boolean;
};

export default function PromotionsSection({
    banners = [],
    isPending = false,
}: PromotionsSectionProps) {
    const promoPositions: { grid: string; position: PromoPosition }[] = [
        { grid: "col-span-2 sm:col-span-3 row-span-1 h-40 sm:h-72", position: PromoPosition.MAIN },
        { grid: "col-span-2 sm:col-span-1 row-span-1 h-40 sm:h-72", position: PromoPosition.SIDE_TOP },
        { grid: "col-span-2 row-span-1 h-32 sm:h-48", position: PromoPosition.BOTTOM_1 },
        { grid: "col-span-2 row-span-1 h-32 sm:h-48", position: PromoPosition.BOTTOM_2 },
    ];

    return (
        <section className="w-full px-2 sm:px-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 auto-rows-auto gap-2 sm:gap-4">
                {isPending ? (
                    <PromoSkeleton />
                ) : (
                    promoPositions.map((item, i) => (
                        <div key={item.position} className={item.grid}>
                            <PromoCard
                                backgroundImage={banners?.[i]?.url || DEFAULT_PROMO_IMAGE}
                                link={banners?.[i]?.path || "#"}
                                altText={banners?.[i]?.name || "Promo"}
                                position={item.position}
                            />
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
