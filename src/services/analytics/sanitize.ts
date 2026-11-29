/**
 * Last line of defence against sending personal data. Only known parameter
 * names pass, and any string that looks like an email, phone number or card
 * number is dropped even if it arrives under an allowed name.
 */
const ALLOWED_PARAMS = new Set([
  'item_list_id', 'item_list_name', 'items', 'currency', 'value', 'source', 'quantity_delta', 'new_quantity',
  'item_count', 'has_unavailable_items', 'step_name', 'step_number', 'customer_type', 'address_choice',
  'saved_new_address', 'shipping_tier', 'days_ahead', 'slot_start_hour', 'reason', 'payment_type', 'attempt',
  'failure_reason', 'previous_failure', 'transaction_id', 'shipping', 'tax', 'is_demo', 'app_env',
  'page_location', 'page_path', 'page_title', 'checkout_duration_sec', 'form', 'error_count', 'fields',
])
const ALLOWED_ITEM_PARAMS = new Set(['item_id', 'item_name', 'item_brand', 'item_category', 'price', 'quantity', 'discount', 'index'])

/** Identifiers we generate ourselves; checked against their own format instead of the phone pattern (order numbers look like phone digits). */
const ID_PARAMS: Record<string, RegExp> = {
  transaction_id: /^DEMO-FC-\d{4}-\d{4}$|^FC-\d{4}-\d{4}$/,
  item_id: /^[a-z]{3}-[a-z0-9-]+$/,
}

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/
const PHONE = /(\+?\d[\d\s-]{7,}\d)/
const CARD = /\b(?:\d[ -]?){12,19}\b/

export function looksPersonal(value: string): boolean {
  return EMAIL.test(value) || PHONE.test(value) || CARD.test(value)
}

function cleanValue(value: unknown, key?: string): unknown {
  const idPattern = key ? ID_PARAMS[key] : undefined
  if (idPattern) return typeof value === 'string' && idPattern.test(value) ? value : undefined
  if (typeof value === 'string') return looksPersonal(value) ? undefined : value.slice(0, 100)
  if (typeof value === 'number' || typeof value === 'boolean') return value
  return undefined
}

export function sanitizeParams(params: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(params)) {
    if (!ALLOWED_PARAMS.has(key)) continue
    if (key === 'items' && Array.isArray(value)) {
      out['items'] = value.slice(0, 200).map((item: Record<string, unknown>) =>
        Object.fromEntries(Object.entries(item).filter(([k]) => ALLOWED_ITEM_PARAMS.has(k)).map(([k, v]) => [k, cleanValue(v, k)]).filter(([, v]) => v !== undefined)),
      )
      continue
    }
    const cleaned = cleanValue(value, key)
    if (cleaned !== undefined) out[key] = cleaned
  }
  return out
}

/** URL without query string or hash, with ids replaced, e.g. /orders/:orderId. */
export function sanitizePath(pathname: string): string {
  return pathname.replace(/\/orders\/[^/]+/, '/orders/:orderId')
}
