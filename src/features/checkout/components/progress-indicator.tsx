import { cn } from '@/lib/utils'
import { CHECKOUT_STEPS, stepIndex, type CheckoutStepId } from '../steps'

/** Figma "Progress indicator": "Step n of 3" carries the meaning; the segments are decorative. */
export function ProgressIndicator({ current, className }: { current: CheckoutStepId; className?: string }) {
  const index = stepIndex(current)
  const step = CHECKOUT_STEPS[index]
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="text-label text-fg-secondary">
        Step {index + 1} of {CHECKOUT_STEPS.length}
        <span className="sr-only">: {step?.title}</span>
      </p>
      <div aria-hidden="true" className="flex gap-1">
        {CHECKOUT_STEPS.map((s, i) => (
          <span key={s.id} className={cn('h-1 flex-1 rounded-full', i <= index ? 'bg-action' : 'bg-line-subtle')} />
        ))}
      </div>
    </div>
  )
}
