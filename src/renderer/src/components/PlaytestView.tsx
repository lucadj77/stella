import { Fragment, useRef, useState } from 'react'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

/** Testo con **grassetto**, `codice` e [collegamenti](#mossa-N) del riassunto */
function Inline({
  text,
  onAnchor
}: {
  text: string
  onAnchor(id: string): void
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
        return <Fragment key={i}>{p.replace(/\\\|/g, '|')}</Fragment>
      })}
    </>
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
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim()) continue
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
                  <td key={j}>{c}</td>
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
              <li key={k} data-move={n} data-last={range} value={n ? Number(n) : undefined}>
                <Inline text={it.replace(/^(- |\d+\. )/, '')} onAnchor={go} />
              </li>
            )
          })}
        </List>
      )
      continue
    }
    blocks.push(
      <p key={i}>
        <Inline text={line} onAnchor={go} />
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
  onClose
}: {
  name: string
  text: string
  /** Riscrive il riassunto dagli eventi registrati */
  onRegenerate(): Promise<void>
  onClose(): void
}): React.JSX.Element {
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
        <span className="spacer" />
        <button className="primary" onClick={onClose}>
          {t('export.close')}
        </button>
      </div>
    </Dialog>
  )
}
