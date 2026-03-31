import { Distributor } from "./distributor";

export interface DistributorByIdResponse {
    status: string;
    message: string;
    data: Distributor;
}
