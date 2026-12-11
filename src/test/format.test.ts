import { describe, it, expect } from 'vitest'
import { formatCurrency, formatCurrencyCompact, formatDate, formatDateShort, formatNumber, formatPercent, getPeriodStart, getPreviousPeriodRange } from '@/utils/format'

describe('formatCurrency', () => {
  it('formats USD with two decimals and grouping', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50')
  })

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00')
  })

  it('formats negative amounts', () => {
    expect(formatCurrency(-75)).toBe('-$75.00')
  })

  it('supports other currencies', () => {
    expect(formatCurrency(1234.5, 'EUR')).toContain('1,234.50')
    expect(formatCurrency(1234.5, 'JPY')).toContain('1,235')
  })
})

describe('formatCurrencyCompact', () => {
  it('formats large numbers with compact notation', () => {
    expect(formatCurrencyCompact(1500000)).toMatch(/^\$\d\.\dM$/)
  })
})

describe('formatDate', () => {
  it('formats an ISO date string', () => {
    expect(formatDate('2026-11-25')).toBe('Nov 25, 2026')
  })

  it('formats a full timestamp', () => {
    expect(formatDate('2026-11-25T09:00:00Z')).toBe('Nov 25, 2026')
  })
})

describe('formatDateShort', () => {
  it('omits the year', () => {
    expect(formatDateShort('2026-11-25')).toBe('Nov 25')
  })
})

describe('formatNumber', () => {
  it('adds grouping separators', () => {
    expect(formatNumber(1000000)).toBe('1,000,000')
  })
})

describe('formatPercent', () => {
  it('formats a ratio as a percent with one decimal', () => {
    expect(formatPercent(50)).toBe('50.0%')
    expect(formatPercent(12.5)).toBe('12.5%')
  })
})

describe('getPeriodStart', () => {
  const periodStartFor = (period: '7d' | '30d' | '90d' | 'ytd') => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    switch (period) {
      case '7d':
        d.setDate(d.getDate() - 6)
        break
      case '30d':
        d.setDate(d.getDate() - 29)
        break
      case '90d':
        d.setDate(d.getDate() - 89)
        break
      case 'ytd':
        d.setMonth(0, 1)
        break
    }
    return d.toISOString().split('T')[0]
  }

  it('returns a YYYY-MM-DD string', () => {
    expect(getPeriodStart('7d')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('covers 7 days ending today', () => {
    expect(getPeriodStart('7d')).toBe(periodStartFor('7d'))
  })

  it('covers 30 days', () => {
    expect(getPeriodStart('30d')).toBe(periodStartFor('30d'))
  })

  it('starts ytd on January 1st', () => {
    expect(getPeriodStart('ytd')).toBe(periodStartFor('ytd'))
  })
})

describe('getPreviousPeriodRange', () => {
  it('computes the previous same-length range', () => {
    const prev = getPreviousPeriodRange('2026-11-20', '2026-11-25')
    expect(prev.end).toBe('2026-11-19')
    expect(prev.start).toBe('2026-11-14')
  })

  it('handles a single-day range', () => {
    const prev = getPreviousPeriodRange('2026-11-25', '2026-11-25')
    expect(prev.start).toBe('2026-11-24')
    expect(prev.end).toBe('2026-11-24')
  })

  it('wraps across month boundaries', () => {
    const prev = getPreviousPeriodRange('2026-11-01', '2026-11-03')
    expect(prev.start).toBe('2026-10-29')
    expect(prev.end).toBe('2026-10-31')
  })
})
