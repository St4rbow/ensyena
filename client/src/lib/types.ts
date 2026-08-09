export type TxType = 'income' | 'expense'
/** Display currency only — all stored amounts are in the base currency. */
export type Currency = 'IDR' | 'USD'
export type Granularity = 'daily' | 'weekly' | 'monthly'

export interface UserInfo {
  id: string
  email: string
  name: string
}

export interface Profile {
  id: string
  email: string
  name: string
  phone?: string
  occupation?: string
  location?: string
  birthDate?: string
  bio?: string
  createdAt: string
}

export interface ProfileInput {
  name: string
  email: string
  phone: string
  occupation: string
  location: string
  birthDate: string
  bio: string
}

export interface Category {
  _id: string
  name: string
  type: TxType
}

export interface Transaction {
  _id: string
  type: TxType
  amount: number
  categoryId: Category | null
  note?: string
  date: string
}

export interface TransactionPage {
  items: Transaction[]
  page: number
  limit: number
  total: number
}

export interface Summary {
  income: number
  expense: number
  net: number
  transactions: number
}

export interface SeriesPoint {
  period: string
  income: number
  expense: number
  net: number
}

export interface Series {
  granularity: Granularity
  points: SeriesPoint[]
}

export interface CategoryTotal {
  categoryId: string
  name: string
  total: number
  count: number
}
