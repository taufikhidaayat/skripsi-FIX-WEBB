import { apiClient } from "@/lib/client/axios-client";

export const deleteAnnouncement = async (id: string) => {
  const response = await apiClient.delete(`/announcements/${id}`);
  return response.data;
};
