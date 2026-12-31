import SearchDialog from '../SearchDialog'
import { pieceById } from '../../../../shared/table'
import type { TableCtl } from './useTableView'

/** Quello che compare accanto al pezzo scelto: il pulsante ⋯, il pezzo da posare, la ricerca nel mazzo */
export function PieceOverlays({ c }: { c: TableCtl }): React.ReactNode {
  const {
    cardName,
    chosen,
    dotAt,
    gesture,
    hand,
    menuAt,
    meta,
    observer,
    placing,
    searchDone,
    searching,
    setMenuAt,
    setPlaceAt,
    setPlacing,
    setSearching,
    sets,
    state,
    t,
    templates,
    what,
    writing
  } = c
  return (
    <>
      {dotAt && !menuAt && !writing && chosen.length > 0 && !observer && !gesture && (
        <button
          className="table-piece-dots"
          aria-label={t('table.pieceMenu')}
          title={t('table.pieceMenu')}
          style={{ left: dotAt.x, top: dotAt.y }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            setMenuAt({ x: r.right + 4, y: r.top })
          }}
        >
          ⋯
        </button>
      )}
      {placing && (
        <div className="table-placing-banner" role="status">
          {t('table.search.placing', { n: placing.picks.length })}
          <button
            onClick={() => {
              setPlacing(null)
              setPlaceAt(null)
            }}
          >
            {t('table.search.cancel')}
          </button>
        </div>
      )}
      {searching && state && pieceById(state, searching) && (
        <SearchDialog
          piece={pieceById(state, searching)!}
          title={what(pieceById(state, searching)!)}
          sets={sets}
          templates={templates}
          project={meta}
          cardName={cardName}
          canHand={!!hand}
          onClose={() => setSearching(null)}
          onHand={(picks, faceUp) => {
            setSearching(null)
            if (hand) searchDone(searching, picks, faceUp, { zone: hand.zone })
          }}
          onTable={(picks, faceUp) => {
            setSearching(null)
            setPlacing({ id: searching, picks, faceUp })
          }}
        />
      )}
    </>
  )
}
