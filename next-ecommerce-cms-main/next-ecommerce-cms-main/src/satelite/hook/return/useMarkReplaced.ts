import { apiClient } from "@/lib/client/axios-client";

export const markReplaced = async (id: string, body: { replacementNotes?: string }) => {
    const response = await apiClient.put(`/returns/${id}/replace`, body);
    return response.data.data;
};
