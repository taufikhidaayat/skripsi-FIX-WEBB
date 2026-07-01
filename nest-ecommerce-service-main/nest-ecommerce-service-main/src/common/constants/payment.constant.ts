export const PAYMENT_MESSAGE = {
  SUCCESS: {
    CREATE: 'Payment created successfully',
    UPDATE: 'Payment updated successfully',
  },
  FAILURE: {
    CREATE: 'Failed to create payment',
    UPDATE: 'Error updating payment',
    NOT_FOUND: 'Payment not found',
    ALREADY_SUBMITTED:
      'Payment proof has already been submitted and is awaiting verification',
    ALREADY_PAID: 'This order has already been paid',
  },
};
