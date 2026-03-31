import { apiClient } from "@/lib/client/axios-client";

export const deleteBanner = async (id: string) => {
  const response = await apiClient.delete(`/media/${id}`);
  return response.data;
};
