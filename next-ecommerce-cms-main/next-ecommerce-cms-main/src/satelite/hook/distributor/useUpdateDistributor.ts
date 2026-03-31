import { apiClient } from "@/lib/client/axios-client";

export const updateDistributor = async (
  data: { name?: string; transactionDate?: string; amount?: number; note?: string },
  id: string | undefined
) => {
  const response = await apiClient.put(
    `/distributors/${id}`,
    data
  );
  return response.data;
};
