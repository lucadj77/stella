import { useEffect, useState } from 'react'
import type { Anchor } from '../../../shared/model/template'

// Dimensioni naturali delle immagini, per adattarle al riquadro senza dipendere da
// preserveAspectRatio: con gli SVG privi di width/height Chromium ignora "slice".

export interface ImageSize {
  w: number
  h: number
  /** Millimetri per unità: 300 dpi per le immagini raster, 96 dpi per gli SVG */
  mmPerUnit: number
}

const cache = new Map<string, Promise<ImageSize | null>>()
/** Immagini che non si sono caricate: per quelle collegate da internet, un link rotto */
const failed = new Set<string>()

/** Pixel CSS per unità di misura di width e height in un SVG */
const SVG_UNITS: Record<string, number> = {
  '': 1,
  px: 1,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  q: 96 / 101.6,
  pt: 96 / 72,
  pc: 16,
  // un'immagine non eredita il corpo del testo: vale quello predefinito, 16 px
  em: 16,
  rem: 16,
  ex: 8,
  ch: 8
}

/**
 * Larghezza o altezza di un SVG in pixel CSS; null se manca o non è una misura assoluta
 * (le percentuali dipendono da chi contiene l'immagine: si usa il viewBox). Iconify scrive
 * width="1em": 16 px, non 1 px.
 */
export function svgLength(value: string | null | undefined): number | null {
  const m = /^\s*([+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z]*)\s*$/i.exec(value ?? '')
  if (!m) return null
  const unit = SVG_UNITS[m[2].toLowerCase()]
  const n = parseFloat(m[1]) * (unit ?? NaN)
  return n > 0 && isFinite(n) ? n : null
}

/** Misura naturale di un SVG dagli attributi della radice */
export function svgNaturalSize(
  width: string | null,
  height: string | null,
  viewBox: string | null
): { w: number; h: number } | null {
  const vb = viewBox
    ?.trim()
    .split(/[\s,]+/)
    .map(Number)
  const box = vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0 ? { w: vb[2], h: vb[3] } : null
  const w = svgLength(width)
  const h = svgLength(height)
  if (w && h) return { w, h }
  // una sola misura: l'altra segue le proporzioni del viewBox
  if (box && w) return { w, h: (w * box.h) / box.w }
  if (box && h) return { w: (h * box.w) / box.h, h }
  return box
}

function parseSvgSize(text: string): ImageSize | null {
  const root = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement
  const size = svgNaturalSize(
    root.getAttribute('width'),
    root.getAttribute('height'),
    root.getAttribute('viewBox')
  )
  return size ? { ...size, mmPerUnit: 25.4 / 96 } : null
}

function load(url: string): Promise<ImageSize | null> {
  if (url.toLowerCase().endsWith('.svg')) {
    return fetch(url)
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then(parseSvgSize)
      .catch(() => {
        failed.add(url)
        return null
      })
  }
  // nella versione web le immagini del progetto sono URL blob: senza estensione; un SVG si
  // riconosce dal tipo del file e va misurato come sull'app (96 dpi, viewBox), altrimenti il
  // browser gli darebbe una misura di ripiego (150 px) letta a 300 dpi
  if (url.startsWith('blob:')) {
    return fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then(async (blob) => {
        // senza tipo (raro) si guarda l'inizio del file
        const svg =
          blob.type === 'image/svg+xml' ||
          (!blob.type && /<svg[\s>]/i.test(await blob.slice(0, 1024).text()))
        return svg ? parseSvgSize(await blob.text()) : raster(url)
      })
      .catch(() => {
        failed.add(url)
        return null
      })
  }
  return raster(url)
}

function raster(url: string): Promise<ImageSize | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () =>
      resolve(
        img.naturalWidth
          ? { w: img.naturalWidth, h: img.naturalHeight, mmPerUnit: 25.4 / 300 }
          : null
      )
    img.onerror = () => {
      failed.add(url)
      resolve(null)
    }
    img.src = url
  })
}

/** Dimensioni naturali di un'immagine, fuori da un componente */
export function imageSize(url: string): Promise<ImageSize | null> {
  if (!cache.has(url)) cache.set(url, load(url))
  return cache.get(url)!
}

/** Dopo il tentativo: l'immagine non si è caricata */
export function imageFailed(url: string): boolean {
  return failed.has(url)
}

export function useImageSize(url: string | null): ImageSize | null {
  const [state, setState] = useState<{ url: string; size: ImageSize | null } | null>(null)
  useEffect(() => {
    if (!url) return
    if (!cache.has(url)) cache.set(url, load(url))
    let alive = true
    cache.get(url)!.then((size) => alive && setState({ url, size }))
    return () => {
      alive = false
    }
  }, [url])
  return state && state.url === url ? state.size : null
}

/** Riquadro dell'immagine dentro quello del livello, secondo l'adattamento e l'allineamento */
export function fitRect(
  box: { x: number; y: number; w: number; h: number },
  size: ImageSize,
  fit: 'cover' | 'overflow' | 'contain' | 'stretch' | 'original' | 'tile',
  align: Anchor = 'center'
): { x: number; y: number; w: number; h: number } {
  if (fit === 'stretch') return box
  const s =
    fit === 'original' || fit === 'tile'
      ? size.mmPerUnit
      : fit === 'cover' || fit === 'overflow'
        ? Math.max(box.w / size.w, box.h / size.h)
        : Math.min(box.w / size.w, box.h / size.h)
  const w = size.w * s
  const h = size.h * s
  // 0 a sinistra o in alto, 0,5 al centro, 1 a destra o in basso
  const fx = align.endsWith('left') ? 0 : align.endsWith('right') ? 1 : 0.5
  const fy = align.startsWith('top') ? 0 : align.startsWith('bottom') ? 1 : 0.5
  return { x: box.x + (box.w - w) * fx, y: box.y + (box.h - h) * fy, w, h }
}
