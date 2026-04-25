import { useEffect, useState, useTransition } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import PageHeader from '@/components/common/PageHeader'
import FileUpload from '@/components/common/FileUpload'
import { useProperty, useCreateProperty, useUpdateProperty } from '@/hooks/useProperties'
import { PROPERTY_TYPES } from '@/utils/constants'

const AMENITY_OPTIONS = [
  'Parking', 'WiFi', 'Security', 'Generator', 'Water Tank',
  'Gym', 'Swimming Pool', 'Lift', 'Garden',
]

const schema = z.object({
  title:         z.string().min(3, 'Title must be at least 3 characters'),
  description:   z.string().optional(),
  property_type: z.string().min(1, 'Property type is required'),
  is_active:     z.boolean().default(true),
  address:       z.string().min(5, 'Address is required'),
  city:          z.string().min(2, 'City is required'),
  state:         z.string().optional(),
  country:       z.string().default('Nepal'),
  zip_code:      z.string().optional(),
  latitude:      z.string().optional(),
  longitude:     z.string().optional(),
  amenities:     z.array(z.string()).default([]),
})

function FormSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-lg" />)}
    </div>
  )
}

export default function PropertyForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const [images, setImages] = useState([])

  const { data: property, isLoading: loadingProperty } = useProperty(id)
  const createMutation = useCreateProperty()
  const updateMutation = useUpdateProperty()
  const isPending = createMutation.isPending || updateMutation.isPending

  const {
    register, handleSubmit, control, watch, setValue, reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '', description: '', property_type: '', is_active: true,
      address: '', city: '', state: '', country: 'Nepal', zip_code: '',
      latitude: '', longitude: '', amenities: [],
    },
  })

  const watchedAmenities = watch('amenities') ?? []

  // Prefill on edit
  useEffect(() => {
    if (isEdit && property) {
      const fields = ['title', 'description', 'property_type', 'is_active', 'address',
        'city', 'state', 'country', 'zip_code', 'latitude', 'longitude', 'amenities']
      fields.forEach((f) => {
        if (property[f] != null) setValue(f, property[f])
      })
    }
  }, [isEdit, property, setValue])

  const toggleAmenity = (value) => {
    const next = watchedAmenities.includes(value)
      ? watchedAmenities.filter((a) => a !== value)
      : [...watchedAmenities, value]
    setValue('amenities', next, { shouldValidate: true })
  }

  const onSubmit = (data) => {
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

    if (isEdit) {
      fd.append('_method', 'PUT')
      updateMutation.mutate({ id, formData: fd }, {
        onSuccess: () => startTransition(() => navigate(`/properties/${id}`)),
      })
    } else {
      createMutation.mutate(fd, {
        onSuccess: (res) => {
          const newId = res?.data?.id ?? res?.data?.data?.id
          startTransition(() => navigate(newId ? `/properties/${newId}` : '/properties'))
        },
      })
    }
  }

  if (isEdit && loadingProperty) return <FormSkeleton />

  return (
    <div className="space-y-6 pb-24">
      <PageHeader
        title={isEdit ? 'Edit Property' : 'Add Property'}
        breadcrumbs={[
          { label: 'Properties', href: '/properties' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Section 1: Basic Info */}
        <Card>
          <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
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
                {errors.property_type && <p className="text-xs text-destructive">{errors.property_type.message}</p>}
              </div>

              <div className="flex items-center gap-3 pt-5">
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
                <Label htmlFor="is_active">Active</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Location */}
        <Card>
          <CardHeader><CardTitle className="text-base">Location</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <Label htmlFor="address">Address *</Label>
                <Input id="address" {...register('address')} placeholder="Street address" />
                {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="city">City *</Label>
                <Input id="city" {...register('city')} placeholder="City" />
                {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="state">State</Label>
                <Input id="state" {...register('state')} placeholder="State / Province" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="country">Country</Label>
                <Input id="country" {...register('country')} placeholder="Country" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="zip_code">ZIP Code</Label>
                <Input id="zip_code" {...register('zip_code')} placeholder="ZIP / Postal code" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="latitude">Latitude</Label>
                <Input id="latitude" {...register('latitude')} placeholder="e.g. 27.7172" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="longitude">Longitude</Label>
                <Input id="longitude" {...register('longitude')} placeholder="e.g. 85.3240" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Amenities */}
        <Card>
          <CardHeader><CardTitle className="text-base">Amenities</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AMENITY_OPTIONS.map((amenity) => (
                <label key={amenity} className="flex items-center gap-2 cursor-pointer select-none">
                  <Checkbox
                    checked={watchedAmenities.includes(amenity)}
                    onCheckedChange={() => toggleAmenity(amenity)}
                  />
                  <span className="text-sm">{amenity}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Section 4: Images */}
        <Card>
          <CardHeader><CardTitle className="text-base">Images</CardTitle></CardHeader>
          <CardContent>
            <FileUpload
              onFilesSelected={setImages}
              accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }}
              maxFiles={10}
              multiple
              label="Property Images"
              description="Upload up to 10 images (max 5 MB each)"
            />
            {/* Existing images preview for edit mode */}
            {isEdit && property?.images?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">Existing images</p>
                <div className="grid grid-cols-4 gap-2">
                  {property.images.map((src, idx) => (
                    <img key={idx} src={src} alt={`Existing ${idx + 1}`} className="w-full aspect-square object-cover rounded-md border border-border" />
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </form>

      {/* Sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t border-border p-4 flex items-center justify-end gap-3 z-40 md:pl-64">
        <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={isPending}>
          Cancel
        </Button>
        <Button onClick={handleSubmit(onSubmit)} disabled={isPending}>
          {isPending && <Loader2 className="size-4 mr-2 animate-spin" />}
          {isEdit ? 'Update Property' : 'Create Property'}
        </Button>
      </div>
    </div>
  )
}
