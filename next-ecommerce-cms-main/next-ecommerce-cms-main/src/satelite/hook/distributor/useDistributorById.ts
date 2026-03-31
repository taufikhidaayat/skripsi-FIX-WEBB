import { apiClient } from "@/lib/client/axios-client";
import { DistributorByIdResponse } from "@/types/distributor/distributorByIdResponse";

export const fetchDistributorById = async (id: string | undefined): Promise<DistributorByIdResponse> => {
    const response = await apiClient.get<DistributorByIdResponse>(
        `/distributors/${id}`
    );
    return response.data;
};
