import { arrangeGroup } from './arrange'
import { fromContent, type Point } from './geometry'
import { gridGeometry } from './grid'
import type { Layer } from './template'

// Le caselle scrivibili di una faccia: le griglie con "Scrivibile sul tavolo", o le caselle che
// una regola rende scrivibili. Il tavolo di gioco ci fa scrivere con un doppio clic.

export interface WriteCell {
  /**
   * Chiave della casella sulla carta: nome del livello e indice della casella (da 0). Il nome è
   * unico nel template e resta uguale a ogni caricamento e su ogni computer del tavolo in rete
   */
  key: string
  /** La chiave di prima, con l'id del livello: le partite salvate prima della 1.22 la usano */
  legacy: string
  /** Centro in mm dall'angolo in alto a sinistra della carta */
  x: number
  y: number
  /** Misura della casella in mm */
  w: number
  h: number
  /** Rotazione della griglia (e dei gruppi che la contengono), in gradi */
  angle: number
}

/** Le caselle scrivibili dei livelli di una faccia già legata ai dati della carta */
export function writeCells(layers: Layer[]): WriteCell[] {
  const out: WriteCell[] = []
  const visit = (list: Layer[], toCard: (p: Point) => Point, turn: number): void => {
    for (const l of list) {
      if (!l.visible) continue
      const place = (p: Point): Point => toCard(fromContent(l, p))
      if (l.type === 'group') visit(arrangeGroup(l).children, place, turn + l.rotation)
      if (l.type !== 'grid') continue
      const writable = (i: number): boolean => {
        const look = l.looks?.[i]
        if (look?.hidden) return false
        return look ? !!look.writable : !!l.writable
      }
      if (!l.writable && !l.looks?.some((k) => k.writable)) continue
      const g = gridGeometry(l)
      g.centers.forEach((c, i) => {
        if (!writable(i)) return
        const p = place({ x: l.x + c.x, y: l.y + c.y })
        out.push({
          key: `${l.name}:${i}`,
          legacy: `${l.id}:${i}`,
          x: p.x,
          y: p.y,
          w: g.cell.w,
          h: g.cell.h,
          angle: turn + l.rotation
        })
      })
    }
  }
  visit(layers, (p) => p, 0)
  return out
}
