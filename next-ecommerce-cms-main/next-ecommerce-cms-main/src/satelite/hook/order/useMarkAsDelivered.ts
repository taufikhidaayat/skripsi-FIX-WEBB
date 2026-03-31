import { apiClient } from "@/lib/client/axios-client";

export const markAsDelivered = async ({ orderId, formData }: { orderId: string; formData: FormData }) => {
    const response = await apiClient.put(`/orders/mark-as-delivered/${orderId}`, formData);
    return response.data;
};
