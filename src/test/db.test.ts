import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Transaction } from '@/types'

const mockStore = {
  add: vi.fn(),
  delete: vi.fn(),
}

const mockTx = {
  store: mockStore,
  done: Promise.resolve(),
}

const mockDb = {
  getAllFromIndex: vi.fn(),
  get: vi.fn(),
  put: vi.fn(),
  transaction: vi.fn(() => mockTx),
}

vi.mock('idb', () => ({
  openDB: vi.fn(() => mockDb),
}))

import { generateDemoTransactions, initDemoData, clearDemoData } from '@/services/db'
import { openDB } from 'idb'

describe('generateDemoTransactions', () => {
  it('generates transactions across the latest 90 days', () => {
    const txs = generateDemoTransactions()
    expect(txs.length).toBeGreaterThan(30)

    const now = new Date()
    const ninetyDaysAgo = new Date(now)
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 89)
    ninetyDaysAgo.setHours(0, 0, 0, 0)

    const dates = txs.map((t) => new Date(t.date))
    const earliest = new Date(Math.min(...dates.map((d) => d.getTime())))
    const latest = new Date(Math.max(...dates.map((d) => d.getTime())))

    expect(earliest >= ninetyDaysAgo).toBe(true)
    expect(latest <= now).toBe(true)
  })

  it('all transactions have demo- prefixed IDs', () => {
    const txs = generateDemoTransactions()
    txs.forEach((t) => {
      expect(t.id.startsWith('demo-')).toBe(true)
    })
  })

  it('has both income and expense transactions', () => {
    const txs = generateDemoTransactions()
    const incomes = txs.filter((t) => t.type === 'income')
    const expenses = txs.filter((t) => t.type === 'expense')
    expect(incomes.length).toBeGreaterThan(0)
    expect(expenses.length).toBeGreaterThan(0)
  })

  it('all transactions have valid required fields', () => {
    const txs = generateDemoTransactions()
    txs.forEach((t) => {
      expect(t.id).toBeDefined()
      expect(t.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(t.description.length).toBeGreaterThan(0)
      expect(t.amount).toBeGreaterThan(0)
      expect(['income', 'expense']).toContain(t.type)
      expect(t.category.length).toBeGreaterThan(0)
      expect(t.createdAt).toBeDefined()
      expect(t.updatedAt).toBeDefined()
    })
  })

  it('covers multiple categories', () => {
    const txs = generateDemoTransactions()
    const categories = new Set(txs.map((t) => t.category))
    expect(categories.size).toBeGreaterThanOrEqual(5)
  })
})

describe('clearDemoData', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('removes only demo transactions and preserves user data', async () => {
    const demoTx: Transaction = {
      id: 'demo-1',
      date: '2026-11-25',
      description: 'Demo transaction',
      amount: 100,
      type: 'income',
      category: 'Freelance',
      createdAt: '2026-11-25T10:00:00Z',
      updatedAt: '2026-11-25T10:00:00Z',
    }
    const userTx: Transaction = {
      id: 'user-1',
      date: '2026-11-25',
      description: 'User transaction',
      amount: 200,
      type: 'expense',
      category: 'Supplies',
      createdAt: '2026-11-25T10:00:00Z',
      updatedAt: '2026-11-25T10:00:00Z',
    }

    vi.mocked(openDB).mockResolvedValue(mockDb as never)
    vi.mocked(mockDb.getAllFromIndex).mockResolvedValue([demoTx, userTx])
    vi.mocked(mockDb.get).mockResolvedValue({ id: 'app-settings', theme: 'system', currency: 'USD', demoDataLoaded: true } as never)
    vi.mocked(mockDb.put).mockResolvedValue(undefined)

    await clearDemoData()

    expect(mockStore.delete).toHaveBeenCalledWith('demo-1')
    expect(mockStore.delete).not.toHaveBeenCalledWith('user-1')
    expect(mockStore.delete).toHaveBeenCalledTimes(1)
    expect(vi.mocked(mockDb.put)).toHaveBeenCalledWith(
      'settings',
      expect.objectContaining({ demoDataLoaded: false })
    )
  })

  it('handles empty store gracefully', async () => {
    vi.mocked(openDB).mockResolvedValue(mockDb as never)
    vi.mocked(mockDb.getAllFromIndex).mockResolvedValue([])
    vi.mocked(mockDb.get).mockResolvedValue(null)
    vi.mocked(mockDb.put).mockResolvedValue(undefined)

    await clearDemoData()

    expect(mockStore.delete).not.toHaveBeenCalled()
    expect(mockDb.put).toHaveBeenCalledWith(
      'settings',
      expect.objectContaining({ demoDataLoaded: false })
    )
  })
})

describe('initDemoData', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('skips when demo data already loaded', async () => {
    vi.mocked(openDB).mockResolvedValue(mockDb as never)
    vi.mocked(mockDb.get).mockResolvedValue({ id: 'app-settings', theme: 'system', currency: 'USD', demoDataLoaded: true } as never)

    await initDemoData()

    expect(mockStore.add).not.toHaveBeenCalled()
  })

  it('inserts demo transactions when not yet loaded', async () => {
    vi.mocked(openDB).mockResolvedValue(mockDb as never)
    vi.mocked(mockDb.get).mockResolvedValue(null)
    vi.mocked(mockDb.put).mockResolvedValue(undefined)

    await initDemoData()

    expect(mockStore.add).toHaveBeenCalledTimes(generateDemoTransactions().length)
    expect(mockDb.put).toHaveBeenCalledWith(
      'settings',
      expect.objectContaining({ demoDataLoaded: true })
    )
  })
})
