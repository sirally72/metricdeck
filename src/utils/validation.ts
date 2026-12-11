import type { NewTransaction } from '@/types'

export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}

export interface ValidationError {
  field: string
  message: string
}

export function validateTransaction(data: {
  date: string
  description: string
  amount: string
  type: 'income' | 'expense'
  category: string
}): ValidationResult {
  const errors: ValidationError[] = []

  if (!data.date) {
    errors.push({ field: 'date', message: 'Date is required' })
  } else {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(data.date)) {
      errors.push({ field: 'date', message: 'Invalid date format (YYYY-MM-DD)' })
    } else {
      const d = new Date(data.date + 'T00:00:00')
      if (isNaN(d.getTime())) {
        errors.push({ field: 'date', message: 'Invalid date' })
      }
    }
  }

  if (!data.description || data.description.trim().length === 0) {
    errors.push({ field: 'description', message: 'Description is required' })
  } else if (data.description.trim().length > 200) {
    errors.push({ field: 'description', message: 'Description must be 200 characters or less' })
  }

  const amountNum = parseFloat(data.amount)
  if (!data.amount || data.amount.trim().length === 0) {
    errors.push({ field: 'amount', message: 'Amount is required' })
  } else if (isNaN(amountNum) || amountNum <= 0) {
    errors.push({ field: 'amount', message: 'Amount must be a positive number' })
  } else if (amountNum > 999999999) {
    errors.push({ field: 'amount', message: 'Amount is too large' })
  }

  if (!data.category || data.category.trim().length === 0) {
    errors.push({ field: 'category', message: 'Category is required' })
  } else if (data.category.trim().length > 50) {
    errors.push({ field: 'category', message: 'Category must be 50 characters or less' })
  }

  return { isValid: errors.length === 0, errors }
}

export function validateCsvRow(row: Record<string, string>, rowNum: number): {
  isValid: boolean
  errors: ValidationError[]
  data: Partial<NewTransaction> | null
} {
  const errors: ValidationError[] = []
  const date = (row.date || row.Date || row.DATE || '').trim()
  const description = (row.description || row.Description || row.DESCRIPTION || '').trim()
  const amountStr = (row.amount || row.Amount || row.AMOUNT || '').trim()
  const type = (row.type || row.Type || row.TYPE || '').trim().toLowerCase()
  const category = (row.category || row.Category || row.CATEGORY || '').trim()

  if (!date) {
    errors.push({ field: 'date', message: `Row ${rowNum}: Date is required` })
  }
  if (!description) {
    errors.push({ field: 'description', message: `Row ${rowNum}: Description is required` })
  }
  const amountNum = parseFloat(amountStr)
  if (!amountStr || isNaN(amountNum) || amountNum <= 0) {
    errors.push({ field: 'amount', message: `Row ${rowNum}: Amount must be a positive number` })
  }
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(date)) {
    errors.push({ field: 'date', message: `Row ${rowNum}: Invalid date format (YYYY-MM-DD)` })
  } else if (isNaN(new Date(date + 'T00:00:00').getTime())) {
    errors.push({ field: 'date', message: `Row ${rowNum}: Invalid date` })
  }
  if (type !== 'income' && type !== 'expense') {
    errors.push({ field: 'type', message: `Row ${rowNum}: Type must be 'income' or 'expense'` })
  }
  if (!category) {
    errors.push({ field: 'category', message: `Row ${rowNum}: Category is required` })
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: errors.length === 0
      ? { date, description, amount: amountNum, type: type as 'income' | 'expense', category }
      : null,
  }
}

export function sanitizeText(input: string): string {
  return input.replace(/[<>&"']/g, (char) => {
    const entities: Record<string, string> = {
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[char] ?? char
  })
}
