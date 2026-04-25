import { useState } from 'react'
import { FolderOpen, Upload, Download, FileText, Loader2 } from 'lucide-react'

import { useTenantPortalDocuments, useUploadTenantDocument } from '@/hooks/useTenantPortal'
import { formatDate, formatFileSize } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import FileUpload from '@/components/common/FileUpload'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DOCUMENT_TYPES } from '@/utils/constants'

function UploadDocumentDialog({ onSuccess }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [file, setFile] = useState(null)

  const uploadMutation = useUploadTenantDocument()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!file) return

    const formData = new FormData()
    formData.append('name', name)
    formData.append('type', type)
    formData.append('document', file)

    uploadMutation.mutate(formData, {
      onSuccess: () => {
        setOpen(false)
        setName('')
        setType('')
        setFile(null)
        onSuccess?.()
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="size-4 mr-2" />
          Upload Document
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
          <DialogDescription>Upload a document to your portal.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="doc-name">Document Name</Label>
            <Input
              id="doc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. ID Proof, Insurance Certificate"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Document Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <FileUpload
            onFilesSelected={(files) => setFile(Array.isArray(files) ? files[0] : files)}
            accept={{
              'application/pdf': ['.pdf'],
              'image/*': ['.jpg', '.jpeg', '.png'],
            }}
            maxSizeMB={10}
            maxFiles={1}
            label="Select File"
            description="PDF, JPG, or PNG (max 10MB)"
          />

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={uploadMutation.isPending || !file || !name}>
              {uploadMutation.isPending && <Loader2 className="size-4 mr-2 animate-spin" />}
              Upload
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const FILE_ICON_COLORS = {
  pdf:   'text-red-500',
  image: 'text-blue-500',
  doc:   'text-blue-600',
}

function getFileType(mimeType, fileName) {
  if (mimeType?.includes('pdf') || fileName?.endsWith('.pdf')) return 'pdf'
  if (mimeType?.startsWith('image/')) return 'image'
  return 'doc'
}

export default function TenantMyDocuments() {
  const { data, isLoading, refetch } = useTenantPortalDocuments()
  const documents = data?.data ?? data ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Documents</h1>
          <p className="text-sm text-muted-foreground">View and manage your documents</p>
        </div>
        <UploadDocumentDialog onSuccess={refetch} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : !Array.isArray(documents) || documents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderOpen className="size-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No documents yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {documents.map((doc) => {
            const fileType = getFileType(doc.mime_type, doc.file_name)
            return (
              <Card key={doc.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <FileText className={cn('size-5', FILE_ICON_COLORS[fileType])} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium truncate">{doc.name ?? doc.file_name}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        {doc.type && (
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {doc.type.replace('_', ' ')}
                          </Badge>
                        )}
                        {doc.file_size && (
                          <span className="text-[10px] text-muted-foreground">
                            {formatFileSize(doc.file_size)}
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground">
                          {formatDate(doc.created_at)}
                        </span>
                      </div>
                    </div>
                    {doc.download_url && (
                      <Button variant="outline" size="icon" className="shrink-0" asChild>
                        <a href={doc.download_url} target="_blank" rel="noopener noreferrer">
                          <Download className="size-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
