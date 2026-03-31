import { FetchParams } from "@/types/fetchParams";
import { fetchExpenses } from "../hook/expense/useExpenses";
import { QueryFunctionContext, useMutation, useQuery } from "@tanstack/react-query";
import { addExpense } from "../hook/expense/useAddExpense";
import { updateExpense } from "../hook/expense/useUpdateExpense";
import { deleteExpense } from "../hook/expense/useDeleteExpense";
import { fetchExpenseById } from "../hook/expense/useExpenseById";
import { ExpenseByIdResponse } from "@/types/expense/expenseByIdResponse";

export const useExpenses = (params: FetchParams) => {
  return useQuery({
    queryKey: ['expenses', params],
    queryFn: ({ queryKey }: QueryFunctionContext) => {
      const [, params] = queryKey as [string, FetchParams];
      return fetchExpenses(params);
    },
  });
};

export const useExpenseById = (id: string | undefined) => {
  return useQuery<ExpenseByIdResponse, Error>({
    queryKey: ['expense', id],
    queryFn: () => fetchExpenseById(id),
    enabled: !!id,
  });
};

export const useAddExpense = () => {
  return useMutation({
    mutationFn: (data: { name: string; quantity: number; unitPrice: number; transactionDate: string; note?: string }) =>
      addExpense(data),
  });
};

export const useUpdateExpense = (id: string | undefined) => {
  return useMutation({
    mutationFn: (data: { name?: string; quantity?: number; unitPrice?: number; transactionDate?: string; note?: string }) =>
      updateExpense(data, id),
  });
};

export const useDeleteExpense = () => {
  return useMutation({
    mutationFn: (id: string) => deleteExpense(id),
  });
};
