export type TransactionType = 'transfer' | 'payment'

export interface Partner {
  id: string
  name: string
  is_active: boolean
  created_at: string
  created_by: string | null
}

export interface Transaction {
  id: string
  partner_id: string
  type: TransactionType
  date: string
  recipient: string | null
  amount_kzt: number | null
  rate: number | null
  amount_rub: number | null
  payment_rub: number | null
  comment: string | null
  created_at: string
  updated_at: string
  created_by: string | null
  updated_by: string | null
  // joined
  partner?: Partner
  created_by_profile?: Profile
  updated_by_profile?: Profile
}

export interface PartnerStats {
  partner_id: string
  partner_name: string
  is_active: boolean
  balance: number
  total_charged: number
  total_received: number
  total_kzt: number
  operations_count: number
  avg_rate: number | null
  last_operation_date: string | null
}

export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  role: 'admin' | 'user'
  created_at: string
}

export interface TransactionFilters {
  partner_id?: string
  type?: TransactionType | ''
  date_from?: string
  date_to?: string
  recipient?: string
  search?: string
}
