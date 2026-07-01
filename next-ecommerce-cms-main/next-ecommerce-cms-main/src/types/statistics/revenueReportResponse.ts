export interface RevenueReportResponse {
    status: string;
    message: string;
    data: {
        revenue: {
            scope: "day" | "month" | "year";
            startDate: string;
            endDate: string;
            totalRevenue: number;
            totalOrders: number;
        };
    };
}
