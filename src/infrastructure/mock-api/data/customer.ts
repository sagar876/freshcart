import type { Address, Customer, PaymentMethod } from '@/domain/models'

/** The returning demo customer (demo sign-in, no password). */
export const DEMO_CUSTOMER: Customer = {
  id: 'cus-sara',
  name: 'Sara Al Mansoori',
  email: 'sara.almansoori@example.com',
  phone: '+971 50 123 4567',
}

/** The demo shopper's saved addresses (Dubai). "Hatta" is outside the delivery zone on purpose. */
export const ADDRESS_SEEDS: readonly Address[] = [
  {
    id: 'addr-home',
    label: 'Home',
    recipientName: 'Sara Al Mansoori',
    phone: '+971 50 123 4567',
    building: 'Lake View Tower, Apt 1204',
    street: 'Cluster Y',
    area: 'Jumeirah Lake Towers',
    city: 'Dubai',
    landmark: 'Opposite the metro station',
    isDefault: true,
    deliverable: true,
  },
  {
    id: 'addr-work',
    label: 'Work',
    recipientName: 'Sara Al Mansoori',
    phone: '+971 50 123 4567',
    building: 'Gate Village 3, Level 2',
    street: 'Al Mustaqbal Street',
    area: 'DIFC',
    city: 'Dubai',
    isDefault: false,
    deliverable: true,
  },
  {
    id: 'addr-parents',
    label: 'Parents',
    recipientName: 'Fatima Al Mansoori',
    phone: '+971 55 987 6543',
    building: 'Villa 17',
    street: '12B Street',
    area: 'Al Barsha 2',
    city: 'Dubai',
    isDefault: false,
    deliverable: true,
  },
  {
    id: 'addr-farm',
    label: 'Farm house',
    recipientName: 'Sara Al Mansoori',
    phone: '+971 50 123 4567',
    building: 'Farm 4',
    street: 'Hatta Road',
    area: 'Hatta',
    city: 'Dubai',
    isDefault: false,
    deliverable: false,
  },
]

/**
 * Saved payment methods. Outcomes are deterministic:
 * - Visa •• 4242, Apple Pay, Cash on delivery → succeed
 * - Mastercard •• 0002 → declined (insufficient funds)
 * - Amex •• 0069 → declined (expired card)
 */
export const PAYMENT_METHOD_SEEDS: readonly PaymentMethod[] = [
  { id: 'pm-visa-4242', type: 'card', label: 'Visa', brand: 'visa', last4: '4242', expiry: '08/29', isDefault: true },
  { id: 'pm-mc-0002', type: 'card', label: 'Mastercard', brand: 'mastercard', last4: '0002', expiry: '11/28', isDefault: false },
  { id: 'pm-amex-0069', type: 'card', label: 'American Express', brand: 'amex', last4: '0069', expiry: '03/26', isDefault: false },
  { id: 'pm-apple-pay', type: 'apple_pay', label: 'Apple Pay', isDefault: false },
  { id: 'pm-cod', type: 'cash_on_delivery', label: 'Cash on delivery', isDefault: false },
]

export const DECLINING_METHODS: Readonly<Record<string, 'insufficient_funds' | 'expired_card'>> = {
  'pm-mc-0002': 'insufficient_funds',
  'pm-amex-0069': 'expired_card',
}
