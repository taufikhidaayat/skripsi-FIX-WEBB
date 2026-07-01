const PAYMENT_STATUS_LABELS: Record<string, string> = {
    UNPAID: "Belum Bayar",
    PENDING: "Menunggu Verifikasi",
    CONFIRMED: "Terkonfirmasi",
    FAILED: "Gagal",
    CANCELLED: "Dibatalkan",
    REJECTED: "Ditolak",
};

/**
 * Mengubah nilai enum status pembayaran (mis. "CONFIRMED") menjadi label
 * berbahasa Indonesia (mis. "Terkonfirmasi"). Mengembalikan nilai asli jika
 * tidak dikenal, atau fallback bila kosong.
 */
export const formatPaymentStatus = (
    status?: string | null,
    fallback = "Unknown",
): string => (status && PAYMENT_STATUS_LABELS[status]) || status || fallback;
