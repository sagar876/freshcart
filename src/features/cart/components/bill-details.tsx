import { useId, type ReactNode } from 'react'
import type { PriceBreakdown } from '@/domain/models'
import { formatMoney } from '@/domain/money'
import { cn } from '@/lib/utils'

interface BillDetailsProps {
  breakdown: PriceBreakdown
  /** Shown while the totals are an estimate awaiting server confirmation. */
  isConfirming?: boolean
  className?: string
}

function Row({
  label,
  hint,
  value,
  emphasis = false,
  className,
}: {
  label: ReactNode
  hint?: string | undefined
  value: ReactNode
  emphasis?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <dt className="flex flex-col">
        <span className={emphasis ? 'text-h3 text-fg-primary' : 'text-body-sm text-fg-secondary'}>{label}</span>
        {hint ? <span className="text-caption text-fg-muted">{hint}</span> : null}
      </dt>
      <dd className={cn('shrink-0 text-right tabular-nums', emphasis ? 'text-price-lg text-fg-primary' : 'text-body-sm text-fg-primary')}>
        {value}
      </dd>
    </div>
  )
}

/**
 * Itemised bill: item total, any discount, every fee with what it's for, and
 * the amount to pay. Displays a PriceBreakdown — it never calculates.
 */
export function BillDetails({ breakdown, isConfirming = false, className }: BillDetailsProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} aria-busy={isConfirming || undefined} className={cn('flex flex-col gap-4', className)}>
      <h2 id={titleId} className="text-h2 text-fg-primary">
        Bill details
      </h2>
      <dl className="flex flex-col gap-3">
        <Row
          label={`Item total (${breakdown.itemCount} ${breakdown.itemCount === 1 ? 'item' : 'items'})`}
          value={
            <span className="flex flex-col items-end">
              {formatMoney(breakdown.subtotal)}
              {breakdown.productSavings > 0 ? (
                <span className="text-caption text-fg-muted">
                  <span className="sr-only">, full price </span>
                  <s>{formatMoney(breakdown.mrpTotal)}</s>
                </span>
              ) : null}
            </span>
          }
        />
        {breakdown.discount ? (
          <Row label={`Promo ${breakdown.discount.code}`} value={<span className="text-success-fg">−{formatMoney(breakdown.discount.amount)}</span>} />
        ) : null}
        {breakdown.fees.map((fee) => (
          <Row
            key={fee.kind}
            label={fee.label}
            hint={fee.description}
            value={
              fee.waived ? (
                <span className="flex flex-col items-end">
                  <span className="text-success-fg">Free</span>
                  <s className="text-caption text-fg-muted">{formatMoney(fee.originalAmount)}</s>
                </span>
              ) : (
                formatMoney(fee.amount)
              )
            }
          />
        ))}
        {breakdown.tax?.mode === 'exclusive' ? (
          <Row label={`${breakdown.tax.label} (${breakdown.tax.ratePercent}%)`} value={formatMoney(breakdown.tax.amount)} />
        ) : null}
        <Row label="To pay" emphasis value={formatMoney(breakdown.total)} className="border-t border-line-subtle pt-3" />
      </dl>
      <div className="flex flex-col gap-1 text-caption text-fg-muted">
        {breakdown.tax?.mode === 'inclusive' ? (
          <p>
            Includes {formatMoney(breakdown.tax.amount)} {breakdown.tax.label} ({breakdown.tax.ratePercent}%)
          </p>
        ) : null}
        {breakdown.totalSavings > 0 ? (
          <p className="w-fit rounded-sm bg-success-bg px-2 py-1 text-success-fg">You save {formatMoney(breakdown.totalSavings)} on this order</p>
        ) : null}
        {isConfirming ? <p aria-live="polite">Updating prices…</p> : null}
      </div>
    </section>
  )
}
