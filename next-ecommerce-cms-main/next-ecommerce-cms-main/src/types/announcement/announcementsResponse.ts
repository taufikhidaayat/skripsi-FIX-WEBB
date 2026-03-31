import { Announcement } from "./announcement";
import { MetaData } from "../metadata";

export interface AnnouncementsResponse {
    status: string;
    message: string;
    data: {
        data: Announcement[];
        meta: MetaData;
    };
}
