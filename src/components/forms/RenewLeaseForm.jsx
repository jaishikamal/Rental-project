import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, parseISO, isAfter } from 'date-fns'
import { CalendarIcon, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/utils/formatters'

/**
 * RenewLeaseForm
 *
 * Props:
 *   currentEndDate    — ISO date string, new_end_date must be after this
 *   currentRentAmount — pre-fills new_rent_amount
 *   onSubmit          — ({ new_end_date, new_rent_amount, auto_renew }) => void
 *   isLoading         — disables submit
 */
export default function RenewLeaseForm({
  currentEndDate,
  currentRentAmount,
  onSubmit,
  isLoading = false,
}) {
  const [dateOpen, setDateOpen] = useState(false)

  const parsedCurrentEnd = currentEndDate ? parseISO(currentEndDate) : null

  const schema = z.object({
    new_end_date:     z.date({ required_error: 'New end date is required' }).refine(
      (d) => !parsedCurrentEnd || isAfter(d, parsedCurrentEnd),
      { message: 'New end date must be after current end date' },
    ),
    new_rent_amount:  z.coerce.number().positive('Rent amount must be positive'),
    auto_renew:       z.boolean().default(false),
  })

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      new_end_date:    null,
      new_rent_amount: currentRentAmount ?? '',
      auto_renew:      false,
    },
  })

  const onFormSubmit = (data) => {
    onSubmit({
      new_end_date:    format(data.new_end_date, 'yyyy-MM-dd'),
      new_rent_amount: data.new_rent_amount,
      auto_renew:      data.auto_renew,
    })
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      {currentEndDate && (
        <p className="text-sm text-muted-foreground">
          Current end date:{' '}
          <span className="font-medium text-foreground">
            {format(parsedCurrentEnd, 'PPP')}
          </span>
        </p>
      )}

      {/* New end date */}
      <div className="space-y-1.5">
        <Label>New End Date *</Label>
        <Controller
          name="new_end_date"
          control={control}
          render={({ field }) => (
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full sm:w-64 justify-start font-normal', !field.value && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {field.value ? format(field.value, 'PPP') : 'Pick new end date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value ?? undefined}
                  onSelect={(d) => { field.onChange(d ?? null); setDateOpen(false) }}
                  fromDate={parsedCurrentEnd ?? new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          )}
        />
        {errors.new_end_date && <p className="text-xs text-destructive">{errors.new_end_date.message}</p>}
      </div>

      {/* New rent amount */}
      <div className="space-y-1.5">
        <Label htmlFor="new_rent_amount">
          New Monthly Rent (NPR) *
          {currentRentAmount && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              (current: {formatCurrency(currentRentAmount)})
            </span>
          )}
        </Label>
        <Input id="new_rent_amount" {...register('new_rent_amount')} type="number" min={0} />
        {errors.new_rent_amount && <p className="text-xs text-destructive">{errors.new_rent_amount.message}</p>}
      </div>

      {/* Auto renew */}
      <div className="flex items-center justify-between p-3 border border-border rounded-lg">
        <div>
          <Label>Auto Renew</Label>
          <p className="text-xs text-muted-foreground">Automatically renew at next expiry</p>
        </div>
        <Controller
          name="auto_renew"
          control={control}
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          Renew Lease
        </Button>
      </div>
    </form>
  )
}
