export interface RevenueDetailOrder {
    orderId: string;
    date: string;
    customerName: string | null;
    paymentMethod: string;
    orderStatus: string;
    totalPrice: number;
}

export interface RevenueDetailResponse {
    status: string;
    message: string;
    data: {
        revenueDetail: {
            scope: "day" | "month" | "year" | "all";
            startDate: string | null;
            endDate: string | null;
            totalOrders: number;
            totalRevenue: number;
            orders: RevenueDetailOrder[];
        };
    };
}
