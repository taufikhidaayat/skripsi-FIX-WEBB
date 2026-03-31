import { apiClient } from "@/lib/client/axios-client";

export const fetchStoreSettings = async () => {
    const response = await apiClient.get('/store-settings');
    return response.data;
};

export const updateStoreSettings = async (data: Record<string, unknown>) => {
    const response = await apiClient.put('/store-settings', data);
    return response.data;
};
