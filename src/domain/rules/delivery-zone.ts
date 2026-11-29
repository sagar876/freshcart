/** Where FreshCart delivers. The address form only offers these areas, and the server re-checks. */
export const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'] as const
export type Emirate = (typeof EMIRATES)[number]

export const DELIVERY_EMIRATE: Emirate = 'Dubai'

export const DELIVERY_AREAS = [
  'Al Barsha 1',
  'Al Barsha 2',
  'Al Furjan',
  'Al Qusais',
  'Al Safa',
  'Al Sufouh',
  'Al Warqa',
  'Arabian Ranches',
  'Business Bay',
  'Deira',
  'DIFC',
  'Discovery Gardens',
  'Downtown Dubai',
  'Dubai Hills Estate',
  'Dubai Marina',
  'Dubai Silicon Oasis',
  'Jumeirah 1',
  'Jumeirah 2',
  'Jumeirah 3',
  'Jumeirah Lake Towers',
  'Jumeirah Village Circle',
  'Karama',
  'Mirdif',
  'Motor City',
  'Palm Jumeirah',
  'Sports City',
  'The Greens',
  'Umm Suqeim',
] as const
export type DeliveryArea = (typeof DELIVERY_AREAS)[number]

export function isDeliverable(emirate: string, area: string): boolean {
  return emirate === DELIVERY_EMIRATE && (DELIVERY_AREAS as readonly string[]).includes(area)
}
