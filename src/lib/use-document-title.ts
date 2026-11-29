import { useEffect } from 'react'
import { env } from '@/config/env'

/** Unique, descriptive page titles (WCAG 2.4.2), e.g. "Your cart · FreshCart". */
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${env.appName}` : env.appName
  }, [title])
}
