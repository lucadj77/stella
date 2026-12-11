import { app, net } from 'electron'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import { usageDay, usageSystem, usageUrls, type UsageState } from '../shared/usage'

// Conteggio d'uso dichiarato (vedi shared/usage.ts). Solo nell'app installata: con npm run dev
// non parte, salvo STELLA_USAGE_DEV=1 per provarlo.

interface Saved extends UsageState {
  /** L'ultimo giorno in cui si è contato */
  lastDay?: string
}

const usagePath = (): string => join(app.getPath('userData'), 'usage.json')

const active = (): boolean => app.isPackaged || process.env.STELLA_USAGE_DEV === '1'

async function load(): Promise<Saved> {
  try {
    const raw = JSON.parse(await readFile(usagePath(), 'utf8')) as Partial<Saved>
    return {
      enabled: raw.enabled !== false,
      asked: raw.asked === true,
      lastDay: typeof raw.lastDay === 'string' ? raw.lastDay : undefined
    }
  } catch {
    return { enabled: true, asked: false }
  }
}

async function save(s: Saved): Promise<void> {
  await mkdir(dirname(usagePath()), { recursive: true })
  await writeFile(usagePath(), JSON.stringify(s, null, 2) + '\n')
}

/** Lo stato del conteggio; null dove non c'è (app non installata) */
export async function usageStatus(): Promise<UsageState | null> {
  if (!active()) return null
  const { enabled, asked } = await load()
  return { enabled, asked }
}

/** Accende o spegne il conteggio; vale anche come risposta al messaggio del primo avvio */
export async function setUsage(enabled: boolean): Promise<void> {
  const s = await load()
  await save({ ...s, enabled, asked: true })
}

/** Conta questo avvio, se il conteggio è acceso e oggi non si è ancora contato */
export async function countUsage(lang: string): Promise<boolean> {
  if (!active()) return false
  const s = await load()
  const today = usageDay(new Date())
  if (!s.enabled || !s.asked || s.lastDay === today) return false
  // il giorno si segna prima: senza rete non si riprova a ogni avvio dello stesso giorno
  await save({ ...s, lastDay: today })
  const urls = usageUrls(app.getVersion(), usageSystem(process.platform), lang)
  const results = await Promise.allSettled(urls.map((u) => net.fetch(u, { cache: 'no-store' })))
  return results.every((r) => r.status === 'fulfilled' && r.value.ok)
}
