import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Building2, Loader2, KeyRound, Mail, Shield, Home, Users, ChevronRight } from 'lucide-react'
import { useState, useEffect } from 'react'

import './Login.css'
import { login } from '@/api/authApi'
import useAuthStore from '@/store/authStore'
import { ROUTES } from '@/config/routes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// ── Validation schema ─────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  remember_me: z.boolean().optional(),
})

// ── Animated Background Orbs ──────────────────────────────────────────────────
function FloatingOrbs() {
  return (
    <div className="login-orbs-container">
      <div className="login-orb login-orb-1" />
      <div className="login-orb login-orb-2" />
      <div className="login-orb login-orb-3" />
      <div className="login-orb login-orb-4" />
    </div>
  )
}

// ── Feature Cards (left panel) ────────────────────────────────────────────────
const features = [
  { icon: Home, title: 'Property Tracking', desc: 'Manage all your properties in one place' },
  { icon: Users, title: 'Tenant Portal', desc: 'Seamless tenant communication' },
  { icon: Shield, title: 'Secure & Reliable', desc: 'Enterprise-grade data protection' },
]

function FeatureCard({ icon: Icon, title, desc, delay }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return (
    <div
      className="login-feature-card"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transitionDelay: `${delay}ms`,
      }}
    >
      <div className="login-feature-icon">
        <Icon size={20} />
      </div>
      <div>
        <h3 className="login-feature-title">{title}</h3>
        <p className="login-feature-desc">{desc}</p>
      </div>
    </div>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function Login() {
  const navigate = useNavigate()
  const { setAuth, getDefaultDashboard } = useAuthStore()
  const [isPending, startTransition] = useTransition()
  const [showPassword, setShowPassword] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember_me: false },
  })

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      const payload = data?.data ?? data
      const { user, token, roles, permissions } = payload
      // Merge roles + permissions into user object for the store
      setAuth({ ...user, roles: roles ?? [], permissions: permissions ?? [] }, token)
      toast.success(`Welcome back, ${user.name}!`)
      startTransition(() => {
        navigate(getDefaultDashboard(), { replace: true })
      })
    },
    onError: (err) => {
      // 422 validation errors: set on individual fields
      if (err?.errors) {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setError(field, { message: Array.isArray(messages) ? messages[0] : messages })
        })
        return
      }
      toast.error(err?.message ?? 'Login failed. Please try again.')
    },
  })

  const onSubmit = (values) => {
    mutation.mutate(values)
  }

  const isLoading = mutation.isPending || isPending

  return (
    <div className="login-page">
      {/* ── Left Panel: Branding + Animated Background ── */}
      <div className="login-left-panel">
        <FloatingOrbs />
        <div className="login-left-content">
          {/* Logo */}
          <div
            className="login-logo-group"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(-20px)',
            }}
          >
            <div className="login-logo-icon">
              <Building2 size={28} strokeWidth={2.2} />
            </div>
            <h1 className="login-brand-title">Rental PMS</h1>
          </div>

          {/* Tagline */}
          <div
            className="login-tagline-group"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transitionDelay: '200ms',
            }}
          >
            <h2 className="login-tagline">
              Manage your properties<br />
              <span className="login-tagline-highlight">with confidence.</span>
            </h2>
            <p className="login-tagline-sub">
              Streamline rent collection, maintenance tracking, and tenant management — all in one powerful platform.
            </p>
          </div>

          {/* Feature cards */}
          <div className="login-features-list">
            {features.map((f, i) => (
              <FeatureCard key={f.title} {...f} delay={500 + i * 150} />
            ))}
          </div>
        </div>

        {/* Decorative grid pattern */}
        <div className="login-grid-pattern" />
      </div>

      {/* ── Right Panel: Login Form ── */}
      <div className="login-right-panel">
        <div
          className="login-form-wrapper"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.97)',
          }}
        >
          {/* Mobile-only logo */}
          <div className="login-mobile-logo">
            <div className="login-logo-icon-sm">
              <Building2 size={22} />
            </div>
            <span className="login-mobile-brand">Rental PMS</span>
          </div>

          <div className="login-form-header">
            <h2 className="login-form-title">Welcome back</h2>
            <p className="login-form-subtitle">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="login-form">
            {/* Email */}
            <div className="login-field">
              <Label htmlFor="email" className="login-label">Email address</Label>
              <div className="login-input-wrapper">
                <Mail className="login-input-icon" size={18} />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  disabled={isLoading}
                  {...register('email')}
                  className={`login-input ${errors.email ? 'login-input-error' : ''}`}
                />
              </div>
              {errors.email && (
                <p className="login-error">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="login-field">
              <Label htmlFor="password" className="login-label">Password</Label>
              <div className="login-input-wrapper">
                <KeyRound className="login-input-icon" size={18} />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  disabled={isLoading}
                  {...register('password')}
                  className={`login-input ${errors.password ? 'login-input-error' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="login-password-toggle"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="login-error">{errors.password.message}</p>
              )}
            </div>

            {/* Remember me / Forgot */}
            <div className="login-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  {...register('remember_me')}
                  className="login-checkbox"
                />
                <span>Remember me</span>
              </label>
              <a href="#" className="login-forgot">
                Forgot password?
              </a>
            </div>

            {/* Submit */}
            <Button type="submit" className="login-submit-btn" disabled={isLoading} size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ChevronRight size={18} className="ml-1" />
                </>
              )}
            </Button>
          </form>

          <div className="login-divider">
            <span>or</span>
          </div>

          <p className="login-register-link">
            Don&apos;t have an account?{' '}
            <Link to={ROUTES.AUTH.REGISTER} className="login-register-anchor">
              Create one now <ChevronRight size={14} className="inline" />
            </Link>
          </p>

          <p className="login-footer">
            © {new Date().getFullYear()} Rental PMS. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
