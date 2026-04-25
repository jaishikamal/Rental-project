// ── Property ─────────────────────────────────────────────────────────────────
export const PROPERTY_TYPES = [
  { value: 'apartment',  label: 'Apartment' },
  { value: 'house',      label: 'House' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'land',       label: 'Land' },
]

// ── Units ─────────────────────────────────────────────────────────────────────
export const UNIT_STATUSES = [
  { value: 'available',    label: 'Available' },
  { value: 'occupied',     label: 'Occupied' },
  { value: 'maintenance',  label: 'Under Maintenance' },
  { value: 'reserved',     label: 'Reserved' },
]

// ── Leases ────────────────────────────────────────────────────────────────────
export const LEASE_STATUSES = [
  { value: 'active',      label: 'Active' },
  { value: 'expired',     label: 'Expired' },
  { value: 'terminated',  label: 'Terminated' },
  { value: 'pending',     label: 'Pending' },
]

export const LEASE_TYPES = [
  { value: 'fixed',       label: 'Fixed Term' },
  { value: 'month_to_month', label: 'Month to Month' },
  { value: 'yearly',      label: 'Yearly' },
]

// ── Payments ──────────────────────────────────────────────────────────────────
export const PAYMENT_TYPES = [
  { value: 'rent',        label: 'Rent' },
  { value: 'deposit',     label: 'Deposit' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'penalty',     label: 'Penalty' },
  { value: 'refund',      label: 'Refund' },
]

export const PAYMENT_METHODS = [
  { value: 'cash',          label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'cheque',        label: 'Cheque' },
  { value: 'online',        label: 'Online' },
  { value: 'mobile_money',  label: 'Mobile Money' },
]

export const PAYMENT_STATUSES = [
  { value: 'pending',   label: 'Pending' },
  { value: 'partial',   label: 'Partial' },
  { value: 'paid',      label: 'Paid' },
  { value: 'overdue',   label: 'Overdue' },
  { value: 'cancelled', label: 'Cancelled' },
]

// ── Maintenance ───────────────────────────────────────────────────────────────
export const MAINTENANCE_CATEGORIES = [
  { value: 'plumbing',    label: 'Plumbing' },
  { value: 'electrical',  label: 'Electrical' },
  { value: 'hvac',        label: 'HVAC' },
  { value: 'structural',  label: 'Structural' },
  { value: 'appliance',   label: 'Appliance' },
  { value: 'security',    label: 'Security' },
  { value: 'cleaning',    label: 'Cleaning' },
  { value: 'pest_control',label: 'Pest Control' },
  { value: 'other',       label: 'Other' },
]

export const MAINTENANCE_PRIORITIES = [
  { value: 'low',    label: 'Low',    color: 'blue' },
  { value: 'medium', label: 'Medium', color: 'amber' },
  { value: 'high',   label: 'High',   color: 'orange' },
  { value: 'urgent', label: 'Urgent', color: 'red' },
]

export const MAINTENANCE_STATUSES = [
  { value: 'pending',     label: 'Pending' },
  { value: 'assigned',    label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed',   label: 'Completed' },
  { value: 'cancelled',   label: 'Cancelled' },
  { value: 'rejected',    label: 'Rejected' },
]

// ── Documents ─────────────────────────────────────────────────────────────────
export const DOCUMENT_TYPES = [
  { value: 'lease_agreement',    label: 'Lease Agreement' },
  { value: 'id_proof',           label: 'ID Proof' },
  { value: 'payment_receipt',    label: 'Payment Receipt' },
  { value: 'maintenance_report', label: 'Maintenance Report' },
  { value: 'inspection_report',  label: 'Inspection Report' },
  { value: 'other',              label: 'Other' },
]

// ── Deposits ──────────────────────────────────────────────────────────────────
export const DEPOSIT_STATUSES = [
  { value: 'pending',  label: 'Pending' },
  { value: 'paid',     label: 'Paid' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'partial',  label: 'Partial' },
]

// ── Roles (display labels) ────────────────────────────────────────────────────
export const ROLE_OPTIONS = [
  { value: 'super-admin',       label: 'Super Admin' },
  { value: 'admin',             label: 'Admin' },
  { value: 'property-manager',  label: 'Property Manager' },
  { value: 'landlord',          label: 'Landlord' },
  { value: 'tenant',            label: 'Tenant' },
  { value: 'maintenance-staff', label: 'Maintenance Staff' },
]

// ── ID types ──────────────────────────────────────────────────────────────────
export const ID_TYPES = [
  { value: 'passport',         label: 'Passport' },
  { value: 'national_id',      label: 'National ID' },
  { value: 'driving_license',  label: 'Driving License' },
  { value: 'voter_id',         label: 'Voter ID' },
  { value: 'other',            label: 'Other' },
]

// ── Pagination defaults ───────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE = 15
export const PAGE_SIZE_OPTIONS = [10, 15, 25, 50, 100]

// ── Date range presets ────────────────────────────────────────────────────────
export const DATE_RANGE_PRESETS = [
  { value: 'this_month',  label: 'This Month' },
  { value: 'last_month',  label: 'Last Month' },
  { value: 'this_year',   label: 'This Year' },
  { value: 'last_year',   label: 'Last Year' },
  { value: 'custom',      label: 'Custom Range' },
]
