import { describe, it, expect } from 'vitest'
import { escapeCsvValue, sanitizeCsvCell, transactionsToCsv, parseCsv } from '@/utils/csv'

describe('escapeCsvValue', () => {
  it('leaves simple values unchanged', () => {
    expect(escapeCsvValue('Freelance')).toBe('Freelance')
    expect(escapeCsvValue('1200')).toBe('1200')
  })

  it('wraps values containing commas in quotes', () => {
    expect(escapeCsvValue('Design, UI')).toBe('"Design, UI"')
  })

  it('doubles internal quotes and wraps', () => {
    expect(escapeCsvValue('He said "hi"')).toBe('"He said ""hi"""')
  })

  it('wraps values containing newlines', () => {
    expect(escapeCsvValue('line1\nline2')).toBe('"line1\nline2"')
  })
})

describe('sanitizeCsvCell', () => {
  it.each(['=', '+', '-', '@', '\t'])('prefixes dangerous prefix %s with a tab', (prefix) => {
    expect(sanitizeCsvCell(`${prefix}INJECT()`)).toBe('\t' + prefix + 'INJECT()')
  })

  it('leaves safe values unchanged', () => {
    expect(sanitizeCsvCell('Freelance')).toBe('Freelance')
    // Only a *leading* dangerous prefix is neutralised
    expect(sanitizeCsvCell('total = 100')).toBe('total = 100')
    // A value that already starts with a tab gets another neutralising tab
    expect(sanitizeCsvCell('\t=not-dangerous-in-middle')).toBe('\t\t=not-dangerous-in-middle')
  })
})

describe('transactionsToCsv', () => {
  it('produces a header row plus one row per transaction', () => {
    const csv = transactionsToCsv([
      { date: '2026-11-25', description: 'Consulting', amount: 2500, type: 'income', category: 'Consulting' },
    ])
    const lines = csv.split('\n')
    expect(lines[0]).toBe('date,description,amount,type,category')
    expect(lines[1]).toBe('2026-11-25,Consulting,2500,income,Consulting')
    expect(lines[2]).toBe('')
  })

  it('escapes descriptions containing commas', () => {
    const csv = transactionsToCsv([{ date: '2026-11-25', description: 'Design, UI, UX', amount: 100, type: 'expense', category: 'Supplies' }])
    expect(csv).toContain('"Design, UI, UX"')
  })

  it('sanitizes formula-injection cells in description, type and category', () => {
    const csv = transactionsToCsv([{ date: '2026-11-25', description: '=HACK()', amount: 10, type: 'income', category: '@sheet' }])
    expect(csv).toContain('\t=HACK()')
    expect(csv).toContain('\t@sheet')
  })
})

describe('parseCsv', () => {
  it('parses a valid CSV into imported rows', () => {
    const csv = `date,description,amount,type,category
2026-11-25,Consulting retainer,2500,income,Consulting
2026-11-24,Office supplies,85.50,expense,Supplies`
    const result = parseCsv(csv)
    expect(result.imported).toBe(2)
    expect(result.duplicates).toBe(0)
    expect(result.errors).toEqual([])
    expect(result.validTransactions).toEqual([
      { date: '2026-11-25', description: 'Consulting retainer', amount: 2500, type: 'income', category: 'Consulting' },
      { date: '2026-11-24', description: 'Office supplies', amount: 85.5, type: 'expense', category: 'Supplies' },
    ])
  })

  it('reports missing required columns', () => {
    const result = parseCsv('date,description,amount\n2026-11-25,X,10')
    expect(result.imported).toBe(0)
    expect(result.errors.length).toBe(1)
    expect(result.errors[0].field).toBe('header')
  })

  it('parses quoted fields containing commas', () => {
    const csv = `date,description,amount,type,category
2026-11-25,"Design, UI, UX",1200,income,Freelance`
    const result = parseCsv(csv)
    expect(result.imported).toBe(1)
    expect(result.validTransactions[0].description).toBe('Design, UI, UX')
  })

  it('collects errors per invalid row and continues parsing', () => {
    const csv = `date,description,amount,type,category
2026-11-25,Valid,100,income,Consulting
bad-date,Also valid,50,expense,Supplies
2026-11-26,Bad type,25,invalid,Consulting`
    const result = parseCsv(csv)
    expect(result.imported).toBe(1)
    expect(result.errors.length).toBe(2)
    expect(result.errors.map((e) => e.row)).toEqual([3, 4])
    expect(result.errors[0].field).toBe('date')
    expect(result.errors[1].field).toBe('type')
  })

  it('counts duplicate rows', () => {
    const csv = `date,description,amount,type,category
2026-11-25,Consulting,100,income,Consulting
2026-11-25,Consulting,100,income,Consulting`
    const result = parseCsv(csv)
    expect(result.imported).toBe(1)
    expect(result.duplicates).toBe(1)
  })

  it('returns empty result for empty input', () => {
    const result = parseCsv('')
    expect(result.imported).toBe(0)
    expect(result.validTransactions).toEqual([])
    expect(result.errors).toEqual([])
  })
})
