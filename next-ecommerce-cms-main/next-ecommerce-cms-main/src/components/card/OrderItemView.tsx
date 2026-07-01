import { useState } from "react";
import OrderItemViewCard from "./OrderItemViewCard";
import { OrderItem } from "@/types/order/orderItem";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { useTranslations } from "next-intl";

type Props = {
    orderItems: OrderItem[];
    showLess?: boolean;
};

export default function OrderItemView({ orderItems, showLess = false }: Props) {
    const [showAll, setShowAll] = useState(false);
    const tc = useTranslations("common");

    const collapsible = showLess && orderItems.length > 1;
    const itemsToShow = collapsible && !showAll ? orderItems.slice(0, 1) : orderItems;

    return (
        <div className="space-y-4">
            {itemsToShow.map((item) => (
                <OrderItemViewCard
                    key={item.id}
                    item={item}
                />
            ))}

            {collapsible && (
                <div className="flex justify-center pt-1">
                    <button
                        type="button"
                        onClick={() => setShowAll((v) => !v)}
                        aria-label={showAll ? tc("showLess") : tc("seeAll")}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-200 hover:border-blue-600 bg-blue-50 px-4 py-1.5 rounded-full transition-colors"
                    >
                        {showAll ? (
                            <>
                                {tc("showLess")}
                                <FiChevronUp className="text-base" />
                            </>
                        ) : (
                            <>
                                {tc("seeAll")} ({orderItems.length - 1})
                                <FiChevronDown className="text-base" />
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
