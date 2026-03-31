import { useState } from "react";
import { BiCheckCircle, BiCircle, BiGift, BiStar, BiXCircle } from "react-icons/bi";
import { useTranslations } from "next-intl";

type GroceryOfferCardProps = {
    minQuantityForDiscount: number;
    discount: number;
    discountPrice: number;
    price: number;
    bulkDiscountPrice: number;
    unit: string;
    isActive?: boolean;
    isDefault?: boolean;
    onClick?: () => void;
};

export default function GroceryOfferCard({
    minQuantityForDiscount,
    discount,
    discountPrice,
    price,
    bulkDiscountPrice,
    unit,
    isActive = false,
    isDefault = false,
    onClick
}: GroceryOfferCardProps) {
    const [isHovered, setIsHovered] = useState(false);
    const t = useTranslations("groceryOffer");

    const active = isActive || isHovered;
    const bulkDiscountPercentage = Math.floor(((price - bulkDiscountPrice) / price) * 100);

    return (
        <div
            className={`border-2 rounded-lg p-2 sm:p-4 shadow-md transition-all 
              ${active ? "border-red-800 bg-red-50" : "border-gray-400 bg-gray-100"} 
              ${isHovered ? "cursor-pointer" : ""}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={onClick}
        >
            {/* Header */}
            <div className="flex justify-between items-center mb-2 sm:mb-4">
                <h3 className="text-sm sm:text-base font-bold text-green-900 flex items-center">
                    {isActive ? (
                        <BiCheckCircle className="mr-2 text-red-600" size={18} />
                    ) : (
                        <BiCircle className="mr-2 text-gray-400 opacity-50" size={18} />
                    )}
                    {isDefault
                        ? t("regularPrice")
                        : t("bulkTitle", { qty: minQuantityForDiscount })}
                </h3>
                {!isDefault && (
                    <span className="bg-orange-500 text-white px-2 py-0.5 text-xs rounded-full">
                        {t("savePercent", { percent: bulkDiscountPercentage })}
                    </span>
                )}
            </div>

            <hr className="border-t border-gray-300 my-2 sm:my-3" />

            {/* Benefits */}
            <ul className="space-y-1 text-green-800 text-xs sm:text-sm mx-1 sm:mx-2">
                {!isDefault ? (
                    <>
                        <li className="flex items-center">
                            <BiCheckCircle className="text-green-700 mr-2" size={14} />
                            <span>{t("bulkBenefit.discount")}</span>
                        </li>
                        <li className="flex items-center">
                            <BiStar className="text-green-700 mr-2" size={14} />
                            <span>{t("bulkBenefit.points")}</span>
                        </li>
                        <li className="flex items-center">
                            <BiGift className="text-green-700 mr-2" size={14} />
                            <span>{t("bulkBenefit.deals")}</span>
                        </li>
                    </>
                ) : (
                    <>
                        <li className="flex items-center">
                            <BiXCircle className="text-orange-500 mr-2 opacity-50" size={14} />
                            <span>{t("regularBenefit.noDiscount")}</span>
                        </li>
                        <li className="flex items-center">
                            <BiXCircle className="text-orange-500 mr-2 opacity-50" size={14} />
                            <span>{t("regularBenefit.noPoints")}</span>
                        </li>
                        <li className="flex items-center">
                            <BiXCircle className="text-orange-500 mr-2 opacity-50" size={14} />
                            <span>{t("regularBenefit.noDeals")}</span>
                        </li>
                    </>
                )}
            </ul>

            {/* Pricing */}
            <div className="text-right mt-2">
                <p className="text-base sm:text-lg font-bold text-green-900">
                    Rp&nbsp;
                    {price > bulkDiscountPrice
                        ? (isDefault
                            ? discountPrice.toLocaleString("id-ID")
                            : bulkDiscountPrice.toLocaleString("id-ID"))
                        : price.toLocaleString("id-ID")}
                    /{unit}
                </p>
                <p className="text-xs sm:text-sm text-green-700">
                    {price > bulkDiscountPrice
                        ? (isDefault
                            ? (discount > 0 ? t("discountLabel", { percent: discount }) : "")
                            : t("bulkDiscountLabel", { percent: bulkDiscountPercentage }))
                        : (discount > 0 ? t("discountLabel", { percent: discount }) : "")}
                </p>
            </div>
        </div>
    );
}
