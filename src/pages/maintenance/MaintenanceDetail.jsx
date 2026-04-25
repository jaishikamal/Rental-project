import { useState, useCallback, useTransition } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Trash2, Loader2, Upload, UserPlus, Play, CheckCircle,
  XCircle, Clock, Wrench, Calendar, Building2, User, AlertTriangle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Avatar, AvatarImage, AvatarFallback,
} from '@/components/ui/avatar'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import ImageGallery from '@/components/common/ImageGallery'
import FileUpload from '@/components/common/FileUpload'
import {
  useMaintenanceRequest, useDeleteMaintenanceRequest,
  useAssignMaintenance, useUpdateMaintenanceStatus,
  useCompleteMaintenance, useUploadMaintenanceImages,
} from '@/hooks/useMaintenance'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import {
  MAINTENANCE_PRIORITIES, MAINTENANCE_STATUSES,
} from '@/utils/constants'
import { formatDate, formatRelativeTime, formatCurrency, getInitials } from '@/utils/formatters'

// ── Status Timeline ───────────────────────────────────────────────────────────

const TIMELINE_STEPS = [
  { key: 'pending',     label: 'Submitted',   icon: Clock },
  { key: 'assigned',    label: 'Assigned',     icon: UserPlus },
  { key: 'in_progress', label: 'In Progress',  icon: Play },
  { key: 'completed',   label: 'Completed',    icon: CheckCircle },
]

const STATUS_ORDER = { pending: 0, assigned: 1, in_progress: 2, completed: 3, cancelled: -1, rejected: -1 }

function StatusTimeline({ currentStatus }) {
  const currentIdx = STATUS_ORDER[currentStatus] ?? -1
  if (currentStatus === 'cancelled' || currentStatus === 'rejected') {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/20">
        <XCircle className="size-5 text-destructive" />
        <span className="text-sm font-medium capitalize text-destructive">{currentStatus}</span>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-0">
      {TIMELINE_STEPS.map((step, idx) => {
        const done = idx <= currentIdx
        const Icon = step.icon
        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={`size-8 rounded-full flex items-center justify-center ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                <Icon className="size-4" />
              </div>
              <span className={`text-[10px] ${done ? 'font-semibold' : 'text-muted-foreground'}`}>{step.label}</span>
            </div>
            {idx < TIMELINE_STEPS.length - 1 && (
              <div className={`h-0.5 w-8 mx-1 mt-[-16px] ${idx < currentIdx ? 'bg-primary' : 'bg-muted'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Priority Badge ────────────────────────────────────────────────────────────

function PriorityBadge({ priority }) {
  const conf = MAINTENANCE_PRIORITIES.find((p) => p.value === priority)
  const colorMap = {
    blue:   'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
    amber:  'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
    orange: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
    red:    'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorMap[conf?.color] ?? colorMap.blue}`}>
      {conf?.label ?? priority}
    </span>
  )
}

// ── Info Row ──────────────────────────────────────────────────────────────────

function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-2">
      {Icon && <Icon className="size-4 mt-0.5 text-muted-foreground shrink-0" />}
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="text-sm font-medium">{children ?? '—'}</div>
      </div>
    </div>
  )
}

// ── Assign Dialog ─────────────────────────────────────────────────────────────

function AssignDialog({ open, onOpenChange, onSubmit, isPending }) {
  const [assignedTo, setAssignedTo] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = () => {
    onSubmit({
      assigned_to: assignedTo || undefined,
      scheduled_date: scheduledDate || undefined,
      notes: notes || undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Request</DialogTitle>
          <DialogDescription>Assign this maintenance request to a technician.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="assign-to">Assigned To (Name / ID)</Label>
            <Input id="assign-to" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="Technician name or ID" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="scheduled-date">Scheduled Date</Label>
            <Input id="scheduled-date" type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="assign-notes">Notes</Label>
            <Textarea id="assign-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Assign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Complete Dialog ───────────────────────────────────────────────────────────

function CompleteDialog({ open, onOpenChange, onSubmit, isPending }) {
  const [actualCost, setActualCost] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = () => {
    onSubmit({
      actual_cost: actualCost ? Number(actualCost) : undefined,
      notes: notes || undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Request</DialogTitle>
          <DialogDescription>Mark this request as completed.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="actual-cost">Actual Cost</Label>
            <Input id="actual-cost" type="number" min="0" step="0.01" value={actualCost} onChange={(e) => setActualCost(e.target.value)} placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="complete-notes">Completion Notes</Label>
            <Textarea id="complete-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Work performed..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Complete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Upload Images Dialog ──────────────────────────────────────────────────────

function UploadDialog({ open, onOpenChange, onSubmit, isPending }) {
  const [files, setFiles] = useState([])

  const handleSubmit = () => {
    const fd = new FormData()
    files.forEach((f) => fd.append('images[]', f))
    onSubmit(fd)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Images</DialogTitle>
          <DialogDescription>Add photos of the maintenance issue or repair.</DialogDescription>
        </DialogHeader>
        <FileUpload
          onFilesSelected={setFiles}
          accept={{ 'image/*': ['.jpg','.jpeg','.png','.webp'] }}
          maxFiles={5}
          multiple
          label="Photos"
          description="Up to 5 images, max 5 MB each."
          isUploading={isPending}
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending || files.length === 0}>
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Upload ({files.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function MaintenanceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { data, isLoading, isError, refetch } = useMaintenanceRequest(id)
  const deleteMutation   = useDeleteMaintenanceRequest()
  const assignMutation   = useAssignMaintenance()
  const statusMutation   = useUpdateMaintenanceStatus()
  const completeMutation = useCompleteMaintenance()
  const uploadMutation   = useUploadMaintenanceImages()

  const [assignOpen, setAssignOpen]     = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [uploadOpen, setUploadOpen]     = useState(false)

  const request = data?.data ?? data ?? null

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const handleDelete = useCallback(async () => {
    const ok = await confirm({
      title: 'Delete Request?',
      description: `This will permanently remove request ${request?.request_code ?? `#${id}`}.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteMutation.mutate(id, { onSuccess: () => goTo('/maintenance') })
  }, [confirm, deleteMutation, id, request, goTo])

  const handleAssign = useCallback((data) => {
    assignMutation.mutate({ id, data }, { onSuccess: () => setAssignOpen(false) })
  }, [assignMutation, id])

  const handleStatusChange = useCallback((status) => {
    statusMutation.mutate({ id, data: { status } })
  }, [statusMutation, id])

  const handleComplete = useCallback((data) => {
    completeMutation.mutate({ id, data }, { onSuccess: () => setCompleteOpen(false) })
  }, [completeMutation, id])

  const handleUpload = useCallback((formData) => {
    uploadMutation.mutate({ id, formData }, { onSuccess: () => setUploadOpen(false) })
  }, [uploadMutation, id])

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-48" />
        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 space-y-5">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (isError || !request) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-muted-foreground text-sm">Failed to load maintenance request.</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
          <Button variant="outline" size="sm" onClick={() => goTo('/maintenance')}>Back</Button>
        </div>
      </div>
    )
  }

  const tenant   = request.tenant ?? request.reported_by
  const prop     = request.property ?? request.unit?.property
  const unit     = request.unit
  const assignee = request.assigned_to ?? request.assignee
  const images   = request.images ?? []
  const status   = request.status
  const isTerminal = status === 'completed' || status === 'cancelled' || status === 'rejected'

  return (
    <div className="space-y-5">
      <PageHeader
        title="Maintenance Details"
        breadcrumbs={[
          { label: 'Maintenance', href: '/maintenance' },
          { label: request.request_code ?? `#${id}` },
        ]}
        actions={[
          {
            label: 'Back',
            icon: <ArrowLeft className="size-4 mr-1" />,
            onClick: () => goTo('/maintenance'),
            variant: 'outline',
          },
        ]}
      />

      <div className="grid md:grid-cols-3 gap-5">
        {/* ── Left Column (2/3) ── */}
        <div className="md:col-span-2 space-y-5">
          {/* Header Card */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm text-muted-foreground">{request.request_code ?? `#${id}`}</span>
                    <PriorityBadge priority={request.priority} />
                    <StatusBadge status={status} />
                  </div>
                  <CardTitle className="text-xl">{request.title}</CardTitle>
                  <Badge variant="outline" className="capitalize text-xs">
                    {request.category?.replace(/_/g, ' ') ?? '—'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Description */}
              {request.description && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                  <p className="text-sm whitespace-pre-wrap">{request.description}</p>
                </div>
              )}

              {/* Image Gallery */}
              {images.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Photos</p>
                  <ImageGallery images={images} />
                </div>
              )}

              <Separator />

              {/* Status Timeline */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-3">Progress</p>
                <StatusTimeline currentStatus={status} />
              </div>

              {/* Cost Section */}
              {(request.estimated_cost != null || request.actual_cost != null) && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Cost</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="rounded-lg border p-3 text-center">
                        <p className="text-xs text-muted-foreground">Estimated</p>
                        <p className="text-lg font-semibold">{request.estimated_cost != null ? formatCurrency(request.estimated_cost) : '—'}</p>
                      </div>
                      <div className="rounded-lg border p-3 text-center">
                        <p className="text-xs text-muted-foreground">Actual</p>
                        <p className="text-lg font-semibold">{request.actual_cost != null ? formatCurrency(request.actual_cost) : '—'}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Notes */}
              {request.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm whitespace-pre-wrap">{request.notes}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          {!isTerminal && can('maintenance-update-status') && (
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-muted-foreground mb-3">Actions</p>
                <div className="flex flex-wrap gap-2">
                  {status === 'pending' && can('maintenance-assign') && (
                    <Button size="sm" onClick={() => setAssignOpen(true)}>
                      <UserPlus className="size-4 mr-1.5" /> Assign
                    </Button>
                  )}
                  {status === 'assigned' && (
                    <Button size="sm" onClick={() => handleStatusChange('in_progress')} disabled={statusMutation.isPending}>
                      {statusMutation.isPending ? <Loader2 className="size-4 mr-1.5 animate-spin" /> : <Play className="size-4 mr-1.5" />}
                      Start Work
                    </Button>
                  )}
                  {status === 'in_progress' && (
                    <Button size="sm" onClick={() => setCompleteOpen(true)}>
                      <CheckCircle className="size-4 mr-1.5" /> Complete
                    </Button>
                  )}
                  {(status === 'pending' || status === 'assigned') && (
                    <Button
                      size="sm" variant="destructive"
                      onClick={() => handleStatusChange('rejected')}
                      disabled={statusMutation.isPending}
                    >
                      <XCircle className="size-4 mr-1.5" /> Reject
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => setUploadOpen(true)}>
                    <Upload className="size-4 mr-1.5" /> Upload Images
                  </Button>
                  {can('maintenance-delete') && (
                    <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleteMutation.isPending}>
                      <Trash2 className="size-4 mr-1.5" /> Delete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── Right Column (1/3) ── */}
        <div className="space-y-5">
          {/* Property / Unit Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Location</CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow icon={Building2} label="Property">
                {prop ? <Link to={`/properties/${prop.id}`} className="hover:underline">{prop.title}</Link> : '—'}
              </InfoRow>
              {unit && (
                <InfoRow icon={Building2} label="Unit">
                  <Link to={`/properties/${prop?.id}/units/${unit.id}`} className="hover:underline">
                    Unit {unit.unit_number}
                  </Link>
                </InfoRow>
              )}
            </CardContent>
          </Card>

          {/* Tenant Card */}
          {tenant && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Reported By</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="size-9">
                    {tenant.avatar && <AvatarImage src={tenant.avatar} />}
                    <AvatarFallback className="text-xs">
                      {getInitials(tenant.full_name ?? `${tenant.first_name ?? ''} ${tenant.last_name ?? ''}`)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <Link to={`/tenants/${tenant.id}`} className="text-sm font-medium hover:underline">
                      {tenant.full_name ?? `${tenant.first_name ?? ''} ${tenant.last_name ?? ''}`}
                    </Link>
                    {tenant.email && <p className="text-xs text-muted-foreground">{tenant.email}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Assigned To Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Assigned To</CardTitle>
            </CardHeader>
            <CardContent>
              {assignee ? (
                <div className="flex items-center gap-3">
                  <Avatar className="size-9">
                    {assignee.avatar && <AvatarImage src={assignee.avatar} />}
                    <AvatarFallback className="text-xs">
                      {getInitials(assignee.name ?? assignee.full_name ?? '')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{assignee.name ?? assignee.full_name ?? '—'}</p>
                    {assignee.email && <p className="text-xs text-muted-foreground">{assignee.email}</p>}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not yet assigned</p>
              )}
            </CardContent>
          </Card>

          {/* Dates Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Dates</CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow icon={Calendar} label="Submitted">
                {request.created_at ? formatRelativeTime(request.created_at) : '—'}
              </InfoRow>
              <InfoRow icon={Calendar} label="Scheduled">
                {request.scheduled_date ? formatDate(request.scheduled_date) : '—'}
              </InfoRow>
              <InfoRow icon={Calendar} label="Completed">
                {request.completed_at ? formatDate(request.completed_at) : '—'}
              </InfoRow>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialogs */}
      <AssignDialog
        open={assignOpen} onOpenChange={setAssignOpen}
        onSubmit={handleAssign} isPending={assignMutation.isPending}
      />
      <CompleteDialog
        open={completeOpen} onOpenChange={setCompleteOpen}
        onSubmit={handleComplete} isPending={completeMutation.isPending}
      />
      <UploadDialog
        open={uploadOpen} onOpenChange={setUploadOpen}
        onSubmit={handleUpload} isPending={uploadMutation.isPending}
      />
    </div>
  )
}
