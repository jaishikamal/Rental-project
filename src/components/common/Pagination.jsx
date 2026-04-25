import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Build a page number array with ellipsis markers for large page counts.
 * e.g. [1, '...', 4, 5, 6, '...', 12]
 */
function getPageNumbers(current, last) {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1)

  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', last]
  }
  if (current >= last - 3) {
    return [1, '...', last - 4, last - 3, last - 2, last - 1, last]
  }
  return [1, '...', current - 1, current, current + 1, '...', last]
}

/**
 * Pagination
 *
 * Props:
 *   currentPage  — 1-based current page
 *   lastPage     — total number of pages
 *   total        — total record count
 *   perPage      — records per page
 *   onPageChange — (page: number) => void
 */
export default function Pagination({ currentPage, lastPage, total, perPage, onPageChange }) {
  const start = total > 0 ? (currentPage - 1) * perPage + 1 : 0
  const end   = Math.min(currentPage * perPage, total)

  if (!lastPage || lastPage <= 1) {
    return (
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Showing {start}–{end} of {total} results</span>
      </div>
    )
  }

  const pages = getPageNumbers(currentPage, lastPage)

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">
        Showing {start}–{end} of {total} results
      </span>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        {pages.map((page, idx) =>
          page === '...' ? (
            <span key={`e-${idx}`} className="px-2 text-muted-foreground select-none">
              …
            </span>
          ) : (
            <Button
              key={page}
              variant={page === currentPage ? 'default' : 'outline'}
              size="sm"
              className="min-w-[32px]"
              onClick={() => onPageChange(page)}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </Button>
          ),
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
