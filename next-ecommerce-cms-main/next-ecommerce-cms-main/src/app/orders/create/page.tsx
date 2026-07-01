"use client";

import AddProductModal from "@/app/products/modals/AddProductModal";
import { fetchProductByCode } from "@/satelite/hook/product/useProductByCode";
import { useAddOrder } from "@/satelite/services/orderService";
import { CartItem } from "@/types/cart/cartItem";
import { Product } from "@/types/product/product";
import { calculateTotalPrice } from "@/utils/productPricing";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import SearchProductModal from "./modals/SearchProductModal";
import Header from "./Header";
import CartItems from "./CartItems";
import Summary from "./Summary";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import InputPaymentModal from "./modals/InputPaymentModal";
import ChangePaymentModal from "./modals/ChangePaymentModal";
import { FaBarcode, FaCheckCircle } from "react-icons/fa";
import { useTranslations } from "next-intl";

type LastScanned = {
    name: string;
    quantity: number;
    isNew: boolean;
};

export default function CreateOrderPage() {
    const t = useTranslations("pages.orders");

    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [code, setCode] = useState("");
    const [codeAddProduct, setCodeAddProduct] = useState("");
    const [amountPaid, setAmountPaid] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const [isModalAddOpen, setIsModalAddOpen] = useState(false);
    const [isModalSearchOpen, setIsModalSearchOpen] = useState(false);
    const [isModalInputPaymentOpen, setIsModalInputPaymentOpen] = useState(false);
    const [isModalChangePaymentOpen, setIsModalChangePaymentOpen] = useState(false);

    // Last scanned product notification
    const [lastScanned, setLastScanned] = useState<LastScanned | null>(null);
    const lastScannedTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const { mutate: createOrder, isPending } = useAddOrder();

    const inputRef = useRef<HTMLInputElement>(null);

    const initialTotal = cartItems.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);

    const actualTotal = calculateTotalPrice(
        cartItems.map((item) => ({
            quantity: item.quantity,
            price: item.price,
            discountPercentage: item.discountPercentage,
            minQuantityForDiscount: item.minQuantityForDiscount,
            bulkDiscountPrice: item.bulkDiscountPrice,
        }))
    );

    const showLastScanned = useCallback((name: string, quantity: number, isNew: boolean) => {
        if (lastScannedTimeout.current) clearTimeout(lastScannedTimeout.current);
        setLastScanned({ name, quantity, isNew });
        lastScannedTimeout.current = setTimeout(() => setLastScanned(null), 3000);
    }, []);

    const handleSubmitPOS = (amount: number) => {
        if (amount < actualTotal) {
            toast.error(t("insufficientPayment"));
            return;
        }

        setIsModalInputPaymentOpen(false);
        setIsLoading(true);

        const orderData = {
            items: cartItems.map((item) => ({
                productId: item.id,
                quantity: item.quantity,
            })),
            amountPaid: amount,
        };

        createOrder(orderData, {
            onSuccess: () => {
                toast.success(t("checkoutSuccess"));
                setAmountPaid(amount);
                setIsModalChangePaymentOpen(true);
            },
            onError: (err: unknown) => {
                const serverMsg =
                    (err as { response?: { data?: { message?: string; error?: string } }; message?: string })
                        ?.response?.data?.message ??
                    (err as { response?: { data?: { message?: string; error?: string } }; message?: string })
                        ?.response?.data?.error ??
                    (err as { message?: string })?.message;
                toast.error(serverMsg ? `${t("checkoutFailed")}: ${serverMsg}` : t("checkoutFailed"));
                console.error("POS checkout error:", err);
                inputRef.current?.focus();
            },
            onSettled: () => {
                setIsLoading(false);
            },
        });
    };

    const handleScanProduct = async (code: string) => {
        setIsLoading(true);
        try {
            const res = await fetchProductByCode(code);
            const product = res?.data;

            if (!product) {
                toast.error(t("productNotFound"));
                return;
            }

            const newItem: CartItem = {
                ...product,
                quantity: 1,
            };

            let isExisting = false;
            setCartItems((prevItems) => {
                const exist = prevItems.find((item) => item.id === newItem.id);
                if (exist) {
                    isExisting = true;
                    return prevItems.map((item) =>
                        item.id === newItem.id
                            ? { ...item, quantity: item.quantity + 1 }
                            : item
                    );
                } else {
                    return [...prevItems, newItem];
                }
            });

            // Show last scanned notification
            const existingItem = cartItems.find((item) => item.id === newItem.id);
            showLastScanned(
                product.name,
                isExisting && existingItem ? existingItem.quantity + 1 : 1,
                !isExisting
            );

            toast.success(`${product.name} ${t("addedToCart")}`);
        } catch (err: unknown) {
            if (err instanceof Error) {
                if (err.message.includes("404")) {
                    toast.error(t("productNotFound"));
                    setCodeAddProduct(code);
                    setIsModalAddOpen(true);
                }
            }
            console.log("Error scanning product:", err);
        } finally {
            setIsLoading(false);
            inputRef.current?.focus();
        }
    };

    const onDecrease = (itemId: string) => {
        setCartItems((prevItems) =>
            prevItems.map((item) =>
                item.id === itemId && item.quantity > 1
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            )
        );
    };

    const onIncrease = (itemId: string) => {
        setCartItems((prevItems) =>
            prevItems.map((item) =>
                item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item
            )
        );
    };

    const onQuantityChange = (itemId: string, quantity: number) => {
        setCartItems((prevItems) =>
            prevItems.map((item) =>
                item.id === itemId ? { ...item, quantity } : item
            )
        );
    };

    const onDelete = (itemId: string) => {
        setCartItems((prevItems) =>
            prevItems.filter((item) => item.id !== itemId)
        );
    };

    const handleSelectProductFromModal = async (item: Product) => {
        await handleScanProduct(item.code);
        setIsModalSearchOpen(false);
    };

    const handleNextOrder = () => {
        setCartItems([]);
        setAmountPaid(0);
        setIsModalChangePaymentOpen(false);
        setIsModalInputPaymentOpen(false);
        setCode("");
        setLastScanned(null);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }

    const handleOnCloseInputPaymentModal = () => {
        setIsModalInputPaymentOpen(false);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    useEffect(() => {
        if (isModalSearchOpen === false && inputRef.current) {
            inputRef.current.focus();
        }
    }, [code, isModalSearchOpen]);

    useEffect(() => {
        if (!isModalAddOpen && !isModalSearchOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isModalAddOpen, isModalSearchOpen]);

    return (
        <>
            <input
                ref={inputRef}
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && code.trim()) {
                        handleScanProduct(code.trim());
                        setCode("");
                    }
                }}
                className="sr-only"
                tabIndex={0}
            />
            {(isLoading || isPending) && (
                <StateIndicator isLoading={isLoading} isOverlay />
            )}
            <div className="px-8 pb-8 pt-4 min-h-screen space-y-6">
                {/* Header */}
                <Header onClick={() => setIsModalSearchOpen(true)} />

                {/* Scanner Status Bar */}
                <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl px-5 py-3">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <FaBarcode className="text-green-600 text-lg" />
                            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse border-2 border-white" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-green-800">{t("scannerReady")}</p>
                            <p className="text-[11px] text-green-600">
                                {t("scannerHint")}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-white bg-green-500 px-3 py-1.5 rounded-full shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        {t("scannerActive")}
                    </div>
                </div>

                {/* Last Scanned Notification */}
                {lastScanned && (
                    <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl px-5 py-3 animate-fade-in">
                        <FaCheckCircle className="text-blue-500 text-sm flex-shrink-0" />
                        <p className="text-sm text-blue-800 flex-1">
                            <span className="font-semibold">{lastScanned.name}</span>
                            {lastScanned.isNew
                                ? ` ${t("addedToCart")}`
                                : ` ${t("quantityUpdated")} ${lastScanned.quantity}`
                            }
                        </p>
                        <button
                            onClick={() => setLastScanned(null)}
                            className="text-blue-400 hover:text-blue-600 text-xs px-2 py-1 rounded hover:bg-blue-100 transition-colors"
                        >
                            {t("dismiss")}
                        </button>
                    </div>
                )}

                {/* Main Content */}
                <div className="flex flex-col md:flex-row gap-8">

                    {/* Left: Cart Items */}
                    <CartItems
                        cartItems={cartItems}
                        setCartItems={setCartItems}
                        onDecrease={onDecrease}
                        onIncrease={onIncrease}
                        onQuantityChange={onQuantityChange}
                        onDelete={onDelete}
                    />

                    {/* Right: Summary */}
                    <Summary
                        initialTotal={initialTotal}
                        actualTotal={actualTotal}
                        isPending={isPending}
                        cartItems={cartItems}
                        handleSubmitPOS={() => {
                            setIsModalInputPaymentOpen(true);
                        }}
                    />
                </div>
            </div>

            <AddProductModal
                isOpen={isModalAddOpen}
                onClose={() => setIsModalAddOpen(false)}
                onDirectAdd={handleScanProduct}
                initialCode={codeAddProduct}
                context="pos"
            />

            <SearchProductModal
                isOpen={isModalSearchOpen}
                onClose={() => setIsModalSearchOpen(false)}
                onSelectProduct={handleSelectProductFromModal}
            />

            <InputPaymentModal
                isOpen={isModalInputPaymentOpen}
                onClose={handleOnCloseInputPaymentModal}
                actualTotal={actualTotal}
                onSubmit={handleSubmitPOS}
            />

            <ChangePaymentModal
                isOpen={isModalChangePaymentOpen}
                onAction={handleNextOrder}
                total={actualTotal}
                paid={amountPaid}
                change={amountPaid - actualTotal}
            />
        </>
    );
}
