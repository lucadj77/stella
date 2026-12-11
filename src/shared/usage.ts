// Conteggio d'uso: una volta al giorno, all'avvio, l'app manda a GoatCounter tre eventi senza
// alcun identificativo: la versione, il sistema e la lingua dell'interfaccia. La prima volta lo
// spiega con un messaggio; si spegne da lì o da ⚙.

export const USAGE_COUNT_URL = 'https://lucadj77.goatcounter.com/count'

/** Stato salvato in <dati dell'app>/usage.json */
export interface UsageState {
  /** Il conteggio è acceso (lo è finché non lo si spegne) */
  enabled: boolean
  /** Il messaggio del primo avvio è già stato mostrato */
  asked: boolean
}

export type UsageSystem = 'mac' | 'windows' | 'linux' | 'other'

export function usageSystem(platform: string): UsageSystem {
  if (platform === 'darwin') return 'mac'
  if (platform === 'win32') return 'windows'
  if (platform === 'linux') return 'linux'
  return 'other'
}

/** Il giorno locale, AAAA-MM-GG: si conta una volta sola al giorno */
export function usageDay(d: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Gli indirizzi dei tre eventi: app-version-…, app-os-…, app-lang-… */
export function usageUrls(version: string, system: UsageSystem, lang: string): string[] {
  const safeLang = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(lang) ? lang : 'other'
  const safeVersion = /^[0-9A-Za-z.+-]{1,40}$/.test(version) ? version : 'other'
  const events: Array<[string, string]> = [
    [`app-version-${safeVersion}`, `Stella ${safeVersion}`],
    [`app-os-${system}`, `Stella on ${system}`],
    [`app-lang-${safeLang}`, `Stella in ${safeLang}`]
  ]
  return events.map(([p, t]) => {
    const q = new URLSearchParams({ p, t, e: 'true' })
    return `${USAGE_COUNT_URL}?${q.toString()}`
  })
}
