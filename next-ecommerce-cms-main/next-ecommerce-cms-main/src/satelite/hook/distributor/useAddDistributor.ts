import { apiClient } from "@/lib/client/axios-client";

export const addDistributor = async (
  data: { name: string; transactionDate: string; amount: number; note?: string }
) => {
  const response = await apiClient.post(
    `/distributors`,
    data
  );
  return response.data;
};
