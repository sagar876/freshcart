import { useId } from 'react'
import { NativeSelect } from '@/components/ui/native-select'
import { usePreferencesStore, type Direction, type ThemePreference } from './preferences-store'

/** Theme (System / Light / Dark) and layout direction (LTR / RTL), saved in this browser. */
export function DisplayPreferences() {
  const theme = usePreferencesStore((s) => s.theme)
  const direction = usePreferencesStore((s) => s.direction)
  const setTheme = usePreferencesStore((s) => s.setTheme)
  const setDirection = usePreferencesStore((s) => s.setDirection)
  const themeId = useId()
  const dirId = useId()

  return (
    <div role="group" aria-label="Display" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
      <div className="flex items-center gap-2">
        <label htmlFor={themeId} className="text-label text-fg-secondary">
          Theme
        </label>
        <div className="w-36">
          <NativeSelect id={themeId} value={theme} onChange={(e) => setTheme(e.target.value as ThemePreference)}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </NativeSelect>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor={dirId} className="text-label text-fg-secondary">
          Layout
        </label>
        <div className="w-44">
          <NativeSelect id={dirId} value={direction} onChange={(e) => setDirection(e.target.value as Direction)}>
            <option value="ltr">Left to right</option>
            <option value="rtl">Right to left</option>
          </NativeSelect>
        </div>
      </div>
    </div>
  )
}
