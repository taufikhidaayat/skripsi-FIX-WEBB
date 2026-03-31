"use client";

import { AiOutlineReload } from "react-icons/ai";
import { HiOutlineExclamationTriangle } from "react-icons/hi2";

function ErrorComponent() {
    return (
        <div className="flex justify-center items-center min-h-[60vh]">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center max-w-md w-full">
                <div className="flex justify-center mb-5">
                    <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center">
                        <HiOutlineExclamationTriangle className="text-red-500 text-3xl" />
                    </div>
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">
                    Terjadi Kesalahan
                </h2>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                    Maaf, terjadi kesalahan saat memuat halaman. Silakan coba muat ulang untuk melanjutkan.
                </p>
                <button
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-5 rounded-xl text-sm font-medium transition-colors"
                    onClick={() => window.location.reload()}
                >
                    <AiOutlineReload size={16} />
                    Muat Ulang
                </button>
            </div>
        </div>
    );
}

export default ErrorComponent;
