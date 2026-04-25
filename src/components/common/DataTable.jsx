import { isValidElement, useState } from 'react'
import { ChevronUp, ChevronDown, ChevronsUpDown, MoreHorizontal } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import EmptyState from './EmptyState'
import Pagination from './Pagination'

/**
 * DataTable
 *
 * Props:
 *   columns           — [{ key, label, render?, sortable?, width?, className? }]
 *   data              — row array (each row should have a unique .id field)
 *   isLoading         — shows 5 skeleton rows
 *   pagination        — { currentPage, lastPage, total, perPage }
 *   onPageChange      — (page) => void
 *   onSort            — ({ key, dir: 'asc'|'desc' }) => void
 *   emptyMessage      — text for empty state
 *   rowActions        — [{ label, icon?, onClick(row), show?(row), variant? }]
 *   selectable        — enables checkbox column
 *   onSelectionChange — (selectedIds[]) => void
 *   className         — wrapper className
 */
export default function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  pagination,
  onPageChange,
  onSort,
  emptyMessage = 'No data found',
  rowActions,
  selectable = false,
  onSelectionChange,
  rowClassName,
  className,
}) {
  // Ensure data is always an array
  const rows = Array.isArray(data) ? data : []

  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [selectedIds, setSelectedIds] = useState(new Set())

  const handleSort = (key) => {
    if (!onSort) return
    const newDir = sortKey === key && sortDir === 'asc' ? 'desc' : 'asc'
    setSortKey(key)
    setSortDir(newDir)
    onSort({ key, dir: newDir })
  }

  const handleSelectAll = (checked) => {
    const ids = checked ? new Set(rows.map((row) => row.id)) : new Set()
    setSelectedIds(ids)
    onSelectionChange?.([...ids])
  }

  const handleSelectRow = (id, checked) => {
    const next = new Set(selectedIds)
    if (checked) next.add(id)
    else next.delete(id)
    setSelectedIds(next)
    onSelectionChange?.([...next])
  }

  const allSelected   = rows.length > 0 && rows.every((row) => selectedIds.has(row.id))
  const someSelected  = rows.some((row) => selectedIds.has(row.id)) && !allSelected
  const hasActions    = rowActions && rowActions.length > 0
  const extraColCount = (selectable ? 1 : 0) + (hasActions ? 1 : 0)

  return (
    <div className={cn('space-y-4', className)}>
      {/* ── Table ── */}
      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full text-sm">
          {/* ── Head ── */}
          <thead className="sticky top-0 bg-background z-10 border-b border-border">
            <tr>
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <Checkbox
                    checked={allSelected || (someSelected ? 'indeterminate' : false)}
                    onCheckedChange={handleSelectAll}
                    aria-label="Select all rows"
                  />
                </th>
              )}

              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-left font-medium text-muted-foreground whitespace-nowrap',
                    col.sortable && onSort && 'cursor-pointer select-none hover:text-foreground',
                    col.className,
                  )}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && onSort && (
                      <span className="ml-0.5">
                        {sortKey === col.key ? (
                          sortDir === 'asc' ? (
                            <ChevronUp className="size-3.5" />
                          ) : (
                            <ChevronDown className="size-3.5" />
                          )
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-40" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}

              {hasActions && <th className="w-12 px-4 py-3" />}
            </tr>
          </thead>

          {/* ── Body ── */}
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  {selectable && (
                    <td className="px-4 py-3">
                      <Skeleton className="size-4 rounded" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <Skeleton className="h-4 w-full max-w-[160px] rounded" />
                    </td>
                  ))}
                  {hasActions && (
                    <td className="px-4 py-3">
                      <Skeleton className="size-7 rounded" />
                    </td>
                  )}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + extraColCount} className="py-12">
                  <EmptyState title={emptyMessage} />
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const visibleActions =
                  rowActions?.filter((a) => !a.show || a.show(row)) ?? []

                return (
                  <tr
                    key={row.id ?? idx}
                    className={cn(
                      "border-b border-border last:border-0 hover:bg-muted/40 transition-colors",
                      typeof rowClassName === 'function' ? rowClassName(row) : rowClassName,
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={selectedIds.has(row.id)}
                          onCheckedChange={(checked) => handleSelectRow(row.id, checked)}
                          aria-label={`Select row ${idx + 1}`}
                        />
                      </td>
                    )}

                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn('px-4 py-3 text-sm', col.className)}
                      >
                        {col.render
                          ? col.render(row)
                          : row[col.key] ?? '—'}
                      </td>
                    ))}

                    {hasActions && visibleActions.length > 0 && (
                      <td className="px-4 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              aria-label="Row actions"
                            >
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {visibleActions.map((action, aIdx) => (
                              <DropdownMenuItem
                                key={aIdx}
                                onClick={() => action.onClick(row)}
                                className={cn(
                                  action.variant === 'destructive' &&
                                    'text-destructive focus:text-destructive',
                                )}
                              >
                                {action.icon && (
                                  isValidElement(action.icon)
                                    ? action.icon
                                    : <action.icon className="mr-2 size-4" />
                                )}
                                {action.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )}

                    {/* No visible actions placeholder to keep column width */}
                    {hasActions && visibleActions.length === 0 && <td />}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {pagination && onPageChange && (
        <Pagination
          currentPage={pagination.currentPage}
          lastPage={pagination.lastPage}
          total={pagination.total}
          perPage={pagination.perPage}
          onPageChange={onPageChange}
        />
      )}
    </div>
  )
}
