import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ImageLayer } from '../../../shared/model/template'
import { resolveAsset } from '../../../shared/model/assets'
import {
  obstacleDepths,
  WRAP_STEP,
  wrapPieces,
  type ImageFrame,
  type WrapObstacle,
  type WrapPiece
} from '../../../shared/model/textWrap'
import { AssetsContext, assetUrl } from './assets'
import { fitRect } from './imageSize'

// La forma di un'immagine per il testo che le gira intorno: per ogni riga del livello, dove
// comincia e finisce la parte non trasparente. Si legge una volta per immagine e misura.

/** Riga per riga (passo WRAP_STEP), da dove a dove l'immagine è piena, in mm dal bordo del livello */
type Profile = ([number, number] | null)[]

const cache = new Map<string, Promise<Profile | null>>()

const PX_PER_MM = 4

/** L'immagine da leggere: il livello, e se è ruotato il riquadro che lo contiene */
interface Wanted {
  layer: ImageLayer
  frame?: ImageFrame
  /** Misure del riquadro letto: quello del livello, o quello che lo contiene ruotato */
  w: number
  h: number
}

function profileKey(t: Wanted, url: string): string {
  const l = t.layer
  return [
    url,
    l.w,
    l.h,
    l.fit,
    l.align ?? '',
    JSON.stringify(l.crop ?? null),
    JSON.stringify(t.frame ?? null),
    t.w,
    t.h
  ].join('|')
}

function readProfile(t: Wanted, url: string): Promise<Profile | null> {
  const l = t.layer
  const key = profileKey(t, url)
  let p = cache.get(key)
  if (!p) {
    p = new Promise<Profile | null>((resolve) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        try {
          const W = Math.max(1, Math.round(t.w * PX_PER_MM))
          const H = Math.max(1, Math.round(t.h * PX_PER_MM))
          const canvas = document.createElement('canvas')
          canvas.width = W
          canvas.height = H
          const g = canvas.getContext('2d', { willReadFrequently: true })
          if (!g || !img.naturalWidth || !img.naturalHeight) return resolve(null)
          const r = fitRect(
            { x: 0, y: 0, w: l.w, h: l.h },
            { w: img.naturalWidth, h: img.naturalHeight, mmPerUnit: 25.4 / 96 },
            l.fit === 'tile' ? 'cover' : l.fit,
            l.align
          )
          const f = t.frame
          if (f) {
            // l'immagine ruotata come sulla carta, dentro il riquadro che la contiene
            g.scale(PX_PER_MM, PX_PER_MM)
            g.translate(f.ax, f.ay)
            g.rotate((f.rotation * Math.PI) / 180)
            g.translate(-f.ax + f.x, -f.ay + f.y)
            g.drawImage(img, r.x, r.y, r.w, r.h)
          } else
            g.drawImage(img, r.x * PX_PER_MM, r.y * PX_PER_MM, r.w * PX_PER_MM, r.h * PX_PER_MM)
          const data = g.getImageData(0, 0, W, H).data
          const rows = Math.ceil(t.h / WRAP_STEP)
          const out: Profile = []
          for (let i = 0; i < rows; i++) {
            const y0 = Math.floor(i * WRAP_STEP * PX_PER_MM)
            const y1 = Math.min(H, Math.ceil((i + 1) * WRAP_STEP * PX_PER_MM))
            let min = W
            let max = -1
            for (let y = y0; y < y1; y++)
              for (let x = 0; x < W; x++)
                if (data[(y * W + x) * 4 + 3] > 40) {
                  if (x < min) min = x
                  if (x > max) max = x
                }
            out.push(max < 0 ? null : [min / PX_PER_MM, (max + 1) / PX_PER_MM])
          }
          resolve(out)
        } catch {
          // un'immagine che non si può leggere (permessi): si usa il riquadro
          resolve(null)
        }
      }
      img.onerror = () => resolve(null)
      // un indirizzo a parte: l'immagine già caricata dalla carta, senza permesso CORS, non si
      // potrebbe leggere
      img.src =
        url.startsWith('data:') || url.startsWith('blob:')
          ? url
          : `${url}${url.includes('?') ? '&' : '?'}wrap=1`
    })
    cache.set(key, p)
  }
  return p
}

/** La parte piena di una riga del livello fra y0 e y1 (mm), dal profilo */
function extentOf(profile: Profile): (y0: number, y1: number) => [number, number] | null {
  return (y0, y1) => {
    let ext: [number, number] | null = null
    const a = Math.max(0, Math.floor(y0 / WRAP_STEP))
    const b = Math.min(profile.length, Math.ceil(y1 / WRAP_STEP))
    for (let i = a; i < b; i++) {
      const r = profile[i]
      if (!r) continue
      ext = ext ? [Math.min(ext[0], r[0]), Math.max(ext[1], r[1])] : [r[0], r[1]]
    }
    return ext
  }
}

/** L'immagine da leggere per un livello che il testo evita, se ne segue la forma */
function wantedOf(o: WrapObstacle): Wanted | null {
  if (!o.shape || typeof o.shape !== 'object' || !('image' in o.shape)) return null
  return { layer: o.shape.image as ImageLayer, frame: o.shape.frame, w: o.w, h: o.h }
}

export interface WrapFloats {
  left: WrapPiece[]
  right: WrapPiece[]
}

/**
 * I float che tengono libero lo spazio dei livelli sopra il testo, per ogni gruppo di livelli
 * (le pagine di un testo che continua hanno ciascuna i suoi). Le immagini con «forma» si leggono
 * in attesa: finché non arrivano, il testo evita il loro riquadro.
 */
export function useWrapFloats(
  groups: (WrapObstacle[] | undefined)[],
  width: number[],
  /** Altezza dello spazio del testo: i float non vanno oltre */
  height: number[]
): WrapFloats[] {
  const assets = useContext(AssetsContext)
  const [profiles, setProfiles] = useState<Map<string, Profile | null>>(new Map())
  const images = useMemo(() => {
    const out = new Map<string, { want: Wanted; url: string }>()
    for (const g of groups)
      for (const o of g ?? []) {
        const want = wantedOf(o)
        if (!want || want.layer.component) continue
        const res = resolveAsset(want.layer.src, assets)
        if (!res.ok) continue
        const url = assetUrl(res.path)
        out.set(profileKey(want, url), { want, url })
      }
    return out
  }, [groups, assets])
  const mounted = useRef(true)
  useEffect(
    () => () => {
      mounted.current = false
    },
    []
  )
  // i livelli arrivano nuovi a ogni disegno: si legge solo quello che manca, e la risposta vale
  // finché il testo è sulla carta
  useEffect(() => {
    for (const [key, { want, url }] of images) {
      if (profiles.has(key)) continue
      void readProfile(want, url).then((p) => {
        if (mounted.current) setProfiles((old) => (old.has(key) ? old : new Map(old).set(key, p)))
      })
    }
  }, [images, profiles])
  return useMemo(
    () =>
      groups.map((g, i) => {
        const rows = {
          left: [] as ReturnType<typeof obstacleDepths>,
          right: [] as ReturnType<typeof obstacleDepths>
        }
        for (const o of g ?? []) {
          let extent: ((y0: number, y1: number) => [number, number] | null) | undefined
          const want = wantedOf(o)
          if (want) {
            const res = resolveAsset(want.layer.src, assets)
            const p = res.ok ? profiles.get(profileKey(want, assetUrl(res.path))) : null
            if (p) extent = extentOf(p)
          }
          const h = height[i] ?? height[0] ?? Infinity
          for (const r of obstacleDepths(o, width[i] ?? width[0] ?? 0, extent))
            if (r.y0 < h) rows[o.side].push({ ...r, y1: Math.min(r.y1, h) })
        }
        return { left: wrapPieces(rows.left, 'left'), right: wrapPieces(rows.right, 'right') }
      }),
    [groups, width, height, profiles, assets]
  )
}

/** I float in ordine dall'alto: un float non può stare più in alto di uno che lo precede */
export function floatItems(f: WrapFloats): {
  side: 'left' | 'right'
  width: number
  height: number
  polygon?: [number, number][]
}[] {
  const all: { side: 'left' | 'right'; top: number; piece: WrapPiece }[] = []
  for (const side of ['left', 'right'] as const) {
    let y = 0
    for (const piece of f[side]) {
      y += piece.spacer
      all.push({ side, top: y, piece })
      y += piece.height
    }
  }
  all.sort((a, b) => a.top - b.top)
  const out: ReturnType<typeof floatItems> = []
  const bottom = { left: 0, right: 0 }
  let lastTop = 0
  for (const { side, top, piece } of all) {
    const from = Math.max(bottom[side], lastTop)
    if (top - from > 0.01) out.push({ side, width: 0, height: top - from })
    out.push({ side, width: piece.width, height: piece.height, polygon: piece.polygon })
    lastTop = top
    bottom[side] = top + piece.height
  }
  return out
}
