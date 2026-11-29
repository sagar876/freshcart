import type { Order } from '@/domain/models'

export type OrderDisplayStatus = 'cancelled' | 'awaiting_payment' | 'scheduled' | 'out_for_delivery' | 'delivered'

/** What the customer should be told about an order right now, from its status and delivery time. */
export function orderDisplayStatus(order: Order, now: Date = new Date()): OrderDisplayStatus {
  if (order.status === 'cancelled') return 'cancelled'
  if (order.status === 'pending_payment') return 'awaiting_payment'
  const t = now.getTime()
  if (t >= Date.parse(order.slot.end)) return 'delivered'
  if (t >= Date.parse(order.slot.start)) return 'out_for_delivery'
  return 'scheduled'
}

export const ORDER_STATUS_LABEL: Record<OrderDisplayStatus, string> = {
  cancelled: 'Cancelled',
  awaiting_payment: 'Awaiting payment',
  scheduled: 'Scheduled',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
}
