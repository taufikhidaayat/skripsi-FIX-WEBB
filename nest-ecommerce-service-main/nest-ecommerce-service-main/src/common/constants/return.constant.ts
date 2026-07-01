export const RETURN_MESSAGE = {
  SUCCESS: {
    RETRIEVE: 'Successfully retrieved returns',
    CREATE: 'Return recorded successfully',
    UPDATE: 'Return updated successfully',
    MARK_REPLACED: 'Return marked as replaced from distributor',
  },
  FAILURE: {
    RETRIEVE: 'Failed to retrieve returns',
    CREATE: 'Failed to record return',
    UPDATE: 'Failed to update return',
    MARK_REPLACED: 'Failed to mark return as replaced',
  },
  VALIDATION: {
    ORDER_NOT_ELIGIBLE:
      'Hanya order dengan status COMPLETED atau DELIVERED yang bisa diretur',
    EXCEEDS_AVAILABLE_QUANTITY:
      'Quantity retur ({requested}) melebihi sisa item yang bisa diretur ({available})',
    ALREADY_REPLACED:
      'Retur ini sudah ditandai sebagai sudah ditukar ke distributor',
    CANNOT_EDIT_REPLACED:
      'Retur yang sudah ditukar ke distributor tidak bisa diedit',
    PHOTO_REQUIRED: 'Foto bukti barang rusak wajib diupload',
  },
};
