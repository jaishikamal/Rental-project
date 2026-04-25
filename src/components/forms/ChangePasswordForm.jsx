import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z
  .object({
    current_password: z.string().min(1, 'Current password is required'),
    new_password:     z.string().min(8, 'New password must be at least 8 characters'),
    confirm_password: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: 'Passwords do not match',
    path:    ['confirm_password'],
  })

/**
 * ChangePasswordForm
 *
 * Props:
 *   onSubmit  — ({ current_password, new_password, confirm_password }) => void
 *   isLoading — disables submit
 */
export default function ChangePasswordForm({ onSubmit, isLoading = false }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      current_password: '',
      new_password:     '',
      confirm_password: '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="current_password">Current Password *</Label>
        <Input
          id="current_password"
          {...register('current_password')}
          type="password"
          placeholder="Your current password"
          autoComplete="current-password"
        />
        {errors.current_password && (
          <p className="text-xs text-destructive">{errors.current_password.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="new_password">New Password *</Label>
        <Input
          id="new_password"
          {...register('new_password')}
          type="password"
          placeholder="Min 8 characters"
          autoComplete="new-password"
        />
        {errors.new_password && (
          <p className="text-xs text-destructive">{errors.new_password.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm_password">Confirm New Password *</Label>
        <Input
          id="confirm_password"
          {...register('confirm_password')}
          type="password"
          placeholder="Repeat new password"
          autoComplete="new-password"
        />
        {errors.confirm_password && (
          <p className="text-xs text-destructive">{errors.confirm_password.message}</p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          Change Password
        </Button>
      </div>
    </form>
  )
}
