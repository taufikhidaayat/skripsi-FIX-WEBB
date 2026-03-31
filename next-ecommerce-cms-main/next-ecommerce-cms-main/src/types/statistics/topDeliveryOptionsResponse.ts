import { TopDeliveryOptions } from "./topDeliveryOptions";

export interface TopDeliveryOptionsResponse {
    status: string;
    message: string;
    data: {
        topDeliveryOptions: TopDeliveryOptions[];
    };
}
