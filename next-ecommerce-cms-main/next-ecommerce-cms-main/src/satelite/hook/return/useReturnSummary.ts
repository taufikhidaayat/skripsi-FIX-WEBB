import { apiClient } from "@/lib/client/axios-client";
import { ReturnSummaryResponse } from "@/types/return/return";
import { ReturnReportDetailResponse } from "@/types/return/returnReportDetailResponse";

export const fetchReturnSummary = async (
    year: string,
    month?: string,
    date?: string
): Promise<ReturnSummaryResponse> => {
    const params: Record<string, string> = { year };
    if (month) params.month = month;
    if (date) params.date = date;
    const response = await apiClient.get(`/returns/summary`, { params });
    return response.data;
};

export const fetchReturnReportDetail = async (
    year: string,
    month?: string,
    date?: string
): Promise<ReturnReportDetailResponse> => {
    const params: Record<string, string> = { year };
    if (month) params.month = month;
    if (date) params.date = date;
    const response = await apiClient.get(`/returns/summary/detail`, { params });
    return response.data;
};
