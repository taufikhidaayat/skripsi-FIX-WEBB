import { apiClient } from "@/lib/client/axios-client";
import { AvailableYearsResponse } from "@/types/statistics/availableYearsResponse";

export const fetchAvailableYears = async (): Promise<AvailableYearsResponse> => {
    const response = await apiClient.get<AvailableYearsResponse>(
        `/statistics/available-years`
    );
    return response.data;
};
