import { arrangeGroup } from './arrange'
import { fromContent, type Point } from './geometry'
import { gridGeometry } from './grid'
import type { Layer } from './template'

// Le caselle scrivibili di una faccia: le griglie con "Scrivibile sul tavolo", o le caselle che
// una regola rende scrivibili, e le forme e i testi con la stessa voce (una casella sola, indice
// 0). Il tavolo di gioco ci fa scrivere con un doppio clic. In un testo ciò che si scrive prende
// il posto del testo della carta (applyWrites).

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
  /**
   * Un livello di testo: ciò che si scrive prende il posto del testo, che si ridisegna con il suo
   * stile; `base` è il testo della carta, da cui si parte a scrivere
   */
  replace?: boolean
  base?: string
}

/** Le caselle scrivibili dei livelli di una faccia già legata ai dati della carta */
export function writeCells(layers: Layer[]): WriteCell[] {
  const out: WriteCell[] = []
  const visit = (list: Layer[], toCard: (p: Point) => Point, turn: number): void => {
    for (const l of list) {
      if (!l.visible) continue
      const place = (p: Point): Point => toCard(fromContent(l, p))
      if (l.type === 'group') visit(arrangeGroup(l).children, place, turn + l.rotation)
      if ((l.type === 'shape' || l.type === 'text') && l.writable) {
        const p = place({ x: l.x + l.w / 2, y: l.y + l.h / 2 })
        out.push({
          key: `${l.name}:0`,
          legacy: `${l.id}:0`,
          x: p.x,
          y: p.y,
          w: l.w,
          h: l.h,
          angle: turn + l.rotation,
          ...(l.type === 'text' ? { replace: true, base: l.text } : {})
        })
        continue
      }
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

/**
 * I livelli con i testi scritti sul tavolo al posto di quelli della carta. `written` va dalla chiave
 * della casella (nome del livello:0) al testo; un testo vuoto lascia quello della carta.
 * Restituisce gli stessi livelli se nessun testo cambia
 */
export function applyWrites(layers: Layer[], written: Record<string, string>): Layer[] {
  let changed = false
  const walk = (list: Layer[]): Layer[] =>
    list.map((l) => {
      if (l.type === 'text' && l.writable) {
        const text = written[`${l.name}:0`]
        if (!text || text === l.text) return l
        changed = true
        return { ...l, text }
      }
      if (l.type === 'group') {
        const children = walk(l.children)
        return children.every((c, i) => c === l.children[i]) ? l : { ...l, children }
      }
      return l
    })
  const out = walk(layers)
  return changed ? out : layers
}
