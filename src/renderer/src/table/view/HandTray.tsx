import { Fragment } from 'react'
import { topCard } from '../../../../shared/table'
import { TableFace } from '../GenericFace'
import { pieceSize } from '../start'
import { HAND_MIN, HAND_MAX, HAND_W_MIN, HAND_W_MAX } from './shared'
import { EyeMark } from './parts'
import type { TableCtl } from './useTableView'

/** La mano di chi gioca, sotto o a lato del tavolo */
export function HandTray({ c }: { c: TableCtl }): React.ReactNode {
  const {
    act,
    armedCard,
    doubleEmpty,
    draggedHand,
    editing,
    eyes,
    hand,
    handAside,
    handBand,
    handCards,
    handDrop,
    handH,
    handHot,
    handPlace,
    handRef,
    handSide,
    handView,
    handW,
    handWrap,
    meta,
    outDrag,
    player,
    players,
    seatColor,
    seatHands,
    seatName,
    selected,
    setHandH,
    setHandTab,
    setHandW,
    setHovered,
    setSeat,
    setSelected,
    sets,
    startFromHand,
    startHandBand,
    state,
    t,
    tabHot,
    tapMovable,
    templates,
    touching,
    viewSeat
  } = c
  return (
    <>
      {hand && !editing && (
        <div
          className={`table-hand${handHot ? ' hot' : ''}`}
          aria-label={hand.name}
          ref={handRef}
          onPointerDown={(e) => {
            // doppio clic sul bordo della mano (fuori da carte e pulsanti): le carte scelte
            // sul tavolo vengono in fondo alla mano
            const el = e.target as Element
            if (
              el.closest(
                '[data-hand-piece], button, select, input, label, .table-hand-split, .table-hand-cards'
              )
            )
              return
            const cards = tapMovable().filter((q) => q.kind === 'card')
            if (!cards.length || e.metaKey || e.ctrlKey) return
            if (!doubleEmpty(e.clientX, e.clientY)) return
            for (const c of cards) act({ type: 'stow', id: c.id, zone: hand.zone })
            setSelected([])
          }}
          style={
            {
              '--hand-h': `${handH}px`,
              '--hand-w': `${handW}px`,
              ...(viewSeat >= 0 ? { '--seat': seatColor(viewSeat) } : {})
            } as React.CSSProperties
          }
        >
          <div
            className="table-hand-split"
            role="separator"
            aria-orientation={handAside ? 'vertical' : 'horizontal'}
            title={t(handAside ? 'table.handWidth' : 'table.handSize')}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              const sx = e.clientX
              const sy = e.clientY
              const h0 = handH
              const w0 = handW
              // a lato si trascina il bordo verso il tavolo: cambia la larghezza
              const move = (ev: PointerEvent): void =>
                handAside
                  ? setHandW(
                      Math.min(
                        HAND_W_MAX,
                        Math.max(
                          HAND_W_MIN,
                          w0 + (handPlace === 'right' ? sx - ev.clientX : ev.clientX - sx)
                        )
                      )
                    )
                  : setHandH(Math.min(HAND_MAX, Math.max(HAND_MIN, h0 + sy - ev.clientY)))
              const up = (): void => {
                window.removeEventListener('pointermove', move)
                window.removeEventListener('pointerup', up)
              }
              window.addEventListener('pointermove', move)
              window.addEventListener('pointerup', up)
            }}
          />
          <div className="table-hand-tabs">
            {seatHands.map((h, i) => (
              <button
                key={h.zone}
                className={
                  [h === hand ? 'active' : '', tabHot === h.zone ? 'drop' : '']
                    .filter(Boolean)
                    .join(' ') || undefined
                }
                data-hand-tab={h.zone}
                aria-pressed={h === hand}
                onClick={() => setHandTab(i)}
              >
                {h.name} ({state?.pieces.filter((p) => p.zone === h.zone).length ?? 0})
              </button>
            ))}
            <span className="table-hand-view">
              <button
                onClick={() => setHandH((h) => Math.max(HAND_MIN, h - 20))}
                title={t('table.hand.smaller')}
                disabled={handH <= HAND_MIN}
              >
                −
              </button>
              <button
                onClick={() => setHandH((h) => Math.min(HAND_MAX, h + 20))}
                title={t('table.hand.bigger')}
                disabled={handH >= HAND_MAX}
              >
                +
              </button>
            </span>
            {armedCard && (
              <span className="table-hand-hint">
                {t(touching ? 'table.hand.tapToPlay' : 'table.hand.clickToPlay')}
              </span>
            )}
            {!armedCard && tapMovable().length > 0 && (
              <span className="table-hand-hint">
                {t(touching ? 'table.hand.tapToTake' : 'table.hand.clickToTake')}
              </span>
            )}
            {players > 1 && player === null && (
              <label className="table-seat">
                {t('table.viewSeat')}
                <select value={viewSeat} onChange={(e) => setSeat(Number(e.target.value))}>
                  {Array.from({ length: players }, (_, k) => (
                    <option key={k} value={k}>
                      {seatName(k)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div
            className={`table-hand-cards${handWrap && !handSide ? ' wrap' : ''}`}
            style={{ gap: handView.overlap ? 0 : undefined }}
            onPointerDown={startHandBand}
          >
            {handBand && (
              <div
                className="table-hand-band"
                style={{
                  left: Math.min(handBand.x0, handBand.x1),
                  top: Math.min(handBand.y0, handBand.y1),
                  width: Math.abs(handBand.x1 - handBand.x0),
                  height: Math.abs(handBand.y1 - handBand.y0)
                }}
              />
            )}
            {handCards.length === 0 && <span className="muted">{t('table.handEmpty')}</span>}
            {handCards.map((p, k) => {
              const c = topCard(p)
              const { w, h } = pieceSize(c, sets, templates)
              // ruotata di 90° o 270° la carta occupa il posto di traverso
              const side = p.rotate % 180 !== 0
              const bw = side ? h : w
              const bh = side ? w : h
              // a capo ogni perRow carte; la prima di ogni riga non copre niente
              const lineStart =
                k === 0 || (handWrap && handView.perRow > 0 && k % handView.perRow === 0)
              const cover =
                lineStart || handSide ? 0 : ((handH * bw) / bh) * (handView.overlap / 100)
              // il segno di dove va la carta trascinata, contando solo quelle che restano
              const still = handCards.slice(0, k).filter((c) => !draggedHand.includes(c.id)).length
              const caret = handDrop !== null && handDrop === still && !draggedHand.includes(p.id)
              return (
                <Fragment key={p.id}>
                  {lineStart && k > 0 && !handSide && <span className="table-hand-break" />}
                  {caret && <span className="table-hand-caret" />}
                  <svg
                    className={[
                      'table-hand-card',
                      outDrag?.id === p.id || (outDrag?.more && selected.includes(p.id))
                        ? 'lifted'
                        : '',
                      selected.includes(p.id) ? 'chosen' : ''
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    viewBox={`0 0 ${bw} ${bh}`}
                    style={{
                      aspectRatio: `${bw} / ${bh}`,
                      marginLeft: cover ? -cover : undefined,
                      // a lato, in colonna: ogni carta copre metà di quella sopra
                      marginTop: handSide && k > 0 ? `${(-0.5 * bh * 100) / bw}%` : undefined
                    }}
                    data-hand-piece={p.id}
                    onPointerDown={(e) => startFromHand(e, p)}
                    onPointerEnter={() => setHovered(p.id)}
                    onPointerLeave={() => setHovered(null)}
                  >
                    <g
                      transform={`translate(${bw / 2} ${bh / 2}) rotate(${p.rotate}) translate(${-w / 2} ${-h / 2})`}
                    >
                      <TableFace
                        card={c}
                        faceUp={p.faceUp}
                        w={w}
                        h={h}
                        sets={sets}
                        templates={templates}
                        project={meta}
                      />
                    </g>
                    {eyes.has(p.id) && (
                      <EyeMark x={bw / 2} y={bh / 2} w={bw} h={bh} who={eyes.get(p.id)!} />
                    )}
                  </svg>
                </Fragment>
              )
            })}
            {handDrop !== null &&
              handDrop >= handCards.filter((c) => !draggedHand.includes(c.id)).length && (
                <span className="table-hand-caret" />
              )}
          </div>
        </div>
      )}
    </>
  )
}
