import { apiClient } from "@/lib/client/axios-client";
import { Order } from "@/types/order/order";

export const cancelOrder = async (order: Order) => {
    const response = await apiClient.put(`/orders/cancel/${order.id}`, {});
    return response.data;
};
