import { Alert } from '@/components/ui/alert'
import { formatMoney } from '@/domain/money'
import { useRepeatNoticeStore } from '../repeat-order'

/** On the cart after "Repeat order": everything that wasn't added as before, so nothing changes silently. */
export function RepeatOrderNotice() {
  const result = useRepeatNoticeStore((s) => s.result)
  const clear = () => useRepeatNoticeStore.getState().set(null)
  if (!result) return null

  return (
    <Alert tone="warning" title={`Some items from ${result.orderNumber} have changed`} onDismiss={clear}>
      <ul className="mt-1 flex list-disc flex-col gap-1 pl-5">
        {result.notSold.map((name) => (
          <li key={`gone-${name}`}>
            <strong>{name}</strong> wasn't added: we no longer sell it.
          </li>
        ))}
        {result.outOfStock.map((name) => (
          <li key={`oos-${name}`}>
            <strong>{name}</strong> wasn't added: it's out of stock right now.
          </li>
        ))}
        {result.reduced.map((r) => (
          <li key={`less-${r.name}`}>
            <strong>{r.name}</strong>: {r.added === 0 ? 'none added' : `${r.added} added`} instead of {r.wanted}, the most you can order right now.
          </li>
        ))}
        {result.priceChanged.map((p) => (
          <li key={`price-${p.name}`}>
            <strong>{p.name}</strong> is now {formatMoney(p.now)} (you paid {formatMoney(p.was)}).
          </li>
        ))}
      </ul>
      <p className="mt-2">Totals below use today's prices and fees. Choose a delivery time and payment at checkout as usual.</p>
    </Alert>
  )
}
