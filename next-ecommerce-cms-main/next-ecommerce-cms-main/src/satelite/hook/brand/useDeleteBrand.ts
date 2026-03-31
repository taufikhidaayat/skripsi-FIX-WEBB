import { apiClient } from "@/lib/client/axios-client";

export const deleteBrand = async (id: string) => {
  const response = await apiClient.delete(`/brands/${id}`);
  return response.data;
};
