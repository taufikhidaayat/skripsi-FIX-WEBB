import { apiClient } from "@/lib/client/axios-client";
import { Order } from "@/types/order/order";

export const markAsOnDelivery = async (order: Order) => {
    const response = await apiClient.put(`/orders/mark-as-on-delivery/${order.id}`, order);
    return response.data;
};
