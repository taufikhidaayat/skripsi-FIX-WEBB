import { apiClient } from "@/lib/client/axios-client";

export const deleteProduct = async (id: string) => {
  const response = await apiClient.delete(`/product/${id}`);
  return response.data;
};
