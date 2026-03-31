import { apiClient } from "@/lib/client/axios-client";
import { AnnouncementsResponse } from "@/types/announcement/announcementsResponse";
import { FetchParams } from "@/types/fetchParams";
import { buildQueryString } from "@/utils/buildQueryString";

export const fetchAnnouncements = async (params: FetchParams): Promise<AnnouncementsResponse> => {
    const queryString = buildQueryString(params || {});
    const response = await apiClient.get<AnnouncementsResponse>(
        `/announcements?${queryString}`
    );
    return response.data;
};
