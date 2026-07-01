"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaTag,
  FaSignOutAlt,
  FaBars,
  FaUserCircle,
  FaStore,
  FaBox,
  FaBoxOpen,
  FaFolderOpen,
  FaClipboardList,
  FaCog,
  FaTruck,
  FaBullhorn,
} from "react-icons/fa";
import { FaUserGear } from "react-icons/fa6";
import { GiExpense } from "react-icons/gi";
import { MdPointOfSale, MdPayments } from "react-icons/md";
import { capitalizeWords } from "@/utils/stringUtils";
import { apiClient } from "@/lib/client/axios-client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { IoHomeSharp } from "react-icons/io5";
import { useAuth } from "@/satelite/services/authService";
import UserProfileSkeleton from "@/components/skeletons/dashboard/UserProfileSkeleton";
import UpdateUserModal from "@/components/modal/UpdateUserModal";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import { useTranslations } from "next-intl";

type SidebarProps = {
  setIsOpen: (isOpen: boolean) => void;
};

export default function Sidebar({ setIsOpen }: SidebarProps) {
  const queryClient = useQueryClient();
  const t = useTranslations("sidebar");
  const pathname = usePathname();

  const [isOpen, setLocalIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [shouldRenderContent, setShouldRenderContent] = useState(false);

  const { data: user, isLoading } = useAuth();

  const menuGroups = [
    {
      title: t("mainMenu"),
      items: [
        { name: t("home"), icon: <IoHomeSharp />, path: "/" },
        { name: t("payments"), icon: <MdPayments />, path: "/payments" },
      ],
    },
    {
      title: t("content"),
      items: [
        { name: t("banner"), icon: <FaFolderOpen />, path: "/banner" },
        { name: t("announcements"), icon: <FaBullhorn />, path: "/announcements" },
      ],
    },
    {
      title: t("productManagement"),
      items: [
        { name: t("brand"), icon: <FaStore />, path: "/brands" },
        { name: t("categories"), icon: <FaTag />, path: "/categories" },
        { name: t("products"), icon: <FaBox />, path: "/products" },
        { name: t("restock"), icon: <FaBoxOpen />, path: "/restock" },
      ],
    },
    {
      title: t("finance"),
      items: [
        { name: t("distributor"), icon: <FaTruck />, path: "/distributors" },
        { name: t("otherExpenses"), icon: <GiExpense />, path: "/expenses" },
      ],
    },
    {
      title: t("orders"),
      items: [
        { name: t("orderList"), icon: <FaClipboardList />, path: "/orders" },
        { name: t("inputOrder"), icon: <MdPointOfSale />, path: "/orders/create" },
      ],
    },
    {
      title: t("userManagement"),
      items: [{ name: t("users"), icon: <FaUserCircle />, path: "/users" }],
    },
    {
      title: t("settings"),
      items: [{ name: t("storeSettings"), icon: <FaCog />, path: "/store-settings" }],
    },
  ];

  const router = useRouter();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await apiClient.post("/user/logout", {}, {
        withCredentials: true,
      });

      queryClient.removeQueries({ queryKey: ["profile"] });
      // Backend mengembalikan pesan bahasa Inggris; selalu pakai terjemahan lokal.
      toast.success(t("logoutSuccess"));

      setIsLogoutConfirmOpen(false);
      setIsOpen(false);

      router.push("/login");
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isOpen) {
      timeout = setTimeout(() => setShouldRenderContent(true), 100);
    } else {
      setShouldRenderContent(false);
    }

    return () => clearTimeout(timeout);
  }, [isOpen]);

  const allPaths = menuGroups.flatMap((g) => g.items.map((i) => i.path));

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    if (pathname === path) return true;
    if (!pathname?.startsWith(path + "/")) return false;
    return !allPaths.some(
      (p) => p !== path && p.startsWith(path + "/") && (pathname === p || pathname.startsWith(p + "/"))
    );
  };

  return (
    <>
      <div
        className={`group fixed h-screen ${isOpen ? "w-64" : "w-16"} bg-white text-gray-800 flex flex-col justify-between transition-all duration-300 shadow-sm border-r border-gray-200 overflow-hidden`}
        onMouseEnter={() => {
          setLocalIsOpen(true);
          setIsOpen(true);
        }}
        onMouseLeave={() => {
          setLocalIsOpen(false);
          setIsOpen(false);
        }}
      >
        {/* Header */}
        <div className={`flex items-center justify-center px-4 border-b border-gray-100 ${shouldRenderContent ? "h-24 py-3" : "h-20"}`}>
          <Link
            href="/"
            className="flex flex-col items-center justify-center gap-1.5 w-full"
          >
            {shouldRenderContent ? (
              <>
                <Image
                  src="/images/icon_texttoko.png"
                  alt="Toko Langgananku"
                  width={366}
                  height={36}
                  priority
                  className="h-[18px] w-auto object-contain"
                />
                <span className="text-sm font-medium text-gray-500 uppercase tracking-wider transition-opacity duration-300">
                  {t("adminPanel")}
                </span>
              </>
            ) : (
              <FaBars className="text-gray-600 text-xl" />
            )}
          </Link>
        </div>

        {/* Menu */}
        <div className="flex flex-col mt-4 px-3 overflow-y-auto flex-1 min-h-0">
          {menuGroups.map((group, idx) => (
            <div key={idx} className="mb-4">
              {shouldRenderContent && (
                <p className="text-[10px] text-gray-400 font-semibold uppercase px-3 mb-1.5 tracking-wider transition-opacity duration-300">
                  {group.title}
                </p>
              )}

              {group.items.map((menu, index) => {
                const active = isActive(menu.path);
                return (
                  <Link
                    key={index}
                    href={menu.path}
                    title={!shouldRenderContent ? menu.name : undefined}
                    className={`flex items-center my-0.5 rounded-lg transition-colors ${
                      shouldRenderContent
                        ? "gap-3 py-2.5 px-3"
                        : "justify-center w-10 h-10 mx-auto"
                    } ${
                      active
                        ? "bg-green-100 text-green-700 font-semibold"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <div
                      className={`text-lg shrink-0 ${
                        active ? "text-green-700" : "text-gray-500"
                      }`}
                    >
                      {menu.icon}
                    </div>
                    {shouldRenderContent && (
                      <span className="text-sm transition-opacity duration-300 truncate">
                        {menu.name}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer - User Profile */}
        <div className="mt-auto px-3 mb-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3 py-2 px-2 rounded-lg hover:bg-gray-50 transition w-full">
            {shouldRenderContent ? (
              isLoading ? (
                <UserProfileSkeleton />
              ) : (
                <div className="flex justify-between w-full items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shrink-0">
                      <FaUserGear className="text-green-700 text-xl translate-x-[1.5px]" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {user ? user.email : "Admin Internal"}
                      </p>
                      <span className="text-[11px] text-gray-500 truncate">
                        {user ? capitalizeWords(user.role) : "User"}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLogoutConfirmOpen(true)}
                    aria-label={t("logout")}
                    className="shrink-0 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <FaSignOutAlt className="text-base" />
                  </button>
                </div>
              )
            ) : (
              <div className="flex justify-center w-full">
                <FaUserGear className="text-2xl text-gray-400 translate-x-[1.5px]" />
              </div>
            )}
          </div>
        </div>
      </div>

      <UpdateUserModal isOpen={isModalOpen} onClose={setIsModalOpen} />

      <ConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title={t("logoutConfirmTitle")}
        message={t("logoutConfirmMessage")}
        confirmLabel={t("logout")}
        cancelLabel={t("cancel")}
        variant="danger"
        icon={<FaSignOutAlt className="w-6 h-6 text-red-600" />}
        isLoading={isLoggingOut}
      />
    </>
  );
}
