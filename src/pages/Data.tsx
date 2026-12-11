import { useState, useCallback, useEffect } from 'react'
import { useTransactions } from '@/hooks/useTransactions'
import type { Transaction, NewTransaction, TransactionFilters, TransactionType } from '@/types'
import { parseCsv, transactionsToCsv, sanitizeCsvCell } from '@/utils/csv'
import { validateTransaction, type ValidationError } from '@/utils/validation'
import { generateId } from '@/utils/id'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Select } from '@/components/Select'
import { formatCurrency } from '@/utils/format'

const CATEGORIES = ['Freelance', 'Consulting', 'Sales', 'Salary', 'Investment', 'Supplies', 'Software', 'Marketing', 'Travel', 'Utilities', 'Other']

export default function Data() {
  const { transactions, add, update, remove, bulkAdd, loading, filtered } = useTransactions()

  const [filters, setFilters] = useState<TransactionFilters>({
    search: '',
    type: 'all',
    category: 'all',
    startDate: null,
    endDate: null,
    sortBy: 'date',
    sortDir: 'desc',
  })

  // Form state
  const [form, setForm] = useState<NewTransaction>({
    date: '',
    description: '',
    amount: 0,
    type: 'income',
    category: 'Other',
  })
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // CSV import state
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [csvPreview, setCsvPreview] = useState<{ imported: number; duplicates: number; errors: Array<{ row: number; field: string; message: string }> } | null>(null)
  const [csvValidTransactions, setCsvValidTransactions] = useState<Array<{ date: string; description: string; amount: number; type: TransactionType; category: string }>>([])

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const displayed = filtered(filters)

  const handleAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, amount: parseFloat(e.target.value) || 0 })
  }, [form])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    const validation = validateTransaction({
      date: form.date,
      description: form.description,
      amount: String(form.amount),
      type: form.type,
      category: form.category,
    })
    const errorMap: { [key: string]: string } = {}
    validation.errors.forEach((err: ValidationError) => { errorMap[err.field] = err.message })
    setFormErrors(errorMap)
    if (!validation.isValid) return

    setIsSubmitting(true)
    try {
      const newTx: NewTransaction = {
        date: form.date,
        description: form.description.trim(),
        amount: form.amount,
        type: form.type,
        category: form.category.trim(),
      }
      if (editingTx && editingId) {
        const updated: Transaction = {
          ...editingTx,
          ...newTx,
          id: editingId,
          updatedAt: new Date().toISOString(),
        }
        await update(updated)
        setEditingId(null)
        setEditingTx(null)
      } else {
        await add(newTx)
      }
      setForm({ date: '', description: '', amount: 0, type: 'income', category: 'Other' })
      setFormErrors({})
    } finally {
      setIsSubmitting(false)
    }
  }, [form, add, update, editingTx, editingId])

  useEffect(() => {
    if (editingId) {
      const tx = transactions.find((t) => t.id === editingId)
      setEditingTx(tx ?? null)
      if (tx) {
        setForm({
          date: tx.date,
          description: tx.description,
          amount: tx.amount,
          type: tx.type,
          category: tx.category,
        })
      }
      if (!tx) setEditingId(null)
    } else {
      setEditingTx(null)
      setForm({ date: '', description: '', amount: 0, type: 'income', category: 'Other' })
    }
  }, [editingId, transactions])

  const handleDelete = useCallback((id: string) => {
    setDeleteConfirmId(id)
  }, [])

  const confirmDelete = useCallback(async () => {
    if (!deleteConfirmId) return
    await remove(deleteConfirmId)
    setDeleteConfirmId(null)
  }, [remove, deleteConfirmId])

  const handleCsvFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setCsvFile(file)
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      const result = parseCsv(text)
      setCsvPreview({ imported: result.imported, duplicates: result.duplicates, errors: result.errors })
      setCsvValidTransactions(result.validTransactions)
    }
    reader.readAsText(file)
  }, [])

  const confirmCsvImport = useCallback(async () => {
    if (csvValidTransactions.length === 0) return
    const txs: Transaction[] = csvValidTransactions.map((t) => ({
      id: generateId(),
      date: t.date,
      description: t.description,
      amount: t.amount,
      type: t.type,
      category: t.category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))
    await bulkAdd(txs)
    setCsvFile(null)
    setCsvPreview(null)
    setCsvValidTransactions([])
  }, [csvValidTransactions, bulkAdd])

  const handleExport = useCallback(() => {
    const csv = transactionsToCsv(displayed.map((t) => ({
      date: t.date,
      description: sanitizeCsvCell(t.description),
      amount: t.amount,
      type: t.type,
      category: t.category,
    })))
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `metricdeck-export-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [displayed])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-text">Data Management</h1>
          <p className="text-text-secondary mt-1">Import, edit, and export your transactions</p>
        </div>
        <Button onClick={handleExport} variant="secondary">
          Export CSV
        </Button>
      </div>

      {/* Add transaction form */}
      <div className="metric-card">
        <h3 className="text-sm font-semibold text-text mb-4">Add Transaction</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="input-field"
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            error={formErrors.description}
            placeholder="e.g. Freelance design project"
          />
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.amount}
            onChange={handleAmountChange}
            className="input-field"
          />
          <Select
            label="Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as TransactionType })}
            error={formErrors.type}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </Select>
          <Select
            label="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            error={formErrors.category}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Button type="submit" isLoading={isSubmitting} variant="primary">
            Add Transaction
          </Button>
        </form>
        {formErrors.date && (
          <p className="mt-2 text-xs text-danger">{formErrors.date}</p>
        )}
      </div>

      {/* CSV Import */}
      <div className="metric-card">
        <h3 className="text-sm font-semibold text-text mb-4">Import CSV</h3>
        <p className="text-xs text-text-secondary mb-4">
          Columns required: date, description, amount, type (income/expense), category
        </p>
        <input
          type="file"
          accept=".csv"
          onChange={handleCsvFile}
          className="input-field mb-3"
        />
        {csvFile && <p className="text-sm text-text mb-2">{csvFile.name}</p>}
        {csvPreview && (
          <div className="p-4 bg-muted rounded-lg border border-border">
            <p className="text-sm text-text mb-2">
              {csvPreview.imported} valid rows · {csvPreview.duplicates} duplicates detected
            </p>
            {csvPreview.errors.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-danger mb-1">Errors:</p>
                <ul className="text-xs text-danger list-disc list-inside space-y-1">
                  {csvPreview.errors.slice(0, 5).map((e, i) => (
                    <li key={i}>{e.field} row {e.row}: {e.message}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex gap-3 mt-4">
              <Button variant="secondary" onClick={() => {
                setCsvFile(null)
                setCsvPreview(null)
                setCsvValidTransactions([])
              }}>Cancel</Button>
              <Button onClick={confirmCsvImport} disabled={csvPreview.imported === 0}>Import {csvPreview.imported} Transactions</Button>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Search</label>
          <input
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search description or category"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Type</label>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value as TransactionType | 'all' })}
            className="input-field"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Category</label>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="input-field"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">From Date</label>
          <input
            type="date"
            value={filters.startDate ?? ''}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value || null })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">To Date</label>
          <input
            type="date"
            value={filters.endDate ?? ''}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value || null })}
            className="input-field"
          />
        </div>
      </div>

      {/* Transactions table */}
      <div className="metric-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Date</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Description</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Category</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Type</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary text-right">Amount</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-text-secondary">
                  No transactions found. Add one above or import a CSV.
                </td>
              </tr>
            ) : (
              displayed.map((t: Transaction) => {
                return (
                  <tr key={t.id} className="table-row">
                    <td className="px-4 py-3">
                      {new Date(t.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {t.description}
                    </td>
                    <td className="px-4 py-3">
                      {t.category}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                        {t.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setEditingId(t.id)}>Edit</Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(t.id)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Delete confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)} />
          <div className="bg-surface border border-border rounded-xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-bold text-text mb-2">Delete Transaction?</h3>
            <p className="text-text-secondary mb-6">This cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
              <Button variant="danger" onClick={confirmDelete}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
