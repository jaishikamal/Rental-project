import { PackageOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function EmptyState({ title, description, icon: Icon, action, className }) {
  const IconComp = Icon ?? PackageOpen

  return (
    <div className={cn('flex flex-col items-center justify-center py-12 text-center', className)}>
      <IconComp className="size-12 text-muted-foreground/40 mb-4" strokeWidth={1.5} />
      <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
      )}
      {action && (
        <Button className="mt-4" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
