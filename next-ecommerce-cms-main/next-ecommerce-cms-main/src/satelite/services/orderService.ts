import { FetchParams } from "@/types/fetchParams";
import { fetchOrders } from "../hook/order/useOrders";
import { QueryFunctionContext, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { markAsDoneOrder } from "../hook/order/useMarkAsDoneOrder";
import { fetchOrderById } from "../hook/order/useOrderById";
import { OrderByIdResponse } from "@/types/order/orderByIdResponse";
import { Payment } from "@/types/order/payment";
import { Order } from "@/types/order/order";
import { verifyPayment } from "../hook/order/useVerifyPayment";
import { ItemsOrderByIdResponse } from "@/types/order/itemsOrderByIdResponse";
import { fetchItemsOrderById } from "../hook/order/useItemsOrderById";
import { preShippingCheckOrder } from "../hook/order/usePreShippingCheckOrder";
import { CreateOrderInput } from "@/types/order/createOrderInput";
import { addOrder } from "../hook/order/useAddOrder";
import { rejectPayment } from "../hook/order/useRejectPayment";
import { markAsProcessing } from "../hook/order/useMarkAsProcessing";
import { markAsReadyForPickup } from "../hook/order/useMarkAsReadyForPickup";
import { markAsOnDelivery } from "../hook/order/useMarkAsOnDelivery";
import { markAsDelivered } from "../hook/order/useMarkAsDelivered";
import { cancelOrder } from "../hook/order/useCancelOrder";
import type { QueryClient } from "@tanstack/react-query";

// After any order/payment status change, refresh the order list AND the open
// order detail so the UI reflects the new state without a manual refresh.
const invalidateOrderData = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['orders'] });
  queryClient.invalidateQueries({ queryKey: ['order'] });
  queryClient.invalidateQueries({ queryKey: ['itemsOrder'] });
};

export const useAddOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderData: CreateOrderInput) => addOrder(orderData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
      queryClient.invalidateQueries({ queryKey: ['product-by-code'] });
    },
  });
};

export const useOrders = (params: FetchParams) => {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: ({ queryKey }: QueryFunctionContext) => {
      const [, params] = queryKey as [string, FetchParams];
      return fetchOrders(params);
    },
    // Poll so new orders (e.g. from the storefront) appear without a manual refresh
    refetchInterval: 15 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useOrderById = (orderId: string | undefined) => {
  return useQuery<OrderByIdResponse, Error>({
    queryKey: ['order', orderId],
    queryFn: () => fetchOrderById(orderId),
    enabled: !!orderId,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useItemsOrderById = (orderId: string | undefined) => {
  return useQuery<ItemsOrderByIdResponse, Error>({
    queryKey: ['itemsOrder', orderId],
    queryFn: () => fetchItemsOrderById(orderId),
    enabled: !!orderId,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useMarkAsDoneOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: Order) => markAsDoneOrder(order),
    onSuccess: () => invalidateOrderData(queryClient),
  });
};

export const useVerifyPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payment: Payment) => verifyPayment(payment),
    onSuccess: () => invalidateOrderData(queryClient),
  });
};

export const useRejectPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payment: Payment) => rejectPayment(payment),
    onSuccess: () => {
      invalidateOrderData(queryClient);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
      queryClient.invalidateQueries({ queryKey: ['product-by-code'] });
    },
  });
};

export const usePreShippingCheckOrder = () => {
  return useMutation({
    mutationFn: (order: Order) => preShippingCheckOrder(order)
  });
};

export const useMarkAsProcessing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: Order) => markAsProcessing(order),
    onSuccess: () => invalidateOrderData(queryClient),
  });
};

export const useMarkAsReadyForPickup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: Order) => markAsReadyForPickup(order),
    onSuccess: () => invalidateOrderData(queryClient),
  });
};

export const useMarkAsOnDelivery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: Order) => markAsOnDelivery(order),
    onSuccess: () => invalidateOrderData(queryClient),
  });
};

export const useMarkAsDelivered = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { orderId: string; formData: FormData }) => markAsDelivered(data),
    onSuccess: () => invalidateOrderData(queryClient),
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: Order) => cancelOrder(order),
    onSuccess: () => {
      invalidateOrderData(queryClient);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
      queryClient.invalidateQueries({ queryKey: ['product-by-code'] });
    },
  });
};
