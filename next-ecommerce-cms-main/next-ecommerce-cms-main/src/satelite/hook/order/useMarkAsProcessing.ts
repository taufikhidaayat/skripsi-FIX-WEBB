import { apiClient } from "@/lib/client/axios-client";
import { Order } from "@/types/order/order";

export const markAsProcessing = async (order: Order) => {
    const response = await apiClient.put(`/orders/mark-as-processing/${order.id}`, order);
    return response.data;
};
