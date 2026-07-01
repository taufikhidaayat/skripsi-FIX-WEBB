"use client";

import OrderItemCard from "@/components/card/OrderItemCard";
import { CartItem } from "@/types/cart/cartItem";
import { BsTrash2 } from "react-icons/bs";
import { FaBarcode, FaSearch } from "react-icons/fa";
import { useTranslations } from "next-intl";

type Props = {
    cartItems: CartItem[];
    setCartItems: (items: CartItem[]) => void;
    onDecrease: (id: string) => void;
    onIncrease: (id: string) => void;
    onQuantityChange: (id: string, quantity: number) => void;
    onDelete: (id: string) => void;
};

export default function CartItems({ cartItems, setCartItems, onDecrease, onIncrease, onQuantityChange, onDelete }: Props) {
    const t = useTranslations("pages.orders");

    return (
        <div className="flex-1 bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-4 min-h-[600px]">
            <h2 className="text-lg font-bold text-blue-700 flex items-center justify-between mx-2">
                <span>
                    {t("cartItemsTitle")}
                    {cartItems.length > 0 && (
                        <span className="ml-2 text-sm font-medium text-gray-400">
                            ({cartItems.length} {t("item")})
                        </span>
                    )}
                </span>
                {cartItems.length > 0 && (
                    <button
                        onClick={() => setCartItems([])}
                        className="flex items-center gap-1 text-sm text-red-500 hover:bg-red-50 hover:text-red-600 px-3 py-1 rounded transition"
                    >
                        <BsTrash2 className="w-4 h-4" />
                        {t("deleteAll")}
                    </button>
                )}
            </h2>
            <hr className="border-gray-200" />
            <div className="space-y-4 h-[480px] overflow-y-auto pr-2">
                {cartItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-5">
                            <FaBarcode className="text-3xl text-gray-300" />
                        </div>
                        <p className="text-gray-800 font-semibold text-base mb-2">
                            {t("noItemsInCart")}
                        </p>
                        <p className="text-gray-400 text-sm max-w-xs leading-relaxed">
                            {t("scanBarcodeHint")}
                        </p>
                        <div className="flex items-center gap-6 mt-6">
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <FaBarcode className="text-green-400" />
                                <span>{t("scanBarcode")}</span>
                            </div>
                            <div className="w-px h-4 bg-gray-200" />
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <FaSearch className="text-blue-400" />
                                <span>{t("searchProductBtn")}</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    cartItems.map((item) => (
                        <OrderItemCard
                            key={item.id}
                            item={item}
                            onDecrease={onDecrease}
                            onIncrease={onIncrease}
                            onQuantityChange={onQuantityChange}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
