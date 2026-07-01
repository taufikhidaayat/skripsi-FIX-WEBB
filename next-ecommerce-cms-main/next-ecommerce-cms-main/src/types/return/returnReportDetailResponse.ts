export interface ReturnReportRow {
    orderId: string | null;
    date: string;
    productName: string | null;
    customerName: string | null;
    quantity: number;
    reason: string;
    refundAmount: number;
    resolution: "REPLACEMENT" | "REFUND" | null;
    replacedFromDistributor: boolean;
    adminNotes: string | null;
}

export interface ReturnReportDetailResponse {
    status: string;
    message: string;
    data: {
        returnReport: {
            startDate: string;
            endDate: string;
            totalReturns: number;
            totalQuantity: number;
            totalLoss: number;
            totalRecovered: number;
            netLoss: number;
            returns: ReturnReportRow[];
        };
    };
}
