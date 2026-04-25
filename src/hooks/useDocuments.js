import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useFileDownload } from './useFileDownload'
import {
  getDocuments,
  getExpiredDocuments,
  createDocument,
  getDocument,
  downloadDocument,
  verifyDocument,
  deleteDocument,
} from '@/api/documentsApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const documentKeys = {
  all:     ()    => ['documents'],
  list:    (p)   => ['documents', 'list', p],
  expired: ()    => ['documents', 'expired'],
  detail:  (id)  => ['documents', id],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useDocuments(params) {
  return useQuery({
    queryKey: documentKeys.list(params),
    queryFn:  () => getDocuments(params).then((r) => r.data),
  })
}

export function useExpiredDocuments() {
  return useQuery({
    queryKey: documentKeys.expired(),
    queryFn:  () => getExpiredDocuments().then((r) => r.data),
  })
}

export function useDocument(id) {
  return useQuery({
    queryKey: documentKeys.detail(id),
    queryFn:  () => getDocument(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData) => createDocument(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: documentKeys.all() })
      toast.success('Document uploaded successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to upload document'),
  })
}

export function useVerifyDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => verifyDocument(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: documentKeys.detail(id) })
      qc.invalidateQueries({ queryKey: documentKeys.all() })
      toast.success('Document verified')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to verify document'),
  })
}

export function useDeleteDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteDocument(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: documentKeys.all() })
      toast.success('Document deleted')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete document'),
  })
}

export function useDownloadDocument() {
  const { download } = useFileDownload()
  return useMutation({
    mutationFn: (id) => downloadDocument(id).then((r) => r.data),
    onSuccess: (blob, id) => download(blob, `document-${id}`),
    onError: (err) => toast.error(err?.message ?? 'Download failed'),
  })
}
