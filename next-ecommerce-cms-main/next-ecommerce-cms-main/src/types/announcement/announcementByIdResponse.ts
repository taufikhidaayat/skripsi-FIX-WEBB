import { Announcement } from "./announcement";

export interface AnnouncementByIdResponse {
    status: string;
    message: string;
    data: Announcement;
}
