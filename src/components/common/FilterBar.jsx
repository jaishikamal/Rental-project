import { useState } from 'react'
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

/**
 * FilterBar
 *
 * Props:
 *   filters  — [{ key, label, type: 'select'|'input'|'date'|'daterange', options?[{value,label}] }]
 *   values   — { [key]: string }
 *   onChange — (key: string, value: string) => void
 *   onReset  — () => void
 *   onApply  — optional; if provided shows an "Apply Filters" button
 */
export default function FilterBar({ filters = [], values = {}, onChange, onReset, onApply }) {
  const [open, setOpen] = useState(false)

  const activeCount = Object.values(values).filter((v) => v !== '' && v != null).length

  return (
    <div className="border border-border rounded-lg bg-background">
      {/* ── Toggle header ── */}
      <div className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
          onClick={() => setOpen((p) => !p)}
          aria-expanded={open}
        >
          <SlidersHorizontal className="size-4" />
          Filters
          {activeCount > 0 && (
            <Badge className="h-5 min-w-[20px] rounded-full px-1 flex items-center justify-center text-xs">
              {activeCount}
            </Badge>
          )}
          {open
            ? <ChevronUp className="size-4 ml-1 text-muted-foreground" />
            : <ChevronDown className="size-4 ml-1 text-muted-foreground" />}
        </button>

        {activeCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-muted-foreground h-7 text-xs"
          >
            <RotateCcw className="mr-1 size-3.5" />
            Reset All
          </Button>
        )}
      </div>

      {/* ── Filter fields ── */}
      {open && (
        <div className="border-t border-border px-4 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filters.map((filter) => (
              <div key={filter.key} className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {filter.label}
                </Label>

                {filter.type === 'select' && (
                  <Select
                    value={values[filter.key] ?? ''}
                    onValueChange={(v) => onChange(filter.key, v === '__all__' ? '' : v)}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder={`All ${filter.label}`} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all__">All {filter.label}</SelectItem>
                      {filter.options?.map((opt) => (
                        <SelectItem key={opt.value} value={String(opt.value)}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {filter.type === 'input' && (
                  <Input
                    value={values[filter.key] ?? ''}
                    onChange={(e) => onChange(filter.key, e.target.value)}
                    placeholder={`Search ${filter.label.toLowerCase()}...`}
                    className="h-9"
                  />
                )}

                {filter.type === 'date' && (
                  <Input
                    type="date"
                    value={values[filter.key] ?? ''}
                    onChange={(e) => onChange(filter.key, e.target.value)}
                    className="h-9"
                  />
                )}

                {filter.type === 'daterange' && (
                  <div className="flex gap-2">
                    <Input
                      type="date"
                      value={values[`${filter.key}_from`] ?? ''}
                      onChange={(e) => onChange(`${filter.key}_from`, e.target.value)}
                      className="h-9 flex-1"
                      aria-label={`${filter.label} from`}
                    />
                    <Input
                      type="date"
                      value={values[`${filter.key}_to`] ?? ''}
                      onChange={(e) => onChange(`${filter.key}_to`, e.target.value)}
                      className="h-9 flex-1"
                      aria-label={`${filter.label} to`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {onApply && (
            <div className="mt-4 flex justify-end">
              <Button type="button" size="sm" onClick={onApply}>
                Apply Filters
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
