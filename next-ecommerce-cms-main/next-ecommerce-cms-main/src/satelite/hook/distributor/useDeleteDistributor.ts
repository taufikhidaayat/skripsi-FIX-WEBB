import { apiClient } from "@/lib/client/axios-client";

export const deleteDistributor = async (id: string) => {
  const response = await apiClient.delete(`/distributors/${id}`);
  return response.data;
};
