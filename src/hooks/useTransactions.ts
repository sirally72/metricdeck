import { useState, useCallback, useEffect } from 'react'
import {
  getAllTransactions,
  addTransaction as dbAddTransaction,
  updateTransaction as dbUpdateTransaction,
  deleteTransaction as dbDeleteTransaction,
  clearTransactions as dbClearTransactions,
  bulkAddTransactions as dbBulkAddTransactions,
} from '@/services/db'
import type { Transaction, NewTransaction, TransactionFilters } from '@/types'
import { generateId } from '@/utils/id'

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getAllTransactions()
      setTransactions(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const add = useCallback(
    async (newTx: NewTransaction) => {
      const tx: Transaction = {
        id: generateId(),
        date: newTx.date,
        description: newTx.description.trim(),
        amount: newTx.amount,
        type: newTx.type,
        category: newTx.category.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      await dbAddTransaction(tx)
      setTransactions((prev) => [tx, ...prev].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
      return tx
    },
    []
  )

  const update = useCallback(
    async (updatedTx: Transaction) => {
      const tx = { ...updatedTx, updatedAt: new Date().toISOString() }
      await dbUpdateTransaction(tx)
      setTransactions((prev) =>
        prev.map((t) => (t.id === tx.id ? tx : t)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      )
    },
    []
  )

  const remove = useCallback(
    async (id: string) => {
      await dbDeleteTransaction(id)
      setTransactions((prev) => prev.filter((t) => t.id !== id))
    },
    []
  )

  const clearAll = useCallback(async () => {
    await dbClearTransactions()
    setTransactions([])
  }, [])

  const bulkAdd = useCallback(
    async (txs: Transaction[]) => {
      await dbBulkAddTransactions(txs)
      setTransactions((prev) => [...prev, ...txs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
    },
    []
  )

  const filtered = useCallback(
    (filters: TransactionFilters) => {
      let result = [...transactions]

      if (filters.search) {
        const term = filters.search.toLowerCase()
        result = result.filter(
          (t) =>
            t.description.toLowerCase().includes(term) ||
            t.category.toLowerCase().includes(term)
        )
      }

      if (filters.type !== 'all') {
        result = result.filter((t) => t.type === filters.type)
      }

      if (filters.category !== 'all') {
        result = result.filter((t) => t.category === filters.category)
      }

      if (filters.startDate) {
        result = result.filter((t) => t.date >= filters.startDate!)
      }

      if (filters.endDate) {
        result = result.filter((t) => t.date <= filters.endDate!)
      }

      result.sort((a, b) => {
        const aVal = a[filters.sortBy]
        const bVal = b[filters.sortBy]
        const cmp = String(aVal).localeCompare(String(bVal))
        return filters.sortDir === 'asc' ? cmp : -cmp
      })

      return result
    },
    [transactions]
  )

  return {
    transactions,
    loading,
    add,
    update,
    remove,
    clearAll,
    bulkAdd,
    filtered,
    refresh: load,
  }
}
