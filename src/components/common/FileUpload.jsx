import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, FileText, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

function formatBytes(bytes) {
  if (bytes < 1024)           return `${bytes} B`
  if (bytes < 1024 * 1024)    return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * FileUpload
 *
 * Props:
 *   onFilesSelected — (File | File[]) => void  — single File when maxFiles=1, array otherwise
 *   accept          — { 'image/*': ['.jpg', ...] } dropzone accept object
 *   maxSizeMB       — max file size in MB (default 5)
 *   maxFiles        — max number of files (default 1)
 *   multiple        — allow multiple files (default false)
 *   label           — optional heading text
 *   description     — hint text inside drop zone
 *   preview         — show preview (default true)
 *   error           — external validation error string
 *   isUploading     — shows spinner overlay
 */
export default function FileUpload({
  onFilesSelected,
  accept,
  maxSizeMB    = 5,
  maxFiles     = 1,
  multiple     = false,
  label,
  description,
  preview      = true,
  error,
  isUploading  = false,
}) {
  const [files, setFiles]       = useState([])
  const [fileErrors, setErrors] = useState([])
  const maxSize = maxSizeMB * 1024 * 1024

  const onDrop = useCallback(
    (accepted, rejected) => {
      const errs = rejected.map((f) => {
        const e = f.errors[0]
        if (e.code === 'file-too-large')    return `${f.file.name}: exceeds ${maxSizeMB} MB`
        if (e.code === 'file-invalid-type') return `${f.file.name}: invalid file type`
        return `${f.file.name}: ${e.message}`
      })
      setErrors(errs)

      const next = multiple
        ? [...files, ...accepted].slice(0, maxFiles)
        : accepted.slice(0, 1)
      setFiles(next)
      onFilesSelected?.(maxFiles === 1 ? (next[0] ?? null) : next)
    },
    [files, multiple, maxFiles, maxSizeMB, onFilesSelected],
  )

  const removeFile = (idx) => {
    const next = files.filter((_, i) => i !== idx)
    setFiles(next)
    onFilesSelected?.(maxFiles === 1 ? (next[0] ?? null) : next)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: multiple || maxFiles > 1,
    disabled: isUploading,
  })

  const isImage = (f) => f.type?.startsWith('image/')

  return (
    <div className="space-y-3">
      {label && <p className="text-sm font-medium">{label}</p>}

      {/* ── Drop zone ── */}
      <div
        {...getRootProps()}
        className={cn(
          'relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
          isDragActive  && 'border-primary bg-primary/5',
          !isDragActive && 'border-border hover:border-primary/60 hover:bg-muted/30',
          isUploading   && 'opacity-60 cursor-not-allowed',
          error         && 'border-destructive',
        )}
      >
        <input {...getInputProps()} />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Uploading…</p>
          </div>
        ) : (
          <>
            <Upload className="size-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium">
              {isDragActive ? 'Drop files here…' : 'Drag & drop, or click to browse'}
            </p>
            {description && (
              <p className="mt-1 text-xs text-muted-foreground">{description}</p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Max {maxSizeMB} MB
              {maxFiles > 1 ? ` · Up to ${maxFiles} files` : ''}
            </p>
          </>
        )}
      </div>

      {/* ── Errors ── */}
      {fileErrors.map((e, i) => (
        <p key={i} className="text-xs text-destructive">{e}</p>
      ))}
      {error && <p className="text-xs text-destructive">{error}</p>}

      {/* ── Preview ── */}
      {preview && files.length > 0 && (
        <div
          className={cn(
            files.some(isImage) ? 'grid grid-cols-3 gap-2' : 'space-y-2',
          )}
        >
          {files.map((file, idx) =>
            isImage(file) ? (
              <div
                key={idx}
                className="relative aspect-square rounded-md overflow-hidden border border-border group"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  className="absolute top-1 right-1 size-5 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => { e.stopPropagation(); removeFile(idx) }}
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="size-3" />
                </button>
              </div>
            ) : (
              <div
                key={idx}
                className="flex items-center gap-3 p-2.5 border border-border rounded-md"
              >
                <FileText className="size-5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                  onClick={() => removeFile(idx)}
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="size-4" />
                </button>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  )
}
