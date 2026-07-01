import { OrderStatus } from "@/enum/orderStatus";
import { PaymentMethod } from "@/enum/paymentMethod";
import { PaymentStatus } from "@/enum/paymentStatus";

export interface Order {
    id?: string;
    userId?: string;
    orderId?: string;
    orderStatus: OrderStatus;
    paymentStatus?: PaymentStatus;
    paymentMethod?: PaymentMethod;
    totalPrice?: string;
    orderType?: string;
    deliveryAddress?: string;
    deliveryPhone?: string;
    deliveryNotes?: string;
    deliveryLatitude?: number | null;
    deliveryLongitude?: number | null;
    deliveryDistance?: number | null;
    deliveryProofUrl?: string;
    deliveredAt?: string;
    firstPurchaseDiscount?: boolean;
    discountPercent?: number;
    discountAmount?: number;
    uniqueCode?: number;
    createdAt?: string;
    updatedAt?: string;
    user?: {
        name?: string;
    }
}
