import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { Container } from './container'
import { AutoGrid, Inline, Stack } from './stack'

const meta = {
  title: 'Layout/Primitives',
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function Box({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-md border border-line-selected bg-surface-selected p-3 text-label text-fg-brand ${className}`}>{children}</div>
}

/** Fluid column with page padding (16 / 24 / 32px), capped at the 1128px content width. */
export const ContainerStory: Story = {
  name: 'Container',
  render: () => (
    <Container className="bg-surface py-6">
      <Box>Content column — resize the viewport</Box>
    </Container>
  ),
}

export const StackAndInline: Story = {
  name: 'Stack & Inline',
  render: () => (
    <Container className="py-6">
      <Stack gap={4}>
        <Box>Stack item</Box>
        <Box>Stack item</Box>
        <Inline gap={2}>
          {['Fruit', 'Vegetables', 'Dairy & eggs', 'Bakery', 'Snacks', 'Beverages', 'Household'].map((c) => (
            <Box key={c} className="rounded-full px-4 py-2">{c}</Box>
          ))}
        </Inline>
      </Stack>
    </Container>
  ),
}

/** Columns are added as space allows: 2 at 320px, up to 6–7 on large displays. */
export const ProductGrid: Story = {
  name: 'AutoGrid',
  render: () => (
    <Container className="py-6">
      <AutoGrid min="xs" gap={3}>
        {Array.from({ length: 12 }, (_, i) => (
          <Box key={i} className="aspect-[3/4]">Tile {i + 1}</Box>
        ))}
      </AutoGrid>
    </Container>
  ),
}
