// Risoluzione dei nomi di file: vedi docs/specifica.md, sezione 3.1.
import { isQrImage, qrText } from './qr'
import { isSharedPath, splitSharedPath } from './sharedFolders'

export const IMAGE_EXTENSIONS = ['.svg', '.png', '.webp', '.jpg', '.jpeg']

/**
 * Una PNG più pesante di così (8 MB) può non essere disegnata nella finestra nascosta
 * dell'esportazione: il controllo e l'esportazione consigliano di convertirla in JPG
 */
export const HEAVY_PNG_BYTES = 8 * 1024 * 1024

/** Megabyte con un decimale, per i messaggi */
export const megabytes = (bytes: number): string => (bytes / 1024 / 1024).toFixed(1)

export type AssetResolution =
  | { ok: true; path: string }
  | { ok: false; reason: 'empty' | 'missing' | 'ambiguous'; candidates: string[] }

/** Immagine collegata da internet: https://... al posto del nome di un file (vedi 3.1) */
export function isRemoteImage(name: string): boolean {
  return /^https?:\/\/[^\s{}]+$/i.test(name.trim())
}

/**
 * @param name nome scritto dall'utente: "spada", "spada.png", "icone/spada"
 * @param assets percorsi relativi a assets/, con "/" come separatore
 */
export function resolveAsset(name: string, assets: string[]): AssetResolution {
  // un codice QR non è un file: vale com'è, tranne quando aspetta ancora un campo
  if (isQrImage(name)) {
    const text = qrText(name)
    if (!text) return { ok: false, reason: 'empty', candidates: [] }
    if (/\{[^}]+\}/.test(text)) return { ok: false, reason: 'missing', candidates: [] }
    return { ok: true, path: name.trim() }
  }
  const wanted = name
    .trim()
    .replace(/\\/g, '/')
    .replace(/^assets\//, '')
  if (!wanted) return { ok: false, reason: 'empty', candidates: [] }
  // un indirizzo vale così com'è: se non si raggiunge, lo dice il disegno (e l'esportazione)
  if (isRemoteImage(wanted)) return { ok: true, path: wanted }
  // "@Base/spada": solo nella cartella condivisa Base (3.4)
  const at = splitSharedPath(wanted)
  if (at) {
    const prefix = `@${at.name}/`.toLowerCase()
    const inFolder = assets.filter((a) => a.toLowerCase().startsWith(prefix))
    const r = resolveAsset(
      at.rest,
      inFolder.map((a) => a.slice(prefix.length))
    )
    const back = (p: string): string => inFolder.find((a) => a.slice(prefix.length) === p) ?? p
    return r.ok ? { ok: true, path: back(r.path) } : { ...r, candidates: r.candidates.map(back) }
  }
  const lower = wanted.toLowerCase()
  const hasExt = IMAGE_EXTENSIONS.some((e) => lower.endsWith(e))
  const hasDir = wanted.includes('/')

  const matches = assets.filter((a) => {
    const al = a.toLowerCase()
    const candidate = hasDir ? al : al.slice(al.lastIndexOf('/') + 1)
    if (hasExt) return candidate === lower || (hasDir && al.endsWith('/' + lower))
    const dot = candidate.lastIndexOf('.')
    if (dot < 0 || !IMAGE_EXTENSIONS.includes(candidate.slice(dot))) return false
    const stem = candidate.slice(0, dot)
    return stem === lower || (hasDir && al.slice(0, al.lastIndexOf('.')).endsWith('/' + lower))
  })

  if (matches.length === 1) return { ok: true, path: matches[0] }
  // un file del progetto vince su quelli delle cartelle condivise con lo stesso nome
  const own = matches.filter((m) => !isSharedPath(m))
  if (own.length === 1 && matches.length > 1) return { ok: true, path: own[0] }
  if (own.length > 1) return { ok: false, reason: 'ambiguous', candidates: own }
  return { ok: false, reason: matches.length ? 'ambiguous' : 'missing', candidates: matches }
}

export function isImageAsset(path: string): boolean {
  const p = path.toLowerCase()
  return IMAGE_EXTENSIONS.some((e) => p.endsWith(e))
}

/**
 * Nome con cui richiamare un'immagine nel foglio o nel template: il nome breve senza
 * estensione, oppure il percorso se il nome breve è ambiguo
 */
export function assetRefName(path: string, assets: string[]): string {
  const stem = path.slice(path.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '')
  const short = resolveAsset(stem, assets)
  if (short.ok && short.path === path) return stem
  const full = path.replace(/\.[^.]+$/, '')
  // un file condiviso coperto da uno del progetto, o ambiguo: "@Base/spada" basta, se è unico
  const shared = splitSharedPath(full)
  if (shared) {
    const named = `@${shared.name}/${stem}`
    const r = resolveAsset(named, assets)
    if (r.ok && r.path === path) return named
  }
  return full
}
