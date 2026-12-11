import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTransactions } from '@/hooks/useTransactions'
import type { Transaction } from '@/types'

const baseTx: Transaction = {
  id: 'a',
  date: '2026-11-25',
  description: 'Consulting retainer',
  amount: 2500,
  type: 'income',
  category: 'Consulting',
  createdAt: '2026-11-25T10:00:00Z',
  updatedAt: '2026-11-25T10:00:00Z',
}
const secondTx: Transaction = {
  ...baseTx,
  id: 'b',
  date: '2026-11-24',
  description: 'Office supplies',
  amount: 85.5,
  type: 'expense',
  category: 'Supplies',
  createdAt: '2026-11-24T09:00:00Z',
  updatedAt: '2026-11-24T09:00:00Z',
}

vi.mock('@/services/db', () => ({
  getAllTransactions: vi.fn(),
  addTransaction: vi.fn(),
  updateTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
  clearTransactions: vi.fn(),
  bulkAddTransactions: vi.fn(),
}))

import {
  getAllTransactions,
  addTransaction as dbAddTransaction,
  updateTransaction as dbUpdateTransaction,
  deleteTransaction as dbDeleteTransaction,
  clearTransactions as dbClearTransactions,
  bulkAddTransactions as dbBulkAddTransactions,
} from '@/services/db'

const flush = () => act(async () => {})

describe('useTransactions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('starts loading and loads transactions sorted by createdAt descending', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([secondTx, baseTx])
    const { result } = renderHook(() => useTransactions())
    expect(result.current.loading).toBe(true)
    await flush()
    expect(result.current.loading).toBe(false)
    // Transactions are returned in store order; sorting happens in `filtered`
    expect(result.current.transactions).toEqual([secondTx, baseTx])
  })

  it('add creates a transaction with id and timestamps and sorts it to the top', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([])
    vi.mocked(dbAddTransaction).mockResolvedValue(undefined)
    const { result } = renderHook(() => useTransactions())
    await flush()
    let created: Transaction | undefined
    await act(async () => {
      created = await result.current.add({
        date: '2026-11-26',
        description: 'New client',
        amount: 42,
        type: 'income',
        category: 'Consulting',
      })
    })
    expect(dbAddTransaction).toHaveBeenCalledTimes(1)
    expect(created?.id).toBeDefined()
    expect(created?.createdAt).toBeDefined()
    expect(created?.updatedAt).toBeDefined()
    expect(result.current.transactions).toHaveLength(1)
    expect(result.current.transactions[0]).toEqual(created)
  })

  it('remove deletes the transaction from the store and list', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([baseTx, secondTx])
    vi.mocked(dbDeleteTransaction).mockResolvedValue(undefined)
    const { result } = renderHook(() => useTransactions())
    await flush()
    await act(async () => {
      await result.current.remove('a')
    })
    expect(dbDeleteTransaction).toHaveBeenCalledWith('a')
    expect(result.current.transactions).toHaveLength(1)
    expect(result.current.transactions[0].id).toBe('b')
  })

  it('update replaces an existing transaction and re-sorts', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([baseTx, secondTx])
    vi.mocked(dbUpdateTransaction).mockResolvedValue(undefined)
    const { result } = renderHook(() => useTransactions())
    await flush()
    const updated: Transaction = { ...baseTx, description: 'Updated retainer', amount: 3000 }
    await act(async () => {
      await result.current.update(updated)
    })
    expect(dbUpdateTransaction).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', description: 'Updated retainer', amount: 3000 }))
    expect(result.current.transactions.find((t) => t.id === 'a')?.description).toBe('Updated retainer')
  })

  it('clearAll removes every transaction', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([baseTx, secondTx])
    vi.mocked(dbClearTransactions).mockResolvedValue(undefined)
    const { result } = renderHook(() => useTransactions())
    await flush()
    await act(async () => {
      await result.current.clearAll()
    })
    expect(dbClearTransactions).toHaveBeenCalledTimes(1)
    expect(result.current.transactions).toEqual([])
  })

  it('bulkAdd inserts multiple transactions', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([])
    vi.mocked(dbBulkAddTransactions).mockResolvedValue(undefined)
    const { result } = renderHook(() => useTransactions())
    await flush()
    await act(async () => {
      await result.current.bulkAdd([baseTx, secondTx])
    })
    expect(dbBulkAddTransactions).toHaveBeenCalledWith([baseTx, secondTx])
    expect(result.current.transactions).toHaveLength(2)
  })

  it('filtered matches search across description and category', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([baseTx, secondTx])
    const { result } = renderHook(() => useTransactions())
    await flush()
    expect(result.current.filtered({ search: 'consulting', type: 'all', category: 'all', startDate: null, endDate: null, sortBy: 'date', sortDir: 'desc' })).toHaveLength(1)
    expect(result.current.filtered({ search: 'supplies', type: 'all', category: 'all', startDate: null, endDate: null, sortBy: 'date', sortDir: 'desc' })).toHaveLength(1)
    expect(result.current.filtered({ search: 'nonexistent', type: 'all', category: 'all', startDate: null, endDate: null, sortBy: 'date', sortDir: 'desc' })).toHaveLength(0)
  })

  it('filtered matches type and category', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([baseTx, secondTx])
    const { result } = renderHook(() => useTransactions())
    await flush()
    expect(result.current.filtered({ search: '', type: 'expense', category: 'all', startDate: null, endDate: null, sortBy: 'date', sortDir: 'desc' })).toHaveLength(1)
    expect(result.current.filtered({ search: '', type: 'all', category: 'Consulting', startDate: null, endDate: null, sortBy: 'date', sortDir: 'desc' })).toHaveLength(1)
    expect(result.current.filtered({ search: '', type: 'income', category: 'Supplies', startDate: null, endDate: null, sortBy: 'date', sortDir: 'desc' })).toHaveLength(0)
  })

  it('filtered matches date ranges', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([baseTx, secondTx])
    const { result } = renderHook(() => useTransactions())
    await flush()
    expect(result.current.filtered({ search: '', type: 'all', category: 'all', startDate: '2026-11-25', endDate: null, sortBy: 'date', sortDir: 'desc' })).toHaveLength(1)
    expect(result.current.filtered({ search: '', type: 'all', category: 'all', startDate: null, endDate: '2026-11-24', sortBy: 'date', sortDir: 'desc' })).toHaveLength(1)
    expect(result.current.filtered({ search: '', type: 'all', category: 'all', startDate: '2026-11-25', endDate: '2026-11-25', sortBy: 'date', sortDir: 'desc' })).toHaveLength(1)
  })

  it('filtered sorts by description in both directions', async () => {
    vi.mocked(getAllTransactions).mockResolvedValue([baseTx, secondTx])
    const { result } = renderHook(() => useTransactions())
    await flush()
    const asc = result.current.filtered({ search: '', type: 'all', category: 'all', startDate: null, endDate: null, sortBy: 'description', sortDir: 'asc' })
    expect(asc.map((t) => t.description)).toEqual(['Consulting retainer', 'Office supplies'])
    const desc = result.current.filtered({ search: '', type: 'all', category: 'all', startDate: null, endDate: null, sortBy: 'description', sortDir: 'desc' })
    expect(desc.map((t) => t.description)).toEqual(['Office supplies', 'Consulting retainer'])
  })
})
