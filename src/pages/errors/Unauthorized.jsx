import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
      <h1 className="text-7xl font-black text-destructive">403</h1>
      <p className="text-xl font-semibold text-foreground">Access denied</p>
      <p className="text-muted-foreground max-w-sm">
        You don't have permission to view this page.
      </p>
      <Button asChild variant="outline"><Link to="/">Go home</Link></Button>
    </div>
  )
}
