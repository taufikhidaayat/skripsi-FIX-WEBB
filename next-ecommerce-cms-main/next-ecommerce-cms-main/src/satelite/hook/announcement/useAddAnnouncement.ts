import { apiClient } from "@/lib/client/axios-client";

export const addAnnouncement = async (
  data: { title: string; content: string; isActive?: boolean; startDate?: string; endDate?: string }
) => {
  const response = await apiClient.post(
    `/announcements`,
    data
  );
  return response.data;
};
