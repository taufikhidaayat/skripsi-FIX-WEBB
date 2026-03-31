import { Cart } from "@/types/cart/cart"
import CartItemView from "./CartItemView";
import { CartItems } from "@/types/order/cartItems";
import { calculateSubtotalPrice } from "@/utils/productPricing";
import { ProductPriceInput } from "@/types/statistics/productPriceInput";

type CartCardProps = {
    item: Cart;
    onDelete?: (id: string) => void;
    onIncrease?: (id: string) => void;
    onDecrease?: (id: string) => void;
    isPending?: boolean;
    isDisable?: boolean;
};

export default function CartCard({
    item,
    onDelete,
    onIncrease,
    onDecrease,
    isPending,
    isDisable
}: CartCardProps) {
    const productPriceInput: ProductPriceInput = {
        quantity: item.quantity,
        product: item.product
    };

    const cartItems: CartItems[] = [
        {
            id: item.id || "",
            product: item.product,
            quantity: item.quantity,
            subtotal: calculateSubtotalPrice(productPriceInput).toString(),
            createdAt: item.createdAt || "",
            updatedAt: item.updatedAt || ""
        }
    ];

    const handleIncrease = isDisable ? undefined : onIncrease;
    const handleDecrease = isDisable ? undefined : onDecrease;
    const handleDelete = isDisable ? undefined : onDelete;

    return (
        <div className="relative">
            {/* Overlay Loading */}
            {isPending && (
                <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center z-10 rounded-xl">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-emerald-500 border-t-transparent" />
                </div>
            )}

            <div
                className={`transition-opacity duration-200 rounded-xl ${isDisable ? "opacity-50 cursor-not-allowed" : ""
                    }`}
            >
                {item.product && (
                    <CartItemView
                        onIncrease={handleIncrease}
                        onDecrease={handleDecrease}
                        onDelete={handleDelete}
                        cartItems={cartItems}
                        showLess={true}
                    />
                )}
            </div>
        </div>
    );
}
