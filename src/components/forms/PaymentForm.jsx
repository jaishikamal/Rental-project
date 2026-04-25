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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { PAYMENT_TYPES } from '@/utils/constants'

const MONTHS = [
  { value: '1', label: 'January' }, { value: '2', label: 'February' },
  { value: '3', label: 'March' },   { value: '4', label: 'April' },
  { value: '5', label: 'May' },     { value: '6', label: 'June' },
  { value: '7', label: 'July' },    { value: '8', label: 'August' },
  { value: '9', label: 'September'},{ value: '10', label: 'October' },
  { value: '11', label: 'November'},{ value: '12', label: 'December' },
]

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: 5 }, (_, i) => String(currentYear - 1 + i))

const schema = z.object({
  lease_id:      z.coerce.number().positive('Lease is required'),
  payment_type:  z.string().min(1, 'Payment type is required'),
  amount:        z.coerce.number().positive('Amount must be positive'),
  due_date:      z.date({ required_error: 'Due date is required' }),
  month:         z.string().optional(),
  year:          z.string().optional(),
  notes:         z.string().optional(),
})

/**
 * PaymentForm — generate a payment record for a lease
 *
 * Props:
 *   leases        — array of { id, lease_code, tenant_name, unit_number }
 *   defaultValues — partial defaults
 *   onSubmit      — (data: object) => void
 *   isLoading     — disables submit
 *   isEdit        — changes label
 */
export default function PaymentForm({
  leases = [],
  defaultValues,
  onSubmit,
  isLoading = false,
  isEdit = false,
}) {
  const [dueDateOpen, setDueDateOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      lease_id:     '',
      payment_type: '',
      amount:       '',
      due_date:     null,
      month:        String(new Date().getMonth() + 1),
      year:         String(currentYear),
      notes:        '',
      ...defaultValues,
      due_date: defaultValues?.due_date ? new Date(defaultValues.due_date) : null,
    },
  })

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      due_date: data.due_date ? format(data.due_date, 'yyyy-MM-dd') : null,
    })
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      {/* Lease */}
      <div className="space-y-1.5">
        <Label>Lease *</Label>
        <Controller
          name="lease_id"
          control={control}
          render={({ field }) => (
            <Select value={String(field.value || '')} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue placeholder="Select lease" /></SelectTrigger>
              <SelectContent>
                {leases.map((l) => (
                  <SelectItem key={l.id} value={String(l.id)}>
                    {l.lease_code} — {l.tenant_name} ({l.unit_number})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.lease_id && <p className="text-xs text-destructive">{errors.lease_id.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Payment type */}
        <div className="space-y-1.5">
          <Label>Payment Type *</Label>
          <Controller
            name="payment_type"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.payment_type && <p className="text-xs text-destructive">{errors.payment_type.message}</p>}
        </div>

        {/* Amount */}
        <div className="space-y-1.5">
          <Label htmlFor="amount">Amount (NPR) *</Label>
          <Input id="amount" {...register('amount')} type="number" min={0} placeholder="e.g. 25000" />
          {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
        </div>

        {/* Due date */}
        <div className="space-y-1.5">
          <Label>Due Date *</Label>
          <Controller
            name="due_date"
            control={control}
            render={({ field }) => (
              <Popover open={dueDateOpen} onOpenChange={setDueDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn('w-full justify-start font-normal', !field.value && 'text-muted-foreground')}
                  >
                    <CalendarIcon className="mr-2 size-4" />
                    {field.value ? format(field.value, 'PPP') : 'Pick due date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value ?? undefined}
                    onSelect={(d) => { field.onChange(d ?? null); setDueDateOpen(false) }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            )}
          />
          {errors.due_date && <p className="text-xs text-destructive">{errors.due_date.message}</p>}
        </div>
      </div>

      {/* Month / Year */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Month</Label>
          <Controller
            name="month"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder="Month" /></SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Year</Label>
          <Controller
            name="year"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} placeholder="Optional notes…" rows={2} />
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isEdit ? 'Update Payment' : 'Create Payment'}
        </Button>
      </div>
    </form>
  )
}
