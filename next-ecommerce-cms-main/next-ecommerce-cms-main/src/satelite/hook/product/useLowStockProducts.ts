import { apiClient } from "@/lib/client/axios-client";

export type LowStockProduct = {
    id: string;
    code: string;
    name: string;
    stock: number;
    unit: string | null;
    imageUrl: string | null;
    category: { id: string; name: string } | null;
};

export type LowStockResponse = {
    status?: string;
    message?: string;
    data: LowStockProduct[];
};

export const fetchLowStockProducts = async (
    threshold = 5
): Promise<LowStockResponse> => {
    const response = await apiClient.get<LowStockResponse>(`/product/low-stock`, {
        params: { threshold },
    });
    return response.data;
};
