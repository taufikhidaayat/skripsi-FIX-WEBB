export interface UserAddress {
    id: string;
    userId: string;
    label: string;
    recipientName: string;
    phone: string;
    address: string;
    latitude: number;
    longitude: number;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UserAddressInput {
    label: string;
    recipientName: string;
    phone: string;
    address: string;
    latitude: number;
    longitude: number;
    isDefault?: boolean;
}

export interface UserAddressResponse {
    status: string;
    message: string;
    data: UserAddress[];
}

export interface UserAddressSingleResponse {
    status: string;
    message: string;
    data: UserAddress;
}
