import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge needs to know FreshCart's custom utilities, otherwise it
 * treats `text-body-sm` (a type style) and `text-fg-muted` (a colour) as the
 * same group and drops one of them.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['display', 'h1', 'h2', 'h3', 'body-lg', 'body-sm', 'label', 'button', 'caption', 'price-lg', 'price'],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
