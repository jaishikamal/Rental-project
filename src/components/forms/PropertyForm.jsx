import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import FileUpload from '@/components/common/FileUpload'
import { PROPERTY_TYPES } from '@/utils/constants'

const AMENITY_OPTIONS = [
  'parking', 'swimming_pool', 'gym', 'elevator', 'security',
  'garden', 'balcony', 'storage', 'laundry', 'internet',
]

const schema = z.object({
  title:        z.string().min(3, 'Title must be at least 3 characters'),
  description:  z.string().optional(),
  property_type:z.string().min(1, 'Property type is required'),
  address:      z.string().min(5, 'Address is required'),
  city:         z.string().min(2, 'City is required'),
  state:        z.string().optional(),
  country:      z.string().default('Nepal'),
  zip_code:     z.string().optional(),
  total_units:  z.coerce.number().int().positive('Total units must be a positive number'),
  amenities:    z.array(z.string()).default([]),
  is_active:    z.boolean().default(true),
  latitude:     z.string().optional(),
  longitude:    z.string().optional(),
})

/**
 * PropertyForm
 *
 * Props:
 *   defaultValues — partial property object for edit mode
 *   onSubmit      — (FormData) => void
 *   isLoading     — disables submit and shows spinner
 *   isEdit        — changes submit label
 */
export default function PropertyForm({ defaultValues, onSubmit, isLoading = false, isEdit = false }) {
  const [images, setImages] = useState([])

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title:         '',
      description:   '',
      property_type: '',
      address:       '',
      city:          '',
      state:         '',
      country:       'Nepal',
      zip_code:      '',
      total_units:   '',
      amenities:     [],
      is_active:     true,
      latitude:      '',
      longitude:     '',
      ...defaultValues,
    },
  })

  const watchedAmenities = watch('amenities') ?? []

  const toggleAmenity = (value) => {
    const next = watchedAmenities.includes(value)
      ? watchedAmenities.filter((a) => a !== value)
      : [...watchedAmenities, value]
    setValue('amenities', next, { shouldValidate: true })
  }

  const onFormSubmit = (data) => {
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => {
      if (k === 'amenities') {
        v.forEach((item) => fd.append('amenities[]', item))
      } else if (k === 'is_active') {
        fd.append(k, v ? '1' : '0')
      } else if (v !== '' && v != null) {
        fd.append(k, v)
      }
    })
    images.forEach((img) => fd.append('images[]', img))
    onSubmit(fd)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* ── Basic info ── */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Basic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" {...register('title')} placeholder="e.g. Sunrise Apartments" />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register('description')} placeholder="Property description…" rows={3} />
          </div>

          <div className="space-y-1.5">
            <Label>Property Type *</Label>
            <Controller
              name="property_type"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {PROPERTY_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.property_type && (
              <p className="text-xs text-destructive">{errors.property_type.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="total_units">Total Units *</Label>
            <Input id="total_units" {...register('total_units')} type="number" min={1} placeholder="e.g. 24" />
            {errors.total_units && (
              <p className="text-xs text-destructive">{errors.total_units.message}</p>
            )}
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Location ── */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Location
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <Label htmlFor="address">Address *</Label>
            <Input id="address" {...register('address')} placeholder="Street address" />
            {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="city">City *</Label>
            <Input id="city" {...register('city')} placeholder="e.g. Kathmandu" />
            {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="state">State / Province</Label>
            <Input id="state" {...register('state')} placeholder="e.g. Bagmati" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="country">Country</Label>
            <Input id="country" {...register('country')} placeholder="Nepal" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="zip_code">Zip Code</Label>
            <Input id="zip_code" {...register('zip_code')} placeholder="e.g. 44600" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="latitude">Latitude (optional)</Label>
            <Input id="latitude" {...register('latitude')} type="number" step="any" placeholder="e.g. 27.7172" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="longitude">Longitude (optional)</Label>
            <Input id="longitude" {...register('longitude')} type="number" step="any" placeholder="e.g. 85.3240" />
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Amenities ── */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Amenities
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {AMENITY_OPTIONS.map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 cursor-pointer text-sm">
              <Checkbox
                checked={watchedAmenities.includes(amenity)}
                onCheckedChange={() => toggleAmenity(amenity)}
              />
              <span className="capitalize">{amenity.replace(/_/g, ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      {/* ── Images ── */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Images
        </h3>
        <FileUpload
          onFilesSelected={(files) => setImages(Array.isArray(files) ? files : files ? [files] : [])}
          accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }}
          maxFiles={10}
          multiple
          description="JPG, PNG, WebP — up to 5 MB each"
        />
      </div>

      <Separator />

      {/* ── Active toggle ── */}
      <div className="flex items-center justify-between">
        <div>
          <Label>Active</Label>
          <p className="text-xs text-muted-foreground mt-0.5">Show this property as available</p>
        </div>
        <Controller
          name="is_active"
          control={control}
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
      </div>

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isEdit ? 'Update Property' : 'Create Property'}
        </Button>
      </div>
    </form>
  )
}
