"use client";

import Image from "next/image";
import { TbArrowsShuffle, TbPackages } from "react-icons/tb";
import { useTopProductPairs } from "@/satelite/services/statisticService";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";

export default function TopProductPairs() {
    const { data, isPending, isError } = useTopProductPairs(10);

    const pairs = data?.data?.productPairs ?? [];

    // Peringkat: top 3 dapat warna medali, sisanya emerald lembut.
    const rankClass = (i: number) =>
        i === 0
            ? "bg-gradient-to-br from-amber-400 to-yellow-500 text-white shadow-sm shadow-amber-300/50"
            : i === 1
                ? "bg-gradient-to-br from-slate-300 to-slate-400 text-white shadow-sm"
                : i === 2
                    ? "bg-gradient-to-br from-orange-400 to-orange-500 text-white shadow-sm shadow-orange-300/50"
                    : "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100";

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-emerald-100">
                <div className="flex items-center gap-3">
                    <div className="bg-emerald-500/10 text-emerald-600 p-2.5 rounded-full">
                        <TbArrowsShuffle className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-base sm:text-lg font-bold text-gray-800">
                            Top 10 Produk yang Sering Dibeli Bersama
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Pasangan produk yang paling sering dipesan dalam satu transaksi
                        </p>
                    </div>
                </div>
            </div>

            {isPending && (
                <div className="divide-y divide-gray-100">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="px-4 sm:px-6 py-3.5 flex items-center gap-3 animate-pulse">
                            <div className="w-5 h-3 bg-gray-200 rounded" />
                            <div className="flex-1 flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-200 rounded-lg shrink-0" />
                                <div className="flex-1 h-3 bg-gray-200 rounded" />
                                <div className="w-6 h-6 bg-gray-200 rounded-full shrink-0" />
                                <div className="w-10 h-10 bg-gray-200 rounded-lg shrink-0" />
                                <div className="flex-1 h-3 bg-gray-200 rounded" />
                            </div>
                            <div className="w-10 h-5 bg-gray-200 rounded-full shrink-0" />
                        </div>
                    ))}
                </div>
            )}

            {!isPending && isError && (
                <div className="px-6 py-8 text-center text-sm text-red-400">
                    Gagal memuat data. Coba refresh halaman.
                </div>
            )}

            {!isPending && !isError && pairs.length === 0 && (
                <div className="px-6 py-10 text-center">
                    <div className="flex items-center justify-center gap-1.5 mb-3">
                        <TbPackages className="w-10 h-10 text-gray-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">Belum ada data pasangan produk</p>
                    <p className="text-xs text-gray-400 mt-1">Data akan muncul setelah ada pesanan selesai dengan 2+ produk berbeda</p>
                </div>
            )}

            {!isPending && !isError && pairs.length > 0 && (
            <ul className="divide-y divide-gray-100">
                {pairs.map((pair, index) => (
                    <li
                        key={`${pair.productA.id}__${pair.productB.id}`}
                        className={`group flex items-center gap-3 px-4 sm:px-6 py-3.5 transition-colors ${index % 2 === 1 ? "bg-slate-50/50" : ""} hover:bg-emerald-50/60`}
                    >
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${rankClass(index)}`}>
                            {index + 1}
                        </span>

                        <div className="flex-1 min-w-0 flex items-center gap-2 sm:gap-3">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Image
                                    src={pair.productA.imageUrl ?? DEFAULT_PRODUCT_URL}
                                    alt={pair.productA.name}
                                    width={40}
                                    height={40}
                                    className="h-10 w-10 rounded-lg object-cover bg-white ring-1 ring-slate-200 shrink-0"
                                />
                                <span className="text-xs sm:text-sm font-semibold text-gray-700 truncate">
                                    {pair.productA.name}
                                </span>
                            </div>

                            <div className="shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                                <span className="text-xl font-bold leading-none">+</span>
                            </div>

                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Image
                                    src={pair.productB.imageUrl ?? DEFAULT_PRODUCT_URL}
                                    alt={pair.productB.name}
                                    width={40}
                                    height={40}
                                    className="h-10 w-10 rounded-lg object-cover bg-white ring-1 ring-slate-200 shrink-0"
                                />
                                <span className="text-xs sm:text-sm font-semibold text-gray-700 truncate">
                                    {pair.productB.name}
                                </span>
                            </div>
                        </div>

                        <div className="shrink-0">
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-3.5 py-1.5 text-sm font-extrabold text-amber-600 ring-1 ring-amber-200 transition-colors duration-200 group-hover:bg-amber-100 group-hover:text-amber-700">
                                {pair.count}×
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
            )}
        </div>
    );
}
