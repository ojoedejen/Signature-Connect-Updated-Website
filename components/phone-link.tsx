import { Phone } from 'lucide-react'
import { telHref } from '@/lib/site-data'
import { cn } from '@/lib/utils'

export function PhoneLink({
  phone,
  className,
  showIcon = true,
}: {
  phone: string
  className?: string
  showIcon?: boolean
}) {
  return (
    <a
      href={telHref(phone)}
      className={cn(
        'inline-flex items-center gap-2 underline-offset-4 transition-colors hover:underline',
        className,
      )}
    >
      {showIcon && <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>{phone}</span>
    </a>
  )
}
