import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Building2, User, FileText, DollarSign, Clock, X } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useGlobalSearch } from '@/hooks/useSearch'

// ── Recent searches (localStorage) ───────────────────────────────────────────
const RECENT_KEY = 'rental_pms_recent_searches'
const MAX_RECENT = 5

function getRecent() {
  try   { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') }
  catch { return [] }
}
function saveRecent(q) {
  const prev = getRecent()
  const next = [q, ...prev.filter((s) => s !== q)].slice(0, MAX_RECENT)
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
}

// ── Result group config ───────────────────────────────────────────────────────
const GROUPS = {
  properties: {
    icon:    Building2,
    label:   'Properties',
    getPath: (r) => `/properties/${r.id}`,
    getText: (r) => `${r.title} · ${r.city ?? ''}`,
  },
  tenants: {
    icon:    User,
    label:   'Tenants',
    getPath: (r) => `/tenants/${r.id}`,
    getText: (r) => `${r.full_name} · ${r.email ?? ''}`,
  },
  leases: {
    icon:    FileText,
    label:   'Leases',
    getPath: (r) => `/leases/${r.id}`,
    getText: (r) => `${r.lease_code ?? ''} · ${r.tenant_name ?? ''} ${r.unit_number ?? ''}`.trim(),
  },
  payments: {
    icon:    DollarSign,
    label:   'Payments',
    getPath: (r) => `/payments/${r.id}`,
    getText: (r) => `${r.reference ?? ''} · ${r.amount ?? ''}`,
  },
}

/**
 * GlobalSearch
 *
 * Props:
 *   open        — controlled open state
 *   onOpenChange — (boolean) => void
 *
 * Can also be opened via ⌘K / Ctrl+K keyboard shortcut.
 */
export default function GlobalSearch({ open, onOpenChange }) {
  const [q, setQ]         = useState('')
  const inputRef          = useRef(null)
  const navigate          = useNavigate()
  const recent            = getRecent()
  const { data, isLoading } = useGlobalSearch(q)

  // ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const down = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        onOpenChange(true)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [onOpenChange])

  // Auto-focus when opened, clear query on close
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setQ('')
    }
  }, [open])

  const handleNavigate = (path, term) => {
    saveRecent(term || q)
    onOpenChange(false)
    navigate(path)
  }

  const hasResults = data && Object.keys(GROUPS).some((k) => (data[k]?.length ?? 0) > 0)
  const showRecent = !q && recent.length > 0
  const showEmpty  = q.length > 2 && !isLoading && !hasResults

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-lg p-0 gap-0 overflow-hidden">
        {/* ── Search input ── */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="size-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search properties, tenants, leases, payments…"
            className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
          />
          {q && (
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setQ('')}
              aria-label="Clear"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* ── Results panel ── */}
        <div className="max-h-[60vh] overflow-y-auto py-2">

          {/* Loading skeletons */}
          {isLoading && q.length > 2 && (
            <div className="px-4 py-2 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="size-8 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty */}
          {showEmpty && (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No results for &ldquo;<strong>{q}</strong>&rdquo;
              </p>
            </div>
          )}

          {/* Recent searches */}
          {showRecent && (
            <div>
              <p className="px-4 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Recent Searches
              </p>
              {recent.map((s, idx) => (
                <button
                  key={idx}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted/60 transition-colors text-sm text-left"
                  onClick={() => setQ(s)}
                >
                  <Clock className="size-4 text-muted-foreground shrink-0" />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          )}

          {/* Grouped results */}
          {hasResults &&
            Object.entries(GROUPS).map(([key, cfg]) => {
              const results = data?.[key]
              if (!results?.length) return null
              const Icon = cfg.icon

              return (
                <div key={key}>
                  <p className="px-4 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {cfg.label}
                  </p>
                  {results.map((result) => (
                    <button
                      key={result.id}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted/60 transition-colors text-sm text-left"
                      onClick={() => handleNavigate(cfg.getPath(result), cfg.getText(result))}
                    >
                      <Icon className="size-4 text-muted-foreground shrink-0" />
                      <span className="truncate">{cfg.getText(result)}</span>
                    </button>
                  ))}
                </div>
              )
            })}
        </div>

        {/* ── Footer hint ── */}
        <div className="border-t border-border px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground">
          <span>↵ to select</span>
          <span>Esc to close</span>
          <span className="ml-auto">⌘K to open</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
