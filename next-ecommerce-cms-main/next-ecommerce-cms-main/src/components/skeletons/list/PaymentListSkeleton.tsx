"use client";

const PaymentListSkeleton = () => {
    return (
        <>
            {Array.from({ length: 3 }).map((_, index) => (
                <tr key={index} className={`hover:bg-blue-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"} border-t`}>
                    <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
                            <div className="h-5 bg-gray-200 rounded-full w-24 animate-pulse"></div>
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="space-y-1.5">
                            <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-28 animate-pulse"></div>
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                            <div className="h-5 w-9 bg-gray-200 rounded-full animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-12 animate-pulse"></div>
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="space-y-1">
                            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="space-y-1">
                            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
                        </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                            <div className="h-8 w-16 bg-gray-200 rounded-lg animate-pulse"></div>
                        </div>
                    </td>
                </tr>
            ))}
        </>
    );
};

export default PaymentListSkeleton;
