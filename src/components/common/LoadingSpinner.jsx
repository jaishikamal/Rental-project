import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const SIZE_MAP = {
  sm:   'size-4',
  md:   'size-6',
  lg:   'size-10',
  full: 'size-10',
}

export default function LoadingSpinner({ size = 'md', text }) {
  if (size === 'full') {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background/80 z-50">
        <Loader2 className="size-10 animate-spin text-primary" />
        {text && <p className="mt-3 text-sm text-muted-foreground">{text}</p>}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Loader2 className={cn('animate-spin text-primary', SIZE_MAP[size] ?? SIZE_MAP.md)} />
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </div>
  )
}
