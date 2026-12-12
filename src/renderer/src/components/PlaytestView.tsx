import { Fragment, useRef, useState } from 'react'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { playtestNotes } from '../../../shared/playtest'

/** Testo con **grassetto**, `codice` e [collegamenti](#mossa-N) del riassunto */
function Inline({
  text,
  onAnchor,
  colors
}: {
  text: string
  onAnchor(id: string): void
  /** Nome del giocatore → colore: i nomi diventano chip colorati */
  colors?: Record<string, string>
}): React.JSX.Element {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(#[^)]+\))/)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
        if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
        const link = /^\[([^\]]+)\]\(#([^)]+)\)$/.exec(p)
        if (link)
          return (
            <a
              key={i}
              href={`#${link[2]}`}
              onClick={(e) => {
                e.preventDefault()
                onAnchor(link[2])
              }}
            >
              {link[1]}
            </a>
          )
        return <Fragment key={i}>{chips(p.replace(/\\\|/g, '|'), colors)}</Fragment>
      })}
    </>
  )
}

/** Se un colore è chiaro (testo scuro sopra) */
const light = (hex: string): boolean => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return false
  const n = parseInt(m[1], 16)
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 160
}

/** I nomi dei giocatori in un testo, come chip nel loro colore */
function chips(text: string, colors?: Record<string, string>): React.ReactNode {
  const names = Object.keys(colors ?? {})
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
  if (!colors || !names.length) return text
  const esc = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(${names.map(esc).join('|')})`, 'g')
  return text.split(re).map((part, k) =>
    k % 2 === 1 && colors[part] ? (
      <span
        key={k}
        className="table-log-chip"
        style={
          {
            '--seat': colors[part],
            '--seat-text': light(colors[part]) ? '#1d1d1f' : '#fff'
          } as React.CSSProperties
        }
      >
        {part}
      </span>
    ) : (
      part
    )
  )
}

const cells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim())

/**
 * Il riassunto di un playtest (playtest/<nome>.md): solo il Markdown che scrive il registratore
 * (titoli, tabella, elenchi), con "vai alla mossa N" che scorre fino alla mossa
 */
export function PlaytestMarkdown({ text }: { text: string }): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null)
  const go = (id: string): void => {
    const n = Number(/(\d+)$/.exec(id)?.[1])
    // una riga può valere più mosse: "(mosse 10–18)"
    const el = [...(ref.current?.querySelectorAll<HTMLElement>('[data-move]') ?? [])].find(
      (li) => Number(li.dataset.move) <= n && n <= Number(li.dataset.last ?? li.dataset.move)
    )
    if (!el) return
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el.classList.remove('flash')
    void el.offsetWidth
    el.classList.add('flash')
  }
  const lines = text.split(/\r?\n/)
  const blocks: React.ReactNode[] = []
  // i colori dei giocatori (tavolo di Stella), scritti in un commento in cima
  let colors: Record<string, string> | undefined
  for (const l of lines) {
    const m = /^<!-- colors (.*) -->$/.exec(l.trim())
    if (m)
      try {
        colors = JSON.parse(m[1]) as Record<string, string>
      } catch {
        colors = undefined
      }
  }
  /** Di chi è una mossa: il nome con cui comincia, dopo l'ora */
  const moverColor = (it: string): string | undefined => {
    const body = it.replace(/^\d+\. (\d{1,2}[:.]\d{2}(?:[:.]\d{2})? )?/, '')
    const who = Object.keys(colors ?? {}).find((n) => n && body.startsWith(n))
    return who ? colors![who] : undefined
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim() || line.trim().startsWith('<!--')) continue
    const h = /^(#{1,3})\s+(.*)$/.exec(line)
    if (h) {
      const Tag = `h${h[1].length + 1}` as 'h2' | 'h3' | 'h4'
      blocks.push(<Tag key={i}>{h[2]}</Tag>)
      continue
    }
    if (line.startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]))
      i--
      const [head, , ...body] = rows
      blocks.push(
        <table key={i}>
          <thead>
            <tr>
              {head.map((c, k) => (
                <th key={k}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((r, k) => (
              <tr key={k}>
                {r.map((c, j) => (
                  <td key={j}>{chips(c, colors)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )
      continue
    }
    if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d+\. /.test(line)
      const items: string[] = []
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++])
      i--
      const List = ordered ? 'ol' : 'ul'
      blocks.push(
        <List key={i} className={ordered ? 'playtest-moves' : undefined}>
          {items.map((it, k) => {
            const n = /^(\d+)\. /.exec(it)?.[1]
            const last = /(\d+)\)$/.exec(it)?.[1]
            const range = n && /\((?:mosse|moves) \d+–\d+\)$/.test(it) ? last : undefined
            return (
              <li
                key={k}
                data-move={n}
                data-last={range}
                value={n ? Number(n) : undefined}
                className={n && moverColor(it) ? 'playtest-seat' : undefined}
                style={
                  n && moverColor(it)
                    ? ({ '--seat': moverColor(it) } as React.CSSProperties)
                    : undefined
                }
              >
                <Inline text={it.replace(/^(- |\d+\. )/, '')} onAnchor={go} colors={colors} />
              </li>
            )
          })}
        </List>
      )
      continue
    }
    blocks.push(
      <p key={i}>
        <Inline text={line} onAnchor={go} colors={colors} />
      </p>
    )
  }
  return (
    <div className="playtest-summary" ref={ref}>
      {blocks}
    </div>
  )
}

/** Finestra con il riassunto di un playtest, e i comandi per aprire il log o la cartella */
export default function PlaytestView({
  name,
  text,
  onRegenerate,
  onAnswer,
  onSend,
  onPaste,
  onCollectNotes,
  onClose
}: {
  name: string
  text: string
  /** Riscrive il riassunto dagli eventi registrati */
  onRegenerate(): Promise<void>
  /** Apre le domande di fine partita, per rispondere dopo */
  onAnswer?(): void
  /** Manda le domande per link, a chi risponde dopo dal browser */
  onSend?(): void
  /** Incolla le risposte arrivate per email */
  onPaste?(): void
  /** Copia le note della prova in una nota del progetto */
  onCollectNotes?(notes: string[]): void
  onClose(): void
}): React.JSX.Element {
  const notes = playtestNotes(text)
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  return (
    <Dialog title={name} onClose={onClose} className="playtest-dialog">
      <PlaytestMarkdown text={text} />
      <div className="dialog-buttons">
        <button
          title={t('playtest.openLogHint')}
          onClick={() => void window.api.openPlaytestFile(name, 'log')}
        >
          {t('playtest.openLog')}
        </button>
        <button onClick={() => void window.api.openPlaytestFile(name, 'folder')}>
          {t('playtest.showFolder')}
        </button>
        <button
          title={t('playtest.regenerateHint')}
          disabled={busy}
          onClick={() => {
            setBusy(true)
            void onRegenerate().finally(() => setBusy(false))
          }}
        >
          {t('playtest.regenerate')}
        </button>
        {onAnswer && text.includes('<!-- colors ') && (
          <button title={t('playtest.answerHint')} onClick={onAnswer}>
            {t('playtest.answer')}
          </button>
        )}
        {onSend && text.includes('<!-- colors ') && (
          <button title={t('questionnaire.sendHint')} onClick={onSend}>
            {t('questionnaire.send')}
          </button>
        )}
        {onPaste && text.includes('<!-- colors ') && (
          <button title={t('questionnaire.pasteMenuHint')} onClick={onPaste}>
            {t('questionnaire.pasteShort')}
          </button>
        )}
        {onCollectNotes && (
          <button
            title={t('playtest.collectNotesHint')}
            disabled={!notes.length}
            onClick={() => onCollectNotes(notes)}
          >
            {t('playtest.collectNotes')}
          </button>
        )}
        <span className="spacer" />
        <button className="primary" onClick={onClose}>
          {t('export.close')}
        </button>
      </div>
    </Dialog>
  )
}
