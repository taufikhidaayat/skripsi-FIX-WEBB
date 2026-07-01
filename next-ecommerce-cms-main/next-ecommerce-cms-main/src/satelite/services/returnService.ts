import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchReturns } from "../hook/return/useReturns";
import { addReturn } from "../hook/return/useAddReturn";
import { updateReturn } from "../hook/return/useUpdateReturn";
import { markReplaced } from "../hook/return/useMarkReplaced";
import { fetchReturnSummary } from "../hook/return/useReturnSummary";
import { ReturnQuery, ReturnsResponse, ReturnSummaryResponse } from "@/types/return/return";

export const useReturns = (params: ReturnQuery) => {
    return useQuery<ReturnsResponse, Error>({
        queryKey: ["returns", params],
        queryFn: () => fetchReturns(params),
    });
};

export const useAddReturn = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (formData: FormData) => addReturn(formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["returns"] });
            queryClient.invalidateQueries({ queryKey: ["return-summary"] });
        },
    });
};

export const useUpdateReturn = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
            updateReturn(id, formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["returns"] });
            queryClient.invalidateQueries({ queryKey: ["return-summary"] });
        },
    });
};

export const useMarkReplaced = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, replacementNotes }: { id: string; replacementNotes?: string }) =>
            markReplaced(id, { replacementNotes }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["returns"] });
            queryClient.invalidateQueries({ queryKey: ["return-summary"] });
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["product"] });
            queryClient.invalidateQueries({ queryKey: ["product-by-code"] });
        },
    });
};

export const useReturnSummary = (year: string, month?: string, date?: string) => {
    return useQuery<ReturnSummaryResponse, Error>({
        queryKey: ["return-summary", year, month, date],
        queryFn: () => fetchReturnSummary(year, month, date),
    });
};
