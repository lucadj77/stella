import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../i18n/context'
import { Inherit, InheritMark } from './inheritance'
import { propKeys } from './inheritContext'
import { searchToggle } from './propSearch'
import { AreaContext } from './propArea'

// Pannello delle proprietà a schede, «essenziali» e pannelli. Due schede: quella del tipo di
// livello (Testo, Immagine, Forma…) e «Livello», uguale per tutti (nome, posizione, effetti).
// In cima a ogni scheda le voci fisse e le essenziali; sotto un pannello per gruppo di voci, uno
// aperto alla volta, tutti chiusi ogni volta che si sceglie un livello. ↑ porta una voce in cima
// alla sua scheda, × la rimanda nel suo pannello. Essenziali e scheda aperta sono preferenze
// dell'interfaccia, ricordate per tipo di livello tra una sessione e l'altra come il lucchetto
// delle proporzioni. Vedi docs/specifica.md, sezione 1.

// la chiave nuova: con le schede i pannelli sono cambiati e le scelte di prima non valgono più
const ESSENTIALS_KEY = 'essentialFields2'
const TAB_KEY = 'propertiesTab'
const listeners = new Set<() => void>()

/** tipo:sezione.voce → true se è fra le essenziali, false se sta nel suo pannello; manca = di base */
type Prefs = Record<string, boolean>

function read<T>(key: string): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}')
  } catch {
    return {} as T
  }
}

let prefs = read<Prefs>(ESSENTIALS_KEY)
let snapshot = { prefs }

function store(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // senza archivio locale vale solo per questa sessione
  }
}

function save(next: { prefs?: Prefs }): void {
  if (next.prefs) {
    prefs = next.prefs
    store(ESSENTIALS_KEY, prefs)
  }
  snapshot = { prefs }
  listeners.forEach((l) => l())
}

function useStore(): { prefs: Prefs } {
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
  text: ['char.font', 'char.size', 'char.color', 'char.stroke'],
  image: ['frame.crop', 'frame.missing'],
  shape: ['shape.shape', 'shape.stroke'],
  grid: ['grid.rows', 'grid.columns', 'grid.cellSize', 'grid.cell']
}
/** Le voci che restano sempre fra le essenziali: font e dimensione di un testo */
const FIXED: Record<string, string[]> = { text: ['char.font', 'char.size'] }

const isEssential = (p: Prefs, kind: string, item: string): boolean =>
  (FIXED[kind] ?? []).includes(item) ||
  (p[`${kind}:${item}`] ?? (DEFAULT_ESSENTIALS[kind] ?? []).includes(item))

const SectionContext = createContext<string | null>(null)

/**
 * Le proprietà di un livello: in alto il riquadro delle essenziali, poi i figli (le sezioni).
 * `kind` è il tipo di livello, per ricordare essenziali e pannello aperto di ciascun tipo
 */
export function Essentials({
  kind,
  title,
  top,
  children
}: {
  kind: string
  title: string
  /** Le voci fisse in cima, prima delle essenziali (nome, fonte, valore…) */
  top?: ReactNode
  children: ReactNode
}): React.JSX.Element {
  const { t } = useI18n()
  const { prefs: p } = useStore()
  const [el, setEl] = useState<HTMLElement | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const changed = Object.keys(p).some((k) => k.startsWith(kind + ':'))
  return (
    <AreaContext.Provider value={{ kind, el, open, setOpen }}>
      <div className="prop-essentials" role="group" aria-label={title}>
        {top}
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
  const { prefs: p } = useStore()
  if (!area)
    return (
      <>
        {title && <h3>{title}</h3>}
        <SectionContext.Provider value={scope}>{children}</SectionContext.Provider>
      </>
    )
  const kind = area.kind
  const isOpen = area.open === scope
  const count = countItems(children, (id) => !isEssential(p, kind, `${scope}.${id}`))
  return (
    <details
      data-scope={scope}
      className="prop-panel"
      open={isOpen}
      onToggle={(e) => {
        // aperti o richiusi dalla ricerca: la scelta dell'utente resta quella salvata
        if (searchToggle(e.currentTarget as HTMLDetailsElement)) return
        const now = (e.currentTarget as HTMLDetailsElement).open
        if (now && !isOpen) area.setOpen(scope)
        else if (!now && isOpen) area.setOpen(null)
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

function readTabs(): Record<string, string> {
  return read<Record<string, string>>(TAB_KEY)
}

export interface PropTab {
  /** 'type' per la scheda del tipo di livello, 'layer' per quella comune */
  id: 'type' | 'layer'
  title: string
  /** Per ricordare essenziali e pannello aperto: il tipo di livello, o 'layer' */
  kind: string
  /** Le voci fisse in cima alla scheda */
  top?: ReactNode
  /** I pannelli */
  children?: ReactNode
}

/**
 * Le schede del pannello: Livello a sinistra; si apre `initial` (di solito quella del tipo), poi
 * quella usata l'ultima volta con quel tipo di livello. Con una scheda sola non c'è la fila delle linguette. Durante la ricerca si vedono
 * tutte (vedi .props-body.searching nel CSS), così si trovano anche le voci dell'altra scheda
 */
export function PropTabs({
  layerType,
  tabs,
  initial
}: {
  layerType: string
  tabs: PropTab[]
  /** La scheda che si apre la prima volta con questo tipo di livello */
  initial?: PropTab['id']
}): React.JSX.Element {
  const [tab, setTab] = useState<string>(() => {
    const saved = readTabs()[layerType]
    if (tabs.some((x) => x.id === saved)) return saved
    return tabs.some((x) => x.id === initial) ? initial! : tabs[0].id
  })
  const choose = (id: string): void => {
    setTab(id)
    store(TAB_KEY, { ...readTabs(), [layerType]: id })
  }
  return (
    <>
      {tabs.length > 1 && (
        <div className="prop-tabs" role="tablist">
          {tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={x.id === tab}
              className={x.id === tab ? 'active' : undefined}
              onClick={() => choose(x.id)}
            >
              {x.title}
            </button>
          ))}
        </div>
      )}
      {tabs.map((x) => (
        <div
          key={x.id}
          className="prop-tab"
          role={tabs.length > 1 ? 'tabpanel' : undefined}
          hidden={x.id !== tab}
          data-tab={x.id}
        >
          {tabs.length > 1 && <h3 className="prop-tab-title">{x.title}</h3>}
          <Essentials kind={x.kind} title={x.title} top={x.top}>
            {x.children}
          </Essentials>
        </div>
      ))}
    </>
  )
}
