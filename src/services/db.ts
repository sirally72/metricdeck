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

export function generateDemoTransactions(): Transaction[] {
  const now = new Date().toISOString()
  let id = 1
  const add = (date: string, description: string, amount: number, type: Transaction['type'], category: Transaction['category']) => {
    const tx: Transaction = {
      id: `demo-${id++}`,
      date,
      description,
      amount,
      type,
      category,
      createdAt: now,
      updatedAt: now,
    }
    return tx
  }

  const transactions: Transaction[] = []

  // September 2026 (partial month)
  transactions.push(add('2026-09-15', 'Website redesign project', 1500, 'income', 'Freelance'))
  transactions.push(add('2026-09-17', 'Figma subscription', 15, 'expense', 'Software'))
  transactions.push(add('2026-09-18', 'SEO audit retainer', 2000, 'income', 'Consulting'))
  transactions.push(add('2026-09-20', 'Google Ads campaign', 200, 'expense', 'Marketing'))
  transactions.push(add('2026-09-22', 'Logo design project', 800, 'income', 'Freelance'))
  transactions.push(add('2026-09-25', 'Office supplies', 65, 'expense', 'Supplies'))
  transactions.push(add('2026-09-27', 'Digital template sales', 350, 'income', 'Sales'))
  transactions.push(add('2026-09-29', 'Internet bill', 80, 'expense', 'Utilities'))

  // October 2026
  transactions.push(add('2026-10-02', 'Monthly salary', 4500, 'income', 'Salary'))
  transactions.push(add('2026-10-05', 'Cloud hosting plan', 75, 'expense', 'Software'))
  transactions.push(add('2026-10-07', 'E-commerce site build', 2200, 'income', 'Freelance'))
  transactions.push(add('2026-10-10', 'Facebook Ads', 300, 'expense', 'Marketing'))
  transactions.push(add('2026-10-12', 'Content strategy retainer', 1800, 'income', 'Consulting'))
  transactions.push(add('2026-10-14', 'Client site visit travel', 250, 'expense', 'Travel'))
  transactions.push(add('2026-10-16', 'Online course sales', 600, 'income', 'Sales'))
  transactions.push(add('2026-10-18', 'Printer ink refill', 45, 'expense', 'Supplies'))
  transactions.push(add('2026-10-21', 'Mobile app UI design', 1700, 'income', 'Freelance'))
  transactions.push(add('2026-10-23', 'Domain renewal', 20, 'expense', 'Software'))
  transactions.push(add('2026-10-26', 'Quarterly dividend', 280, 'income', 'Investment'))
  transactions.push(add('2026-10-29', 'Phone bill', 90, 'expense', 'Utilities'))

  // November 2026
  transactions.push(add('2026-11-02', 'Monthly salary', 4500, 'income', 'Salary'))
  transactions.push(add('2026-11-04', 'SaaS subscription', 49, 'expense', 'Software'))
  transactions.push(add('2026-11-06', 'Brand identity project', 2500, 'income', 'Freelance'))
  transactions.push(add('2026-11-08', 'Instagram Ads', 180, 'expense', 'Marketing'))
  transactions.push(add('2026-11-11', 'Monthly consulting retainer', 2500, 'income', 'Consulting'))
  transactions.push(add('2026-11-14', 'Industry conference ticket', 350, 'expense', 'Travel'))
  transactions.push(add('2026-11-16', 'Digital product sales', 520, 'income', 'Sales'))
  transactions.push(add('2026-11-19', 'Desk organizer', 55, 'expense', 'Supplies'))
  transactions.push(add('2026-11-21', 'Landing page design', 1200, 'income', 'Freelance'))
  transactions.push(add('2026-11-24', 'Cloud hosting', 29, 'expense', 'Software'))
  transactions.push(add('2026-11-26', 'Quarterly dividend payment', 420, 'income', 'Investment'))
  transactions.push(add('2026-11-28', 'Electricity bill', 110, 'expense', 'Utilities'))

  // December 2026 (through the 11th)
  transactions.push(add('2026-12-01', 'Monthly salary', 4500, 'income', 'Salary'))
  transactions.push(add('2026-12-03', 'Adobe Creative Cloud', 55, 'expense', 'Software'))
  transactions.push(add('2026-12-05', 'Holiday campaign design', 2000, 'income', 'Freelance'))
  transactions.push(add('2026-12-08', 'Holiday ad spend', 400, 'expense', 'Marketing'))
  transactions.push(add('2026-12-10', 'Year-end strategy review', 1500, 'income', 'Consulting'))

  return transactions
}

export async function initDemoData(): Promise<void> {
  const db = await getDB()
  const settings = await getSettings()
  if (settings?.demoDataLoaded) return

  const demoTransactions = generateDemoTransactions()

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

export async function clearDemoData(): Promise<void> {
  const db = await getDB()
  const allTransactions = await db.getAllFromIndex(TRANSACTIONS_STORE, 'createdAt')
  const demoTransactions = allTransactions.filter((t) => t.id.startsWith('demo-'))

  const tx = db.transaction(TRANSACTIONS_STORE, 'readwrite')
  for (const t of demoTransactions) {
    await tx.store.delete(t.id)
  }
  await tx.done

  const settings = await getSettings()
  if (settings) {
    settings.demoDataLoaded = false
    await saveSettings(settings)
  } else {
    await saveSettings({
      id: 'app-settings',
      theme: 'system',
      currency: 'USD',
      demoDataLoaded: false,
    })
  }
}
