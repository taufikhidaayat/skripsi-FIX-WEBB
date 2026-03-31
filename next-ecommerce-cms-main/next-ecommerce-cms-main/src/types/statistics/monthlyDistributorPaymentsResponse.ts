import { MonthlyDistributorPayments } from "./monthlyDistributorPayments";

export interface MonthlyDistributorPaymentsResponse {
    status: string;
    message: string;
    data: {
        monthlyDistributorPayments: MonthlyDistributorPayments[];
    };
}
