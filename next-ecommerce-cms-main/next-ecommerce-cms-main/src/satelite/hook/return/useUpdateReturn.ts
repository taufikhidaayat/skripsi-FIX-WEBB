import { apiClient } from "@/lib/client/axios-client";

export const updateReturn = async (id: string, formData: FormData) => {
    const response = await apiClient.put(`/returns/${id}`, formData);
    return response.data.data;
};
