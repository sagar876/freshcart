/** Small stable string hash (FNV-1a, base 36) — for idempotency keys, not security. */
export function stableHash(value: string): string {
  let h = 2166136261
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619)
  return (h >>> 0).toString(36)
}
