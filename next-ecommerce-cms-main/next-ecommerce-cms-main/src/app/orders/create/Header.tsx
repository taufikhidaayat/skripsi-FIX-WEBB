"use client";

import { FaPlus } from "react-icons/fa";
import { useTranslations } from "next-intl";

type Props = {
    onClick: () => void;
};

export default function Header({ onClick }: Props) {
    const t = useTranslations("pages.orders");

    return (
        <div className="mb-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{t("createOrder")}</h1>
                    <p className="text-gray-600 text-sm">
                        {t("createOrderSubtitle")}
                    </p>
                </div>
                <button
                    onClick={onClick}
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-base group bg-white hover:bg-blue-50 border border-blue-300 hover:border-blue-400 px-6 py-3 rounded-lg transition-all duration-200"
                >
                    <FaPlus className="text-blue-400 group-hover:text-blue-600 transition-colors" />
                    <span>{t("addSearchProduct")}</span>
                </button>
            </div>
        </div>
    )
}
