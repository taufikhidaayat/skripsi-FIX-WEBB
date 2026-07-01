export const ORDER_MESSAGE = {
  SUCCESS: {
    RETRIEVE: 'Successfully retrieved orders',
    CREATE: 'Order created successfully',
    UPDATE: 'Order updated successfully',
    CANCEL: 'Order cancelled successfully',
    VALIDATE_DELIVERY: 'Delivery validation completed',
  },
  FAILURE: {
    RETRIEVE: 'Failed to retrieve orders',
    CREATE: 'Failed to create order',
    UPDATE: 'Error updating order',
    CANCEL: 'Failed to cancel order',
    VALIDATE_DELIVERY: 'Failed to validate delivery',
  },
  DELIVERY: {
    DISTANCE_EXCEEDED:
      'Lokasi melebihi radius maksimum pengiriman ({maxRadius} km)',
    MIN_PURCHASE_NOT_MET:
      'Total pembelian belum mencapai minimum untuk delivery (Rp {minPurchase})',
    MISSING_FIELDS:
      'Delivery memerlukan alamat, nomor telepon, dan koordinat lokasi',
    ELIGIBLE: 'Lokasi eligible untuk delivery',
  },
  STOCK: {
    INSUFFICIENT:
      'Stok produk "{productName}" tidak mencukupi (tersedia: {available}, diminta: {requested})',
    OUT_OF_STOCK: 'Produk "{productName}" sudah habis',
  },
};
