import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
      <h1 className="text-7xl font-black text-primary">404</h1>
      <p className="text-xl font-semibold text-foreground">Page not found</p>
      <p className="text-muted-foreground max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Button asChild><Link to="/">Go home</Link></Button>
    </div>
  )
}
