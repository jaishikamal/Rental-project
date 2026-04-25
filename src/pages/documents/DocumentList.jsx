import { useTransition, useMemo, useCallback, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { Plus, Download, ShieldCheck, Trash2, AlertCircle, FileText, CalendarIcon, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import FileUpload from '@/components/common/FileUpload'
import { useDocuments, useDeleteDocument, useVerifyDocument, useDownloadDocument, useCreateDocument } from '@/hooks/useDocuments'
import { useUrlParams } from '@/hooks/useUrlParams'
import { usePermission } from '@/hooks/usePermission'
import { useConfirm } from '@/hooks/useConfirm'
import { formatDate, formatFileSize } from '@/utils/formatters'
import { DOCUMENT_TYPES } from '@/utils/constants'
import usePageTitle from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils'

// Map full Laravel model class => readable label and link path
const ENTITY_MAP = {
  'App\\Models\\Tenant':             { label: 'Tenant',      path: (id) => '/tenants/' + id },
  'App\\Models\\Property':           { label: 'Property',    path: (id) => '/properties/' + id },
  'App\\Models\\PropertyUnit':       { label: 'Unit',        path: (id) => '/units/' + id },
  'App\\Models\\Lease':              { label: 'Lease',       path: (id) => '/leases/' + id },
  'App\\Models\\MaintenanceRequest': { label: 'Maintenance', path: (id) => '/maintenance/' + id },
}

// Documentable type options for upload form
const DOCUMENTABLE_TYPES = [
  { value: 'tenant',      label: 'Tenant' },
  { value: 'property',    label: 'Property' },
  { value: 'unit',        label: 'Unit' },
  { value: 'lease',       label: 'Lease' },
  { value: 'maintenance', label: 'Maintenance Request' },
]

const uploadSchema = z.object({
  title:             z.string().min(1, 'Title is required'),
  document_type:     z.string().min(1, 'Document type is required'),
  documentable_type: z.string().min(1, 'Entity type is required'),
  documentable_id:   z.coerce.number().positive('Entity ID is required'),
  expires_at:        z.date().optional().nullable(),
})

// Upload dialog
function UploadDialog({ open, onOpenChange, onSuccess }) {
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [expiryOpen, setExpiryOpen] = useState(false)
  const createDocument = useCreateDocument()

  const { register, handleSubmit, control, reset, setError, formState: { errors } } = useForm({
    resolver: zodResolver(uploadSchema),
    defaultValues: { title: '', document_type: '', documentable_type: '', documentable_id: '', expires_at: null },
  })

  const handleClose = () => {
    onOpenChange(false)
    reset()
    setFile(null)
    setFileError('')
  }

  const onSubmit = (data) => {
    if (!file) { setFileError('File is required.'); return }
    setFileError('')
    const fd = new FormData()
    fd.append('title',             data.title)
    fd.append('document_type',     data.document_type)
    fd.append('documentable_type', data.documentable_type)
    fd.append('documentable_id',   data.documentable_id)
    if (data.expires_at) fd.append('expires_at', format(data.expires_at, 'yyyy-MM-dd'))
    fd.append('file', file)
    createDocument.mutate(fd, {
      onSuccess: () => { handleClose(); onSuccess?.() },
      onError: (err) => {
        // Map backend validation errors to individual form fields
        const fieldErrors = err?.errors ?? {}
        const knownFields = ['title', 'document_type', 'documentable_type', 'documentable_id', 'expires_at']
        knownFields.forEach((field) => {
          if (fieldErrors[field]) {
            setError(field, { message: Array.isArray(fieldErrors[field]) ? fieldErrors[field][0] : fieldErrors[field] })
          }
        })
        if (fieldErrors.file) {
          setFileError(Array.isArray(fieldErrors.file) ? fieldErrors.file[0] : fieldErrors.file)
        }
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input {...register('title')} placeholder="e.g. Lease Agreement 2025" />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          {/* Document type */}
          <div className="space-y-1.5">
            <Label>Document Type *</Label>
            <Controller name="document_type" control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.document_type && <p className="text-xs text-destructive">{errors.document_type.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Entity type */}
            <div className="space-y-1.5">
              <Label>Linked To *</Label>
              <Controller name="documentable_type" control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue placeholder="Entity type" /></SelectTrigger>
                    <SelectContent>
                      {DOCUMENTABLE_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.documentable_type && <p className="text-xs text-destructive">{errors.documentable_type.message}</p>}
            </div>
            {/* Entity ID */}
            <div className="space-y-1.5">
              <Label>Entity ID *</Label>
              <Input {...register('documentable_id')} type="number" min={1} placeholder="e.g. 5" />
              {errors.documentable_id && <p className="text-xs text-destructive">{errors.documentable_id.message}</p>}
            </div>
          </div>

          {/* Expiry date */}
          <div className="space-y-1.5">
            <Label>Expiry Date (optional)</Label>
            <Controller name="expires_at" control={control}
              render={({ field }) => (
                <Popover open={expiryOpen} onOpenChange={setExpiryOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn('w-full justify-start font-normal', !field.value && 'text-muted-foreground')}>
                      <CalendarIcon className="mr-2 size-4" />
                      {field.value ? format(field.value, 'PPP') : 'Pick expiry date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value ?? undefined}
                      onSelect={(d) => { field.onChange(d ?? null); setExpiryOpen(false) }}
                      fromDate={new Date()} initialFocus />
                  </PopoverContent>
                </Popover>
              )}
            />
          </div>

          {/* File */}
          <FileUpload
            onFilesSelected={setFile}
            accept={{ 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.jpeg', '.png', '.gif'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] }}
            maxSizeMB={10}
            maxFiles={1}
            label="File *"
            description="PDF, DOC, DOCX, images up to 10 MB"
          />
          {fileError && <p className="text-xs text-destructive">{fileError}</p>}

          <div className="flex justify-end gap-3 pt-1">
            <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
            <Button type="submit" disabled={createDocument.isPending}>
              {createDocument.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Upload
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Columns
function buildColumns() {
  return [
    {
      key: 'title',
      label: 'Document',
      render: (row) => (
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-muted-foreground shrink-0" />
          <div>
            <p className="text-sm font-medium">{row.title ?? ('Document #' + row.id)}</p>
            {row.file_size_human && (
              <p className="text-xs text-muted-foreground">{row.file_size_human}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'document_type',
      label: 'Type',
      render: (row) => {
        const found = DOCUMENT_TYPES.find((t) => t.value === row.document_type)
        return (
          <Badge variant="outline" className="text-xs">
            {found ? found.label : (row.document_type ?? '-')}
          </Badge>
        )
      },
    },
    {
      key: 'documentable_type',
      label: 'Related To',
      render: (row) => {
        const entity = ENTITY_MAP[row.documentable_type]
        if (!entity) return <span className="text-muted-foreground text-sm">-</span>
        return (
          <Link to={entity.path(row.documentable_id)} className="text-sm hover:underline">
            {entity.label} #{row.documentable_id}
          </Link>
        )
      },
    },
    {
      key: 'expires_at',
      label: 'Expires',
      sortable: true,
      render: (row) => {
        if (!row.expires_at) return <span className="text-muted-foreground text-xs">-</span>
        return (
          <span className={'text-sm ' + (row.is_expired ? 'text-destructive font-medium' : '')}>
            {formatDate(row.expires_at)}
          </span>
        )
      },
    },
    {
      key: 'is_verified',
      label: 'Status',
      render: (row) =>
        row.is_verified
          ? <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">Verified</Badge>
          : <Badge variant="secondary" className="bg-amber-100 text-amber-700 text-xs">Pending</Badge>,
    },
    {
      key: 'created_at',
      label: 'Uploaded',
      sortable: true,
      render: (row) => <span className="text-sm">{formatDate(row.created_at)}</span>,
    },
  ]
}

const FILTERS = [
  {
    key: 'document_type',
    label: 'Type',
    type: 'select',
    options: [{ value: '', label: 'All Types' }, ...DOCUMENT_TYPES],
  },
  {
    key: 'is_verified',
    label: 'Status',
    type: 'select',
    options: [
      { value: '',  label: 'All' },
      { value: '1', label: 'Verified' },
      { value: '0', label: 'Pending' },
    ],
  },
]

export default function DocumentList() {
  usePageTitle('Documents')
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()
  const [uploadOpen, setUploadOpen] = useState(false)

  const { params, setParam, setParams, resetParams } = useUrlParams({
    page: '1',
    per_page: '15',
  })

  const { data, isLoading, isError, refetch } = useDocuments(params)
  const deleteDocument   = useDeleteDocument()
  const verifyDocument   = useVerifyDocument()
  const downloadDocument = useDownloadDocument()

  const documents  = data?.data ?? []
  const pagination = data?.meta ?? null
  const columns    = useMemo(() => buildColumns(), [])

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleDelete = useCallback(async (row) => {
    const ok = await confirm({
      title: 'Delete document?',
      description: 'This will permanently delete the file and cannot be undone.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteDocument.mutate(row.id)
  }, [confirm, deleteDocument])

  const rowActions = useMemo(
    () => [
      {
        label: 'Download',
        icon: <Download className="size-3.5" />,
        onClick: (r) => downloadDocument.mutate(r.id),
      },
      {
        label: 'Verify',
        icon: <ShieldCheck className="size-3.5" />,
        onClick: (r) => verifyDocument.mutate(r.id),
        show: (r) => can('documents-verify') && !r.is_verified,
      },
      {
        label: 'Delete',
        icon: <Trash2 className="size-3.5" />,
        onClick: handleDelete,
        show: () => can('documents-delete'),
        variant: 'destructive',
      },
    ],
    [can, downloadDocument, verifyDocument, handleDelete],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Documents"
        breadcrumbs={[{ label: 'Documents' }]}
        actions={[
          {
            label: 'Upload Document',
            icon: <Plus className="size-4 mr-1" />,
            onClick: () => setUploadOpen(true),
            permission: 'documents-create',
          },
        ]}
      />

      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={resetParams}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <AlertCircle className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Failed to load documents.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={documents}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setParam('page', String(p))}
          onSort={(key, dir) => setParams({ sort: key, direction: dir })}
          rowActions={rowActions}
          emptyMessage="No documents found."
        />
      )}

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onSuccess={() => refetch()}
      />
    </div>
  )
}
