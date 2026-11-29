import type { CategoryId } from '@/domain/models'

/** Display order and names; images reuse a representative product photo. */
export const CATEGORY_SEEDS: readonly { id: CategoryId; name: string; imageKey: string }[] = [
  { id: 'fruits', name: 'Fruits', imageKey: 'bananas' },
  { id: 'vegetables', name: 'Vegetables', imageKey: 'tomatoes' },
  { id: 'dairy-eggs', name: 'Dairy & Eggs', imageKey: 'eggs' },
  { id: 'bakery', name: 'Bakery', imageKey: 'croissants' },
  { id: 'snacks', name: 'Snacks', imageKey: 'nuts' },
  { id: 'beverages', name: 'Beverages', imageKey: 'oj' },
  { id: 'staples', name: 'Staples', imageKey: 'rice' },
  { id: 'personal-care', name: 'Personal Care', imageKey: 'shampoo' },
  { id: 'household', name: 'Household', imageKey: 'papertowels' },
]
