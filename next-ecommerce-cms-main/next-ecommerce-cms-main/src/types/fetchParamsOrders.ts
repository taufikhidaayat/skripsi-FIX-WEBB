import { OrderStatus } from "@/enum/orderStatus";
import { FetchParams } from "./fetchParams";
import { PaymentStatus } from "@/enum/paymentStatus";
import { PaymentMethod } from "@/enum/paymentMethod";
import { OrderSource } from "@/enum/orderSource";
import { OrderType } from "@/enum/orderType";

export interface FetchParamsOrders extends FetchParams {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    paymentMethod?: PaymentMethod;
    orderSource?: OrderSource;
    filterOrderType?: OrderType | "";
}