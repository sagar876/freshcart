import { useEffect } from 'react'
import { applyPreferences, usePreferencesStore } from './preferences-store'

/** Keeps <html> in step with the saved preferences and, for "System", with the device setting. */
export function useApplyPreferences() {
  const theme = usePreferencesStore((s) => s.theme)
  const direction = usePreferencesStore((s) => s.direction)

  useEffect(() => {
    applyPreferences(theme, direction)
    if (theme !== 'system') return undefined
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyPreferences(theme, direction)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [theme, direction])

  return direction
}
