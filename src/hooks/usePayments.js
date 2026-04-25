import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useFileDownload } from './useFileDownload'
import {
  getPayments,
  getMyPayments,
  getOverduePayments,
  getPaymentStats,
  generateMonthlyPayments,
  createPayment,
  getPayment,
  deletePayment,
  recordPayment,
  downloadReceipt,
} from '@/api/paymentsApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const paymentKeys = {
  all:     ()    => ['payments'],
  list:    (p)   => ['payments', 'list', p],
  mine:    (p)   => ['payments', 'my-payments', p],
  overdue: (p)   => ['payments', 'overdue', p],
  stats:   (p)   => ['payments', 'stats', p],
  detail:  (id)  => ['payments', id],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function usePayments(params) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn:  () => getPayments(params).then((r) => r.data),
  })
}

export function useMyPayments(params) {
  return useQuery({
    queryKey: paymentKeys.mine(params),
    queryFn:  () => getMyPayments(params).then((r) => r.data),
  })
}

export function useOverduePayments(params) {
  return useQuery({
    queryKey: paymentKeys.overdue(params),
    queryFn:  () => getOverduePayments(params).then((r) => r.data),
  })
}

export function usePaymentStats(params) {
  return useQuery({
    queryKey: paymentKeys.stats(params),
    queryFn:  () => getPaymentStats(params).then((r) => r.data),
  })
}

export function usePayment(id) {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn:  () => getPayment(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreatePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => createPayment(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.all() })
      toast.success('Payment recorded successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to create payment'),
  })
}

export function useDeletePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deletePayment(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.all() })
      toast.success('Payment deleted')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete payment'),
  })
}

export function useRecordPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, formData }) => recordPayment(id, formData),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: paymentKeys.all() })
      qc.invalidateQueries({ queryKey: paymentKeys.detail(id) })
      toast.success('Payment recorded successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to record payment'),
  })
}

export function useGenerateMonthlyPayments() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => generateMonthlyPayments(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.all() })
      toast.success('Monthly payments generated successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to generate monthly payments'),
  })
}

export function useDownloadReceipt() {
  const { download } = useFileDownload()
  return useMutation({
    mutationFn: (id) => downloadReceipt(id).then((r) => r.data),
    onSuccess: (blob, id) => download(blob, `receipt-${id}.pdf`),
    onError: (err) => toast.error(err?.message ?? 'Download failed'),
  })
}
