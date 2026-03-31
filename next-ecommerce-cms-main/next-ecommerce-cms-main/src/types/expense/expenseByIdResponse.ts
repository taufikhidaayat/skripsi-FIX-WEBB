import { Expense } from "./expense";

export interface ExpenseByIdResponse {
    status: string;
    message: string;
    data: Expense;
}
