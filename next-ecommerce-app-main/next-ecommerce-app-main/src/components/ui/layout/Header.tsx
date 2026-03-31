"use client"

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { HiClipboardList } from "react-icons/hi";
import { FaLocationDot } from "react-icons/fa6";
import { RiShoppingBasket2Fill } from "react-icons/ri";
import Link from "next/link";
import { useAuth } from "@/satelite/services/authService";
import UserHeaderSkeleton from "@/components/skeletons/UserHeaderSkeleton";
import ProfileMenuDropdown from "./ProfileMenuDropdown";
import CartModal from "@/components/modal/Cart";
import { useSearch } from "@/satelite/services/searchService";
import SearchModalBox from "@/components/modal/SearchModalBox";
import SearchBar from "./SearchBar";
import { useTranslations } from "next-intl";
import AnnouncementBar from "./AnnouncementBar";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header({ onHeightChange }: { onHeightChange?: (h: number) => void }) {
    const t = useTranslations("header");
    const headerRef = useRef<HTMLElement>(null);
    const tBtn = useTranslations("button");

    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const profileMenuRef = useRef<HTMLDivElement>(null);

    const [q, setQ] = useState("");
    const [debouncedQ, setDebouncedQ] = useState(q);
    const searchBoxRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedQ(q);
        }, 300);

        return () => clearTimeout(handler);
    }, [q]);

    const { data: user, isLoading } = useAuth();
    const { data: search, isPending } = useSearch({ q: debouncedQ });

    useEffect(() => {
        if (!isProfileMenuOpen) return;
        function handleClickOutside(event: MouseEvent) {
            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target as Node)
            ) {
                setIsProfileMenuOpen(false);
            }
        }
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, [isProfileMenuOpen]);

    useEffect(() => {
        document.body.classList.toggle("overflow-hidden", isCartOpen);
        return () => {
            document.body.classList.remove("overflow-hidden");
        };
    }, [isCartOpen]);

    useEffect(() => {
        setIsSearchOpen(q.trim().length > 0);
    }, [q]);

    useEffect(() => {
        if (!headerRef.current || !onHeightChange) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                onHeightChange(entry.contentRect.height);
            }
        });

        observer.observe(headerRef.current);
        onHeightChange(headerRef.current.offsetHeight);

        return () => observer.disconnect();
    }, [onHeightChange]);

    return (
        <header ref={headerRef} className="bg-green-900 text-white fixed top-0 left-0 w-full z-50">
            <div className="bg-white text-gray-800 shadow-md">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                    {/* DESKTOP/TABLET */}
                    <div className="w-full justify-between items-center hidden md:flex">
                        {/* Logo */}
                        <div className="flex items-center space-x-2 mr-7">
                            <Link href="/">
                                <Image
                                    src="/images/company-icon.png"
                                    alt={t("logoAlt")}
                                    width={70}
                                    height={32}
                                    className="cursor-pointer transition-opacity hover:opacity-80"
                                />
                            </Link>
                            <div className="flex items-center space-x-1 pl-2">
                                <FaLocationDot className="text-[#0B4540] text-sm mt-[2px]" />
                                <div className="leading-tight text-[#0B4540]">
                                    <p className="text-[11px]">{t("shipFromLabel")}</p>
                                    <p className="text-sm font-semibold">{t("shipFromCity")}</p>
                                </div>
                            </div>
                        </div>
                        {/* Search Bar */}
                        <div
                            className="flex-grow mx-4 relative"
                            ref={searchBoxRef}
                        >
                            <SearchBar
                                query={q}
                                setQuery={setQ}
                                onClose={() => setIsSearchOpen(false)}
                            />
                            <SearchModalBox
                                isOpen={isSearchOpen}
                                onClose={() => setIsSearchOpen(false)}
                                q={q}
                                isPending={isPending}
                                searchBoxRef={searchBoxRef}
                                data={search?.data ?? { brands: [], categories: [], products: [] }}
                            />
                        </div>
                        {/* Icons */}
                        <div className="flex items-center space-x-2 ml-4">
                            <LanguageSwitcher />
                            {isLoading ? (
                                <UserHeaderSkeleton />
                            ) : user ? (
                                <>
                                    <div className="relative group">
                                        <button
                                            className="p-1.5 bg-[#0B4540] rounded-full hover:bg-[#0a5b54] focus:outline-none transition duration-300"
                                            onClick={() => setIsCartOpen(true)}
                                            aria-label={tBtn("cart")}
                                        >
                                            <RiShoppingBasket2Fill className="text-white text-xl" />
                                        </button>
                                    </div>
                                    <Link href="/orders" className="relative group">
                                        <button
                                            className="p-1.5 bg-[#0B4540] rounded-full hover:bg-[#0a5b54] focus:outline-none transition duration-300"
                                            aria-label={t("orders")}
                                        >
                                            <HiClipboardList className="text-white text-xl" />
                                        </button>
                                    </Link>
                                    <div
                                        className="relative inline-block"
                                        ref={profileMenuRef}
                                    >
                                        <button
                                            className="p-2 rounded-full hover:bg-gray-200"
                                            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                            aria-label={tBtn("profile")}
                                        >
                                            <FaUserCircle className="text-gray-800 w-8 h-8" />
                                        </button>
                                        {isProfileMenuOpen && (
                                            <ProfileMenuDropdown onCloseMenu={() => setIsProfileMenuOpen(false)} />
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="flex gap-2">
                                    <Link href="/login">
                                        <button className="px-4 py-1.5 text-sm text-white bg-emerald-600 rounded-full hover:bg-emerald-700 transition">
                                            {tBtn("login")}
                                        </button>
                                    </Link>
                                    <Link href="/register">
                                        <button className="px-4 py-1.5 text-sm text-emerald-600 border border-emerald-600 rounded-full hover:bg-emerald-50 transition">
                                            {tBtn("register")}
                                        </button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* MOBILE */}
                    <div className="w-full items-center justify-between flex md:hidden relative">
                        <div className="flex-grow" ref={searchBoxRef}>
                            <SearchBar
                                query={q}
                                setQuery={setQ}
                                onClose={() => setIsSearchOpen(false)}
                            />
                            <SearchModalBox
                                isOpen={isSearchOpen}
                                onClose={() => setIsSearchOpen(false)}
                                q={q}
                                isPending={isPending}
                                searchBoxRef={searchBoxRef}
                                data={search?.data ?? { brands: [], categories: [], products: [] }}
                            />
                        </div>
                        {/* Auth buttons/icons */}
                        <div className="ml-1">
                            <LanguageSwitcher />
                        </div>
                        {isLoading ? (
                            <div className="ml-2"><UserHeaderSkeleton /></div>
                        ) : user ? (
                            <div className="flex items-center gap-2 ml-1 relative">
                                <button
                                    className="p-2 bg-[#0B4540] rounded-full hover:bg-[#0a5b54] focus:outline-none transition"
                                    onClick={() => setIsCartOpen(true)}
                                    aria-label={tBtn("cart")}
                                >
                                    <RiShoppingBasket2Fill className="text-white text-xl" />
                                </button>
                                <Link href="/orders">
                                    <button
                                        className="p-1.5 bg-[#0B4540] rounded-full hover:bg-[#0a5b54] focus:outline-none transition duration-300"
                                        aria-label={t("orders")}
                                    >
                                        <HiClipboardList className="text-white text-xl" />
                                    </button>
                                </Link>
                                <div className="relative inline-block" ref={profileMenuRef}>
                                    <button
                                        className="p-2 rounded-full hover:bg-gray-200"
                                        onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                        aria-label={tBtn("profile")}
                                    >
                                        <FaUserCircle className="text-gray-800 w-8 h-8" />
                                    </button>
                                    {isProfileMenuOpen && (
                                        <ProfileMenuDropdown onCloseMenu={() => setIsProfileMenuOpen(false)} />
                                    )}
                                </div>
                            </div>
                        ) : (
                            <Link href="/login" className="ml-1">
                                <button className="px-4 py-1.5 text-sm text-white bg-emerald-600 rounded-full hover:bg-emerald-700 transition">
                                    {tBtn("login")}
                                </button>
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Announcement Bar */}
            <AnnouncementBar />

            {/* Cart Modal */}
            {isCartOpen &&
                <CartModal
                    onClose={() => setIsCartOpen(false)}
                    isCartOpen={isCartOpen}
                />
            }
        </header>
    );
}
