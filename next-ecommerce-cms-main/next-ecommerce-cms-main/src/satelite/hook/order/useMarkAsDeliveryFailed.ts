import { apiClient } from "@/lib/client/axios-client";

export const markAsDeliveryFailed = async ({ orderId, notes }: { orderId: string; notes?: string }) => {
    const response = await apiClient.put(`/orders/mark-as-delivery-failed/${orderId}`, { notes });
    return response.data;
};
