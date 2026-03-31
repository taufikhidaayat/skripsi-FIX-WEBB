import { apiClient } from "@/lib/client/axios-client";
import { FetchParamsStatistics } from "@/types/fetchParamsStatistics";
import { MonthlyDistributorPaymentsResponse } from "@/types/statistics/monthlyDistributorPaymentsResponse";
import { buildQueryString } from "@/utils/buildQueryString";

export const fetchMonthlyDistributorPayments = async (
    params: FetchParamsStatistics
): Promise<MonthlyDistributorPaymentsResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<MonthlyDistributorPaymentsResponse>(
        `/statistics/monthly-distributor-payments?${queryString}`
    );
    return response.data;
};
