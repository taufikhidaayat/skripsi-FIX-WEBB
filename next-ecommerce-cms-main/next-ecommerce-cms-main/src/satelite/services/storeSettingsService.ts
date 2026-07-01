import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchStoreSettings, updateStoreSettings } from "../hook/store-settings/useStoreSettings";
import { StoreSettingsResponse } from "@/types/storeSettings";

export const useStoreSettings = () => {
    return useQuery<StoreSettingsResponse, Error>({
        queryKey: ['storeSettings'],
        queryFn: fetchStoreSettings,
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
};

export const useUpdateStoreSettings = () => {
    return useMutation({
        mutationFn: (data: Record<string, unknown>) => updateStoreSettings(data),
    });
};
