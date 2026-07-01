import { apiClient } from "@/lib/client/axios-client";
import { ReviewReportsResponse } from "@/types/reviewReport/reviewReport";

export const fetchAllReviewReports = async (): Promise<ReviewReportsResponse> => {
    const response = await apiClient.get<ReviewReportsResponse>(`/review-reports`);
    return response.data;
};

export const fetchReviewReportsByProduct = async (
    productId: string,
): Promise<ReviewReportsResponse> => {
    const response = await apiClient.get<ReviewReportsResponse>(
        `/review-reports/product/${productId}`,
    );
    return response.data;
};

export const setReviewVisibility = async (
    reviewId: string,
    isHidden: boolean,
) => {
    const response = await apiClient.patch(
        `/review-reports/review/${reviewId}/visibility`,
        { isHidden },
    );
    return response.data;
};

export const dismissReviewReports = async (reviewId: string) => {
    const response = await apiClient.delete(
        `/review-reports/review/${reviewId}`,
    );
    return response.data;
};
