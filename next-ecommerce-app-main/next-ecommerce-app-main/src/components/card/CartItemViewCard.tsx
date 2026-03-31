import { PriceType } from "@/enum/priceType";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";
import { CartItems } from "@/types/order/cartItems";
import { ProductPriceInput } from "@/types/statistics/productPriceInput";
import { formatCurrency } from "@/utils/formatCurrency";
import { calculateSubtotalPrice, calculateUnitPrice } from "@/utils/productPricing";
import Image from "next/image";
import { FaTrashCan } from "react-icons/fa6";
import { useTranslations } from "next-intl";

type CartItemViewCardProps = {
    cartItems: CartItems;
    onIncrease?: (id: string) => void;
    onDecrease?: (id: string) => void;
    onDelete?: (id: string) => void;
    isBuyNow?: boolean;
}

export default function CartItemsViewCard({
    cartItems,
    onIncrease,
    onDecrease,
    onDelete,
    isBuyNow,
}: CartItemViewCardProps) {
    const t = useTranslations("cartItem");

    const priceType: PriceType =
        cartItems.quantity < (Number(cartItems.product.minQuantityForDiscount) || 0)
            ? PriceType.REGULAR
            : PriceType.WHOLESALE;

    const productPriceInput: ProductPriceInput = {
        quantity: cartItems.quantity,
        product: cartItems.product,
    };

    const initalPrice = cartItems.product.price;
    const actualPrice = calculateUnitPrice(productPriceInput);
    const initialSubTotalPrice = cartItems.product.price * cartItems.quantity;
    const actualSubtotalPrice = calculateSubtotalPrice(productPriceInput);

    const getPriceLabel = () => {
        switch (priceType) {
            case PriceType.REGULAR:
                return t("retail");
            case PriceType.WHOLESALE:
                return t("wholesale");
            default:
                return t("price");
        }
    };

    const tag = getPriceLabel();

    return (
        <div className="relative">
            <div className="flex items-start gap-2 sm:gap-3 bg-white p-2 sm:p-3 rounded-xl shadow-md border border-gray-200 min-w-0 relative">
                {/* Button Delete pojok kanan atas */}
                <button
                    onClick={() => onDelete?.(cartItems.id)}
                    className="absolute top-2 right-2 cursor-pointer text-red-700 hover:text-red-400 transition-colors p-1 disabled:opacity-50 disabled:cursor-not-allowed z-10"
                    aria-label={t("delete")}
                    type="button"
                    disabled={isBuyNow}
                >
                    <FaTrashCan size={18} />
                </button>

                {/* Gambar produk */}
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border border-gray-300 flex-shrink-0">
                    <Image
                        src={cartItems.product.imageUrl || DEFAULT_PRODUCT_URL}
                        alt={cartItems.product.name || t("productImage")}
                        width={64}
                        height={64}
                        className="object-cover w-full h-full"
                    />
                </div>
                {/* Info produk + qty/subtotal */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                    {/* Info produk */}
                    <div>
                        <h3 className="text-xs sm:text-base font-semibold text-gray-800 line-clamp-2">
                            {cartItems.product.name ?? t("unnamed")}
                        </h3>
                        <div className="flex items-center gap-1 sm:gap-2 text-[11px] sm:text-base text-gray-500 mt-0.5">
                            <span>{cartItems.quantity} x</span>
                            <div className="flex items-center gap-1 sm:gap-2">
                                {initalPrice && initalPrice > actualPrice && (
                                    <span className="line-through text-red-400 text-[10px] sm:text-xs">
                                        {formatCurrency(initalPrice)}
                                    </span>
                                )}
                                <span className="text-gray-800 font-medium">
                                    {formatCurrency(actualPrice)}
                                </span>
                            </div>
                        </div>
                        <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 font-bold">{tag}</p>
                    </div>
                    {/* Qty & subtotal row */}
                    <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 sm:gap-2">
                            <button
                                onClick={() => onDecrease?.(cartItems.id)}
                                className="bg-gray-200 text-gray-700 px-2 sm:px-3 py-1 rounded hover:bg-gray-300 text-xs sm:text-base"
                                aria-label={t("decrease")}
                            >-</button>
                            <span className="text-gray-900 font-semibold text-xs sm:text-base">{cartItems.quantity}</span>
                            <button
                                onClick={() => onIncrease?.(cartItems.id)}
                                className="bg-blue-500 text-white px-2 sm:px-3 py-1 rounded hover:bg-blue-600 text-xs sm:text-base"
                                aria-label={t("increase")}
                            >+</button>
                        </div>
                        {/* Subtotal label di atas harga */}
                        <div className="flex flex-col items-end text-right">
                            <span className="text-[10px] sm:text-xs text-gray-500 font-bold">{t("subtotal")}</span>
                            <span className="text-xs sm:text-base font-bold text-gray-900">
                                {formatCurrency(actualSubtotalPrice)}
                            </span>
                            {initialSubTotalPrice && initialSubTotalPrice > actualSubtotalPrice && (
                                <span className="text-[10px] sm:text-xs line-through text-red-400 ml-1">
                                    {formatCurrency(initialSubTotalPrice)}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
