export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  date: string // ISO date string YYYY-MM-DD
  description: string
  amount: number // positive number, sign determined by type
  type: TransactionType
  category: string
  createdAt: string // ISO timestamp
  updatedAt: string // ISO timestamp
}

export interface NewTransaction {
  date: string
  description: string
  amount: number
  type: TransactionType
  category: string
}

export interface TransactionFilters {
  search: string
  type: TransactionType | 'all'
  category: string | 'all'
  startDate: string | null
  endDate: string | null
  sortBy: 'date' | 'description' | 'amount' | 'type' | 'category'
  sortDir: 'asc' | 'desc'
}

export interface Settings {
  id: string
  theme: 'light' | 'dark' | 'system'
  currency: string
  demoDataLoaded: boolean
}

export interface Metrics {
  revenue: number
  expenses: number
  netProfit: number
  transactionCount: number
  growthPercent: number
  periodRevenue: number
  periodExpenses: number
  previousRevenue: number
  previousExpenses: number
}

export interface CategoryBreakdown {
  category: string
  amount: number
  type: TransactionType
  count: number
}

export interface TrendPoint {
  date: string
  revenue: number
  expenses: number
}

export interface ImportResult {
  imported: number
  duplicates: number
  errors: Array<{ row: number; field: string; message: string }>
  preview: Array<{ [key: string]: string }>
}

export interface ValidationError {
  field: string
  message: string
}
