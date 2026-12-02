import { useEffect, useState } from 'react'
import { loadImage } from '../export/iconPng'

// Immagine già colorata con la tinta, in PNG, per le piastrelle di una texture. Nel PDF la
// tinta fatta con un filtro diventa un'immagine raster per piastrella (o per tutto il livello),
// e con una maschera Anteprima di macOS perde parte delle piastrelle; una sola PNG ripetuta
// entra nel PDF una volta e si vede uguale ovunque.

/** Punti per pollice della PNG, rispetto alla misura della piastrella */
const DPI = 600
/** Lato massimo della PNG in pixel */
const MAX_PX = 2048

const cache = new Map<string, Promise<string | null>>()
/** PNG in preparazione: l'export aspetta anche queste prima di catturare la pagina */
const pending = new Set<Promise<unknown>>()

/** Le PNG colorate non ancora pronte */
export function pendingTints(): Promise<unknown>[] {
  return [...pending]
}

async function tint(url: string, color: string, wpx: number, hpx: number): Promise<string | null> {
  const img = await loadImage(url)
  if (!img) return null
  const canvas = document.createElement('canvas')
  canvas.width = wpx
  canvas.height = hpx
  const c = canvas.getContext('2d')
  if (!c) return null
  c.drawImage(img, 0, 0, wpx, hpx)
  c.globalCompositeOperation = 'source-in'
  c.fillStyle = color
  c.fillRect(0, 0, wpx, hpx)
  return canvas.toDataURL('image/png')
}

/** Dimensioni in pixel della PNG per una piastrella larga w e alta h millimetri */
export function tintedSize(w: number, h: number): { w: number; h: number } {
  const k = Math.min(DPI / 25.4, MAX_PX / Math.max(w, h, 0.001))
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) }
}

/** data: URL dell'immagine colorata, null finché non è pronta o se non si può fare */
export function useTintedImage(
  url: string | null,
  color: string | null | undefined,
  w: number,
  h: number
): string | null {
  const size = tintedSize(w, h)
  const key = url && color ? `${url}|${color}|${size.w}x${size.h}` : null
  const [state, setState] = useState<{ key: string; uri: string | null } | null>(null)
  useEffect(() => {
    if (!key || !url || !color) return
    if (!cache.has(key)) {
      const p = tint(url, color, size.w, size.h).catch(() => null)
      cache.set(key, p)
      pending.add(p)
      void p.then(() => pending.delete(p))
    }
    let alive = true
    cache.get(key)!.then((uri) => alive && setState({ key, uri }))
    return () => {
      alive = false
    }
  }, [key, url, color, size.w, size.h])
  return state && state.key === key ? state.uri : null
}
