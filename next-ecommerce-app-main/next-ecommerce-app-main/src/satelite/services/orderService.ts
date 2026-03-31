import { FetchParams } from "@/types/fetchParams";
import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { fetchOrderById } from "../hook/order/useOrderById";
import { OrderByIdResponse } from "@/types/order/orderByIdResponse";
import { ItemsOrderByIdResponse } from "@/types/order/itemsOrderByIdResponse";
import { fetchItemsOrderById } from "../hook/order/useItemsOrderById";
import { addOrder } from "../hook/order/useAddOrder";
import { CreateOrderInput } from "@/types/order/createOrderInput";
import { updatePaymentMethod } from "../hook/order/useUpdatePaymentMethod";
import { UpdatePaymentMethodInput } from "@/types/order/updatePaymentMethodInput";
import { OrdersByUserIdResponse } from "@/types/order/ordersByUserIdResponse";
import { fetchOrdersByUserId } from "../hook/order/useOrdersByUserId";

export const useOrderById = (orderId: string | undefined) => {
  return useQuery<OrderByIdResponse, Error>({
    queryKey: ['order', orderId],
    queryFn: () => fetchOrderById(orderId),
    enabled: !!orderId,
  });
};

export const useOrdersByUserId = (query?: FetchParams) => {
  return useInfiniteQuery<OrdersByUserIdResponse, Error>({
    queryKey: ['my-orders', query],
    queryFn: ({ pageParam = 1 }) => {
      const updatedQuery = {
        ...query,
        page: pageParam as number,
        limit: query?.limit ?? 10,
      };
      return fetchOrdersByUserId(updatedQuery);
    },
    getNextPageParam: (lastPage) => {
      const { meta } = lastPage.data;
      return meta.page < meta.totalPages ? meta.page + 1 : undefined;
    },
    initialPageParam: 1,
  });
};

// Unused Service
export const useItemsOrderById = (orderId: string | undefined) => {
  return useQuery<ItemsOrderByIdResponse, Error>({
    queryKey: ['itemsOrder', orderId],
    queryFn: () => fetchItemsOrderById(orderId),
    enabled: !!orderId,
  });
};

export const useAddOrder = () => {
  return useMutation({
    mutationFn: (orderData: CreateOrderInput) => addOrder(orderData),
  });
};

export const useUpdatePaymentMethod = (orderId: string) => {
  return useMutation({
    mutationFn: (order: UpdatePaymentMethodInput) => updatePaymentMethod(orderId, order),
  });
};