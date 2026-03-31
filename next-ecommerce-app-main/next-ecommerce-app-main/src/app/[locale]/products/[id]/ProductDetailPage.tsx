"use client";

import Breadcrumbs from "@/components/ui/layout/Breadcrumb";
import GroceryOfferCard from "@/components/card/GroceryOfferCard";
import ErrorComponent from "@/components/ui/feedback/Error";
import BuyNowModal from "@/components/modal/BuyNowModal";
import ConfirmModal from "@/components/modal/ConfirmModal";
import ProductDetailSkeleton from "@/components/skeletons/product/ProductDetailSkeleton";
import { PriceType } from "@/enum/priceType";
import { useAuth } from "@/satelite/services/authService";
import { useAddCart } from "@/satelite/services/cartService";
import { useProductById } from "@/satelite/services/productService";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BsBoxes } from "react-icons/bs";
import { toast } from "react-toastify";
import RatingStars from "@/components/ui/layout/RatingStar";
import { ReviewSection } from "./ReviewSection";
import { formatRating } from "@/utils/formatRating";
import { useTranslations } from "next-intl";

type ProductDetailPageProps = {
    productId: string;
};

export default function ProductDetail({ productId }: ProductDetailPageProps) {
    const router = useRouter();
    const t = useTranslations("products.detail");
    const tBtn = useTranslations("products.button");

    const { data: product, isPending: isLoading, isError } = useProductById(productId);

    const { data: user, isLoading: isLoadingAuth } = useAuth();
    const { mutate: addCart, isPending } = useAddCart();

    const stockProduct = product?.data.stock || 0;
    const minQuantity = Number(product?.data.minQuantityForDiscount) || 12;
    const [quantity, setQuantity] = useState<number>(1);
    const [isActiveDefault, setIsActiveDefault] = useState(true);
    const [isActiveBulk, setIsActiveBulk] = useState(false);
    const [isBuyNowModalOpen, setIsBuyNowModalOpen] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

    const calculateTotalPrice = useMemo(() => {
        if (!product || !product.data) return { originalPrice: 0, discountedPrice: 0 };

        const { minQuantityForDiscount, bulkDiscountPrice, price, discountPercentage = 0, discountPrice } = product.data;

        const minQuantity = Number(minQuantityForDiscount) || 0;
        const bulkPrice = Number(bulkDiscountPrice) || 0;
        const normalPrice = Number(price) || 0;
        const discountPriceValue = Number(discountPrice) || 0;

        const originalPrice = quantity * normalPrice;
        let discountedPrice = originalPrice;

        if (isActiveBulk) {
            if (quantity >= minQuantity) {
                discountedPrice = quantity * bulkPrice;
            } else {
                discountedPrice = 0;
            }
        } else {
            if (discountPercentage > 0) {
                discountedPrice = quantity * discountPriceValue;
            }
        }

        return { originalPrice, discountedPrice };
    }, [quantity, product, isActiveBulk]);

    const handleTypeChangeToDefault = () => {
        setIsActiveDefault(true);
        setIsActiveBulk(false);

        if (quantity >= minQuantity) {
            setQuantity(Math.max(1, 1));
        }
    };

    const handleTypeChangeToBulk = () => {
        setIsActiveDefault(false);
        setIsActiveBulk(true);

        if (quantity < minQuantity) {
            setQuantity(minQuantity);
        }
    };

    const handleDecrease = () => {
        setQuantity(prev => {
            const newQuantity = Math.max(1, prev - 1);

            if (newQuantity >= minQuantity) {
                setIsActiveDefault(false);
                setIsActiveBulk(true);
            } else {
                setIsActiveDefault(true);
                setIsActiveBulk(false);
            }

            return newQuantity;
        });
    };

    const handleIncrease = () => {
        setQuantity(prev => {
            const newQuantity = Math.min(stockProduct, prev + 1);

            if (newQuantity >= minQuantity) {
                setIsActiveDefault(false);
                setIsActiveBulk(true);
            } else {
                setIsActiveDefault(true);
                setIsActiveBulk(false);
            }

            return newQuantity;
        });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) {
            let numValue = Number(value);
            if (numValue < 1) numValue = 1;
            if (numValue > stockProduct) numValue = stockProduct;

            setQuantity(numValue);
            setIsActiveBulk(numValue >= minQuantity);
            setIsActiveDefault(numValue < minQuantity);
        }
    };

    const handleAddToCart = () => {
        if (!user || user.exp < Date.now() / 1000) {
            setIsLoginModalOpen(true);
            return;
        }

        if (!product) return;

        if (!product?.data.id) {
            toast.error(tBtn("addCartFail"));
            return;
        }

        const cartItem = {
            productId: product.data.id,
            quantity: quantity,
            priceType: isActiveBulk ? PriceType.WHOLESALE : PriceType.REGULAR,
        };

        addCart(cartItem, {
            onSuccess: () => {
                toast.success(tBtn("addCartSuccess"));
            },
            onError: (error) => {
                console.error("Error adding product to cart:", error);
                toast.error(tBtn("addCartFail"));
            },
        });
    };

    const handleBuyNow = () => {
        if (!user || user.exp < Date.now() / 1000) {
            setIsLoginModalOpen(true);
            return;
        }

        setIsBuyNowModalOpen(true)
    }

    useEffect(() => {
        const shouldLockScroll = isBuyNowModalOpen || isLoginModalOpen;

        if (shouldLockScroll) {
            document.body.classList.add("overflow-hidden");
        } else {
            document.body.classList.remove("overflow-hidden");
        }

        return () => {
            document.body.classList.remove("overflow-hidden");
        };
    }, [isBuyNowModalOpen, isLoginModalOpen]);

    if (isError) return <ErrorComponent />;

    return (
        <>
            {isBuyNowModalOpen && user != null && (
                <BuyNowModal
                    isCartOpen={isBuyNowModalOpen}
                    onClose={() => setIsBuyNowModalOpen(false)}
                    userId={user?.sub}
                    product={product?.data}
                    quantityData={quantity}
                />
            )}
            <ConfirmModal
                open={isLoginModalOpen}
                onCancel={() => setIsLoginModalOpen(false)}
                onConfirm={() => router.push("/login")}
                title={tBtn("loginRequired")}
                message={tBtn("loginRequiredMsg")}
                confirmButtonText={tBtn("login")}
            />

            <div className="w-full max-w-screen-2xl mx-auto px-2 sm:px-6 lg:px-8 mt-2">
                <div className="container w-full px-2 sm:px-4 py-5 mx-auto">
                    <Breadcrumbs
                        items={[
                            { label: t("breadcrumb.dashboard"), href: "/" },
                            { label: t("breadcrumb.products"), href: "/products" },
                            ...(product && product?.data?.name
                                ? [{ label: product.data.name }]
                                : []),
                        ]}
                    />
                    <div className="container mx-auto py-2 flex flex-col lg:flex-row gap-6 lg:gap-12">
                        {isLoading || isLoadingAuth ? (
                            <ProductDetailSkeleton />
                        ) : (
                            <>
                                {/* Product Image Section */}
                                <div className="flex-1 lg:w-1/2 min-h-[220px] sm:min-h-[320px] lg:min-h-[480px] flex items-stretch">
                                    <div className="relative w-full h-full flex items-center justify-center bg-gray-50 p-2 sm:p-4 rounded-lg">
                                        <Image
                                            src={product?.data.imageUrl || '/images/default-product.png'}
                                            alt={product?.data.name || t("imageAlt")}
                                            width={400}
                                            height={400}
                                            className="max-w-[60%] max-h-[60%] w-auto h-full object-contain transition-transform duration-300 group-hover:scale-105"
                                        />
                                        {product?.data.discountPercentage && product?.data.discountPercentage > 0 && (
                                            <div className="absolute top-4 left-4">
                                                <span className="bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded mt-1 block">
                                                    {product.data.discountPercentage}% {t("off")}
                                                </span>
                                            </div>
                                        )}
                                        {product?.data.categoryName && (
                                            <span className="absolute top-4 right-4">
                                                <span className="bg-yellow-400 text-white text-xs font-semibold px-2 py-1 rounded mt-1 block">
                                                    {product.data.categoryName}
                                                </span>
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Product Details Section */}
                                <div className="flex-1 flex flex-col gap-4 sm:gap-6">
                                    {/* Product Name and Description */}
                                    <div className="text-green-900">
                                        <h1 className="text-xl sm:text-3xl font-bold">{product?.data.name}</h1>
                                        <p className="text-green-700 mt-2 text-sm sm:text-base">{product?.data.description}</p>
                                    </div>

                                    {/* Product Price and Bulk Discount */}
                                    <div className="flex-1 lg:w-full flex justify-between items-center">
                                        {/* Product Price */}
                                        <div className="flex items-center space-x-2">
                                            <div className="flex items-center">
                                                <span className="text-lg sm:text-xl font-bold text-green-700">
                                                    Rp&nbsp;{(product?.data.discountPercentage ?? 0) > 0 && product?.data.discountPrice
                                                        ? product?.data.discountPrice.toLocaleString("id-ID")
                                                        : product?.data.price.toLocaleString("id-ID")}
                                                </span>
                                                {(product?.data.discountPercentage ?? 0) > 0 && (
                                                    <span className="text-xs sm:text-sm text-gray-500 line-through ml-2">
                                                        Rp&nbsp;{product?.data.price.toLocaleString("id-ID")}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        {/* Product Rating */}
                                        <div className="flex items-center space-x-1 ml-auto justify-end">
                                            <div className="flex text-yellow-400">
                                                <RatingStars value={product.data.averageRating} className="flex w-full" />
                                            </div>
                                            <span className="text-xs sm:text-sm text-gray-500">
                                                {formatRating(product.data.averageRating)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Offer Cards */}
                                    <GroceryOfferCard
                                        minQuantityForDiscount={minQuantity || 0}
                                        discount={product?.data.discountPercentage || 0}
                                        discountPrice={product?.data.discountPrice || 0}
                                        price={product?.data.price || 0}
                                        bulkDiscountPrice={product?.data.bulkDiscountPrice || 0}
                                        unit={product?.data.unit || ""}
                                        isActive={isActiveDefault}
                                        isDefault={true}
                                        onClick={handleTypeChangeToDefault}
                                    />
                                    <GroceryOfferCard
                                        minQuantityForDiscount={minQuantity || 0}
                                        discount={product?.data.discountPercentage || 0}
                                        discountPrice={product?.data.discountPrice || 0}
                                        price={product?.data.price || 0}
                                        bulkDiscountPrice={product?.data.bulkDiscountPrice || 0}
                                        unit={product?.data.unit || ""}
                                        isActive={isActiveBulk}
                                        isDefault={false}
                                        onClick={handleTypeChangeToBulk}
                                    />

                                    {/* Quantity Selection */}
                                    <div className="flex items-center gap-1 sm:gap-2 w-full">
                                        {/* Quantity Input */}
                                        <div className="flex items-center font-semibold w-full max-w-[70px] h-7 bg-gray-100 rounded overflow-hidden shadow">
                                            <button
                                                className="flex items-center justify-center w-1/3 h-full bg-gray-100 text-green-800 text-xs hover:bg-gray-300 transition-colors"
                                                onClick={handleDecrease}
                                                disabled={quantity <= 1}
                                            >
                                                -
                                            </button>
                                            <input
                                                type="text"
                                                className="w-1/3 h-full text-center bg-gray-50 text-green-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-gray-50 border-0"
                                                value={quantity}
                                                onChange={handleInputChange}
                                            />
                                            <button
                                                className="flex items-center justify-center w-1/3 h-full bg-gray-100 text-green-800 text-xs hover:bg-gray-300 transition-colors"
                                                onClick={handleIncrease}
                                                disabled={quantity >= stockProduct}
                                            >
                                                +
                                            </button>
                                        </div>

                                        {/* Stock Information */}
                                        <div className="flex items-center text-red-700 text-xs sm:text-xs font-semibold space-x-1 ml-1 sm:ml-2">
                                            <BsBoxes className="mr-1" size={12} />
                                            <span>{t("stockInfo", { remaining: stockProduct - quantity })}</span>
                                        </div>
                                    </div>

                                    {/* Total Price */}
                                    <div className="flex justify-between items-start text-base font-semibold text-green-800 mt-2">
                                        <p>{t("totalPrice")}</p>
                                        <div className="flex flex-col items-end">
                                            {calculateTotalPrice.discountedPrice !== calculateTotalPrice.originalPrice && (
                                                <p className="text-xs sm:text-xs text-gray-500 line-through">
                                                    Rp&nbsp;{calculateTotalPrice.originalPrice.toLocaleString("id-ID")}
                                                </p>
                                            )}
                                            <p className="text-green-800 text-lg sm:text-2xl">
                                                Rp&nbsp;{calculateTotalPrice.discountedPrice.toLocaleString("id-ID")}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-2 sm:gap-4 w-full font-semibold">
                                        <button
                                            onClick={handleAddToCart}
                                            disabled={isPending}
                                            className="w-1/2 px-3 py-2 sm:px-6 sm:py-3 bg-gray-300 text-green-800 rounded-lg shadow-md hover:bg-gray-500 hover:text-white transition"
                                        >
                                            {isPending ? tBtn("adding") : tBtn("addCart")}
                                        </button>
                                        <button
                                            onClick={handleBuyNow}
                                            className="w-1/2 px-3 py-2 sm:px-6 sm:py-3 text-white bg-green-800 rounded-lg shadow-md hover:bg-green-700 transition"
                                            disabled={isPending}
                                        >
                                            {tBtn("buyNow")}
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                    <ReviewSection product={product?.data} isLoading={isLoading} />
                </div>
            </div>
        </>
    );
}