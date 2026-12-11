import { useState, useEffect, useCallback } from 'react'
import { getSettings, saveSettings } from '@/services/db'
import type { Settings } from '@/types'

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getSettings()
      setSettings(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const update = useCallback(async (updates: Partial<Settings>) => {
    if (!settings) return
    const updated = { ...settings, ...updates }
    await saveSettings(updated)
    setSettings(updated)
  }, [settings])

  return { settings, loading, update }
}
