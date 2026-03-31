import { PriceType } from "@/enum/priceType";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";
import { OrderItems } from "@/types/order/orderItems";
import { formatCurrency } from "@/utils/formatCurrency";
import Image from "next/image";
import { FaTrashCan } from "react-icons/fa6";
import { useTranslations } from "next-intl";

type OrderItemViewCardProps = {
    orderItem: OrderItems;
    withQuantity: boolean;
};

export default function OrderItemViewCard({ orderItem, withQuantity }: OrderItemViewCardProps) {
    const t = useTranslations("orders.item");

    const initalPrice = orderItem.priceAtOrder;
    const actualPrice = orderItem.actualPriceAtOrder;

    const initialSubTotalPrice = orderItem.subtotal;
    const actualSubtotalPrice = orderItem.actualSubtotal;

    const getPriceLabel = () => {
        switch (orderItem.priceType) {
            case PriceType.REGULAR:
                return t("priceLabel.retail");
            case PriceType.WHOLESALE:
                return t("priceLabel.wholesale");
            default:
                return t("priceLabel.default");
        }
    };

    const tag = getPriceLabel();

    return (
        <div className="relative">
            <div className="group flex flex-col md:flex-row items-center md:items-center gap-4 bg-white p-3 md:p-4 rounded-xl shadow-md border border-gray-200 md:px-8 transition-opacity duration-300 opacity-100">
                {/* Product Image */}
                <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-300 shrink-0 mb-2 md:mb-0">
                    <Image
                        src={orderItem.productImageUrl || DEFAULT_PRODUCT_URL}
                        alt={orderItem.productName || t("unnamed")}
                        width={80}
                        height={80}
                        className="object-cover w-full h-full"
                    />
                </div>
                {/* Product Details */}
                <div className="flex-1 w-full">
                    <h3 className="text-sm md:text-base font-semibold text-gray-800 line-clamp-1">
                        {orderItem.productName ?? t("unnamed")}
                    </h3>
                    <div className="text-xs md:text-sm text-gray-500 flex items-center gap-2">
                        <span>{orderItem.quantity} x</span>
                        <div className="flex items-center gap-1">
                            {initalPrice && initalPrice > actualPrice && (
                                <span className="line-through text-red-400 text-xs">
                                    {formatCurrency(Number(initalPrice))}
                                </span>
                            )}
                            <span className="text-gray-800 font-medium">
                                {formatCurrency(Number(actualPrice))}
                            </span>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 font-bold">{tag}</p>
                </div>
                {/* Quantity Controls */}
                {withQuantity && (
                    <div className="flex items-center space-x-2">
                        <>
                            <button
                                className="bg-gray-200 text-gray-700 px-2 py-1 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled
                            >
                                -
                            </button>
                            <span className="text-gray-900 font-semibold">{orderItem.quantity}</span>
                            <button
                                className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled
                            >
                                +
                            </button>
                        </>
                    </div>
                )}
                <div className="ml-0 md:ml-3 w-full md:w-28 text-center">
                    <p className="text-xs md:text-sm text-gray-500">{t("subtotal")}</p>
                    <div className="flex flex-col items-center gap-0.5 mt-1">
                        <span className="text-base font-bold text-gray-900">
                            {formatCurrency(Number(actualSubtotalPrice))}
                        </span>
                        {initialSubTotalPrice && initialSubTotalPrice > actualSubtotalPrice && (
                            <span className="text-xs line-through text-red-400">
                                {formatCurrency(Number(initialSubTotalPrice))}
                            </span>
                        )}
                    </div>
                </div>
                {/* Delete Icon */}
                {withQuantity && (
                    <div className="flex flex-col justify-start items-end ml-0 md:ml-4">
                        <button
                            className="cursor-pointer text-red-700 hover:text-red-400 transition-colors p-1 disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label={t("delete")}
                            type="button"
                            disabled
                        >
                            <FaTrashCan size={20} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
