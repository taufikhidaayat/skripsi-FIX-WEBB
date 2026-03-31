export const STATUS_SUCCESS = 'T';
export const STATUS_FAILURE = 'F';

export const ERROR_CODE_DATA_NOT_FOUND = 'ECDNF';
export const ERROR_MESSAGE_DATA_NOT_FOUND = 'The requested data does not exist';
export const ERROR_MESSAGE_SAME_PASSWORD =
  'New password cannot be the same as the old password';
export const ERROR_MESSAGE_DATABASE_ERROR_OCCURRED =
  'A database error occurred';
export const ERROR_MESSAGE_VALIDATION_FAILED = 'Validation failed';
export const ERROR_MESSAGE_INVALID_CREDENTIALS = 'Invalid credentials';
export const ERROR_MESSAGE_FOREIGN_KEY_CONSTRAINT =
  'Foreign key constraint error';
export const ERROR_MESSAGE_VALIDATION_FAILED_ENUM =
  'The provided value does not match the expected enum type. Please ensure the value is one of the allowed enum values';

export const SUCCESS_MESSAGE_OPERATION_SUCCESSFUL = 'Operation successful';
export const FAILURE_MESSAGE_OPERATION_FAILED = 'An error occurred';

export const PRISMA_ERROR_CODE_UNIQUE_CONSTRAINT = 'P2002';
export const PRISMA_ERROR_CODE_FOREIGN_KEY_CONSTRAINT = 'P2003';
export const PRISMA_ERROR_CODE_INVALID_DATA_TYPE = 'P2023';
export const PRISMA_ERROR_CODE_RECORD_NOT_FOUND = 'P2025';

export const EMAIL_LOG_STATUS_SENT = 'SENT';
export const EMAIL_LOG_STATUS_FAILED = 'FAILED';

export const EMAIL_LOG_TYPE_VERIFICATION = 'VERIFICATION';
export const EMAIL_LOG_TYPE_FORGOT_PASSWORD = 'FORGOT_PASSWORD';
