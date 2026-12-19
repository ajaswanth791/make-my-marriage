import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

// Local shadcn-style primitive. Registry components can be added into this directory.
export function Button({
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-md border border-input px-3 text-sm font-medium',
        'hover:bg-secondary hover:text-secondary-foreground aria-pressed:bg-secondary aria-pressed:text-secondary-foreground',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
