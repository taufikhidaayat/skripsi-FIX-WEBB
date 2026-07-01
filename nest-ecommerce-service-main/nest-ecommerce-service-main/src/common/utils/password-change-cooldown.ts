export const PASSWORD_CHANGE_MAX = 3; // lifetime limit per account (never resets)
export const PASSWORD_CHANGE_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes between two consecutive changes

/**
 * Remaining seconds of the 30-minute cooldown that applies between two
 * consecutive password changes.
 *
 * Returns 0 when:
 * - no change has been made yet (`count <= 0`),
 * - the cooldown has already elapsed, or
 * - the lifetime limit has been reached (`count >= maxCount`) — at that point
 *   the lock is permanent, so there is nothing left to count down.
 *
 * @param lastChangeAt timestamp of the most recent password change
 * @param count        lifetime number of password changes already made
 */
export function getPasswordChangeWaitSeconds(
  lastChangeAt: Date | null | undefined,
  count: number,
  maxCount = PASSWORD_CHANGE_MAX,
  cooldownMs = PASSWORD_CHANGE_COOLDOWN_MS,
): number {
  if (!lastChangeAt || count <= 0 || count >= maxCount) return 0;

  const remainingMs = cooldownMs - (Date.now() - lastChangeAt.getTime());
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}
