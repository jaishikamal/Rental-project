import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function ServerError() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
      <h1 className="text-7xl font-black text-destructive">500</h1>
      <p className="text-xl font-semibold text-foreground">Server error</p>
      <p className="text-muted-foreground max-w-sm">
        Something went wrong on our end. Please try again later.
      </p>
      <div className="flex gap-3">
        <Button onClick={() => window.location.reload()}>Reload page</Button>
        <Button asChild variant="outline">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </div>
  )
}
