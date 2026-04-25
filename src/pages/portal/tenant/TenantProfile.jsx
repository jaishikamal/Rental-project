import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { User, Phone, Mail, Shield, Loader2 } from 'lucide-react'

import { useUpdateContactInfo } from '@/hooks/useTenantPortal'
import { getProfile, changePassword } from '@/api/authApi'
import useAuthStore from '@/store/authStore'
import ChangePasswordForm from '@/components/forms/ChangePasswordForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { getInitials } from '@/utils/formatters'

const contactSchema = z.object({
  phone: z.string().min(1, 'Phone is required').max(20),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
})

export default function TenantProfile() {
  const { user, updateUser } = useAuthStore()
  const queryClient = useQueryClient()

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
  })

  const profile = profileData?.data?.user ?? profileData?.user ?? user

  const contactMutation = useUpdateContactInfo()

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(contactSchema),
    values: {
      phone: profile?.phone ?? '',
      emergency_contact_name: profile?.emergency_contact_name ?? '',
      emergency_contact_phone: profile?.emergency_contact_phone ?? '',
    },
  })

  const onContactSubmit = (data) => {
    contactMutation.mutate(data, {
      onSuccess: (res) => {
        toast.success('Contact info updated')
        updateUser?.(res?.data ?? data)
        queryClient.invalidateQueries({ queryKey: ['profile'] })
      },
    })
  }

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => toast.success('Password changed successfully'),
    onError: (err) => toast.error(err?.response?.data?.message ?? 'Failed to change password'),
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[300px]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your account and contact information</p>
      </div>

      {/* Profile card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <User className="size-4" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="size-16">
              <AvatarImage src={profile?.avatar} />
              <AvatarFallback className="text-lg">{getInitials(profile?.name)}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-lg">{profile?.name}</h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Mail className="size-3.5" />
                {profile?.email}
              </p>
            </div>
          </div>
          <Separator className="my-4" />
          <p className="text-xs text-muted-foreground">
            Name and email cannot be changed from the portal. Contact your administrator for updates.
          </p>
        </CardContent>
      </Card>

      {/* Contact info (editable) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Phone className="size-4" />
            Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onContactSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                {...register('phone')}
                placeholder="Your phone number"
              />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <Separator />

            <p className="text-sm font-medium">Emergency Contact</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ec-name">Name</Label>
                <Input
                  id="ec-name"
                  {...register('emergency_contact_name')}
                  placeholder="Emergency contact name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ec-phone">Phone</Label>
                <Input
                  id="ec-phone"
                  {...register('emergency_contact_phone')}
                  placeholder="Emergency contact phone"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={contactMutation.isPending || !isDirty}>
                {contactMutation.isPending && <Loader2 className="size-4 mr-2 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Change password */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="size-4" />
            Change Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm
            onSubmit={(data) => passwordMutation.mutate(data)}
            isLoading={passwordMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  )
}
