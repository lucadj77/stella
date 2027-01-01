// Una partita a turni fra più computer, senza rete: la partita salvata sta in una cartella
// condivisa (games/<nome>.json), ognuno gioca quando tocca a lui e il file si riscrive dopo ogni
// mossa. Qui si confronta la partita aperta con quella sul disco, per seguirla.

/** Quello che basta di una mossa per riconoscerla */
export interface MoveMark {
  at: string
  type: string
}

export type GameCompare =
  /** Le stesse mosse */
  | 'same'
  /** Il disco ha tutte le mie mosse e altre dopo: qualcuno ha giocato altrove */
  | 'behind'
  /** Io ho tutte le mosse del disco e altre dopo: il mio salvataggio deve ancora partire */
  | 'ahead'
  /** Due storie diverse dalla stessa partita: si è giocato in due posti insieme */
  | 'split'

const sameMove = (a: MoveMark | undefined, b: MoveMark | undefined): boolean =>
  !!a && !!b && a.at === b.at && a.type === b.type

/** La partita aperta (`mine`) rispetto a quella scritta sul disco */
export function compareGames(mine: MoveMark[], disk: MoveMark[]): GameCompare {
  const n = Math.min(mine.length, disk.length)
  // basta l'ultima mossa in comune: le mosse hanno l'ora al millisecondo
  const shared = n === 0 || (sameMove(mine[n - 1], disk[n - 1]) && sameMove(mine[0], disk[0]))
  if (!shared) return 'split'
  if (mine.length === disk.length) return 'same'
  return mine.length < disk.length ? 'behind' : 'ahead'
}

/** Quello che l'elenco delle partite salvate dice di ognuna, letto dal suo file */
export interface GameGlance {
  moves?: number
  /** Di chi è il turno, e in quale giro */
  turn?: string
  round?: number
}

/** Le notizie di una partita dal testo del suo file; niente se non è una partita del tavolo */
export function glanceOf(text: string): GameGlance {
  try {
    const g = JSON.parse(text) as {
      format?: string
      actions?: unknown[]
      glance?: { turn?: unknown; round?: unknown }
    }
    if (g.format !== 'stella-table-game') return {}
    return {
      ...(Array.isArray(g.actions) ? { moves: g.actions.length } : {}),
      ...(typeof g.glance?.turn === 'string' && g.glance.turn ? { turn: g.glance.turn } : {}),
      ...(typeof g.glance?.round === 'number' ? { round: g.glance.round } : {})
    }
  } catch {
    return {}
  }
}
