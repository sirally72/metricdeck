import { useMemo } from 'react'
import { Link } from 'wouter'
import { useTransactions } from '@/hooks/useTransactions'
import type { Transaction } from '@/types'
import { MetricCard } from '@/components/MetricCard'
import { formatCurrency, getPeriodStart, getPreviousPeriodRange } from '@/utils/format'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

export default function Overview() {
  const { transactions, loading } = useTransactions()

  const now = new Date()
  const currentStart = getPeriodStart('30d')
  const currentEnd = now.toISOString().split('T')[0]
  const { start: prevStart, end: prevEnd } = getPreviousPeriodRange(currentStart, currentEnd)

  const currentPeriod: Transaction[] = transactions.filter(
    (t: Transaction) => t.date >= currentStart && t.date <= currentEnd
  )
  const previousPeriod: Transaction[] = transactions.filter(
    (t: Transaction) => t.date >= prevStart && t.date <= prevEnd
  )

  const revenue = currentPeriod.filter((t: Transaction) => t.type === 'income')
    .reduce((acc: number, t: Transaction) => acc + t.amount, 0)
  const expenses = currentPeriod.filter((t: Transaction) => t.type === 'expense')
    .reduce((acc: number, t: Transaction) => acc + t.amount, 0)
  const prevRevenue = previousPeriod.filter((t: Transaction) => t.type === 'income')
    .reduce((acc: number, t: Transaction) => acc + t.amount, 0)
  const prevExpenses = previousPeriod.filter((t: Transaction) => t.type === 'expense')
    .reduce((acc: number, t: Transaction) => acc + t.amount, 0)

  const netProfit = revenue - expenses
  const transactionCount = currentPeriod.length
  const growthPercent = prevRevenue > 0
    ? ((revenue - prevRevenue) / prevRevenue) * 100
    : revenue > 0
      ? 100
      : 0

  // Daily trend for last 30 days
  const trendData = useMemo(() => {
    const data: Array<{ date: string; revenue: number; expenses: number }> = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const dayRev = currentPeriod.filter((t: Transaction) => t.type === 'income' && t.date === dateStr)
        .reduce((acc: number, t: Transaction) => acc + t.amount, 0)
      const dayExp = currentPeriod.filter((t: Transaction) => t.type === 'expense' && t.date === dateStr)
        .reduce((acc: number, t: Transaction) => acc + t.amount, 0)
      data.push({ date: dateStr, revenue: dayRev, expenses: dayExp })
    }
    return data
  }, [currentPeriod])

  const recentTransactions = [...transactions]
    .sort((a: Transaction, b: Transaction) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-text">Overview</h1>
          <p className="text-text-secondary mt-1">
            Last 30 days · {currentStart} to {currentEnd}
          </p>
        </div>
        <Link href="/data" className="btn-primary text-sm">
          Manage Transactions →
        </Link>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Revenue" value={revenue} currency change={growthPercent} changeLabel="vs prev period" variant="success" />
        <MetricCard title="Expenses" value={expenses} currency change={prevExpenses > 0 ? ((expenses - prevExpenses) / prevExpenses) * 100 : 0} changeLabel="vs prev period" variant="danger" />
        <MetricCard title="Net Profit" value={netProfit} currency variant={netProfit >= 0 ? 'success' : 'danger'} />
        <MetricCard title="Transactions" value={transactionCount} currency={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend chart */}
        <div className="lg:col-span-2 metric-card">
          <h3 className="text-sm font-semibold text-text mb-4">Revenue vs Expenses</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" type="category" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent transactions */}
        <div className="metric-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text">Recent Activity</h3>
            <Link href="/data" className="text-xs text-accent hover:text-accent-hover font-medium">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-text-secondary text-sm text-center py-8">
                No transactions yet. Import a CSV or add your first transaction.
              </p>
            ) : (
              recentTransactions.map((t: Transaction) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium text-text truncate" title={t.description}>{t.description}</p>
                    <p className="text-xs text-text-secondary">{new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {t.category}</p>
                  </div>
                  <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                    {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
