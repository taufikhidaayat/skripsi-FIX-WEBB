import { apiClient } from "@/lib/client/axios-client";
import { DistributorsResponse } from "@/types/distributor/distributorsResponse";
import { FetchParams } from "@/types/fetchParams";
import { buildQueryString } from "@/utils/buildQueryString";

export const fetchDistributors = async (params: FetchParams): Promise<DistributorsResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<DistributorsResponse>(
        `/distributors?${queryString}`
    );
    return response.data;
};
