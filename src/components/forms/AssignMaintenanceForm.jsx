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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { useUsers } from '@/hooks/useUsers'

const schema = z.object({
  user_id:        z.coerce.number().positive('Please assign a staff member'),
  scheduled_date: z.date().optional().nullable(),
  notes:          z.string().optional(),
})

/**
 * AssignMaintenanceForm
 *
 * Props:
 *   onSubmit  — ({ user_id, scheduled_date?, notes? }) => void
 *   isLoading — disables submit
 */
export default function AssignMaintenanceForm({ onSubmit, isLoading = false }) {
  const [dateOpen, setDateOpen] = useState(false)

  const { data: usersData } = useUsers({ role: 'maintenance-staff', per_page: 100 })
  const staff = usersData?.data ?? []

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      user_id:        '',
      scheduled_date: null,
      notes:          '',
    },
  })

  const onFormSubmit = (data) => {
    onSubmit({
      user_id:        data.user_id,
      scheduled_date: data.scheduled_date ? format(data.scheduled_date, 'yyyy-MM-dd') : undefined,
      notes:          data.notes || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      {/* Staff member */}
      <div className="space-y-1.5">
        <Label>Assign To *</Label>
        <Controller
          name="user_id"
          control={control}
          render={({ field }) => (
            <Select value={String(field.value || '')} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue placeholder="Select staff member" /></SelectTrigger>
              <SelectContent>
                {staff.map((u) => (
                  <SelectItem key={u.id} value={String(u.id)}>
                    {u.name} {u.phone ? `— ${u.phone}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.user_id && <p className="text-xs text-destructive">{errors.user_id.message}</p>}
      </div>

      {/* Scheduled date */}
      <div className="space-y-1.5">
        <Label>Scheduled Date (optional)</Label>
        <Controller
          name="scheduled_date"
          control={control}
          render={({ field }) => (
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full sm:w-64 justify-start font-normal', !field.value && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {field.value ? format(field.value, 'PPP') : 'Pick scheduled date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value ?? undefined}
                  onSelect={(d) => { field.onChange(d ?? null); setDateOpen(false) }}
                  fromDate={new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          )}
        />
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="assign_notes">Notes (optional)</Label>
        <Textarea
          id="assign_notes"
          {...register('notes')}
          placeholder="Any special instructions for the staff member…"
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          Assign
        </Button>
      </div>
    </form>
  )
}
