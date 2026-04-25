import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

/**
 * ConfirmDialog — prop-driven confirmation dialog.
 *
 * Props:
 *   open           — controlled open state
 *   onOpenChange   — (boolean) => void
 *   title          — dialog title
 *   description    — optional body text
 *   onConfirm      — called when confirm button is clicked
 *   confirmLabel   — confirm button text (default 'Confirm')
 *   cancelLabel    — cancel button text (default 'Cancel')
 *   variant        — 'danger' | 'default'  — 'danger' uses destructive button
 *   isLoading      — shows spinner in confirm button and disables both buttons
 */
export default function ConfirmDialog({
  open,
  onOpenChange,
  title        = 'Are you sure?',
  description,
  onConfirm,
  confirmLabel = 'Confirm',
  cancelLabel  = 'Cancel',
  variant      = 'default',
  isLoading    = false,
}) {
  const isDanger = variant === 'danger'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>

          <Button
            variant={isDanger ? 'destructive' : 'default'}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
