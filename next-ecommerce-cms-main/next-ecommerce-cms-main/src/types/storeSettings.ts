export interface StoreSettings {
    id?: string;
    storeName?: string;
    storeAddress?: string;
    storeLatitude?: number | null;
    storeLongitude?: number | null;
    maxDeliveryRadius?: number;
    minPurchaseDelivery?: number;
    firstPurchaseDiscountEnabled?: boolean;
    firstPurchaseDiscountPercent?: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface StoreSettingsResponse {
    status: string;
    message: string;
    data: StoreSettings;
}
