import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useDebounce } from '@/hooks/useDebounce'

/**
 * SearchBar
 *
 * Props:
 *   value       — controlled value (parent manages this)
 *   onChange    — (debouncedValue: string) => void — called with debounced value
 *   placeholder — input placeholder text
 *   onClear     — called when X is pressed (in addition to onChange(''))
 *   debounceMs  — debounce delay in ms (default 300)
 *   className   — wrapper className
 */
export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
  debounceMs  = 300,
  className,
}) {
  const [localValue, setLocalValue] = useState(value ?? '')
  const debouncedValue = useDebounce(localValue, debounceMs)

  // Sync external value → local when the parent resets it
  useEffect(() => {
    if (value !== undefined) setLocalValue(value)
  }, [value])

  // Emit debounced changes upward
  useEffect(() => {
    onChange?.(debouncedValue)
  }, [debouncedValue]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleClear = () => {
    setLocalValue('')
    onClear?.()
    onChange?.('')
  }

  return (
    <div className={cn('relative flex items-center', className)}>
      <Search className="absolute left-3 size-4 text-muted-foreground pointer-events-none" />
      <Input
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-9"
      />
      {localValue && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 size-7 text-muted-foreground"
          onClick={handleClear}
          aria-label="Clear search"
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  )
}
