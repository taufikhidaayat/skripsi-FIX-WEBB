import { apiClient } from "@/lib/client/axios-client";

export const updateAnnouncement = async (
  data: { title?: string; content?: string; isActive?: boolean; startDate?: string; endDate?: string },
  id: string | undefined
) => {
  const response = await apiClient.put(
    `/announcements/${id}`,
    data
  );
  return response.data;
};
