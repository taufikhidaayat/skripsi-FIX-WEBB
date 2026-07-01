import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    dismissReviewReports,
    fetchAllReviewReports,
    fetchReviewReportsByProduct,
    setReviewVisibility,
} from "../hook/reviewReport/useReviewReports";
import { ReviewReportsResponse } from "@/types/reviewReport/reviewReport";

export const useAllReviewReports = () => {
    return useQuery<ReviewReportsResponse, Error>({
        queryKey: ["review-reports", "all"],
        queryFn: () => fetchAllReviewReports(),
    });
};

export const useReviewReportsByProduct = (productId: string | undefined) => {
    return useQuery<ReviewReportsResponse, Error>({
        queryKey: ["review-reports", productId],
        queryFn: () => fetchReviewReportsByProduct(productId as string),
        enabled: !!productId,
    });
};

export const useSetReviewVisibility = (productId?: string) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ reviewId, isHidden }: { reviewId: string; isHidden: boolean }) =>
            setReviewVisibility(reviewId, isHidden),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["review-reports"] });
            if (productId) {
                queryClient.invalidateQueries({ queryKey: ["product", productId] });
            }
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });
};

export const useDismissReviewReports = (_productId?: string) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (reviewId: string) => dismissReviewReports(reviewId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["review-reports"] });
        },
    });
};
