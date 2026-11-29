import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'

/** Visual reference for the tokens in tokens.css (from the Figma variables). */
const meta = {
  title: 'Foundations',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-h1 text-fg-primary">{title}</h2>
      {children}
    </section>
  )
}

function Swatch({ token, note }: { token: string; note?: string }) {
  return (
    <li className="flex flex-col gap-2">
      <span className="h-14 rounded-md border border-line-subtle" style={{ background: `var(${token})` }} />
      <code className="text-caption break-all text-fg-primary">{token}</code>
      {note ? <span className="text-caption text-fg-muted">{note}</span> : null}
    </li>
  )
}

const semanticGroups: Record<string, string[]> = {
  Background: ['bg-canvas', 'surface-default', 'surface-subtle', 'surface-selected', 'surface-inverse', 'surface-overlay'],
  Text: ['text-primary', 'text-secondary', 'text-muted', 'text-brand', 'text-disabled', 'text-inverse'],
  Border: ['border-subtle', 'border-default', 'border-focus', 'border-selected'],
  Action: ['action-primary', 'action-primary-hover', 'action-primary-pressed', 'action-secondary', 'action-secondary-hover', 'action-disabled'],
  Status: [
    'status-success-bg', 'status-success-fg', 'status-warning-bg', 'status-warning-fg',
    'status-error-bg', 'status-error-fg', 'status-info-bg', 'status-info-fg',
  ],
  Accent: ['accent-highlight'],
}

export const SemanticColours: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {Object.entries(semanticGroups).map(([group, tokens]) => (
        <Section key={group} title={group}>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4">
            {tokens.map((t) => (
              <Swatch key={t} token={`--fc-color-${t}`} />
            ))}
          </ul>
        </Section>
      ))}
    </div>
  ),
}

const ramps: Record<string, string[]> = {
  Brand: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'],
  Neutral: ['0', '25', '50', '100', '200', '300', '400', '500', '600', '700', '800', '900'],
}

export const Primitives: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      <p className="max-w-prose text-body-sm text-fg-secondary">
        Primitives are reference only. Components must use semantic tokens.
      </p>
      {Object.entries(ramps).map(([name, steps]) => (
        <Section key={name} title={name}>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-3">
            {steps.map((s) => (
              <Swatch key={s} token={`--fc-color-${name.toLowerCase()}-${s}`} />
            ))}
          </ul>
        </Section>
      ))}
    </div>
  ),
}

const typeStyles = [
  ['text-display', 'Display · 28/34 SemiBold'],
  ['text-h1', 'Heading/H1 · 22/28 SemiBold'],
  ['text-h2', 'Heading/H2 · 18/24 SemiBold'],
  ['text-h3', 'Heading/H3 · 16/22 SemiBold'],
  ['text-body-lg', 'Body/Large · 16/24 Regular'],
  ['text-body-sm', 'Body/Small · 14/20 Regular'],
  ['text-label', 'Label/Default · 14/20 Medium'],
  ['text-button', 'Label/Button · 16/24 SemiBold'],
  ['text-caption', 'Caption · 12/16 Medium'],
  ['text-price-lg', 'Price/Large · 22/28 SemiBold, tabular'],
  ['text-price', 'Price/Default · 16/24 SemiBold, tabular'],
] as const

export const Typography: Story = {
  render: () => (
    <Section title="Instrument Sans">
      <ul className="flex flex-col divide-y divide-line-subtle">
        {typeStyles.map(([cls, desc]) => (
          <li key={cls} className="flex flex-col gap-1 py-4 md:flex-row md:items-baseline md:gap-8">
            <code className="w-40 shrink-0 text-caption text-fg-muted">{cls}</code>
            <span className={cls}>{cls.startsWith('text-price') ? 'AED 1,249.00' : 'Fresh bananas, 6 pack'}</span>
            <span className="text-caption text-fg-muted md:ml-auto">{desc}</span>
          </li>
        ))}
      </ul>
    </Section>
  ),
}

const spaces = [2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64]
const radii = ['sm', 'md', 'lg', 'xl', 'full']
const elevations = ['raised', 'sticky', 'overlay']

export const SpacingRadiusElevation: Story = {
  name: 'Spacing, radius & elevation',
  render: () => (
    <div className="flex flex-col gap-10">
      <Section title="Spacing (4px grid)">
        <ul className="flex flex-col gap-2">
          {spaces.map((s) => (
            <li key={s} className="flex items-center gap-4">
              <code className="w-28 text-caption text-fg-muted">--fc-space-{s}</code>
              <span className="h-4 rounded-sm bg-action" style={{ width: `var(--fc-space-${s})` }} />
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Radius">
        <ul className="flex flex-wrap gap-6">
          {radii.map((r) => (
            <li key={r} className="flex flex-col items-center gap-2">
              <span className="size-20 border-2 border-line-selected bg-surface-selected" style={{ borderRadius: `var(--fc-radius-${r})` }} />
              <code className="text-caption text-fg-muted">{r}</code>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Elevation">
        <ul className="flex flex-wrap gap-8">
          {elevations.map((e) => (
            <li key={e} className="flex size-32 items-center justify-center rounded-md bg-surface" style={{ boxShadow: `var(--fc-elevation-${e})` }}>
              <code className="text-caption text-fg-muted">{e}</code>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  ),
}
