import { Building2 } from 'lucide-react'

export default function PageLoader({ message = 'Loading…' }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50">
      <div className="flex flex-col items-center gap-4">
        {/* Animated logo */}
        <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground shadow-xl animate-pulse">
          <Building2 className="w-8 h-8" />
        </div>

        {/* Brand */}
        <div className="text-center">
          <p className="text-lg font-semibold text-foreground tracking-tight">Rental PMS</p>
          <p className="text-sm text-muted-foreground mt-0.5">{message}</p>
        </div>

        {/* Spinner bar */}
        <div className="w-40 h-1 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-primary rounded-full animate-[loading_1.4s_ease-in-out_infinite]" />
        </div>
      </div>

      <style>{`
        @keyframes loading {
          0%   { width: 0%;   margin-left: 0; }
          50%  { width: 70%;  margin-left: 15%; }
          100% { width: 0%;   margin-left: 100%; }
        }
      `}</style>
    </div>
  )
}
