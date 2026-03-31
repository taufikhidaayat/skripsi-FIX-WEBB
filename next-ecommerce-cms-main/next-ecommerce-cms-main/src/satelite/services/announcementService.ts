import { FetchParams } from "@/types/fetchParams";
import { fetchAnnouncements } from "../hook/announcement/useAnnouncements";
import { QueryFunctionContext, useMutation, useQuery } from "@tanstack/react-query";
import { addAnnouncement } from "../hook/announcement/useAddAnnouncement";
import { updateAnnouncement } from "../hook/announcement/useUpdateAnnouncement";
import { deleteAnnouncement } from "../hook/announcement/useDeleteAnnouncement";
import { fetchAnnouncementById } from "../hook/announcement/useAnnouncementById";
import { AnnouncementByIdResponse } from "@/types/announcement/announcementByIdResponse";

export const useAnnouncements = (params: FetchParams) => {
  return useQuery({
    queryKey: ['announcements', params],
    queryFn: ({ queryKey }: QueryFunctionContext) => {
      const [, params] = queryKey as [string, FetchParams];
      return fetchAnnouncements(params);
    },
  });
};

export const useAnnouncementById = (id: string | undefined) => {
  return useQuery<AnnouncementByIdResponse, Error>({
    queryKey: ['announcement', id],
    queryFn: () => fetchAnnouncementById(id),
    enabled: !!id,
  });
};

export const useAddAnnouncement = () => {
  return useMutation({
    mutationFn: (data: { title: string; content: string; isActive?: boolean; startDate?: string; endDate?: string }) =>
      addAnnouncement(data),
  });
};

export const useUpdateAnnouncement = (id: string | undefined) => {
  return useMutation({
    mutationFn: (data: { title?: string; content?: string; isActive?: boolean; startDate?: string; endDate?: string }) =>
      updateAnnouncement(data, id),
  });
};

export const useUpdateAnnouncementStatus = () => {
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateAnnouncement({ isActive }, id),
  });
};

export const useDeleteAnnouncement = () => {
  return useMutation({
    mutationFn: (id: string) => deleteAnnouncement(id),
  });
};
