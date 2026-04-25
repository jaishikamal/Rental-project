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
import FileUpload from '@/components/common/FileUpload'
import { cn } from '@/lib/utils'
import { PAYMENT_METHODS } from '@/utils/constants'

const schema = z.object({
  paid_amount:    z.coerce.number().positive('Amount must be positive'),
  payment_method: z.string().min(1, 'Payment method is required'),
  paid_date:      z.date({ required_error: 'Payment date is required' }),
  notes:          z.string().optional(),
})

/**
 * RecordPaymentForm — record an actual payment against an existing payment record
 *
 * Props:
 *   paymentId     — the payment record being paid (display only)
 *   expectedAmount — pre-fills paid_amount
 *   onSubmit      — (formData: FormData) => void
 *   isLoading     — disables submit
 */
export default function RecordPaymentForm({
  paymentId,
  expectedAmount,
  onSubmit,
  isLoading = false,
}) {
  const [receipt, setReceipt] = useState(null)
  const [dateOpen, setDateOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      paid_amount:    expectedAmount ?? '',
      payment_method: '',
      paid_date:      new Date(),
      notes:          '',
    },
  })

  const onFormSubmit = (data) => {
    const fd = new FormData()
    fd.append('amount',         data.paid_amount)
    fd.append('payment_method', data.payment_method)
    if (data.notes) fd.append('notes', data.notes)
    if (receipt)    fd.append('receipt', receipt)
    onSubmit(fd)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      {/* Amount */}
      <div className="space-y-1.5">
        <Label htmlFor="paid_amount">Amount Paid (NPR) *</Label>
        <Input id="paid_amount" {...register('paid_amount')} type="number" min={0} placeholder="e.g. 25000" />
        {errors.paid_amount && <p className="text-xs text-destructive">{errors.paid_amount.message}</p>}
      </div>

      {/* Payment method */}
      <div className="space-y-1.5">
        <Label>Payment Method *</Label>
        <Controller
          name="payment_method"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.payment_method && <p className="text-xs text-destructive">{errors.payment_method.message}</p>}
      </div>

      {/* Payment date */}
      <div className="space-y-1.5">
        <Label>Payment Date *</Label>
        <Controller
          name="paid_date"
          control={control}
          render={({ field }) => (
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full justify-start font-normal', !field.value && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {field.value ? format(field.value, 'PPP') : 'Pick payment date'}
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
        {errors.paid_date && <p className="text-xs text-destructive">{errors.paid_date.message}</p>}
      </div>

      {/* Receipt */}
      <FileUpload
        onFilesSelected={setReceipt}
        accept={{
          'image/*': ['.jpg', '.jpeg', '.png'],
          'application/pdf': ['.pdf'],
        }}
        maxSizeMB={5}
        maxFiles={1}
        label="Receipt (optional)"
        description="Image or PDF up to 5MB"
      />

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} placeholder="Optional notes…" rows={2} />
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          Record Payment
        </Button>
      </div>
    </form>
  )
}
