import { TableIcon } from '../icons'
import { searchable } from '../../../../shared/table'
import type { TableCtl } from './useTableView'

/** I comandi del pezzo scelto: il menu del tasto destro o del pulsante ⋯ */
export function PieceMenu({ c }: { c: TableCtl }): React.ReactNode {
  const {
    act,
    canSearch,
    cardName,
    chosen,
    chosenInHand,
    flip,
    group,
    lock,
    menuAt,
    myRotation,
    observer,
    pieceMenu,
    playFromHand,
    raise,
    remove,
    roll,
    rotate,
    rotationStep,
    search,
    selected,
    setMenuAt,
    setMyRotation,
    shuffle,
    t,
    tableRotation,
    take,
    tally,
    toBottom,
    view
  } = c
  return (
    <>
      {/* i comandi del pezzo scelto: tasto destro sul pezzo o il pulsante ⋯ accanto */}
      {menuAt && selected.length > 0 && chosen.length > 0 && !observer && (
        <div
          ref={pieceMenu}
          className="table-piece-menu"
          role="menu"
          style={{ left: menuAt.x, top: menuAt.y }}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button')) setMenuAt(null)
          }}
        >
          {chosen.length > 1 && (
            <span className="muted">{t('table.chosen', { n: chosen.length })}</span>
          )}
          <button onClick={() => flip(chosen)}>
            <TableIcon n="flip" />
            {t('table.flip')}
          </button>
          <button onClick={() => rotate(chosen, -rotationStep)}>
            <TableIcon n="rotateLeft" />
            {t('table.rotateLeft', { deg: rotationStep })}
          </button>
          <button onClick={() => rotate(chosen, rotationStep)}>
            <TableIcon n="rotateRight" />
            {t('table.rotateRight', { deg: rotationStep })}
          </button>
          <label className="table-piece-step" title={t('table.rotationStepHint')}>
            {t('table.rotationStep')}
            <select
              value={myRotation ?? ''}
              onChange={(e) => setMyRotation(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">{t('table.rotationStep.table', { deg: tableRotation })}</option>
              {[15, 30, 45, 60, 90, 180]
                .filter((d) => d !== tableRotation)
                .map((d) => (
                  <option key={d} value={d}>
                    {d}°
                  </option>
                ))}
            </select>
          </label>
          {chosen.some((p) => p.kind === 'die') && (
            <button onClick={() => roll(chosen)}>
              <TableIcon n="roll" />
              {t('table.roll')}
            </button>
          )}
          {chosen.length === 1 && chosen[0].kind === 'die' && (
            <label className="table-players">
              {t('table.face')}
              <select
                value={chosen[0].value ?? 0}
                onChange={(e) =>
                  act({
                    type: 'roll',
                    id: chosen[0].id,
                    value: Number(e.target.value),
                    set: true
                  })
                }
              >
                {chosen[0].cards.map((c, k) => (
                  <option key={k} value={k}>
                    {cardName(c)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {chosen.some((p) => p.kind === 'counter') && (
            <>
              <button onClick={() => tally(chosen, -1)}>{t('table.countDown')}</button>
              <button onClick={() => tally(chosen, 1)}>{t('table.countUp')}</button>
            </>
          )}
          {chosen.length === 1 &&
            !chosenInHand &&
            (chosen[0].kind === 'deck' ||
              chosen[0].kind === 'card' ||
              chosen[0].kind === 'supply') && (
              <label className="table-players" title={t('table.stackHint')}>
                <input
                  type="checkbox"
                  checked={!!chosen[0].stack}
                  onChange={(e) =>
                    act({ type: 'stackable', id: chosen[0].id, on: e.target.checked })
                  }
                />
                {t('table.stack')}
              </label>
            )}
          {chosen.length === 1 && chosen[0].kind === 'bag' && (
            <label className="table-players" title={t('table.bagOrderHint')}>
              <input
                type="checkbox"
                checked={!!chosen[0].ordered}
                onChange={(e) =>
                  act({ type: 'bagOrder', id: chosen[0].id, ordered: e.target.checked })
                }
              />
              {t('table.bagOrder')}
            </label>
          )}
          {chosen.length === 1 && chosen[0].kind === 'supply' && (
            <label className="table-players" title={t('table.limitHint')}>
              {t('table.limit')}
              <input
                key={`${chosen[0].id}:${chosen[0].count ?? ''}`}
                className="table-limit"
                type="number"
                min={1}
                placeholder="∞"
                defaultValue={chosen[0].count ?? ''}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
                onBlur={(e) => {
                  const v = e.currentTarget.value.trim()
                  const count = v === '' ? null : Math.floor(Number(v))
                  if (count !== null && !(count >= 1)) return
                  if (count !== (chosen[0].count ?? null))
                    act({ type: 'limit', id: chosen[0].id, count })
                }}
              />
            </label>
          )}
          {canSearch && !chosenInHand && chosen.some(searchable) && (
            <button onClick={() => search(chosen)} title={t('table.searchHint')}>
              <TableIcon n="search" />
              {t('table.search')}
            </button>
          )}
          {chosen.some((p) => p.kind === 'deck' || p.kind === 'supply') && (
            <>
              <button onClick={() => take(chosen)}>
                <TableIcon n="take" />
                {t('table.take')}
              </button>
              <button onClick={() => shuffle(chosen)}>
                <TableIcon n="shuffle" />
                {t('table.shuffle')}
              </button>
            </>
          )}
          {/* carte della mano: si posano al centro del tavolo che si vede */}
          {chosenInHand && (
            <button onClick={() => playFromHand(chosen[0], { x: view.cx, y: view.cy })}>
              <TableIcon n="take" />
              {t('table.hand.play')}
            </button>
          )}
          {!chosenInHand && chosen.filter((p) => p.kind !== 'supply').length > 1 && (
            <button onClick={() => group(chosen)} title={t('table.groupHint')}>
              <TableIcon n="group" />
              {t('table.group')}
            </button>
          )}
          {!chosenInHand && (
            <>
              <button onClick={() => lock(chosen)} title={t('table.lockHint')}>
                <TableIcon n={chosen.every((p) => p.locked) ? 'unlock' : 'lock'} />
                {t(chosen.every((p) => p.locked) ? 'table.unlock' : 'table.lock')}
              </button>
              <button onClick={() => raise(chosen)} title={t('table.raiseHint')}>
                <TableIcon n="raise" />
                {t('table.raise')}
              </button>
              <button onClick={() => toBottom(chosen)} title={t('table.lowerHint')}>
                <TableIcon n="lower" />
                {t('table.lower')}
              </button>
            </>
          )}
          <button onClick={() => remove(chosen)} title={t('table.removeHint')}>
            <TableIcon n="remove" />
            {t('table.remove')}
          </button>
        </div>
      )}
    </>
  )
}
