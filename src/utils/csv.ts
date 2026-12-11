import { validateCsvRow } from './validation'

export interface CsvImportResult {
  imported: number
  duplicates: number
  errors: Array<{ row: number; field: string; message: string }>
  validTransactions: Array<{
    date: string
    description: string
    amount: number
    type: 'income' | 'expense'
    category: string
  }>
}

// Escape a CSV value: wrap in quotes if it contains comma, quote, or newline;
// double any internal quotes (RFC 4180).
export function escapeCsvValue(value: string): string {
  const str = String(value ?? '')
  if (/[",\n\r]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"'
  }
  return str
}

// Prevent CSV formula injection: values starting with =, +, -, @, or tab are
// prefixed with a tab character so spreadsheet apps treat them as literal text.
export function sanitizeCsvCell(value: string): string {
  const str = String(value ?? '')
  const dangerousPrefixes = ['=', '+', '-', '@', '\t']
  if (dangerousPrefixes.some((p) => str.startsWith(p))) {
    return '\t' + str
  }
  return str
}

export function transactionsToCsv(
  transactions: Array<{
    date: string
    description: string
    amount: number
    type: string
    category: string
  }>
): string {
  const header = ['date', 'description', 'amount', 'type', 'category']
  const rows = transactions.map((t) => [
    escapeCsvValue(t.date),
    escapeCsvValue(sanitizeCsvCell(t.description)),
    escapeCsvValue(String(t.amount)),
    escapeCsvValue(sanitizeCsvCell(t.type)),
    escapeCsvValue(sanitizeCsvCell(t.category)),
  ])
  return [header.map(escapeCsvValue).join(','), ...rows.map((r) => r.join(','))].join('\n') + '\n'
}

export function parseCsv(text: string): CsvImportResult {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0)
  if (lines.length === 0) {
    return { imported: 0, duplicates: 0, errors: [], validTransactions: [] }
  }

  const headerLine = lines[0]
  const headers = headerLine.split(',').map((h) => h.trim().replace(/"/g, ''))
  const required = ['date', 'description', 'amount', 'type', 'category']
  const missing = required.filter((r) => !headers.some((h) => h.toLowerCase() === r))
  if (missing.length > 0) {
    return {
      imported: 0,
      duplicates: 0,
      errors: [{ row: 0, field: 'header', message: `Missing columns: ${missing.join(', ')}` }],
      validTransactions: [],
    }
  }

  const headerMap: Record<string, number> = {}
  headers.forEach((h, i) => {
    headerMap[h.toLowerCase()] = i
  })

  const validTransactions: CsvImportResult['validTransactions'] = []
  const errors: CsvImportResult['errors'] = []
  let duplicates = 0

  for (let i = 1; i < lines.length; i++) {
    const rowNum = i + 1
    const fields = parseCsvLine(lines[i])
    const row: Record<string, string> = {}
    headers.forEach((h, idx) => {
      row[h] = fields[idx] ?? ''
    })

    const result = validateCsvRow(row, rowNum)
    if (!result.isValid) {
      errors.push(...result.errors.map((e) => ({ row: rowNum, field: e.field, message: e.message })))
      continue
    }

    const rowData = result.data!
    if (
      !rowData.date ||
      !rowData.description ||
      rowData.amount === undefined ||
      !rowData.category ||
      (rowData.type !== 'income' && rowData.type !== 'expense')
    ) {
      continue
    }

    // Duplicate detection: same date, description, amount
    const isDuplicate = validTransactions.some(
      (v) => v.date === rowData.date && v.description === rowData.description && v.amount === rowData.amount
    )
    if (isDuplicate) {
      duplicates++
      continue
    }

    validTransactions.push({
      date: rowData.date,
      description: rowData.description,
      amount: rowData.amount,
      type: rowData.type,
      category: rowData.category,
    })
  }

  return {
    imported: validTransactions.length,
    duplicates,
    errors,
    validTransactions,
  }
}

// Parse a single CSV line respecting quoted fields (RFC 4180).
function parseCsvLine(line: string): string[] {
  const fields: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (inQuotes) {
      if (char === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += char
      }
    } else {
      if (char === '"') {
        inQuotes = true
      } else if (char === ',') {
        fields.push(current)
        current = ''
      } else {
        current += char
      }
    }
  }
  fields.push(current)
  return fields
}
