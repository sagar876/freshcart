import type { Decorator, Preview } from '@storybook/react-vite'
import { QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { createQueryClient } from '../src/app/providers/query-client'
import { startMockApi } from '../src/infrastructure/mock-api/browser'
import { Announcer } from '../src/components/shared/announcer'
import { Toaster } from '../src/components/ui/toast'
import { TooltipProvider } from '../src/components/ui/tooltip'
import '../src/styles/globals.css'

/** Same app-level context components get at runtime (data, router links, tooltips, toasts). */
function AppContext({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <TooltipProvider delayDuration={300}>
          {children}
          <Toaster />
          <Announcer />
        </TooltipProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

const withAppContext: Decorator = (Story) => (
  <AppContext>
    <Story />
  </AppContext>
)

/** Stories talk to the same mock API as the app. */
let mockApi: Promise<void> | undefined

const preview: Preview = {
  decorators: [withAppContext],
  loaders: [
    async () => {
      mockApi ??= startMockApi()
      await mockApi
      return {}
    },
  ],
  parameters: {
    layout: 'centered',
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    backgrounds: {
      options: {
        canvas: { name: 'Canvas', value: '#f6f5f1' },
        surface: { name: 'Surface', value: '#ffffff' },
      },
    },
    // WCAG 2.1 AA checks run on every story; violations show as errors in the a11y panel.
    a11y: {
      test: 'error',
      options: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } },
    },
    viewport: {
      options: {
        phoneSmall: { name: 'Small phone · 320', styles: { width: '320px', height: '640px' }, type: 'mobile' },
        phone: { name: 'Phone · 375', styles: { width: '375px', height: '812px' }, type: 'mobile' },
        phoneLarge: { name: 'Large phone · 430', styles: { width: '430px', height: '932px' }, type: 'mobile' },
        tablet: { name: 'Tablet · 768', styles: { width: '768px', height: '1024px' }, type: 'tablet' },
        tabletLandscape: { name: 'Tablet landscape · 1024', styles: { width: '1024px', height: '768px' }, type: 'tablet' },
        laptop: { name: 'Laptop · 1280', styles: { width: '1280px', height: '800px' }, type: 'desktop' },
        desktop: { name: 'Large desktop · 1920', styles: { width: '1920px', height: '1080px' }, type: 'desktop' },
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: 'canvas' },
  },
}

export default preview
