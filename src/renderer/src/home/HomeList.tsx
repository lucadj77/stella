import { useState } from 'react'
import { alphabetical } from '../../../shared/model/order'
import type { MenuItem } from '../components/Menu'
import { useDragReorder } from '../components/useDragReorder'
import { useI18n } from '../i18n/context'

// Una sezione delle case delle aree (Componenti, Documenti, Playtest): schedine con il tastone
// per aprire e il ⋯ con le voci che prima stavano nel menu della barra laterale. Sull'intestazione
// due tastini: l'ordine (scelto a mano, che si cambia trascinando le schedine, o per nome) e il
// filtro per nome. L'ordine per nome cambia solo la vista; quello scelto a mano resta nel progetto.
// Se le voci hanno un tipo (carte, segnalini…) e i tipi sono almeno due, una fila di pulsanti
// filtra per tipo. Un filtro non fa mai sparire nulla: le voci escluse restano in fondo come
// piccoli chip, così chi ha dimenticato un filtro acceso non crede di aver perso qualcosa.

/** Il tipo di una voce: il bollino nell'angolo e il gruppo del filtro per tipo */
export interface HomeKind {
  /** Il gruppo del filtro */
  key: string
  /** Il nome del tipo, per il bollino */
  label: string
  /** Il nome al plurale con la maiuscola, per il filtro: «Carte» */
  many: string
  /** L'icona del gruppo, nel filtro */
  icon: React.ReactNode
  /** L'icona nell'angolo della scheda: per i dadi, la forma della faccia */
  badge: React.ReactNode
}

export interface HomeItem {
  key: string
  title: string
  detail?: string
  /** Le miniature in cima alla schedina */
  thumbs?: React.ReactNode
  /** Il tastone: etichetta e azione */
  primary: [string, () => void]
  /** Un secondo pulsante, più piccolo */
  secondary?: [string, () => void]
  /** Le voci del ⋯ e del clic destro */
  menu?: () => MenuItem[]
  /** Il tipo: bollino nell'angolo e filtro per tipo */
  kind?: HomeKind
}

type Sort = 'manual' | 'name'

const sortKey = (id: string): string => `home.sort.${id}`

function readSort(id: string): Sort {
  try {
    return localStorage.getItem(sortKey(id)) === 'name' ? 'name' : 'manual'
  } catch {
    return 'manual'
  }
}

/** Larghezza minima delle schede, scelta col cursore dell'intestazione e ricordata per sezione */
export const TILE_MIN = 220
export const TILE_MAX = 600
const TILE_BASE = 375
const sizeKey = (id: string): string => `home.size.${id}`

function readSize(id: string): number {
  try {
    const n = Number(localStorage.getItem(sizeKey(id)))
    return n >= TILE_MIN && n <= TILE_MAX ? n : TILE_BASE
  } catch {
    return TILE_BASE
  }
}

const kindKey = (scope: string, id: string): string => `home.kind.${scope}\u0001${id}`

function readKind(scope: string | undefined, id: string): string | null {
  if (!scope) return null
  try {
    return localStorage.getItem(kindKey(scope, id))
  } catch {
    return null
  }
}

/** Oltre questi, i chip delle voci escluse si raccolgono in «altri N» */
const MAX_OUT = 20

const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function HomeList({
  id,
  title,
  hint,
  items,
  onMove,
  onMenu,
  newTile,
  empty,
  extra,
  scope
}: {
  /** Per ricordare l'ordine scelto per questa sezione */
  id: string
  title: string
  hint?: string
  /** Le voci nell'ordine scelto a mano */
  items: HomeItem[]
  /** Sposta una voce nell'ordine scelto a mano; senza, le schedine non si trascinano */
  onMove?: (from: number, to: number) => void
  onMenu(e: React.MouseEvent, items: MenuItem[]): void
  /** La schedina «+ Nuovo…» in fondo */
  newTile?: React.ReactNode
  /** Al posto delle schedine quando la sezione è vuota */
  empty?: React.ReactNode
  /** Altri pulsanti sull'intestazione, dopo ordine e filtro */
  extra?: React.ReactNode
  /** Per ricordare il filtro per tipo di questo progetto; senza, vale finché la vista resta */
  scope?: string
}): React.JSX.Element {
  const { t } = useI18n()
  const [sort, setSortState] = useState<Sort>(() => readSort(id))
  const [filter, setFilter] = useState<string | null>(null)
  const [kindState, setKindState] = useState<string | null>(() => readKind(scope, id))
  const [allOut, setAllOut] = useState(false)
  const [size, setSizeState] = useState(() => readSize(id))
  const setSize = (n: number): void => {
    setSizeState(n)
    try {
      localStorage.setItem(sizeKey(id), String(n))
    } catch {
      // senza memoria locale la misura vale finché la vista resta aperta
    }
  }
  const drag = useDragReorder((from, to) => onMove?.(from, to), 'x')
  const setSort = (next: Sort): void => {
    setSortState(next)
    try {
      localStorage.setItem(sortKey(id), next)
    } catch {
      // senza memoria locale l'ordine vale finché la pagina resta aperta
    }
  }
  // i tipi presenti, nell'ordine in cui compaiono, con quante voci ha ciascuno
  const kinds: { kind: HomeKind; n: number }[] = []
  for (const item of items) {
    if (!item.kind) continue
    const found = kinds.find((x) => x.kind.key === item.kind?.key)
    if (found) found.n++
    else kinds.push({ kind: item.kind, n: 1 })
  }
  const kindFilter = kinds.length > 1 ? kinds.some((x) => x.kind.key === kindState) : false
  const kind = kindFilter ? kindState : null
  const setKind = (next: string | null): void => {
    setKindState(next)
    setAllOut(false)
    if (!scope) return
    try {
      if (next) localStorage.setItem(kindKey(scope, id), next)
      else localStorage.removeItem(kindKey(scope, id))
    } catch {
      // senza memoria locale il filtro vale finché la vista resta aperta
    }
  }
  const query = fold(filter?.trim() ?? '')
  const indexed = items.map((item, i) => ({ item, i }))
  const sorted =
    sort === 'name'
      ? [...indexed].sort((a, b) => alphabetical(a.item.title, b.item.title))
      : indexed
  const fits = (item: HomeItem): boolean =>
    (!query || fold(item.title).includes(query)) && (!kind || item.kind?.key === kind)
  const filtered = !!query || !!kind
  const shown = filtered ? sorted.filter(({ item }) => fits(item)) : sorted
  const out = filtered ? sorted.filter(({ item }) => !fits(item)) : []
  const outShown = allOut ? out : out.slice(0, MAX_OUT)
  const clearFilters = (): void => {
    setFilter(null)
    setKind(null)
  }
  // si trascina solo quando si vede l'ordine scelto a mano, tutto intero
  const draggable = !!onMove && sort === 'manual' && !filtered && items.length > 1
  const sortMenu: MenuItem[] = [
    { label: t('home.sortManual'), checked: sort === 'manual', onClick: () => setSort('manual') },
    { label: t('home.sortName'), checked: sort === 'name', onClick: () => setSort('name') }
  ]
  return (
    <section className="home-list">
      <div className="home-list-head">
        <h2 className="home-section">
          {title}
          {hint && <span className="home-section-hint"> · {hint}</span>}
        </h2>
        {items.length > 1 && (
          <>
            <button
              className="home-mini"
              title={t('home.sortHint')}
              onClick={(e) => onMenu(e, sortMenu)}
            >
              ⇅ {sort === 'name' ? t('home.sortName') : t('home.sortManual')}
            </button>
            {filter === null ? (
              <button className="home-mini" onClick={() => setFilter('')}>
                ⌕ {t('home.filter')}
              </button>
            ) : (
              <input
                className="home-filter"
                autoFocus
                value={filter}
                placeholder={t('home.filterPlaceholder')}
                onChange={(e) => setFilter(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setFilter(null)}
                onBlur={() => !filter && setFilter(null)}
              />
            )}
          </>
        )}
        {extra}
        {items.length > 0 && (
          <input
            type="range"
            className="thumb-size home-size"
            min={TILE_MIN}
            max={TILE_MAX}
            step={5}
            value={size}
            title={t('home.tileSize')}
            aria-label={t('home.tileSize')}
            onChange={(e) => setSize(Number(e.target.value))}
          />
        )}
      </div>
      {kinds.length > 1 && (
        <div className="home-kinds" role="radiogroup" aria-label={t('home.kindFilter')}>
          <button
            role="radio"
            aria-checked={!kind}
            className={!kind ? 'active' : ''}
            onClick={() => setKind(null)}
          >
            {t('home.kindAll')} <span className="home-kinds-n">{items.length}</span>
          </button>
          {kinds.map(({ kind: k, n }) => (
            <button
              key={k.key}
              role="radio"
              aria-checked={kind === k.key}
              className={kind === k.key ? 'active' : ''}
              onClick={() => setKind(kind === k.key ? null : k.key)}
            >
              {k.icon} {k.many} <span className="home-kinds-n">{n}</span>
            </button>
          ))}
        </div>
      )}
      {items.length === 0 && empty ? (
        empty
      ) : (
        <div
          className="home-grid"
          style={
            {
              '--home-tile-min': `${size}px`,
              // le miniature si rimpiccioliscono con le schede piccole, per vederle intere
              '--home-thumb-zoom': Math.min(1, size / TILE_BASE)
            } as React.CSSProperties
          }
        >
          {shown.map(({ item, i }) => {
            const menu = item.menu
            const dragProps = draggable ? drag.itemProps(i) : undefined
            const badge = item.kind && (
              <span
                className="home-kind-badge"
                title={item.kind.label}
                role="img"
                aria-label={item.kind.label}
              >
                {item.kind.badge}
              </span>
            )
            return (
              <div
                key={item.key}
                {...dragProps}
                className={['home-tile', draggable && 'home-tile-drag', dragProps?.className]
                  .filter(Boolean)
                  .join(' ')}
                title={draggable ? t('home.dragHint') : undefined}
                onContextMenu={menu ? (e) => onMenu(e, menu()) : undefined}
              >
                {item.thumbs && badge}
                {item.thumbs}
                <div className="home-tile-title">
                  {!item.thumbs && badge}
                  {item.title}
                </div>
                {item.detail && <div className="home-tile-detail">{item.detail}</div>}
                <div className="home-tile-actions">
                  <button className="primary" onClick={item.primary[1]}>
                    {item.primary[0]}
                  </button>
                  {item.secondary && (
                    <button onClick={item.secondary[1]}>{item.secondary[0]}</button>
                  )}
                  {menu && (
                    <button
                      className="home-tile-more"
                      title={t('app.more')}
                      aria-label={t('app.more')}
                      onClick={(e) => onMenu(e, menu())}
                    >
                      ⋯
                    </button>
                  )}
                </div>
              </div>
            )
          })}
          {!filtered && newTile}
        </div>
      )}
      {filtered && !shown.length && <p className="muted small">{t('home.filterNone')}</p>}
      {out.length > 0 && (
        <div className="home-out">
          <div className="home-out-head">
            <span className="home-section">{t('home.outOfFilter', { n: out.length })}</span>
            <button className="home-mini" onClick={clearFilters}>
              {t('home.clearFilter')}
            </button>
          </div>
          <div className="home-out-items">
            {outShown.map(({ item }) => {
              const menu = item.menu
              return (
                <button
                  key={item.key}
                  className="home-out-chip"
                  title={item.kind ? `${item.title} · ${item.kind.label}` : item.title}
                  onClick={item.primary[1]}
                  onContextMenu={menu ? (e) => onMenu(e, menu()) : undefined}
                >
                  {item.kind?.badge}
                  <span>{item.title}</span>
                </button>
              )
            })}
            {out.length > outShown.length && (
              <button className="home-out-chip home-out-more" onClick={() => setAllOut(true)}>
                {t('home.outMore', { n: out.length - outShown.length })}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
