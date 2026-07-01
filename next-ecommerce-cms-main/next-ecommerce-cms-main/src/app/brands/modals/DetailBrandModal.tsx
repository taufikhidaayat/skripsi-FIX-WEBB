"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useBrandById } from "@/satelite/services/brandService";
import { formatDateAndTime } from "@/utils/formatDateAndTime";
import Image from "next/image";
import { DEFAULT_BRAND_URL } from "@/lib/constant";
import StateIndicator from "@/components/ui/feedback/StateIndicator";
import DetailDrawer from "@/components/ui/modal/DetailDrawer";

type DetailBrandModalProps = {
    brandId: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function DetailBrandModal({
    brandId,
    isOpen,
    onClose,
}: DetailBrandModalProps) {
    const { data: brand, isPending, isError } = useBrandById(brandId);

    if (isError) return <ErrorComponent />;

    return (
        <DetailDrawer isOpen={isOpen} onClose={() => onClose(false)}>
            <DetailDrawer.Header>Brand Details</DetailDrawer.Header>
            <DetailDrawer.Body>
                {isPending ? (
                    <StateIndicator isLoading={isPending} isError={isError} fillParent />
                ) : (
                    brand && (
                        <div className="space-y-6">
                            {/* Hero — logo + name */}
                            <div className="flex flex-col items-center text-center">
                                <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-green-50 shadow-sm relative">
                                    <Image
                                        src={brand.data.logoUrl || DEFAULT_BRAND_URL}
                                        alt={brand.data.name}
                                        fill
                                        style={{ objectFit: "cover" }}
                                        className="hover:scale-105 transition-transform duration-300"
                                    />
                                </div>
                                <h1 className="mt-4 text-xl font-bold text-gray-900">
                                    {brand.data.name}
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 max-w-xs">
                                    {brand.data.description || "Tidak ada deskripsi."}
                                </p>
                            </div>

                            {/* Metadata card */}
                            <div className="rounded-xl border border-gray-200 bg-gray-50/40 divide-y divide-gray-200">
                                <div className="flex items-center justify-between px-4 py-3">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Created
                                    </span>
                                    <span className="text-sm text-gray-700">
                                        {formatDateAndTime(brand.data.createdAt)}
                                    </span>
                                </div>
                                {brand.data.updatedAt && (
                                    <div className="flex items-center justify-between px-4 py-3">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Last Updated
                                        </span>
                                        <span className="text-sm text-gray-700">
                                            {formatDateAndTime(brand.data.updatedAt)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                )}
            </DetailDrawer.Body>
        </DetailDrawer>
    );
}
