import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { CalendarIcon, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const schema = z.object({
  reason:         z.string().min(10, 'Please provide a reason (min 10 characters)'),
  terminated_at:  z.date({ required_error: 'Termination date is required' }),
})

/**
 * TerminateLeaseForm
 *
 * Props:
 *   onSubmit  — ({ reason, terminated_at: 'yyyy-MM-dd' }) => void
 *   isLoading — disables submit
 */
export default function TerminateLeaseForm({ onSubmit, isLoading = false }) {
  const [dateOpen, setDateOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      reason:        '',
      terminated_at: new Date(),
    },
  })

  const onFormSubmit = (data) => {
    onSubmit({
      reason:        data.reason,
      terminated_at: format(data.terminated_at, 'yyyy-MM-dd'),
    })
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div className="rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
        Warning: Terminating a lease is irreversible. The unit will be marked as available.
      </div>

      <div className="space-y-1.5">
        <Label>Termination Date *</Label>
        <Controller
          name="terminated_at"
          control={control}
          render={({ field }) => (
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full sm:w-64 justify-start font-normal', !field.value && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {field.value ? format(field.value, 'PPP') : 'Pick termination date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value ?? undefined}
                  onSelect={(d) => { field.onChange(d ?? null); setDateOpen(false) }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          )}
        />
        {errors.terminated_at && <p className="text-xs text-destructive">{errors.terminated_at.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reason">Reason for Termination *</Label>
        <Textarea
          id="reason"
          {...register('reason')}
          placeholder="Explain the reason for terminating this lease…"
          rows={4}
        />
        {errors.reason && <p className="text-xs text-destructive">{errors.reason.message}</p>}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" variant="destructive" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          Terminate Lease
        </Button>
      </div>
    </form>
  )
}
