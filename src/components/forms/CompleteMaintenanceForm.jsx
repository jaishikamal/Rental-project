import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { CalendarIcon, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const schema = z.object({
  actual_cost:    z.coerce.number().min(0, 'Cost cannot be negative'),
  completed_date: z.date({ required_error: 'Completion date is required' }),
  notes:          z.string().optional(),
})

/**
 * CompleteMaintenanceForm
 *
 * Props:
 *   onSubmit  — ({ actual_cost, completed_date: 'yyyy-MM-dd', notes? }) => void
 *   isLoading — disables submit
 */
export default function CompleteMaintenanceForm({ onSubmit, isLoading = false }) {
  const [dateOpen, setDateOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      actual_cost:    0,
      completed_date: new Date(),
      notes:          '',
    },
  })

  const onFormSubmit = (data) => {
    onSubmit({
      actual_cost:    data.actual_cost,
      completed_date: format(data.completed_date, 'yyyy-MM-dd'),
      notes:          data.notes || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      {/* Actual cost */}
      <div className="space-y-1.5">
        <Label htmlFor="actual_cost">Actual Cost (NPR)</Label>
        <Input id="actual_cost" {...register('actual_cost')} type="number" min={0} placeholder="e.g. 5000" />
        {errors.actual_cost && <p className="text-xs text-destructive">{errors.actual_cost.message}</p>}
      </div>

      {/* Completion date */}
      <div className="space-y-1.5">
        <Label>Completion Date *</Label>
        <Controller
          name="completed_date"
          control={control}
          render={({ field }) => (
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full sm:w-64 justify-start font-normal', !field.value && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {field.value ? format(field.value, 'PPP') : 'Pick completion date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value ?? undefined}
                  onSelect={(d) => { field.onChange(d ?? null); setDateOpen(false) }}
                  toDate={new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          )}
        />
        {errors.completed_date && <p className="text-xs text-destructive">{errors.completed_date.message}</p>}
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="complete_notes">Notes (optional)</Label>
        <Textarea
          id="complete_notes"
          {...register('notes')}
          placeholder="Work summary, parts used, follow-up needed…"
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          Mark Complete
        </Button>
      </div>
    </form>
  )
}
