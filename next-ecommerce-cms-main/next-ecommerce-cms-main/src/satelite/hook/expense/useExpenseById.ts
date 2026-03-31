import { apiClient } from "@/lib/client/axios-client";
import { ExpenseByIdResponse } from "@/types/expense/expenseByIdResponse";

export const fetchExpenseById = async (id: string | undefined): Promise<ExpenseByIdResponse> => {
    const response = await apiClient.get<ExpenseByIdResponse>(
        `/expenses/${id}`
    );
    return response.data;
};
