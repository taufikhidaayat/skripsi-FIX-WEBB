import { QueryFunctionContext, useQuery } from "@tanstack/react-query";
import { fetchMonthlySales } from "../hook/statistics/useMonthlySales";
import { FetchParamsStatistics } from "@/types/fetchParamsStatistics";
import { StatisticsResponse } from "@/types/statistics/statisticsResponse";
import { fetchStatistics } from "../hook/statistics/useStatistics";
import { fetchTopCategories } from "../hook/statistics/useTopCategories";
import { fetchTopPaymentMethods } from "../hook/statistics/useTopPaymentMethods";
import { fetchTopSellingProducts } from "../hook/statistics/useTopSellingProducts";
import { fetchMonthlyDistributorPayments } from "../hook/statistics/useMonthlyDistributorPayments";
import { fetchTopDeliveryOptions } from "../hook/statistics/useTopDeliveryOptions";
import { fetchAvailableYears } from "../hook/statistics/useAvailableYears";
import { fetchRevenueReport, RevenueReportParams } from "../hook/statistics/useRevenueReport";
import { fetchDistributorPaymentsSummary, DistributorSummaryParams } from "../hook/statistics/useDistributorPaymentsSummary";
import { fetchTopProductPairs } from "../hook/statistics/useTopProductPairs";

export const useStatistics = () => {
    return useQuery<StatisticsResponse>({
        queryKey: ['statistics'],
        queryFn: fetchStatistics,
    });
};

export const useMonthlySales = (params: FetchParamsStatistics, enabled = true) => {
    return useQuery({
        queryKey: ['monthlySales', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, FetchParamsStatistics];
            return fetchMonthlySales(params);
        },
        enabled,
    });
};

export const useTopCategories = (params: FetchParamsStatistics, enabled = true) => {
    return useQuery({
        queryKey: ['topCategories', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, FetchParamsStatistics];
            return fetchTopCategories(params);
        },
        enabled,
    });
};

export const useTopPaymentMethods = (params: FetchParamsStatistics, enabled = true) => {
    return useQuery({
        queryKey: ['topPaymentMethods', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, FetchParamsStatistics];
            return fetchTopPaymentMethods(params);
        },
        enabled,
    });
};

export const useTopSellingProducts = (params: FetchParamsStatistics, enabled = true) => {
    return useQuery({
        queryKey: ['topSellingProducts', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, FetchParamsStatistics];
            return fetchTopSellingProducts(params);
        },
        enabled,
    });
};

export const useMonthlyDistributorPayments = (params: FetchParamsStatistics, enabled = true) => {
    return useQuery({
        queryKey: ['monthlyDistributorPayments', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, FetchParamsStatistics];
            return fetchMonthlyDistributorPayments(params);
        },
        enabled,
    });
};

export const useTopDeliveryOptions = (params: FetchParamsStatistics, enabled = true) => {
    return useQuery({
        queryKey: ['topDeliveryOptions', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, FetchParamsStatistics];
            return fetchTopDeliveryOptions(params);
        },
        enabled,
    });
};

export const useAvailableYears = () => {
    return useQuery({
        queryKey: ['availableYears'],
        queryFn: fetchAvailableYears,
    });
};

export const useRevenueReport = (params: RevenueReportParams, enabled = true) => {
    return useQuery({
        queryKey: ['revenueReport', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, RevenueReportParams];
            return fetchRevenueReport(params);
        },
        enabled,
    });
};

export const useDistributorPaymentsSummary = (params: DistributorSummaryParams, enabled = true) => {
    return useQuery({
        queryKey: ['distributorPaymentsSummary', params],
        queryFn: ({ queryKey }: QueryFunctionContext) => {
            const [, params] = queryKey as [string, DistributorSummaryParams];
            return fetchDistributorPaymentsSummary(params);
        },
        enabled,
    });
};

export const useTopProductPairs = (limit = 10) => {
    return useQuery({
        queryKey: ['topProductPairs', limit],
        queryFn: () => fetchTopProductPairs(limit),
    });
};
