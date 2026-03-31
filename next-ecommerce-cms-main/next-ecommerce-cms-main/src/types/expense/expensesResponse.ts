import { Expense } from "./expense";
import { MetaData } from "../metadata";

export interface ExpensesResponse {
    status: string;
    message: string;
    data: {
        data: Expense[];
        meta: MetaData;
        summary: {
            totalExpense: number;
        };
    };
}
