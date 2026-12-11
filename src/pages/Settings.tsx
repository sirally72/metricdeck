import { useState, useCallback } from 'react'
import { useSettings } from '@/hooks/useSettings'
import { clearDemoData, initDemoData } from '@/services/db'
import { Button } from '@/components/Button'
import { Select } from '@/components/Select'

export default function Settings() {
  const { settings, loading, update } = useSettings()
  const [resetConfirm, setResetConfirm] = useState(false)
  const [backupTriggered, setBackupTriggered] = useState(false)

  const handleBackup = useCallback(async () => {
    const data = {
      settings,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `metricdeck-backup-${new Date().toISOString().split('T')[0]}.json`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setBackupTriggered(true)
    setTimeout(() => setBackupTriggered(false), 3000)
  }, [settings])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="metric-card">
        <p className="text-text-secondary">No settings found. Please refresh.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-text">Settings</h1>
        <p className="text-text-secondary mt-1">Manage preferences and local data</p>
      </div>

      {/* Theme */}
      <div className="metric-card">
        <h3 className="text-sm font-semibold text-text mb-4">Appearance</h3>
        <div className="space-y-4">
          <Select
            label="Theme"
            value={settings.theme}
            onChange={(e) => update({ theme: e.target.value as 'light' | 'dark' | 'system' })}
          >
            <option value="system">System preference</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </Select>
          <p className="text-xs text-text-secondary">
            Your theme choice is saved locally and persists across page reloads.
          </p>
        </div>
      </div>

      {/* Currency */}
      <div className="metric-card">
        <h3 className="text-sm font-semibold text-text mb-4">Currency</h3>
        <div className="space-y-4">
          <Select
            label="Default currency"
            value={settings.currency}
            onChange={(e) => update({ currency: e.target.value })}
          >
            <option value="USD">US Dollar (USD)</option>
            <option value="EUR">Euro (EUR)</option>
            <option value="GBP">British Pound (GBP)</option>
            <option value="INR">Indian Rupee (INR)</option>
            <option value="JPY">Japanese Yen (JPY)</option>
          </Select>
          <p className="text-xs text-text-secondary">
            Currency is used for display formatting only. All amounts are stored as numbers.
          </p>
        </div>
      </div>

      {/* Data management */}
      <div className="metric-card">
        <h3 className="text-sm font-semibold text-text mb-4">Local Data Management</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text">Backup data</p>
              <p className="text-xs text-text-secondary">Export your settings and data configuration as JSON</p>
            </div>
            <Button onClick={handleBackup} variant="secondary" isLoading={backupTriggered}>
              {backupTriggered ? 'Saved!' : 'Export Backup'}
            </Button>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div>
              <p className="text-sm font-medium text-text">Reset demo data</p>
              <p className="text-xs text-text-secondary">Restore the example dataset</p>
            </div>
            <Button
              variant="danger"
              onClick={() => setResetConfirm(true)}
              disabled={resetConfirm}
            >
              {resetConfirm ? 'Confirm Reset' : 'Reset Demo Data'}
            </Button>
          </div>
          {resetConfirm && (
            <div className="mt-4 p-4 bg-danger/10 border border-danger/20 rounded-lg">
              <p className="text-sm text-danger mb-3">
                This will clear all demo transactions and reload fresh demo data. Your own transactions will not be deleted.
              </p>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setResetConfirm(false)}>Cancel</Button>
                <Button variant="danger" onClick={async () => {
                  await clearDemoData()
                  await initDemoData()
                  setResetConfirm(false)
                }}>Reset Demo Data</Button>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div>
              <p className="text-sm font-medium text-text">Clear demo data</p>
              <p className="text-xs text-text-secondary">Remove all demo transactions. Your own transactions are kept.</p>
            </div>
            <Button variant="danger" onClick={async () => {
              await clearDemoData()
            }}>Clear Demo Data</Button>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="metric-card">
        <h3 className="text-sm font-semibold text-text mb-4">About</h3>
        <div className="space-y-2 text-sm">
          <p><span className="font-medium text-text">App:</span> MetricDeck v1.0.0</p>
          <p><span className="font-medium text-text">Storage:</span> Local IndexedDB (no external transmission)</p>
          <p><span className="font-medium text-text">License:</span> MIT</p>
          <p className="text-text-secondary">All data stays on your device. No paid backend, no accounts, no tracking.</p>
        </div>
      </div>
    </div>
  )
}
