const PAYMENT_METHOD_LABELS: Record<string, string> = {
    BANK_TRANSFER: "Transfer Bank",
    QRIS: "QRIS",
    POS: "POS",
};

/**
 * Mengubah nilai enum metode pembayaran (mis. "BANK_TRANSFER") menjadi label
 * yang mudah dibaca (mis. "Transfer Bank"). Mengembalikan nilai asli jika
 * tidak dikenal, atau fallback bila kosong.
 */
export const formatPaymentMethod = (
    method?: string | null,
    fallback = "Unknown",
): string => (method && PAYMENT_METHOD_LABELS[method]) || method || fallback;
