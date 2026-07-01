export const USER_MESSAGE = {
  SUCCESS: {
    RETRIEVE: 'Profile loaded successfully',
    CREATE: 'Account created successfully',
    UPDATE: 'Profile updated successfully',
    DELETE: 'Account deleted successfully',
    VERIFY: 'Email verified successfully',
    RESET_PASSWORD: 'Password has been reset successfully',
    CHANGE_PASSWORD: 'Password changed successfully',
    FORGOT_PASSWORD: 'Password reset link sent to your email',
    VERIFY_TOKEN: 'Reset token is valid',
  },
  FAILURE: {
    RETRIEVE: 'Unable to load profile',
    CREATE: 'Could not create account',
    UPDATE: 'Could not update profile',
    DELETE: 'Could not delete account',
    VERIFY: 'Email verification failed',
    RESET_PASSWORD: 'Could not reset password',
    CHANGE_PASSWORD: 'Could not change password',
    FORGOT_PASSWORD: 'Could not process forgot password request',
    VERIFY_TOKEN: 'Invalid or expired reset token',
  },
};
