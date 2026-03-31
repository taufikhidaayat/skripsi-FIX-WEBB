import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchCartsByUserId } from "../hook/cart/useCartsByUserId";
import { CartsByUserIdResponse } from "@/types/cart/cartsByIdResponse";
import { addCart } from "../hook/cart/useAddCart";
import { updateCart } from "../hook/cart/useUpdateCart";
import { deleteCartById } from "../hook/cart/useDeleteCartById";
import { deleteCartsByUserId } from "../hook/cart/useDeleteCartsByUserId";
import { UpdateCartInput } from "@/types/cart/updateCartInput";
import { FetchParams } from "@/types/fetchParams";
import { CreateCartInput } from "@/types/cart/createCartInput";
import { reorderByOrderId } from "../hook/cart/useReorderByOrderId";

export const useCartsByUserId = (query?: FetchParams) => {
  return useQuery<CartsByUserIdResponse, Error>({
    queryKey: ["carts", query],
    queryFn: () => fetchCartsByUserId(query),
  });
};

export const useAddCart = () => {
  return useMutation({
    mutationFn: (cart: CreateCartInput) => addCart(cart)
  });
};

export const useReorderByOrderId = (orderId: string) => {
  return useMutation({
    mutationFn: () => reorderByOrderId(orderId),
    mutationKey: ['reorder', orderId],
  });
};

export const useUpdateCart = () => {
  return useMutation({
    mutationFn: (cart: UpdateCartInput) => updateCart(cart)
  });
};

export const useDeleteCartById = () => {
  return useMutation({
    mutationFn: deleteCartById,
  });
};

// Unused Service
export const useDeleteCartsByUserId = () => {
  return useMutation({
    mutationFn: deleteCartsByUserId,
  });
};