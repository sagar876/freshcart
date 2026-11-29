/**
 * FreshCart analytics event catalogue. Every event is typed, and params are
 * restricted to non-personal data: product facts, quantities, AED amounts,
 * step names, enums. Never names, emails, phones, addresses or card data.
 */
export interface AnalyticsItem {
  item_id: string
  item_name: string
  item_brand: string
  item_category: string
  /** Unit price in AED (decimal), as GA4 expects. */
  price: number
  quantity: number
  discount?: number
  index?: number
}

type Ecommerce = { currency: 'AED'; value: number; items: AnalyticsItem[] }

export interface AnalyticsEventMap {
  // Product listing
  product_list_viewed: { item_list_id: string; item_list_name: string; items: AnalyticsItem[] }
  product_viewed: { item_list_id: string; items: AnalyticsItem[] }
  product_added_to_cart: Ecommerce & { source: 'listing' }
  product_quantity_updated: Ecommerce & { source: 'listing'; quantity_delta: number; new_quantity: number }
  // Cart
  cart_viewed: Ecommerce & { item_count: number; has_unavailable_items: boolean }
  cart_item_removed: Ecommerce & { source: 'cart' }
  cart_quantity_updated: Ecommerce & { source: 'cart'; quantity_delta: number; new_quantity: number }
  begin_checkout: Ecommerce
  // Checkout
  checkout_step_viewed: { step_name: string; step_number: number }
  delivery_details_completed: Ecommerce & { customer_type: CustomerType; address_choice: 'saved' | 'new'; saved_new_address: boolean }
  delivery_slot_selected: Ecommerce & { shipping_tier: 'express' | 'scheduled'; days_ahead: number; slot_start_hour: number }
  delivery_slot_unavailable: { reason: 'taken_on_select' | 'taken_before_continue' | 'previous_choice_gone'; days_ahead: number }
  /** The payment step was reached (GA4 add_payment_info). */
  payment_step_reached: Ecommerce
  /** The shopper pressed Pay / Place order (an attempt, not a success). */
  payment_started: Ecommerce & { payment_type: PaymentType; attempt: number }
  /** A form submit was blocked by validation. `fields` lists field keys (never values). */
  form_validation_failed: { form: 'delivery_details' | 'card'; error_count: number; fields: string }
  payment_failed: Ecommerce & { payment_type: PaymentType; failure_reason: string; attempt: number }
  payment_retried: { payment_type: PaymentType; attempt: number; previous_failure: string }
  purchase_completed: Ecommerce & {
    transaction_id: string
    shipping: number
    tax: number
    payment_type: PaymentType
    shipping_tier: 'express' | 'scheduled'
    customer_type: CustomerType
    attempt: number
    /** Seconds from begin_checkout to the confirmed order. */
    checkout_duration_sec?: number
  }
}

export type AnalyticsEventName = keyof AnalyticsEventMap
export type CustomerType = 'guest' | 'returning'
export type PaymentType = 'saved_card' | 'new_card' | 'apple_pay' | 'cash_on_delivery'

/**
 * GA4 names. Ecommerce events use GA4's recommended names so standard
 * ecommerce and funnel reports work. `purchase` is only emitted when
 * `emitPurchase` is on (staging/development properties and real production);
 * the public prototype keeps `purchase_completed` so demo orders never show
 * up as revenue in a production property.
 */
export function ga4EventName(name: AnalyticsEventName, params: Record<string, unknown>, emitPurchase: boolean): string {
  switch (name) {
    case 'product_list_viewed':
      return 'view_item_list'
    case 'product_added_to_cart':
      return 'add_to_cart'
    case 'product_quantity_updated':
    case 'cart_quantity_updated':
      return Number(params['quantity_delta']) > 0 ? 'add_to_cart' : 'remove_from_cart'
    case 'cart_item_removed':
      return 'remove_from_cart'
    case 'cart_viewed':
      return 'view_cart'
    case 'begin_checkout':
      return 'begin_checkout'
    case 'delivery_details_completed':
      return 'add_shipping_info'
    case 'delivery_slot_selected':
      return 'select_delivery_slot'
    case 'payment_step_reached':
      return 'add_payment_info'
    case 'purchase_completed':
      return emitPurchase ? 'purchase' : 'purchase_completed'
    default:
      return name
  }
}
