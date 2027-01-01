import { useEffect } from 'react'
import { genericOf } from '../../../shared/table'
import type { LoadedProject } from '../../../shared/project'
import {
  dieCards,
  sceneOf,
  type PromoItem,
  type PromoOptions,
  type PromoScene
} from '../../../shared/promo'
import type { BakedFace } from '../table/faceBitmaps'
import { composePromo, withDice } from './compose'
import { drawScene } from './draw'

// Pagina della finestra nascosta che compone un'immagine di presentazione senza l'app (stella
// promo). In due tempi: prima la posa, che dice quali facce servono; poi, ricevute le immagini di
// quelle facce (le disegna l'esportazione delle carte), il disegno, che torna come PNG.

/** Una faccia che serve: il set, la riga e il lato */
export interface PromoFaceRef {
  set: string
  row: number
  faceUp: boolean
}
/** Le immagini delle facce, per chiave (si veda `faceKey`): un indirizzo `data:` ciascuna */
export type PromoFaces = Record<string, string>

/** Una scena già posata (un'immagine tenuta in Materiali): la misura e i pezzi dove stanno */
export interface PromoPosed {
  size: { width: number; height: number }
  items: PromoItem[]
}

const faceKey = (f: PromoFaceRef): string => `${f.set}\n${f.row}\n${f.faceUp ? 'f' : 'b'}`

declare global {
  interface Window {
    stellaPromo?: {
      plan(
        project: LoadedProject,
        options: PromoOptions,
        saved?: PromoPosed
      ): { faces: PromoFaceRef[]; pieces: number }
      draw(faces: PromoFaces): Promise<string>
    }
  }
}

export default function PromoPage(): null {
  useEffect(() => {
    let planned: { scene: PromoScene; options: PromoOptions } | null = null
    window.stellaPromo = {
      plan(project, options, saved) {
        // una scena tenuta nel progetto si ridisegna com'è, senza i pezzi di set che non ci sono più
        const { size, items } = saved
          ? {
              size: saved.size,
              items: withDice(
                project,
                saved.items.filter((it) => {
                  if (genericOf(it.card)) return true
                  const rows = project.sets.find((s) => s.name === it.card.set)?.data?.rows.length
                  return !!rows && it.card.row >= 1 && it.card.row <= rows
                })
              )
            }
          : composePromo(project, options, (n) => `Player ${n + 1}`)
        planned = { scene: sceneOf(options, size, items), options }
        const seen = new Map<string, PromoFaceRef>()
        for (const it of items) {
          if (genericOf(it.card)) continue
          const ref = { set: it.card.set, row: it.card.row, faceUp: it.faceUp }
          seen.set(faceKey(ref), ref)
          // di un dado servono tutte le facce
          for (const c of dieCards(it)?.cards ?? []) {
            const side = { set: c.set, row: c.row, faceUp: true }
            seen.set(faceKey(side), side)
          }
        }
        return { faces: [...seen.values()], pieces: items.length }
      },
      async draw(faces) {
        if (!planned) throw new Error('nothing was planned')
        const { scene, options } = planned
        const face = (it: PromoItem): BakedFace | null => {
          const ref = { set: it.card.set, row: it.card.row, faceUp: it.faceUp }
          // senza il retro si mostra il fronte
          const url = faces[faceKey(ref)] ?? faces[faceKey({ ...ref, faceUp: true })]
          return url ? { url, w: it.w, h: it.h, m: 0, res: 0 } : null
        }
        const canvas = await drawScene(scene, face, options.width, options.seed, options.format)
        return canvas.toDataURL('image/png').split(',')[1]
      }
    }
    return () => {
      delete window.stellaPromo
    }
  }, [])
  return null
}
