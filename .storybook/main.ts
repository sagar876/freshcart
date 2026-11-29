import type { StorybookConfig } from '@storybook/react-vite'

// The Vite builder reuses vite.config.ts, so the `@/` alias and the Tailwind
// plugin work in stories exactly as they do in the app.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs', 'storybook-addon-pseudo-states'],
  framework: '@storybook/react-vite',
  // Serves product images and the mock API's service worker.
  staticDirs: ['../public'],
}

export default config
