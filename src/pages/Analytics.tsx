import { useMemo } from 'react'
import { useTransactions } from '@/hooks/useTransactions'
import type { Transaction } from '@/types'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import { formatCurrency } from '@/utils/format'

const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#db2777', '#0891b2']

export default function Analytics() {
  const { transactions, loading } = useTransactions()

  const income: Transaction[] = transactions.filter((t: Transaction) => t.type === 'income')
  const expenses: Transaction[] = transactions.filter((t: Transaction) => t.type === 'expense')

  // Category breakdown for expenses
  const expenseByCategory = useMemo(() => {
    const map = new Map<string, { amount: number; count: number }>()
    expenses.forEach((t: Transaction) => {
      const existing = map.get(t.category) || { amount: 0, count: 0 }
      map.set(t.category, { amount: existing.amount + t.amount, count: existing.count + 1 })
    })
    return Array.from(map.entries()).map(([category, val]) => ({
      category,
      amount: val.amount,
      type: 'expense' as const,
      count: val.count,
    })).sort((a: { amount: number }, b: { amount: number }) => b.amount - a.amount)
  }, [expenses])

  // Monthly trend (last 12 months)
  const monthlyData = useMemo(() => {
    const data: Array<{ month: string; income: number; expenses: number }> = []
    const now = new Date()
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStr = d.toISOString().slice(0, 7)
      const monthStart = `${monthStr}-01`
      const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1)
      const monthEnd = nextMonth.toISOString().slice(0, 10)
      const mIncome = income.filter((t: Transaction) => t.date >= monthStart && t.date < monthEnd)
        .reduce((acc: number, t: Transaction) => acc + t.amount, 0)
      const mExp = expenses.filter((t: Transaction) => t.date >= monthStart && t.date < monthEnd)
        .reduce((acc: number, t: Transaction) => acc + t.amount, 0)
      data.push({ month: d.toLocaleDateString('en-US', { month: 'short' }), income: mIncome, expenses: mExp })
    }
    return data
  }, [income, expenses])

  const totalIncome = income.reduce((acc: number, t: Transaction) => acc + t.amount, 0)
  const totalExpenses = expenses.reduce((acc: number, t: Transaction) => acc + t.amount, 0)

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" />
        <p className="mt-4 text-text-secondary">Loading…</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-text">Analytics</h1>
        <p className="text-text-secondary mt-1">Trends and category breakdown across all your data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly trend */}
        <div className="metric-card lg:col-span-2">
          <h3 className="text-sm font-semibold text-text mb-4">Monthly Income vs Expenses</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="metric-card">
          <h3 className="text-sm font-semibold text-text mb-4">Expense by Category</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  fill="#8884d8"
                  labelLine={false}
                  label={({ name }: { name: string }) => (
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#6b7280"
                      fontSize={12}
                    >
                      {name}
                    </text>
                  )}
                >
                  {expenseByCategory.map((_, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 space-y-3">
            {expenseByCategory.length === 0 ? (
              <p className="text-text-secondary text-sm text-center py-4">No expense data yet.</p>
            ) : (
              expenseByCategory.map((item) => (
                <div key={item.category} className="flex items-center justify-between">
                  <span className="text-sm text-text">{item.category}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text">{formatCurrency(item.amount)}</span>
                    <span className="text-xs text-text-secondary">({item.count})</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="metric-card">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Total Income</p>
          <p className="text-2xl font-bold text-success">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="metric-card">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Total Expenses</p>
          <p className="text-2xl font-bold text-danger">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="metric-card">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Net Position</p>
          <p className={`text-2xl font-bold ${totalIncome >= totalExpenses ? 'text-success' : 'text-danger'}`}>
            {formatCurrency(totalIncome - totalExpenses)}
          </p>
        </div>
      </div>
    </div>
  )
}
