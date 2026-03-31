import { apiClient } from "@/lib/client/axios-client";

export const deleteCategory = async (id: string) => {
  const response = await apiClient.delete(`/categories/${id}`);
  return response.data;
};
