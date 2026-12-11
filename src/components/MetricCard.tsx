import { formatCurrency } from '@/utils/format'

interface MetricCardProps {
  title: string
  value: number | string
  currency?: boolean
  change?: number
  changeLabel?: string
  variant?: 'default' | 'success' | 'danger' | 'warning'
}

export function MetricCard({
  title,
  value,
  currency = true,
  change,
  changeLabel,
  variant = 'default',
}: MetricCardProps) {
  const variantColors: Record<string, string> = {
    default: 'text-text',
    success: 'text-success',
    danger: 'text-danger',
    warning: 'text-warning',
  }

  const displayValue = currency ? formatCurrency(Number(value)) : value
  const changeColor = change !== undefined
    ? change >= 0
      ? 'text-success'
      : 'text-danger'
    : 'text-text-secondary'

  return (
    <div className="metric-card">
      <h3 className="text-sm font-medium text-text-secondary mb-2">{title}</h3>
      <div className="flex items-baseline gap-2 mb-3">
        <span className={`text-2xl font-semibold ${variantColors[variant]}`}>
          {displayValue}
        </span>
        {change !== undefined && changeLabel && (
          <span className={`text-sm font-medium ${changeColor}`}>
            {change >= 0 ? '+' : ''}{change.toFixed(1)}% {changeLabel}
          </span>
        )}
      </div>
    </div>
  )
}
