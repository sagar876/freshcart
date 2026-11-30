import type { Category } from '@/domain/models'

/** Jump links to each category section (navigation only, not a filter). Scrolls sideways on small screens. */
export function CategoryNav({ categories }: { categories: readonly Category[] }) {
  return (
    <nav aria-label="Categories" className="-mx-4 md:mx-0">
      <ul className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => (
          <li key={category.id} className="shrink-0">
            <a
              href={`#category-${category.id}`}
              className="flex min-h-touch items-center gap-2 rounded-full border border-line-subtle bg-surface py-1 pe-4 ps-1 text-label text-fg-primary transition-colors transition-fast hover:border-line-selected hover:bg-surface-selected focus-ring"
            >
              <img src={category.image.replace(/\.webp$/, '-96.webp')} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
              {category.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
