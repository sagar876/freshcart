import { CustomerSchema } from '@/domain/models'
import { apiRequest } from '@/services/api/client'

/** Demo sign-in: returns the returning demo customer. No credentials are involved. */
export function demoSignIn() {
  return apiRequest('/auth/demo-sign-in', { method: 'POST', schema: CustomerSchema })
}
