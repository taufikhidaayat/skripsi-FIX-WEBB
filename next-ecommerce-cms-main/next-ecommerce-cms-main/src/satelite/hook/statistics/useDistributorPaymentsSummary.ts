import { apiClient } from "@/lib/client/axios-client";
import { DistributorPaymentsSummaryResponse } from "@/types/statistics/distributorPaymentsSummaryResponse";
import { buildQueryString } from "@/utils/buildQueryString";

export interface DistributorSummaryParams {
    date?: string;
    month?: number;
    year?: string;
    all?: string;
}

export const fetchDistributorPaymentsSummary = async (
    params: DistributorSummaryParams
): Promise<DistributorPaymentsSummaryResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<DistributorPaymentsSummaryResponse>(
        `/statistics/distributor-payments-summary?${queryString}`
    );
    return response.data;
};
