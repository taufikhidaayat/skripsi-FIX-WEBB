import { apiClient } from "@/lib/client/axios-client";
import { FetchParamsStatistics } from "@/types/fetchParamsStatistics";
import { TopDeliveryOptionsResponse } from "@/types/statistics/topDeliveryOptionsResponse";
import { buildQueryString } from "@/utils/buildQueryString";

export const fetchTopDeliveryOptions = async (params: FetchParamsStatistics): Promise<TopDeliveryOptionsResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<TopDeliveryOptionsResponse>(
        `/statistics/top-delivery-options?${queryString}`
    );
    return response.data;
};
