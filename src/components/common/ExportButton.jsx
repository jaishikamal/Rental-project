import { Download, Loader2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

/**
 * ExportButton
 *
 * Props:
 *   options   — [{ label: string, format: string, onClick: (format) => void }]
 *   isLoading — shows spinner and disables the trigger
 */
export default function ExportButton({ options = [], isLoading = false }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Download className="mr-2 size-4" />
          )}
          Export
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {options.map((opt, idx) => (
          <DropdownMenuItem
            key={idx}
            onClick={() => opt.onClick(opt.format)}
            disabled={isLoading}
          >
            {opt.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
