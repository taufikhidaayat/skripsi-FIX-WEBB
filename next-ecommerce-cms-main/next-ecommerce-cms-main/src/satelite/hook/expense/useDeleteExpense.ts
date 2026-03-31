import { apiClient } from "@/lib/client/axios-client";

export const deleteExpense = async (id: string) => {
  const response = await apiClient.delete(`/expenses/${id}`);
  return response.data;
};
