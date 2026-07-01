import { apiClient } from "@/lib/client/axios-client";
import { RevenueReportResponse } from "@/types/statistics/revenueReportResponse";
import { RevenueDetailResponse } from "@/types/statistics/revenueDetailResponse";
import { buildQueryString } from "@/utils/buildQueryString";

export interface RevenueReportParams {
    date?: string;
    month?: number;
    year?: string;
    all?: string;
}

export const fetchRevenueReport = async (
    params: RevenueReportParams
): Promise<RevenueReportResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<RevenueReportResponse>(
        `/statistics/revenue?${queryString}`
    );
    return response.data;
};

export const fetchRevenueDetail = async (
    params: RevenueReportParams
): Promise<RevenueDetailResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<RevenueDetailResponse>(
        `/statistics/revenue/detail?${queryString}`
    );
    return response.data;
};
