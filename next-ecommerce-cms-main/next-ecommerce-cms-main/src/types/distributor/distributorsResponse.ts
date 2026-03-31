import { Distributor } from "./distributor";
import { MetaData } from "../metadata";

export interface DistributorsResponse {
    status: string;
    message: string;
    data: {
        data: Distributor[];
        meta: MetaData;
    };
}
