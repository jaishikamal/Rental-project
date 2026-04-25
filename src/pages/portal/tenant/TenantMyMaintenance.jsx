import { useState, useMemo } from 'react'
import { Plus, Wrench, ImageIcon, Loader2 } from 'lucide-react'

import {
  useTenantPortalMaintenance,
  useSubmitMaintenanceRequest,
} from '@/hooks/useTenantPortal'
import { MAINTENANCE_CATEGORIES, MAINTENANCE_PRIORITIES } from '@/utils/constants'
import { formatDate, formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import StatusBadge from '@/components/common/StatusBadge'
import MaintenanceProgressStepper from '@/components/portal/MaintenanceProgressStepper'
import FileUpload from '@/components/common/FileUpload'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function SubmitMaintenanceDialog({ onSuccess }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState('medium')
  const [images, setImages] = useState([])

  const submitMutation = useSubmitMaintenanceRequest()

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('title', title)
    formData.append('description', description)
    formData.append('category', category)
    formData.append('priority', priority)
    images.forEach((file) => formData.append('images[]', file))

    submitMutation.mutate(formData, {
      onSuccess: () => {
        setOpen(false)
        setTitle('')
        setDescription('')
        setCategory('')
        setPriority('medium')
        setImages([])
        onSuccess?.()
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4 mr-2" />
          New Request
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit Maintenance Request</DialogTitle>
          <DialogDescription>Describe the issue and we'll get it resolved.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mr-title">Title</Label>
            <Input
              id="mr-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of the issue"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {MAINTENANCE_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MAINTENANCE_PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mr-desc">Description</Label>
            <Textarea
              id="mr-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide more details about the issue..."
              rows={4}
              required
            />
          </div>

          <FileUpload
            onFilesSelected={setImages}
            accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }}
            maxSizeMB={5}
            maxFiles={5}
            multiple
            label="Attach Photos (optional)"
            description="Upload up to 5 photos (max 5MB each)"
          />

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={submitMutation.isPending || !title || !category}>
              {submitMutation.isPending && <Loader2 className="size-4 mr-2 animate-spin" />}
              Submit Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function RequestCard({ request }) {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm truncate">{request.title}</h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <StatusBadge status={request.status} type="maintenance" />
              <Badge variant="outline" className="text-[10px] capitalize">
                {request.category?.replace('_', ' ')}
              </Badge>
              <Badge variant="outline" className="text-[10px] capitalize">
                {request.priority}
              </Badge>
            </div>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">
            {formatRelativeTime(request.created_at)}
          </span>
        </div>

        {request.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{request.description}</p>
        )}

        <MaintenanceProgressStepper
          status={request.status}
          created_at={request.created_at}
          assigned_at={request.assigned_at}
          scheduled_date={request.scheduled_date}
          completed_date={request.completed_date}
        />

        {request.images?.length > 0 && (
          <div className="flex gap-2 overflow-x-auto py-1">
            {request.images.map((img, i) => (
              <a
                key={i}
                href={img.url ?? img}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0"
              >
                <img
                  src={img.thumbnail ?? img.url ?? img}
                  alt={`Issue photo ${i + 1}`}
                  className="size-16 rounded-lg object-cover border"
                />
              </a>
            ))}
          </div>
        )}

        {request.admin_notes && (
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">Admin Notes</p>
            <p className="text-sm">{request.admin_notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function TenantMyMaintenance() {
  const [tab, setTab] = useState('all')
  const { data, isLoading, refetch } = useTenantPortalMaintenance({})

  const requests = data?.data ?? data ?? []

  const filtered = useMemo(() => {
    if (!Array.isArray(requests)) return []
    if (tab === 'all') return requests
    if (tab === 'open') return requests.filter((r) => ['pending', 'assigned'].includes(r.status))
    if (tab === 'in_progress') return requests.filter((r) => r.status === 'in_progress')
    if (tab === 'completed') return requests.filter((r) => ['completed', 'cancelled', 'rejected'].includes(r.status))
    return requests
  }, [requests, tab])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Maintenance Requests</h1>
          <p className="text-sm text-muted-foreground">Submit and track maintenance requests</p>
        </div>
        <SubmitMaintenanceDialog onSuccess={refetch} />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Wrench className="size-12 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No maintenance requests found.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
