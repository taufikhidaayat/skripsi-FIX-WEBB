import { apiClient } from "@/lib/client/axios-client";

export type RestockParams = {
    windowDays: number;
    leadTimeDays: number;
    safetyDays: number;
};

export type RestockItem = {
    id: string;
    code: string | null;
    name: string;
    unit: string | null;
    imageUrl: string | null;
    category: { id: string; name: string } | null;
    stock: number;
    totalSold: number;
    avgDailySales: number;
    reorderPoint: number;
    recommendedQty: number;
    daysOfStockLeft: number | null;
    purchasePrice: number;
    estimatedCost: number;
    hasPurchasePrice: boolean;
};

export type RestockData = {
    params: RestockParams;
    summary: {
        totalProducts: number;
        totalEstimatedCost: number;
    };
    items: RestockItem[];
};

export type RestockResponse = {
    status?: string;
    message?: string;
    data: RestockData | null;
};

export const fetchRestockRecommendations = async (
    params: RestockParams
): Promise<RestockResponse> => {
    const response = await apiClient.get<RestockResponse>(
        `/product/restock-recommendations`,
        { params }
    );
    return response.data;
};
