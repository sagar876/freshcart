import { Outlet, ScrollRestoration } from 'react-router'
import { AnalyticsBridge } from '@/app/providers/analytics-bridge'
import { RouteFocus } from './route-focus'

/** Outermost layout: skip link, the active layout (shop or checkout) and scroll restoration. */
export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:inline-flex focus:min-h-touch focus:items-center focus:rounded-md focus:bg-surface focus:px-4 focus:text-label focus:shadow-overlay"
      >
        Skip to main content
      </a>
      <Outlet />
      <ScrollRestoration />
      <RouteFocus />
      <AnalyticsBridge />
    </div>
  )
}
