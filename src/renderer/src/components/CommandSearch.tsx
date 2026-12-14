import { useEffect, useMemo, useRef, useState } from 'react'
import { useReturnFocus } from './useReturnFocus'
import { searchEntries, type SearchKind } from '../../../shared/commandSearch'
import type { GuidePart } from '../../../shared/guideSearch'
import { useI18n } from '../i18n/context'
import { guideEntries, videoEntries, type CommandEntry } from '../shell/searchEntries'
import { loadGuide } from './guideText'

interface Props {
  /**
   * Le funzioni dell'app che si possono cercare, nell'ordine in cui mostrarle senza ricerca.
   * Si leggono una volta, all'apertura
   */
  getCommands(): CommandEntry[]
  onClose(): void
  /** Apre una sezione della guida, data la sua ancora */
  onGuide(anchor: string): void
}

/** L'icona dice che cos'è la voce: una funzione, un percorso guidato, la guida, un video */
function KindIcon({ kind }: { kind: SearchKind }): React.JSX.Element {
  const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  } as const
  return (
    <span className={`search-kind ${kind}`} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24">
        {kind === 'function' && <path d="M13 3 5 14h6l-1 7 8-11h-6z" {...stroke} />}
        {kind === 'path' && (
          <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" {...stroke} />
        )}
        {kind === 'guide' && (
          <path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10" {...stroke} />
        )}
        {kind === 'video' && <path d="M9 7v10l8-5z" fill="currentColor" />}
      </svg>
    </span>
  )
}

const MAX_HELP = 6

/**
 * Ricerca delle funzioni: si scrive che cosa si vuole fare e si sceglie fra le funzioni dell'app,
 * la guida e i video. Frecce e Invio dalla tastiera, Esc chiude.
 */
export default function CommandSearch({ getCommands, onClose, onGuide }: Props): React.JSX.Element {
  const { t, lang } = useI18n()
  const [commands] = useState(getCommands)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)
  const [guide, setGuide] = useState<GuidePart[]>([])
  const list = useRef<HTMLDivElement>(null)
  // chiusa la ricerca, il fuoco torna dov'era (il tasto della lente, o il punto in cui si lavorava)
  useReturnFocus()
  useEffect(() => {
    let live = true
    loadGuide(lang).then(
      (parts) => live && setGuide(parts),
      () => undefined
    )
    return () => {
      live = false
    }
  }, [lang])
  const guideList = useMemo(
    () => guideEntries(guide, t('search.guide'), onGuide),
    [guide, onGuide, t]
  )
  const videoList = useMemo(
    () =>
      videoEntries(
        lang,
        (n) => t('search.video', { n }),
        (url) => window.open(url)
      ),
    [lang, t]
  )
  const asked = query.trim() !== ''
  const functions = useMemo(
    () =>
      asked
        ? searchEntries(commands, query, 30).map((h) => h.entry)
        : commands.filter((c) => !c.disabled),
    [commands, query, asked]
  )
  // guida e video hanno ciascuno il suo spazio: i capitoli dei video sono molti di più
  const helps = useMemo(
    () =>
      asked
        ? [
            ...searchEntries(guideList, query, MAX_HELP).map((h) => h.entry),
            ...searchEntries(videoList, query, MAX_HELP).map((h) => h.entry)
          ]
        : [],
    [guideList, videoList, query, asked]
  )
  const shown = useMemo(() => [...functions, ...helps], [functions, helps])
  const current = Math.min(at, Math.max(0, shown.length - 1))
  useEffect(() => {
    list.current?.querySelector('.search-row.current')?.scrollIntoView({ block: 'nearest' })
  }, [current, shown])
  const run = (entry: CommandEntry | undefined): void => {
    if (!entry) return
    if (entry.disabled) {
      // una funzione spenta porta a ciò che la rende disponibile, se c'è
      if (!entry.instead) return
      onClose()
      entry.instead.run()
      return
    }
    onClose()
    entry.run()
  }
  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const n = shown.length
      if (n) setAt((current + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(shown[current])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      onClose()
    }
  }
  const row = (entry: CommandEntry, i: number): React.JSX.Element => (
    <button
      key={entry.id}
      type="button"
      role="option"
      aria-selected={i === current}
      aria-disabled={(entry.disabled && !entry.instead) || undefined}
      className={
        'search-row' + (i === current ? ' current' : '') + (entry.disabled ? ' disabled' : '')
      }
      onMouseMove={() => i !== current && setAt(i)}
      onClick={() => run(entry)}
    >
      <KindIcon kind={entry.kind} />
      <span className="search-text">
        <span className="search-title">{entry.title}</span>
        <span className="search-where">
          {entry.disabled
            ? (entry.why ?? t('search.unavailable')) +
              (entry.instead ? ` · ${t('search.instead', { what: entry.instead.label })}` : '')
            : entry.where}
        </span>
      </span>
      {entry.shortcut && <kbd className="search-key">{entry.shortcut}</kbd>}
    </button>
  )
  return (
    <div className="search-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="search-panel"
        role="dialog"
        aria-label={t('search.title')}
        onKeyDown={onKeyDown}
      >
        <input
          className="search-input"
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="search-results"
          aria-label={t('search.title')}
          placeholder={t('search.placeholder')}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setAt(0)
          }}
        />
        <div className="search-results" id="search-results" role="listbox" ref={list}>
          {functions.length > 0 && <div className="search-group">{t('search.functions')}</div>}
          {functions.map((e, i) => row(e, i))}
          {helps.length > 0 && <div className="search-group">{t('search.help')}</div>}
          {helps.map((e, i) => row(e, functions.length + i))}
          {asked && !shown.length && (
            <p className="search-empty">{t('search.empty', { query: query.trim() })}</p>
          )}
        </div>
        <div className="search-foot">{t('search.hint')}</div>
      </div>
    </div>
  )
}
