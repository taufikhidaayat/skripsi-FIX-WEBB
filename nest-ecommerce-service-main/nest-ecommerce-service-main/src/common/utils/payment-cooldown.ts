export function getPaymentMethodCooldownSeconds(
  updatedAt: Date | null | undefined,
  currentCount: number,
  maxCount = 3,
  cooldownMs = 5 * 60 * 1000,
): number {
  if (!updatedAt || currentCount >= maxCount) return 0;

  const now = Date.now();
  const updated = updatedAt.getTime();
  const remainingMs = cooldownMs - (now - updated);

  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}
