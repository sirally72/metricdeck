import { useState, useCallback } from 'react'
import { useTransactions } from '@/hooks/useTransactions'
import { transactionsToCsv } from '@/utils/csv'
import { formatCurrency } from '@/utils/format'
import { Button } from '@/components/Button'

export default function Reports() {
  const { transactions, loading } = useTransactions()

  const [filters, setFilters] = useState({
    startDate: null as string | null,
    endDate: null as string | null,
    type: 'all' as 'income' | 'expense' | 'all',
  })

  const filtered = transactions.filter((t) => {
    if (filters.startDate && t.date < filters.startDate) return false
    if (filters.endDate && t.date > filters.endDate) return false
    if (filters.type !== 'all' && t.type !== filters.type) return false
    return true
  })

  const revenue = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const netProfit = revenue - expenses

  const handleExport = useCallback(() => {
    const csv = transactionsToCsv(filtered.map((t) => ({
      date: t.date,
      description: t.description,
      amount: t.amount,
      type: t.type,
      category: t.category,
    })))
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `metricdeck-report-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [filtered])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-text">Reports</h1>
        <p className="text-text-secondary mt-1">Generate summary reports and export filtered data</p>
      </div>

      {/* Filters */}
      <div className="metric-card p-6">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">From Date</label>
            <input
              type="date"
              value={filters.startDate ?? ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value || null })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">To Date</label>
            <input
              type="date"
              value={filters.endDate ?? ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value || null })}
              className="input-field"
            />
          </div>
          <div className="flex items-end">
            <label className="block text-sm font-medium text-text mb-1.5">Type</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value as 'income' | 'expense' | 'all' })}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="metric-card">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Total Revenue</p>
          <p className="text-3xl font-bold text-success">{formatCurrency(revenue)}</p>
          <p className="text-xs text-text-secondary mt-2">{filtered.filter((t) => t.type === 'income').length} transactions</p>
        </div>
        <div className="metric-card">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Total Expenses</p>
          <p className="text-3xl font-bold text-danger">{formatCurrency(expenses)}</p>
          <p className="text-xs text-text-secondary mt-2">{filtered.filter((t) => t.type === 'expense').length} transactions</p>
        </div>
        <div className="metric-card">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Net Profit</p>
          <p className={`text-3xl font-bold ${netProfit >= 0 ? 'text-success' : 'text-danger'}`}>
            {formatCurrency(netProfit)}
          </p>
        </div>
      </div>

      {/* Print-friendly report */}
      <div className="metric-card p-6">
        <h3 className="text-sm font-semibold text-text mb-4">Summary Report</h3>
        <div className="print-section">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4">
            MetricDeck — Summary Report
          </p>
          <p className="text-text mb-2">
            Period: {filters.startDate || 'Beginning'} to {filters.endDate || 'Present'}
          </p>
          <p className="text-text mb-2">Type filter: {filters.type}</p>
          <hr className="border-border my-4" />
          <div className="flex justify-between text-lg mb-6">
            <span className="text-text-secondary">Total Revenue</span>
            <span className="font-bold text-success">{formatCurrency(revenue)}</span>
          </div>
          <div className="flex justify-between text-lg mb-6">
            <span className="text-text-secondary">Total Expenses</span>
            <span className="font-bold text-danger">{formatCurrency(expenses)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold border-t border-border pt-4">
            <span>Net Profit</span>
            <span className={`${netProfit >= 0 ? 'text-success' : 'text-danger'}`}>{formatCurrency(netProfit)}</span>
          </div>
          <div className="mt-8 text-xs text-text-secondary">
            Generated on {new Date().toLocaleDateString()} · Data stored locally in IndexedDB
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => window.print()} variant="secondary">Print Report</Button>
          <Button onClick={handleExport}>Export Filtered CSV</Button>
        </div>
      </div>

      {/* Filtered transactions table */}
      <div className="metric-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Date</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Description</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Category</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary">Type</th>
              <th className="px-4 py-3 text-xs font-semibold text-text-secondary text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-text-secondary">
                  No transactions match the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="table-row">
                  <td className="px-4 py-3">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{t.description}</td>
                  <td className="px-4 py-3">{t.category}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
