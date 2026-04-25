import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { CalendarIcon, ChevronRight, Loader2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/utils/formatters'
import { LEASE_TYPES } from '@/utils/constants'
import { useProperties } from '@/hooks/useProperties'
import { usePropertyUnits } from '@/hooks/useUnits'
import { useTenants } from '@/hooks/useTenants'

// ── Zod schemas per step ──────────────────────────────────────────────────────

const step1Schema = z.object({
  property_id: z.coerce.number().positive('Property is required'),
  unit_id:     z.coerce.number().positive('Unit is required'),
  tenant_id:   z.coerce.number().positive('Tenant is required'),
})

const step2Schema = z.object({
  start_date:      z.date({ required_error: 'Start date is required' }),
  end_date:        z.date({ required_error: 'End date is required' }),
  rent_amount:     z.coerce.number().positive('Rent amount is required'),
  deposit_amount:  z.coerce.number().min(0),
  lease_type:      z.string().min(1, 'Lease type is required'),
  auto_renew:      z.boolean().default(false),
  notes:           z.string().optional(),
}).refine((d) => d.end_date > d.start_date, {
  message: 'End date must be after start date',
  path: ['end_date'],
})

const fullSchema = step1Schema.merge(step2Schema)

const STEPS = [
  { number: 1, label: 'Property & Tenant' },
  { number: 2, label: 'Lease Details' },
  { number: 3, label: 'Review' },
]

// ── Step indicator ────────────────────────────────────────────────────────────

function StepIndicator({ current, steps }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-6">
      {steps.map((step, idx) => (
        <div key={step.number} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                'size-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors',
                current > step.number
                  ? 'bg-primary border-primary text-primary-foreground'
                  : current === step.number
                  ? 'border-primary text-primary bg-primary/10'
                  : 'border-muted-foreground/30 text-muted-foreground/50',
              )}
            >
              {current > step.number ? <Check className="size-4" /> : step.number}
            </div>
            <span
              className={cn(
                'text-xs mt-1 font-medium whitespace-nowrap',
                current === step.number ? 'text-primary' : 'text-muted-foreground/60',
              )}
            >
              {step.label}
            </span>
          </div>
          {idx < steps.length - 1 && (
            <div
              className={cn(
                'w-16 sm:w-24 h-0.5 mx-2 mt-[-0.75rem] transition-colors',
                current > step.number + 1 || (current > step.number)
                  ? 'bg-primary'
                  : 'bg-muted-foreground/20',
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

// ── Review section ────────────────────────────────────────────────────────────

function ReviewRow({ label, value }) {
  return (
    <div className="flex justify-between text-sm py-1.5 border-b border-border last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value ?? '—'}</span>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

/**
 * LeaseForm — 3-step wizard
 *
 * Props:
 *   onSubmit  — (data: object) => void
 *   isLoading — disables submit
 */
export default function LeaseForm({ defaultValues: dv, onSubmit, isLoading = false }) {
  const [step, setStep] = useState(1)
  const [startOpen, setStartOpen] = useState(false)
  const [endOpen, setEndOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(fullSchema),
    defaultValues: {
      property_id:    '',
      unit_id:        '',
      tenant_id:      '',
      start_date:     null,
      end_date:       null,
      rent_amount:    '',
      deposit_amount: 0,
      lease_type:     'fixed',
      auto_renew:     false,
      notes:          '',
      ...dv,
    },
  })

  const watchedPropertyId = watch('property_id')
  const watchedValues     = watch()

  const { data: propertiesData } = useProperties({ per_page: 100 })
  const { data: unitsData }      = usePropertyUnits(watchedPropertyId || null)
  const { data: tenantsData }    = useTenants({ status: 'active', per_page: 100 })

  const properties = propertiesData?.data ?? []
  const units      = unitsData?.data ?? []
  const tenants    = tenantsData?.data ?? []

  const goNext = async () => {
    const step1Fields = ['property_id', 'unit_id', 'tenant_id']
    const step2Fields = ['start_date', 'end_date', 'rent_amount', 'deposit_amount', 'lease_type']
    const valid = await trigger(step === 1 ? step1Fields : step2Fields)
    if (valid) setStep((s) => s + 1)
  }

  const onFormSubmit = (data) => {
    const payload = {
      ...data,
      start_date: data.start_date ? format(data.start_date, 'yyyy-MM-dd') : null,
      end_date:   data.end_date   ? format(data.end_date, 'yyyy-MM-dd')   : null,
    }
    onSubmit(payload)
  }

  // Derive display names for review step
  const selectedProperty = properties.find((p) => String(p.id) === String(watchedValues.property_id))
  const selectedUnit     = units.find((u) => String(u.id) === String(watchedValues.unit_id))
  const selectedTenant   = tenants.find((t) => String(t.id) === String(watchedValues.tenant_id))

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <StepIndicator current={step} steps={STEPS} />

      {/* ── Step 1: Property & Tenant ── */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Property *</Label>
            <Controller
              name="property_id"
              control={control}
              render={({ field }) => (
                <Select value={String(field.value || '')} onValueChange={(v) => field.onChange(v)}>
                  <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                  <SelectContent>
                    {properties.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>{p.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.property_id && <p className="text-xs text-destructive">{errors.property_id.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Unit *</Label>
            <Controller
              name="unit_id"
              control={control}
              render={({ field }) => (
                <Select
                  value={String(field.value || '')}
                  onValueChange={field.onChange}
                  disabled={!watchedPropertyId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={watchedPropertyId ? 'Select unit' : 'Select a property first'} />
                  </SelectTrigger>
                  <SelectContent>
                    {units
                      .filter((u) => u.status === 'available')
                      .map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          {u.unit_number} — {formatCurrency(u.rent_amount)}/mo
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.unit_id && <p className="text-xs text-destructive">{errors.unit_id.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Tenant *</Label>
            <Controller
              name="tenant_id"
              control={control}
              render={({ field }) => (
                <Select value={String(field.value || '')} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder="Select tenant" /></SelectTrigger>
                  <SelectContent>
                    {tenants.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.first_name} {t.last_name} — {t.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.tenant_id && <p className="text-xs text-destructive">{errors.tenant_id.message}</p>}
          </div>
        </div>
      )}

      {/* ── Step 2: Lease Details ── */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Start date */}
            <div className="space-y-1.5">
              <Label>Start Date *</Label>
              <Controller
                name="start_date"
                control={control}
                render={({ field }) => (
                  <Popover open={startOpen} onOpenChange={setStartOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn('w-full justify-start font-normal', !field.value && 'text-muted-foreground')}
                      >
                        <CalendarIcon className="mr-2 size-4" />
                        {field.value ? format(field.value, 'PPP') : 'Pick start date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value ?? undefined}
                        onSelect={(d) => { field.onChange(d ?? null); setStartOpen(false) }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.start_date && <p className="text-xs text-destructive">{errors.start_date.message}</p>}
            </div>

            {/* End date */}
            <div className="space-y-1.5">
              <Label>End Date *</Label>
              <Controller
                name="end_date"
                control={control}
                render={({ field }) => (
                  <Popover open={endOpen} onOpenChange={setEndOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn('w-full justify-start font-normal', !field.value && 'text-muted-foreground')}
                      >
                        <CalendarIcon className="mr-2 size-4" />
                        {field.value ? format(field.value, 'PPP') : 'Pick end date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value ?? undefined}
                        onSelect={(d) => { field.onChange(d ?? null); setEndOpen(false) }}
                        fromDate={watchedValues.start_date ?? undefined}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.end_date && <p className="text-xs text-destructive">{errors.end_date.message}</p>}
            </div>

            {/* Rent amount */}
            <div className="space-y-1.5">
              <Label htmlFor="rent_amount">Monthly Rent (NPR) *</Label>
              <Input id="rent_amount" {...register('rent_amount')} type="number" min={0} placeholder="e.g. 25000" />
              {errors.rent_amount && <p className="text-xs text-destructive">{errors.rent_amount.message}</p>}
            </div>

            {/* Deposit */}
            <div className="space-y-1.5">
              <Label htmlFor="deposit_amount">Deposit Amount (NPR)</Label>
              <Input id="deposit_amount" {...register('deposit_amount')} type="number" min={0} placeholder="e.g. 50000" />
            </div>

            {/* Lease type */}
            <div className="space-y-1.5">
              <Label>Lease Type</Label>
              <Controller
                name="lease_type"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {LEASE_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Auto renew */}
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <Label>Auto Renew</Label>
                <p className="text-xs text-muted-foreground">Automatically renew lease at expiry</p>
              </div>
              <Controller
                name="auto_renew"
                control={control}
                render={({ field }) => (
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                )}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register('notes')} placeholder="Any special terms or conditions…" rows={3} />
          </div>
        </div>
      )}

      {/* ── Step 3: Review ── */}
      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">Please review the lease details before creating.</p>
          <div className="rounded-lg border border-border p-4 space-y-0">
            <ReviewRow label="Property"      value={selectedProperty?.title} />
            <ReviewRow label="Unit"          value={selectedUnit?.unit_number} />
            <ReviewRow label="Tenant"        value={selectedTenant ? `${selectedTenant.first_name} ${selectedTenant.last_name}` : null} />
            <ReviewRow label="Start Date"    value={watchedValues.start_date ? format(watchedValues.start_date, 'PPP') : null} />
            <ReviewRow label="End Date"      value={watchedValues.end_date ? format(watchedValues.end_date, 'PPP') : null} />
            <ReviewRow label="Monthly Rent"  value={watchedValues.rent_amount ? formatCurrency(watchedValues.rent_amount) : null} />
            <ReviewRow label="Deposit"       value={watchedValues.deposit_amount ? formatCurrency(watchedValues.deposit_amount) : 'None'} />
            <ReviewRow label="Lease Type"    value={watchedValues.lease_type} />
            <ReviewRow label="Auto Renew"    value={watchedValues.auto_renew ? 'Yes' : 'No'} />
            {watchedValues.notes && <ReviewRow label="Notes" value={watchedValues.notes} />}
          </div>
        </div>
      )}

      {/* ── Navigation ── */}
      <Separator />
      <div className="flex items-center justify-between gap-3 pt-1">
        {step > 1 ? (
          <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
        ) : (
          <div />
        )}

        {step < 3 ? (
          <Button type="button" onClick={goNext}>
            Next
            <ChevronRight className="ml-1 size-4" />
          </Button>
        ) : (
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Create Lease
          </Button>
        )}
      </div>
    </form>
  )
}
