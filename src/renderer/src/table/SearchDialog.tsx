// «Cerca»: tutti i pezzi di un mazzo, un sacchetto o una riserva in una griglia che scorre. Si
// scelgono quelli che servono, scoperti o coperti, e si mandano sul tavolo (poi si fa clic dove
// lasciarli) o nella propria mano.
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { searchSize, type TableCard, type TablePiece } from '../../../shared/table'
import type { LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import { TableFace } from './GenericFace'

/** Quanti pezzi si possono prendere al massimo da una riserva senza fine */
const SUPPLY_MAX = 99

export default function SearchDialog({
  piece,
  title,
  sets,
  templates,
  project,
  cardName,
  canHand,
  onTable,
  onHand,
  onClose
}: {
  piece: TablePiece
  /** Il nome dell'oggetto in cui si cerca */
  title: string
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  cardName(c: TableCard): string
  /** Chi cerca ha una mano dove metterli */
  canHand: boolean
  /** I pezzi scelti (indici in `cards`; per una riserva tanti 0) da posare sul tavolo */
  onTable(picks: number[], faceUp: boolean): void
  onHand(picks: number[], faceUp: boolean): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const supply = piece.kind === 'supply'
  // dalla cima al fondo, come si sfoglia un mazzo
  const order = supply ? [0] : piece.cards.map((_, k) => piece.cards.length - 1 - k)
  const [picked, setPicked] = useState<number[]>([])
  const [howMany, setHowMany] = useState(1)
  const [faceUp, setFaceUp] = useState(true)
  const [zoom, setZoom] = useState(
    () => Number(localStorage.getItem('stella.tableSearchZoom')) || 130
  )
  const most = supply ? Math.min(piece.count ?? SUPPLY_MAX, SUPPLY_MAX) : piece.cards.length
  const picks = supply
    ? Array.from({ length: Math.max(1, Math.min(howMany, most)) }, () => 0)
    : order.filter((k) => picked.includes(k))
  const toggle = (k: number): void =>
    setPicked((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))
  const changeZoom = (z: number): void => {
    setZoom(z)
    localStorage.setItem('stella.tableSearchZoom', String(z))
  }
  return createPortal(
    <Dialog
      title={t('table.search.title', { what: title })}
      onClose={onClose}
      className="table-search-backdrop"
    >
      <div className="table-search">
        <div className="table-search-bar">
          {supply ? (
            <label className="table-players">
              {t('table.search.howMany')}
              <input
                type="number"
                min={1}
                max={most}
                value={howMany}
                onChange={(e) => setHowMany(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
              />
            </label>
          ) : (
            <>
              <span className="muted">
                {t('table.search.count', { n: piece.cards.length, chosen: picked.length })}
              </span>
              <button onClick={() => setPicked(order)}>{t('table.search.all')}</button>
              <button onClick={() => setPicked([])} disabled={!picked.length}>
                {t('table.search.none')}
              </button>
            </>
          )}
          <label className="table-players table-search-zoom">
            {t('table.search.size')}
            <input
              type="range"
              min={70}
              max={260}
              value={zoom}
              onChange={(e) => changeZoom(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="table-search-grid" role="listbox" aria-multiselectable="true">
          {order.map((k, i) => {
            const card = piece.cards[k]
            const size = searchSize(piece, k)
            const on = supply || picked.includes(k)
            return (
              <button
                key={k}
                role="option"
                aria-selected={on}
                className={`table-search-item${on ? ' on' : ''}`}
                title={cardName(card)}
                onClick={() => !supply && toggle(k)}
              >
                <svg
                  viewBox={`0 0 ${size.w} ${size.h}`}
                  style={{
                    width: (zoom * size.w) / Math.max(size.w, size.h),
                    height: (zoom * size.h) / Math.max(size.w, size.h)
                  }}
                >
                  <TableFace
                    card={card}
                    faceUp
                    w={size.w}
                    h={size.h}
                    sets={sets}
                    templates={templates}
                    project={project}
                  />
                </svg>
                <span className="table-search-name">
                  {supply ? `${piece.count ?? '∞'} × ` : piece.kind === 'deck' ? `${i + 1}. ` : ''}
                  {cardName(card)}
                </span>
              </button>
            )
          })}
        </div>
        <div className="table-search-face" role="radiogroup" aria-label={t('table.search.face')}>
          <span>{t('table.search.face')}</span>
          <label>
            <input type="radio" checked={faceUp} onChange={() => setFaceUp(true)} />
            {t('table.search.up')}
          </label>
          <label>
            <input type="radio" checked={!faceUp} onChange={() => setFaceUp(false)} />
            {t('table.search.down')}
          </label>
        </div>
        <div className="dialog-buttons table-search-actions">
          <button onClick={onClose}>{t('table.search.cancel')}</button>
          {canHand && (
            <button disabled={!picks.length} onClick={() => onHand(picks, faceUp)}>
              {t('table.search.hand', { n: picks.length })}
            </button>
          )}
          <button
            className="primary"
            disabled={!picks.length}
            onClick={() => onTable(picks, faceUp)}
          >
            {t('table.search.place', { n: picks.length })}
          </button>
        </div>
      </div>
    </Dialog>,
    document.body
  )
}
