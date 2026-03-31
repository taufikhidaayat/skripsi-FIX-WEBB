import { apiClient } from "@/lib/client/axios-client";
import { AnnouncementByIdResponse } from "@/types/announcement/announcementByIdResponse";

export const fetchAnnouncementById = async (id: string | undefined): Promise<AnnouncementByIdResponse> => {
    const response = await apiClient.get<AnnouncementByIdResponse>(
        `/announcements/${id}`
    );
    return response.data;
};
