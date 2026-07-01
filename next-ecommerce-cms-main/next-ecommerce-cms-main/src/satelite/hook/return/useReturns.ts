import { apiClient } from "@/lib/client/axios-client";
import { ReturnQuery, ReturnsResponse } from "@/types/return/return";

export const fetchReturns = async (
    params: ReturnQuery
): Promise<ReturnsResponse> => {
    const response = await apiClient.get(`/returns`, { params });
    return response.data;
};
