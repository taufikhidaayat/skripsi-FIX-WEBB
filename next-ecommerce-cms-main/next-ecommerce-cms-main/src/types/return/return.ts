export type Return = {
    id: string;
    orderItemId: string;
    quantity: number;
    reason: string;
    photoUrl: string;
    refundAmount: number | string;
    adminNotes: string | null;
    resolution: "REPLACEMENT" | "REFUND" | null;
    replacedFromDistributor: boolean;
    replacedAt: string | null;
    replacementNotes: string | null;
    replacedBy: string | null;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    orderItem?: {
        id: string;
        quantity: number;
        productName: string | null;
        productImageUrl: string | null;
        priceAtOrder: number | string | null;
        order?: {
            id: string;
            orderId: string;
            userId: string;
            user?: {
                name: string;
                email: string;
                phone?: string;
            };
        };
        product?: {
            id: string;
            name: string;
            code: string | null;
            imageUrl: string | null;
        };
    };
};

export type ReturnsResponse = {
    status: string;
    message: string;
    data: {
        data: Return[];
        meta: {
            page: number;
            limit: number;
            totalItems: number;
            totalPages: number;
        };
    };
};

export type ReturnSummary = {
    totalReturns: number;
    totalQuantity: number;
    totalLoss: number;
    totalRecovered: number;
    netLoss: number;
    pendingReplacement: number;
};

export type ReturnSummaryResponse = {
    status: string;
    message: string;
    data: ReturnSummary;
};

export type ReturnQuery = {
    page?: number;
    limit?: number;
    search?: string;
    replaced?: "all" | "true" | "false";
    sortField?: string;
    sortOrder?: "asc" | "desc";
};
