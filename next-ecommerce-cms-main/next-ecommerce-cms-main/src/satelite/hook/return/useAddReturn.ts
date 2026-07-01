import { apiClient } from "@/lib/client/axios-client";

export const addReturn = async (formData: FormData) => {
    const response = await apiClient.post(`/returns`, formData);
    return response.data.data;
};
