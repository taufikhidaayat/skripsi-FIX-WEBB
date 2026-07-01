export interface DistributorPaymentsSummaryResponse {
    status: string;
    message: string;
    data: {
        distributorSummary: {
            scope: "day" | "month" | "year" | "all";
            startDate: string | null;
            endDate: string | null;
            totalAmount: number;
            totalTransactions: number;
        };
    };
}
