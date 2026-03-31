import { apiClient } from "@/lib/client/axios-client";
import { ExpensesResponse } from "@/types/expense/expensesResponse";
import { FetchParams } from "@/types/fetchParams";
import { buildQueryString } from "@/utils/buildQueryString";

export const fetchExpenses = async (params: FetchParams): Promise<ExpensesResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<ExpensesResponse>(
        `/expenses?${queryString}`
    );
    return response.data;
};
