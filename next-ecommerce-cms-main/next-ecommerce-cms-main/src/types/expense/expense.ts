export interface Expense {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    transactionDate: string;
    note?: string;
    createdAt?: string;
    updatedAt?: string;
    createdBy?: string;
    updatedBy?: string;
}
