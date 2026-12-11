import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSettings } from '@/hooks/useSettings'
import type { Settings } from '@/types'

const settings: Settings = {
  id: 'app-settings',
  theme: 'system',
  currency: 'USD',
  demoDataLoaded: true,
}

vi.mock('@/services/db', () => ({
  getSettings: vi.fn(),
  saveSettings: vi.fn(),
}))

import { getSettings, saveSettings } from '@/services/db'

const flush = () => act(async () => {})

describe('useSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('starts loading and loads settings from IndexedDB', async () => {
    vi.mocked(getSettings).mockResolvedValue(settings)
    const { result } = renderHook(() => useSettings())
    expect(result.current.loading).toBe(true)
    await flush()
    expect(result.current.loading).toBe(false)
    expect(result.current.settings).toEqual(settings)
  })

  it('returns null settings when nothing is stored', async () => {
    vi.mocked(getSettings).mockResolvedValue(null)
    const { result } = renderHook(() => useSettings())
    await flush()
    expect(result.current.settings).toBeNull()
    expect(result.current.loading).toBe(false)
  })

  it('update merges a partial, persists it, and updates local state', async () => {
    vi.mocked(getSettings).mockResolvedValue(settings)
    vi.mocked(saveSettings).mockResolvedValue(undefined)
    const { result } = renderHook(() => useSettings())
    await flush()
    await act(async () => {
      await result.current.update({ currency: 'EUR', theme: 'dark' })
    })
    expect(saveSettings).toHaveBeenCalledWith({
      id: 'app-settings',
      theme: 'dark',
      currency: 'EUR',
      demoDataLoaded: true,
    })
    expect(result.current.settings?.currency).toBe('EUR')
    expect(result.current.settings?.theme).toBe('dark')
  })

  it('update is a no-op when settings have not loaded yet', async () => {
    vi.mocked(getSettings).mockResolvedValue(null)
    vi.mocked(saveSettings).mockResolvedValue(undefined)
    const { result } = renderHook(() => useSettings())
    await flush()
    await act(async () => {
      await result.current.update({ currency: 'EUR' })
    })
    expect(saveSettings).not.toHaveBeenCalled()
  })
})
