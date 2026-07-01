import { apiClient } from "@/lib/client/axios-client";

export type ProductPair = {
    productA: { id: string; name: string; imageUrl: string | null };
    productB: { id: string; name: string; imageUrl: string | null };
    count: number;
};

export type TopProductPairsResponse = {
    data: { productPairs: ProductPair[] };
};

export const fetchTopProductPairs = async (limit = 10): Promise<TopProductPairsResponse> => {
    const response = await apiClient.get<TopProductPairsResponse>(
        `/statistics/product-pairs?limit=${limit}`
    );
    return response.data;
};
