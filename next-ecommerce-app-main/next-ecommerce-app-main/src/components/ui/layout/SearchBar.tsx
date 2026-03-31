"use client";

import { useRouter } from "next/navigation";
import { FaSearch, FaTimes } from "react-icons/fa";
import { useTranslations } from "next-intl";

type Props = {
    query: string;
    setQuery: (val: string) => void;
    onClose: () => void;
};

export default function SearchBar({ query, setQuery, onClose }: Props) {
    const router = useRouter();
    const t = useTranslations("searchBar");

    const handleSearch = () => {
        if (!query.trim()) return;
        onClose();
        router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") handleSearch();
    };

    const handleClear = () => {
        setQuery("");
        onClose();
    };

    return (
        <div className="flex flex-grow mx-4 relative md:mx-4">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t("placeholder")}
                className="w-full border border-gray-300 rounded-full pl-4 pr-16 py-2 text-sm focus:outline-none focus:ring focus:ring-green-200"
                aria-label={t("inputLabel")}
            />

            <div className="absolute inset-y-0 right-0 flex items-center overflow-hidden">
                {query && (
                    <button
                        onClick={handleClear}
                        className="px-2 py-2 transition"
                        aria-label={t("clear")}
                    >
                        <FaTimes className="text-gray-600" />
                    </button>
                )}
                <button
                    onClick={handleSearch}
                    className="px-6 bg-emerald-700 hover:bg-emerald-800 rounded-r-full transition h-full"
                    aria-label={t("search")}
                >
                    <FaSearch className="text-white" />
                </button>
            </div>
        </div>
    );
}
