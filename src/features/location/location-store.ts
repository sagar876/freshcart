import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface LocationState {
  /** Delivery address chosen in the header; null until the shopper picks one (the default is used). */
  selectedAddressId: string | null
  select: (addressId: string) => void
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      selectedAddressId: null,
      select: (addressId) => set({ selectedAddressId: addressId }),
    }),
    { name: 'freshcart.delivery-location', version: 2, migrate: () => ({ selectedAddressId: null }) },
  ),
)
