import { apiClient } from "@/lib/client/axios-client";

export const updateExpense = async (
  data: { name?: string; quantity?: number; unitPrice?: number; transactionDate?: string; note?: string },
  id: string | undefined
) => {
  const response = await apiClient.put(
    `/expenses/${id}`,
    data
  );
  return response.data;
};
