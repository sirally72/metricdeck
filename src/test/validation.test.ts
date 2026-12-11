import { describe, it, expect } from 'vitest'
import { validateTransaction, validateCsvRow, sanitizeText } from '@/utils/validation'
import type { TransactionType } from '@/types'

const validBase = (overrides: Partial<{ date: string; description: string; amount: string; type: TransactionType; category: string }> = {}) => ({
  date: '2026-11-25',
  description: 'Freelance design project',
  amount: '1200.00',
  type: 'income' as TransactionType,
  category: 'Freelance',
  ...overrides,
})

describe('validateTransaction', () => {
  it('accepts a valid income transaction', () => {
    const result = validateTransaction(validBase())
    expect(result.isValid).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('accepts a valid expense transaction', () => {
    const result = validateTransaction(validBase({ type: 'expense', amount: '85.50' }))
    expect(result.isValid).toBe(true)
  })

  it('rejects a missing date', () => {
    const result = validateTransaction(validBase({ date: '' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'date', message: 'Date is required' })
  })

  it('rejects an invalid date format', () => {
    const result = validateTransaction(validBase({ date: '11-25-2026' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'date', message: 'Invalid date format (YYYY-MM-DD)' })
  })

  it('rejects a non-existent date', () => {
    const result = validateTransaction(validBase({ date: '2026-13-45' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'date', message: 'Invalid date' })
  })

  it('rejects an empty description', () => {
    const result = validateTransaction(validBase({ description: '' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'description', message: 'Description is required' })
  })

  it('rejects a description longer than 200 characters', () => {
    const result = validateTransaction(validBase({ description: 'x'.repeat(201) }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'description', message: 'Description must be 200 characters or less' })
  })

  it('accepts a description of exactly 200 characters', () => {
    const result = validateTransaction(validBase({ description: 'x'.repeat(200) }))
    expect(result.isValid).toBe(true)
  })

  it('rejects a missing amount', () => {
    const result = validateTransaction(validBase({ amount: '' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'amount', message: 'Amount is required' })
  })

  it('rejects a zero amount', () => {
    const result = validateTransaction(validBase({ amount: '0' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'amount', message: 'Amount must be a positive number' })
  })

  it('rejects a negative amount', () => {
    const result = validateTransaction(validBase({ amount: '-50' }))
    expect(result.isValid).toBe(false)
  })

  it('rejects a non-numeric amount', () => {
    const result = validateTransaction(validBase({ amount: 'abc' }))
    expect(result.isValid).toBe(false)
  })

  it('rejects an amount over 999999999', () => {
    const result = validateTransaction(validBase({ amount: '1000000000' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'amount', message: 'Amount is too large' })
  })

  it('rejects a missing category', () => {
    const result = validateTransaction(validBase({ category: '' }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'category', message: 'Category is required' })
  })

  it('rejects a category longer than 50 characters', () => {
    const result = validateTransaction(validBase({ category: 'x'.repeat(51) }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'category', message: 'Category must be 50 characters or less' })
  })

  it('returns all field errors at once', () => {
    const result = validateTransaction({ date: '', description: '', amount: '', type: 'income', category: '' })
    expect(result.isValid).toBe(false)
    const fields = result.errors.map((e) => e.field)
    expect(fields).toEqual(['date', 'description', 'amount', 'category'])
  })
})

describe('validateCsvRow', () => {
  it('maps a valid row to typed transaction data', () => {
    const result = validateCsvRow({ date: '2026-11-25', description: 'Consulting', amount: '2500', type: 'Income', category: 'Consulting' }, 3)
    expect(result.isValid).toBe(true)
    expect(result.data).toEqual({ date: '2026-11-25', description: 'Consulting', amount: 2500, type: 'income', category: 'Consulting' })
  })

  it('rejects rows with missing required fields', () => {
    const result = validateCsvRow({ date: '', description: '', amount: '', type: 'income', category: '' }, 1)
    expect(result.isValid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
    expect(result.data).toBeNull()
  })

  it('rejects rows with an invalid type', () => {
    const result = validateCsvRow({ date: '2026-11-25', description: 'X', amount: '10', type: 'salary', category: 'Consulting' }, 2)
    expect(result.isValid).toBe(false)
    expect(result.errors).toContainEqual({ field: 'type', message: "Row 2: Type must be 'income' or 'expense'" })
  })

  it('alternative header casings are read by the caller row object', () => {
    const result = validateCsvRow({ Date: '2026-11-25', Description: 'X', Amount: '10', Type: 'income', Category: 'C' }, 1)
    expect(result.isValid).toBe(true)
  })
})

describe('sanitizeText', () => {
  it('escapes HTML special characters', () => {
    expect(sanitizeText('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;')
  })

  it('leaves safe text unchanged', () => {
    expect(sanitizeText('Freelance design project')).toBe('Freelance design project')
  })
})
