import { describe, it, expect } from 'vitest'
import { generateId } from '@/utils/id'

describe('generateId', () => {
  it('returns a non-empty string', () => {
    const id = generateId()
    expect(typeof id).toBe('string')
    expect(id.length).toBeGreaterThan(0)
  })

  it('matches the timestamp-random pattern', () => {
    const id = generateId()
    expect(id).toMatch(/^\d{13}-[a-z0-9]{7}$/)
  })

  it('produces unique ids across calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()))
    expect(ids.size).toBe(100)
  })
})
