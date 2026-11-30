import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemePreference = 'system' | 'light' | 'dark'
export type Direction = 'ltr' | 'rtl'

interface PreferencesState {
  theme: ThemePreference
  direction: Direction
  setTheme: (theme: ThemePreference) => void
  setDirection: (direction: Direction) => void
}

/** Display preferences, saved in this browser. index.html applies them before first paint. */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'system',
      direction: 'ltr',
      setTheme: (theme) => set({ theme }),
      setDirection: (direction) => set({ direction }),
    }),
    { name: 'freshcart.preferences', version: 1 },
  ),
)

const THEME_COLOR = { light: '#ffffff', dark: '#1e1d1a' } as const

/** Sets data-theme (resolving "system"), dir and the browser UI colour on <html>. */
export function applyPreferences(theme: ThemePreference, direction: Direction) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  root.dir = direction
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[dark ? 'dark' : 'light'])
}
