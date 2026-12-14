import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../i18n/context'
import { Inherit, InheritMark } from './inheritance'
import { propKeys } from './inheritContext'
import { searchToggle } from './propSearch'

// Pannello delle proprietà a «essenziali» e pannelli. In alto le essenziali del tipo di livello
// (testo, immagine, forma…); sotto un pannello per gruppo di voci (posizione, aspetto, tipografia…),
// uno aperto alla volta. ↑ porta una voce fra le essenziali, × la rimanda nel suo pannello. Le
// scelte sono preferenze dell'interfaccia, ricordate per tipo di livello tra una sessione e
// l'altra come il lucchetto delle proporzioni. Vedi docs/specifica.md, sezione 1.

const ESSENTIALS_KEY = 'essentialFields'
const PANEL_KEY = 'propertyPanel'
const listeners = new Set<() => void>()

/** tipo:sezione.voce → true se è fra le essenziali, false se sta nel suo pannello; manca = di base */
type Prefs = Record<string, boolean>
/** tipo di livello → sezione aperta; null = tutti chiusi */
type Panels = Record<string, string | null>

function read<T>(key: string): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}')
  } catch {
    return {} as T
  }
}

let prefs = read<Prefs>(ESSENTIALS_KEY)
let panels = read<Panels>(PANEL_KEY)
let snapshot = { prefs, panels }

function store(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // senza archivio locale vale solo per questa sessione
  }
}

function save(next: { prefs?: Prefs; panels?: Panels }): void {
  if (next.prefs) {
    prefs = next.prefs
    store(ESSENTIALS_KEY, prefs)
  }
  if (next.panels) {
    panels = next.panels
    store(PANEL_KEY, panels)
  }
  snapshot = { prefs, panels }
  listeners.forEach((l) => l())
}

function useStore(): { prefs: Prefs; panels: Panels } {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => snapshot
  )
}

/** Le essenziali di base per ogni tipo di livello, come sezione.voce */
const DEFAULT_ESSENTIALS: Record<string, string[]> = {
  text: ['text.font', 'text.size', 'text.color', 'text.align'],
  image: ['image.fit', 'image.crop'],
  shape: ['shape.shape', 'shape.stroke'],
  grid: ['grid.rows', 'grid.columns', 'grid.cellSize']
}
/** Le voci che restano sempre fra le essenziali: font e dimensione di un testo */
const FIXED: Record<string, string[]> = { text: ['text.font', 'text.size'] }
/** Il pannello aperto di base: quello del tipo di livello, altrimenti posizione e dimensioni */
const DEFAULT_PANEL: Record<string, string> = {
  text: 'text',
  image: 'image',
  shape: 'shape',
  grid: 'grid'
}

const isEssential = (p: Prefs, kind: string, item: string): boolean =>
  (FIXED[kind] ?? []).includes(item) ||
  (p[`${kind}:${item}`] ?? (DEFAULT_ESSENTIALS[kind] ?? []).includes(item))

const openPanel = (p: Panels, kind: string): string | null =>
  kind in p ? p[kind] : (DEFAULT_PANEL[kind] ?? 'geometry')

interface Area {
  kind: string
  /** Dove vanno le essenziali; null finché non è disegnato */
  el: HTMLElement | null
}

const AreaContext = createContext<Area | null>(null)
const SectionContext = createContext<string | null>(null)

/**
 * Le proprietà di un livello: in alto il riquadro delle essenziali, poi i figli (le sezioni).
 * `kind` è il tipo di livello, per ricordare essenziali e pannello aperto di ciascun tipo
 */
export function Essentials({
  kind,
  title,
  children
}: {
  kind: string
  title: string
  children: ReactNode
}): React.JSX.Element {
  const { t } = useI18n()
  const { prefs: p } = useStore()
  const [el, setEl] = useState<HTMLElement | null>(null)
  const changed = Object.keys(p).some((k) => k.startsWith(kind + ':'))
  return (
    <AreaContext.Provider value={{ kind, el }}>
      <div className="prop-essentials" role="group" aria-label={title}>
        <div className="prop-essentials-items" ref={setEl} />
        <p className="muted small prop-essentials-hint">
          {t('editor.essentialsHint')}
          {changed && (
            <>
              {' '}
              <button
                className="link small"
                onClick={() =>
                  save({
                    prefs: Object.fromEntries(
                      Object.entries(prefs).filter(([k]) => !k.startsWith(kind + ':'))
                    )
                  })
                }
              >
                {t('editor.resetEssentials')}
              </button>
            </>
          )}
        </p>
      </div>
      {children}
    </AreaContext.Provider>
  )
}

/**
 * Una voce del pannello. Fra le essenziali compare nel riquadro in alto con ×; nel suo pannello
 * con ↑. `adv` resta per compatibilità con le voci che erano «avanzate»: non cambia più nulla
 */
export function P({
  id,
  children
}: {
  id: string
  adv?: boolean
  children: React.ReactNode
}): React.JSX.Element | null {
  const area = useContext(AreaContext)
  const scope = useContext(SectionContext)
  const { prefs: p } = useStore()
  const { t } = useI18n()
  if (!area || !scope) return <Inherit keys={propKeys(id)}>{children}</Inherit>
  const item = `${scope}.${id}`
  const key = `${area.kind}:${item}`
  const essential = isEssential(p, area.kind, item)
  const fixed = (FIXED[area.kind] ?? []).includes(item)
  const row = (
    <div className={essential ? 'prop-item essential' : 'prop-item'}>
      {children}
      <InheritMark keys={propKeys(id)} />
      {!fixed && (
        <button
          className="prop-move"
          title={essential ? t('editor.fromEssentials') : t('editor.toEssentials')}
          aria-label={essential ? t('editor.fromEssentials') : t('editor.toEssentials')}
          onClick={() => save({ prefs: { ...prefs, [key]: !essential } })}
        >
          {essential ? '×' : '↑'}
        </button>
      )}
    </div>
  )
  // le essenziali stanno nel riquadro in alto, anche se il loro pannello è chiuso
  return essential && area.el ? createPortal(row, area.el, key) : row
}

/** Le voci P tra i figli, anche dentro i frammenti e le condizioni */
function countItems(children: React.ReactNode, keep: (id: string) => boolean): number {
  let n = 0
  const walk = (c: React.ReactNode): void => {
    if (Array.isArray(c)) return c.forEach(walk)
    if (!c || typeof c !== 'object' || !('props' in c)) return
    const el = c as React.ReactElement<{ id?: string; children?: React.ReactNode }>
    if (el.type === P) {
      if (el.props.id && keep(el.props.id)) n++
    } else if (typeof el.type !== 'function' || el.type === Section) walk(el.props.children)
  }
  walk(children)
  return n
}

/**
 * Un pannello del gruppo di voci: si apre e si chiude dal titolo, e aprendolo si chiudono gli
 * altri dello stesso livello. Le sue essenziali stanno in alto anche quando è chiuso
 */
export function Section({
  scope,
  title,
  children
}: {
  scope: string
  title?: string
  children: React.ReactNode
}): React.JSX.Element {
  const area = useContext(AreaContext)
  const { prefs: p, panels: open } = useStore()
  if (!area)
    return (
      <>
        {title && <h3>{title}</h3>}
        <SectionContext.Provider value={scope}>{children}</SectionContext.Provider>
      </>
    )
  const kind = area.kind
  const isOpen = openPanel(open, kind) === scope
  const count = countItems(children, (id) => !isEssential(p, kind, `${scope}.${id}`))
  return (
    <details
      className="prop-panel"
      open={isOpen}
      onToggle={(e) => {
        // aperti o richiusi dalla ricerca: la scelta dell'utente resta quella salvata
        if (searchToggle(e.currentTarget as HTMLDetailsElement)) return
        const now = (e.currentTarget as HTMLDetailsElement).open
        if (now && !isOpen) save({ panels: { ...panels, [kind]: scope } })
        else if (!now && isOpen) save({ panels: { ...panels, [kind]: null } })
      }}
    >
      <summary>
        <span className="prop-panel-title">{title ?? scope}</span>
        {count > 0 && <span className="prop-panel-count">{count}</span>}
      </summary>
      <SectionContext.Provider value={scope}>{children}</SectionContext.Provider>
    </details>
  )
}
