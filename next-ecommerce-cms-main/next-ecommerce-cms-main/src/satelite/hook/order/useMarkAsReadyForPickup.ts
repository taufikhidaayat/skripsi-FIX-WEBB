import { apiClient } from "@/lib/client/axios-client";
import { Order } from "@/types/order/order";

export const markAsReadyForPickup = async (order: Order) => {
    const response = await apiClient.put(`/orders/mark-as-ready-for-pickup/${order.id}`, order);
    return response.data;
};
