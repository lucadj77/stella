import { useState } from 'react'
import { alphabetical } from '../../../shared/model/order'
import type { MenuItem } from '../components/Menu'
import { useDragReorder } from '../components/useDragReorder'
import { useI18n } from '../i18n/context'

// Una sezione delle case delle aree (Componenti, Documenti, Playtest): schedine con il tastone
// per aprire e il ⋯ con le voci che prima stavano nel menu della barra laterale. Sull'intestazione
// due tastini: l'ordine (scelto a mano, che si cambia trascinando le schedine, o per nome) e il
// filtro per nome. L'ordine per nome cambia solo la vista; quello scelto a mano resta nel progetto.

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
  extra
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
}): React.JSX.Element {
  const { t } = useI18n()
  const [sort, setSortState] = useState<Sort>(() => readSort(id))
  const [filter, setFilter] = useState<string | null>(null)
  const drag = useDragReorder((from, to) => onMove?.(from, to), 'x')
  const setSort = (next: Sort): void => {
    setSortState(next)
    try {
      localStorage.setItem(sortKey(id), next)
    } catch {
      // senza memoria locale l'ordine vale finché la pagina resta aperta
    }
  }
  const query = fold(filter?.trim() ?? '')
  const indexed = items.map((item, i) => ({ item, i }))
  const sorted =
    sort === 'name'
      ? [...indexed].sort((a, b) => alphabetical(a.item.title, b.item.title))
      : indexed
  const shown = query ? sorted.filter(({ item }) => fold(item.title).includes(query)) : sorted
  // si trascina solo quando si vede l'ordine scelto a mano, tutto intero
  const draggable = !!onMove && sort === 'manual' && !query && items.length > 1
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
      </div>
      {items.length === 0 && empty ? (
        empty
      ) : (
        <div className="home-grid">
          {shown.map(({ item, i }) => {
            const menu = item.menu
            const dragProps = draggable ? drag.itemProps(i) : undefined
            return (
              <div
                key={item.key}
                {...dragProps}
                className={['home-tile', dragProps?.className].filter(Boolean).join(' ')}
                title={draggable ? t('home.dragHint') : undefined}
                onContextMenu={menu ? (e) => onMenu(e, menu()) : undefined}
              >
                {item.thumbs}
                <div className="home-tile-title">{item.title}</div>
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
          {!query && newTile}
        </div>
      )}
      {query && !shown.length && <p className="muted small">{t('home.filterNone')}</p>}
    </section>
  )
}
