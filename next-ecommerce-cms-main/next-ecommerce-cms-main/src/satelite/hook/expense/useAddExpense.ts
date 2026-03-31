import { apiClient } from "@/lib/client/axios-client";

export const addExpense = async (
  data: { name: string; quantity: number; unitPrice: number; transactionDate: string; note?: string }
) => {
  const response = await apiClient.post(
    `/expenses`,
    data
  );
  return response.data;
};
