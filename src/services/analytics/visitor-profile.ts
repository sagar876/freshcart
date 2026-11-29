/**
 * First-party visitor facts for retention analysis (no identity, no PII):
 * when this browser was first seen and how many orders it has placed.
 * Only read/written once analytics consent is granted.
 */
const KEY = 'freshcart.analytics-profile'

interface VisitorProfile {
  firstSeen: string
  orders: number
}

function read(): VisitorProfile | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as VisitorProfile) : null
  } catch {
    return null
  }
}

export function touchVisitorProfile(now = new Date()): VisitorProfile {
  const existing = read()
  const profile = existing ?? { firstSeen: now.toISOString(), orders: 0 }
  if (!existing) localStorage.setItem(KEY, JSON.stringify(profile))
  return profile
}

export function recordOrderInProfile(): VisitorProfile {
  const profile = touchVisitorProfile()
  const next = { ...profile, orders: profile.orders + 1 }
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}

/** GA4 user properties derived from the profile. */
export function visitorProperties(profile: VisitorProfile, signedIn: boolean, now = new Date()): Record<string, string> {
  const firstDay = profile.firstSeen.slice(0, 10)
  return {
    visitor_type: firstDay < now.toISOString().slice(0, 10) ? 'returning' : 'new',
    customer_type: signedIn ? 'returning' : 'guest',
    orders_placed: profile.orders === 0 ? '0' : profile.orders === 1 ? '1' : '2+',
  }
}
