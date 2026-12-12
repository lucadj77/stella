// Il questionario di fine partita mandato per link: le domande viaggiano nel link, dopo il #, verso
// una pagina fissa del sito (site/feedback.html) che il server non legge mai. Chi risponde manda
// le risposte per email al creatore; la risposta porta un codice che dice a Stella di quale playtest
// è, così basta incollarla. Lo stesso formato sta, scritto a mano, nello script della pagina.
import type { PlaytestQuestion } from './playtest'

export const FEEDBACK_PAGE = 'https://stella.lucadj.eu/feedback/'

/** Quello che sta nel link */
export interface QuestionnaireLink {
  /** Il nome del playtest (il file del log, senza estensione): lega le risposte alla partita */
  id: string
  game: string
  table: string
  /** L'indirizzo a cui mandare le risposte */
  to: string
  lang: string
  questions: PlaytestQuestion[]
}

/** Una risposta incollata */
export interface QuestionnaireReply {
  id: string
  name: string
  values: (number | string | null)[]
}

const toB64url = (s: string): string => {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const fromB64url = (s: string): string => {
  const b = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

/** Il link alla pagina del questionario */
export function questionnaireUrl(q: QuestionnaireLink): string {
  const payload = {
    v: 1,
    id: q.id,
    g: q.game,
    t: q.table,
    to: q.to,
    l: q.lang,
    q: q.questions.map((x) => ({
      t: x.text,
      k: x.kind,
      ...(x.kind === 'scale' ? { a: x.min ?? 1, b: x.max ?? 5 } : {}),
      ...(x.kind === 'choice' ? { o: x.options ?? [] } : {})
    }))
  }
  return `${FEEDBACK_PAGE}#${toB64url(JSON.stringify(payload))}`
}

export const REPLY_START = 'STELLA-FEEDBACK:'
export const REPLY_END = ':END'

/** Il codice in fondo alla risposta (lo scrive la pagina; qui serve ai test) */
export function replyCode(r: QuestionnaireReply): string {
  return `${REPLY_START}${toB64url(JSON.stringify({ v: 1, id: r.id, n: r.name, a: r.values }))}${REPLY_END}`
}

/**
 * Le risposte contenute in un testo incollato (una mail, anche inoltrata o citata con «>»).
 * I programmi di posta possono andare a capo dentro il codice: spazi, a capo e «>» si tolgono.
 */
export function parseReplies(text: string): QuestionnaireReply[] {
  const out: QuestionnaireReply[] = []
  let from = 0
  for (;;) {
    const a = text.indexOf(REPLY_START, from)
    if (a < 0) break
    const b = text.indexOf(REPLY_END, a + REPLY_START.length)
    if (b < 0) break
    from = b + REPLY_END.length
    const code = text.slice(a + REPLY_START.length, b).replace(/[\s>]+/g, '')
    try {
      const x = JSON.parse(fromB64url(code)) as { id?: unknown; n?: unknown; a?: unknown }
      if (typeof x.id !== 'string' || !Array.isArray(x.a)) continue
      out.push({
        id: x.id,
        name: typeof x.n === 'string' && x.n.trim() ? x.n.trim().slice(0, 60) : '?',
        values: x.a.map((v) =>
          typeof v === 'number' || typeof v === 'string'
            ? typeof v === 'string'
              ? v.slice(0, 2000)
              : v
            : null
        )
      })
    } catch {
      // codice rovinato: si salta
    }
  }
  return out
}

/**
 * Il log di un playtest con una risposta in più (o al posto di quella dello stesso giocatore).
 * Cambia solo la prima riga, che tiene le risposte; le mosse restano come sono.
 * `order`: i giocatori nell'ordine in cui vanno messe le colonne (chi non c'è va in fondo).
 */
export function logWithAnswer(
  logText: string,
  questions: PlaytestQuestion[],
  player: string,
  values: (number | string | null)[],
  order: string[] = []
): string {
  const lines = logText.split('\n')
  const head = JSON.parse(lines[0]) as {
    feedback?: {
      questions: PlaytestQuestion[]
      answers: { player: string; values: typeof values }[]
    }
  }
  const fb = head.feedback ?? { questions, answers: [] }
  const rank = (p: string): number => (order.includes(p) ? order.indexOf(p) : order.length)
  fb.answers = [...fb.answers.filter((a) => a.player !== player), { player, values }]
    .map((a, i) => ({ a, i }))
    .sort((x, y) => rank(x.a.player) - rank(y.a.player) || x.i - y.i)
    .map((x) => x.a)
  head.feedback = fb
  lines[0] = JSON.stringify(head)
  return lines.join('\n')
}
