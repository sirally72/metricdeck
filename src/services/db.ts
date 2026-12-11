import { openDB } from 'idb'
import type { IDBPDatabase } from 'idb'
import type { Transaction, Settings } from '@/types'

const DB_NAME = 'MetricDeckDB'
const DB_VERSION = 1
const TRANSACTIONS_STORE = 'transactions'
const SETTINGS_STORE = 'settings'

let dbInstance: IDBPDatabase | null = null

export async function getDB(): Promise<IDBPDatabase> {
  if (dbInstance) return dbInstance
  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(TRANSACTIONS_STORE)) {
        const txStore = db.createObjectStore(TRANSACTIONS_STORE, { keyPath: 'id' })
        txStore.createIndex('date', 'date', { unique: false })
        txStore.createIndex('type', 'type', { unique: false })
        txStore.createIndex('category', 'category', { unique: false })
        txStore.createIndex('createdAt', 'createdAt', { unique: false })
      }
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE, { keyPath: 'id' })
      }
    },
  })
  return dbInstance
}

// --- Transactions ---

export async function getAllTransactions(): Promise<Transaction[]> {
  const db = await getDB()
  return db.getAllFromIndex(TRANSACTIONS_STORE, 'createdAt')
}

export async function getTransaction(id: string): Promise<Transaction | undefined> {
  const db = await getDB()
  return db.get(TRANSACTIONS_STORE, id)
}

export async function addTransaction(transaction: Transaction): Promise<void> {
  const db = await getDB()
  await db.add(TRANSACTIONS_STORE, transaction)
}

export async function updateTransaction(transaction: Transaction): Promise<void> {
  const db = await getDB()
  await db.put(TRANSACTIONS_STORE, transaction)
}

export async function deleteTransaction(id: string): Promise<void> {
  const db = await getDB()
  await db.delete(TRANSACTIONS_STORE, id)
}

export async function clearTransactions(): Promise<void> {
  const db = await getDB()
  await db.clear(TRANSACTIONS_STORE)
}

export async function bulkAddTransactions(transactions: Transaction[]): Promise<void> {
  const db = await getDB()
  const tx = db.transaction(TRANSACTIONS_STORE, 'readwrite')
  for (const t of transactions) {
    await tx.store.add(t)
  }
  await tx.done
}

// --- Settings ---

export async function getSettings(): Promise<Settings | null> {
  const db = await getDB()
  return db.get(SETTINGS_STORE, 'app-settings')
}

export async function saveSettings(settings: Settings): Promise<void> {
  const db = await getDB()
  await db.put(SETTINGS_STORE, settings)
}

export async function initDemoData(): Promise<void> {
  const db = await getDB()
  const settings = await getSettings()
  if (settings?.demoDataLoaded) return

  const now = new Date().toISOString()
  const demoTransactions: Transaction[] = [
    {
      id: 'demo-1',
      date: '2026-11-25',
      description: 'Freelance design project',
      amount: 1200,
      type: 'income',
      category: 'Freelance',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-2',
      date: '2026-11-24',
      description: 'Office supplies',
      amount: 85.5,
      type: 'expense',
      category: 'Supplies',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-3',
      date: '2026-11-22',
      description: 'Consulting retainer',
      amount: 2500,
      type: 'income',
      category: 'Consulting',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-4',
      date: '2026-11-20',
      description: 'Hosting subscription',
      amount: 29,
      type: 'expense',
      category: 'Software',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-5',
      date: '2026-11-18',
      description: 'Client workshop',
      amount: 800,
      type: 'income',
      category: 'Consulting',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-6',
      date: '2026-11-15',
      description: 'Marketing campaign',
      amount: 350,
      type: 'expense',
      category: 'Marketing',
      createdAt: now,
      updatedAt: now,
    },
  ]

  const tx = db.transaction(TRANSACTIONS_STORE, 'readwrite')
  for (const t of demoTransactions) {
    await tx.store.add(t)
  }
  await tx.done

  if (settings) {
    settings.demoDataLoaded = true
    await saveSettings(settings)
  } else {
    await saveSettings({
      id: 'app-settings',
      theme: 'system',
      currency: 'USD',
      demoDataLoaded: true,
    })
  }
}
