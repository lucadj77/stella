import PromoDialog from '../../promo/PromoDialog'
import { boxOf } from '../../../../shared/tableAuto'
import { labelFont } from '../prefs'
import { TableIcon } from '../icons'
import { gridPath } from '../../../../shared/tableGrid'
import SimDialog from '../SimDialog'
import TableWizard from '../TableWizard'
import { tableIsEmpty } from '../../../../shared/tableWizard'
import { WrapText } from '../WrapText'
import { TableWriter } from '../TableWriter'
import { Fragment } from 'react'
import { pieceById, type TableAction } from '../../../../shared/table'
import { lightColor } from './shared'
import { TablePointer, BotArrows, Piece } from './parts'
import type { TableCtl } from './useTableView'

/** Il piano del tavolo: aree, griglie, pezzi, mani degli altri, selezione e maniglie */
export function TableStage({ c }: { c: TableCtl }): React.ReactNode {
  const {
    act,
    active,
    allTargets,
    anyNotes,
    botAnswer,
    botArrowList,
    botAsk,
    botProfiles,
    buttonBlock,
    cardWrites,
    code,
    commitWriting,
    covered,
    coveredAt,
    darkTable,
    drawLayer,
    drawOrder,
    editOverlay,
    editing,
    eyes,
    feedbackDialog,
    firstFrame,
    fitAll,
    fitView,
    frameButton,
    frames,
    framing,
    gameNotice,
    gesture,
    guest,
    guestAsks,
    guestWait,
    handCount,
    hosting,
    hot,
    labelMin,
    layers,
    layout,
    meta,
    msgLook,
    netPeople,
    newGame,
    notes,
    observer,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onSaveTable,
    openEditor,
    otherHands,
    paneRef,
    panes,
    panesBox,
    picking,
    placeGhosts,
    players,
    project,
    pointers,
    points,
    prefsOpen,
    press,
    ratio,
    reopenAfterCode,
    role,
    rolled,
    rooms,
    seatAt,
    seatColor,
    seatName,
    seats,
    selected,
    setActions,
    setBotAsk,
    setBotPause,
    setFraming,
    setGameNotice,
    setHovered,
    setNotes,
    setPane,
    setPeekOther,
    setRatio,
    setRole,
    setShowPoints,
    setSimOpen,
    setPromoOpen,
    promoOpen,
    setSplit,
    setVb,
    setWizOpen,
    sets,
    sharps,
    sheet,
    showPoints,
    simOpen,
    simPlay,
    simCardName,
    simSave,
    source,
    sourceName,
    sources,
    split,
    stackHot,
    stages,
    startWriting,
    state,
    svgs,
    t,
    tableColor,
    templates,
    toggleViewBar,
    usedData,
    view,
    viewBarClosed,
    viewBoxOf,
    viewOf,
    viewSeat,
    wizOpen,
    writing,
    zoomBy,
    zoomTo
  } = c
  return (
    <div
      className={`table-panes ${split}`}
      ref={panesBox}
      style={{ '--pane-ratio': String(ratio) } as React.CSSProperties}
    >
      {panes.map((i) => (
        <Fragment key={i}>
          {i === 1 && (
            <div
              className="table-pane-split"
              role="separator"
              aria-orientation={split === 'cols' ? 'vertical' : 'horizontal'}
              title={t('table.paneSize')}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                const box = panesBox.current?.getBoundingClientRect()
                if (!box) return
                const move = (ev: PointerEvent): void => {
                  const f =
                    split === 'cols'
                      ? (ev.clientX - box.left) / box.width
                      : (ev.clientY - box.top) / box.height
                  setRatio(Math.min(0.85, Math.max(0.15, f)))
                }
                const up = (): void => {
                  window.removeEventListener('pointermove', move)
                  window.removeEventListener('pointerup', up)
                }
                window.addEventListener('pointermove', move)
                window.addEventListener('pointerup', up)
              }}
            />
          )}
          <div
            className={`table-stage${darkTable ? ' dark' : ''}${
              panes.length > 1 && active === i ? ' active' : ''
            }`}
            ref={(el) => {
              stages.current[i] = el
            }}
            style={
              tableColor
                ? ({
                    background: tableColor,
                    '--table-label': darkTable ? '#f2f2f2' : '#3a3a3c'
                  } as React.CSSProperties)
                : undefined
            }
            onPointerDownCapture={() => setPane(i)}
          >
            {!source ? (
              <p className="table-empty">{t('table.noSetup')}</p>
            ) : (
              <svg
                ref={(el) => {
                  svgs.current[i] = el
                }}
                width={rooms[i].w}
                height={rooms[i].h}
                viewBox={viewBoxOf(i)}
                style={
                  labelMin
                    ? ({
                        '--table-label-min': `${labelMin / viewOf(i).k}px`
                      } as React.CSSProperties)
                    : undefined
                }
                onPointerDown={(e) => {
                  setPane(i)
                  onPointerDown(e)
                }}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onPointerOver={(e) => {
                  const el = e.target as Element
                  setHovered(el.closest('[data-piece]')?.getAttribute('data-piece') ?? null)
                  // una carta della mano di un altro: l'anteprima mostra solo la faccia che si vede
                  const other = el.closest('[data-other]')
                  setPeekOther(
                    other
                      ? {
                          id: other.getAttribute('data-other')!,
                          faceUp: other.getAttribute('data-face') === 'up'
                        }
                      : null
                  )
                }}
                onPointerLeave={() => {
                  setHovered(null)
                  setPeekOther(null)
                }}
                onContextMenu={(e) => e.preventDefault()}
                onDoubleClick={startWriting}
                className={gesture?.kind === 'pan' ? 'panning' : undefined}
              >
                {layers.bg.map(drawLayer)}
                {layout?.frames.map((f, i) => (
                  <g key={i} className="table-frame">
                    {/* le aree dei giocatori hanno il bordo del loro colore */}
                    <rect
                      x={f.x}
                      y={f.y}
                      width={f.w}
                      height={f.h}
                      rx={4}
                      className={f.seat !== null ? 'seat' : undefined}
                      style={f.seat !== null ? { stroke: seatColor(f.seat) } : undefined}
                    />
                    {f.grid?.show && f.origin && (
                      <>
                        <clipPath id={`table-grid-${i}`}>
                          <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={4} />
                        </clipPath>
                        <g clipPath={`url(#table-grid-${i})`}>
                          <path
                            className="table-snapgrid"
                            transform={`translate(${f.origin.x} ${f.origin.y})`}
                            d={gridPath(f.grid, {
                              x: f.x - f.origin.x,
                              y: f.y - f.origin.y,
                              w: f.w,
                              h: f.h
                            })}
                            style={f.grid.color ? { stroke: f.grid.color } : undefined}
                          />
                        </g>
                      </>
                    )}
                    {(f.label || f.seat !== null) && (
                      <text
                        x={f.x + 3}
                        y={f.y - 2.5}
                        fontSize={5}
                        style={{ fontSize: labelFont(5) }}
                      >
                        {[
                          f.label,
                          f.seat !== null && !f.hidden && handCount(f.seat)
                            ? t('table.handCount', { n: handCount(f.seat) })
                            : ''
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </text>
                    )}
                    {/* senza un pezzo segnalino, il primo giocatore ha «1st» nell'angolo */}
                    {f === firstFrame && (
                      <g className="table-first-badge">
                        <rect
                          x={f.x + f.w - 15}
                          y={f.y + 2}
                          width={13}
                          height={7}
                          rx={3.5}
                          style={{ fill: seatColor(f.seat!) }}
                        />
                        <text
                          x={f.x + f.w - 8.5}
                          y={f.y + 7.6}
                          fontSize={4.6}
                          textAnchor="middle"
                          style={{
                            fill: lightColor(seatColor(f.seat!)) ? '#1d1d1f' : '#fff'
                          }}
                        >
                          {t('table.turn.firstBadge')}
                        </text>
                        <title>{t('table.turn.firstTip')}</title>
                      </g>
                    )}
                  </g>
                ))}
                {otherHands()}
                {allTargets.map((c, i) =>
                  c.cell ? (
                    <rect
                      key={i}
                      className={`table-cell${hot?.index === i ? (hot.ok ? ' ok' : ' no') : ''}`}
                      x={c.x}
                      y={c.y}
                      width={c.w}
                      height={c.h}
                      rx={2}
                    />
                  ) : null
                )}
                {layout?.targets.map((c, i) => {
                  const text = c.key && state?.writes?.[c.key]
                  if (!text || writing?.id === c.key || coveredAt(c.cx, c.cy)) return null
                  return (
                    <WrapText
                      key={`w${i}`}
                      className="table-write"
                      text={text}
                      cx={c.cx}
                      cy={c.cy}
                      w={c.w - 1}
                      h={c.h - 0.6}
                    />
                  )
                })}
                {drawOrder.map((p) => {
                  const drag = gesture?.kind === 'drag' && gesture.moved ? gesture : null
                  const lead = drag && pieceById(state!, drag.id)
                  const moving = !!lead && drag.moving.includes(p.id)
                  const rs = gesture?.kind === 'resize' && gesture.id === p.id ? gesture : null
                  const shown = rs
                    ? { ...p, w: rs.w, h: rs.h, x: rs.x + rs.w / 2, y: rs.y + rs.h / 2 }
                    : p
                  return (
                    <Piece
                      key={p.id}
                      piece={
                        shown.score && sheet
                          ? { ...shown, value: sheet.totals[seatAt(shown) ?? 0] ?? 0 }
                          : shown
                      }
                      x={moving ? p.x + drag!.x - lead.x : shown.x}
                      y={moving ? p.y + drag!.y - lead.y : shown.y}
                      glide={!moving}
                      selected={selected.includes(p.id) || stackHot === p.id}
                      rolled={rolled.ids.includes(p.id)}
                      eye={eyes.get(p.id) ?? null}
                      sets={sets}
                      templates={templates}
                      project={meta}
                      writes={cardWrites.get(p.id)}
                      sharp={sharps[i] ?? null}
                      steps={!editing && !observer && !picking}
                    />
                  )
                })}
                {(layout?.buttons ?? []).map((b, k) => {
                  const fill = b.color ?? (b.seat !== null ? seatColor(b.seat) : '#2f6fde')
                  const off = !!buttonBlock(b)
                  const label = b.label || b.run
                  return (
                    <g
                      key={`b${k}`}
                      className={`table-button${off && !editing ? ' off' : ''}${editing ? ' editing' : ''}`}
                      data-button
                      // nell'editor il pulsante si sceglie e si sposta come gli altri elementi
                      onPointerDown={editing ? undefined : (e) => e.stopPropagation()}
                      onClick={editing ? undefined : () => press(b)}
                    >
                      <title>{t('table.button.title', { label, name: b.run })}</title>
                      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={2} fill={fill} />
                      <text
                        x={b.x + b.w / 2}
                        y={b.y + b.h / 2}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={Math.min(b.h * 0.42, (b.w / Math.max(4, label.length + 4)) * 1.8)}
                        fill={lightColor(fill) ? '#1d1d1f' : '#fff'}
                      >
                        {label}
                        {b.key ? ` (${b.key})` : ''}
                      </text>
                    </g>
                  )
                })}
                {showPoints &&
                  drawOrder.map((p) => {
                    const pt = points.get(p.id)
                    if (!pt) return null
                    const turned = Math.abs(Math.round(p.rotate / 90)) % 2 === 1
                    const w = turned ? p.h : p.w
                    const h = turned ? p.w : p.h
                    const r = Math.max(2.6, Math.min(5, Math.min(w, h) / 7))
                    const x = p.x + w / 2 - r * 0.6
                    const y = p.y - h / 2 + r * 0.6
                    const text = pt.error ? '!' : String(Math.round(pt.value * 100) / 100)
                    return (
                      <g key={`pt${p.id}`} className="table-points" pointerEvents="none">
                        <title>{`${pt.label}: ${pt.error ?? text}`}</title>
                        <circle
                          cx={x}
                          cy={y}
                          r={r}
                          className={pt.error ? 'error' : undefined}
                          style={pt.seat !== null ? { stroke: seatColor(pt.seat) } : undefined}
                        />
                        <text
                          x={x}
                          y={y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={r * (text.length > 2 ? 0.8 : 1.1)}
                        >
                          {text}
                        </text>
                      </g>
                    )
                  })}
                {placeGhosts()?.map((g, i) => (
                  <rect
                    key={`ghost${i}`}
                    className="table-placing-ghost"
                    x={g.x - g.w / 2}
                    y={g.y - g.h / 2}
                    width={g.w}
                    height={g.h}
                    rx={1.5}
                    strokeWidth={1 / view.k}
                  />
                ))}
                {notes && layers.notes.map(drawLayer)}
                {covered.map((f) => (
                  <g key={f.hidden} className="table-covered">
                    <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={4} />
                    <text
                      x={f.x + f.w / 2}
                      y={f.y + f.h / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={Math.min(8, f.w / 12)}
                    >
                      🔒 {t('table.covered')}
                    </text>
                  </g>
                ))}
                {/* l'occhio sulla propria area privata: chiuso la vedo solo io, aperto tutti */}
                {!observer &&
                  !editing &&
                  (layout?.frames ?? [])
                    .filter((f) => f.hidden && !f.hideOwner && f.seat === viewSeat)
                    .map((f) => {
                      const open = !!state?.revealed?.includes(f.hidden!)
                      const s = 8
                      const x = f.x + f.w - s - 1
                      const y = f.y - s - 1.5
                      return (
                        <g
                          key={`eye-${f.hidden}`}
                          className={`table-private-eye${open ? ' open' : ''}`}
                          role="button"
                          aria-pressed={open}
                          aria-label={t(open ? 'table.unrevealButton' : 'table.revealButton', {
                            area: f.label
                          })}
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => act({ type: 'reveal', id: f.hidden!, shown: !open })}
                        >
                          <title>
                            {t(open ? 'table.eyeOpenTip' : 'table.eyeClosedTip', {
                              area: f.label
                            })}
                          </title>
                          <rect x={x} y={y} width={s} height={s} rx={s / 2} />
                          <g
                            transform={`translate(${x + s * 0.12} ${y + s * 0.12}) scale(${(s * 0.76) / 16})`}
                          >
                            <path d="M1.5 8c1.6-3 3.8-4.5 6.5-4.5s4.9 1.5 6.5 4.5c-1.6 3-3.8 4.5-6.5 4.5S3.1 11 1.5 8z" />
                            {open ? <circle cx="8" cy="8" r="2" /> : <path d="M2.5 13.5l11-11" />}
                          </g>
                        </g>
                      )
                    })}
                {writing?.pane === i && (
                  <TableWriter key={writing.id} writing={writing} onDone={commitWriting} />
                )}
                {/* lo snap o la zona dove andrebbe il pezzo: sopra ai pezzi, che le plance non lo coprano */}
                {hot && !allTargets[hot.index]?.cell && (
                  <rect
                    className={`table-cell table-snap-hot ${hot.ok ? 'ok' : 'no'}`}
                    x={allTargets[hot.index].x}
                    y={allTargets[hot.index].y}
                    width={allTargets[hot.index].w}
                    height={allTargets[hot.index].h}
                    rx={allTargets[hot.index].owner ? allTargets[hot.index].w / 2 : 2}
                  />
                )}
                {gesture?.kind === 'box' && (
                  <rect
                    className="table-box"
                    x={Math.min(gesture.sx, gesture.x)}
                    y={Math.min(gesture.sy, gesture.y)}
                    width={Math.abs(gesture.x - gesture.sx)}
                    height={Math.abs(gesture.y - gesture.sy)}
                    strokeWidth={1 / view.k}
                  />
                )}
                {editOverlay()}
                {pointers.map((p) => (
                  <TablePointer key={`${p.who}-${p.at}`} p={p} k={viewOf(i).k} />
                ))}
                {picking &&
                  state?.pieces
                    .filter((p) => picking.ids.includes(p.id) && !p.zone)
                    .map((p) => {
                      const b = boxOf(p)
                      const m = 1.5
                      return (
                        <rect
                          key={`pick-${p.id}`}
                          className="table-pick"
                          x={b.x - m}
                          y={b.y - m}
                          width={b.w + 2 * m}
                          height={b.h + 2 * m}
                          rx={2}
                          strokeWidth={2.5 / viewOf(i).k}
                        />
                      )
                    })}
                {botArrowList.length > 0 && (
                  <BotArrows
                    arrows={botArrowList}
                    k={viewOf(i).k}
                    color={seatColor(botAsk?.seat ?? 0)}
                  />
                )}
              </svg>
            )}
          </div>
        </Fragment>
      ))}
      {feedbackDialog}
      {!guest &&
        !observer &&
        !editing &&
        !code &&
        source?.kind === 'table' &&
        tableIsEmpty(source.text) && (
          <div className="table-wiz-offer" role="note">
            <strong>{t('table.wiz.emptyTitle')}</strong>
            <p>{t('table.wiz.emptyHelp')}</p>
            <div className="table-wiz-offer-buttons">
              <button type="button" className="primary" onClick={() => setWizOpen(true)}>
                {t('table.wiz.button')}
              </button>
              <button type="button" onClick={openEditor}>
                {t('table.edit.button')}
              </button>
            </div>
          </div>
        )}
      {wizOpen && source?.kind === 'table' && (
        <TableWizard
          sets={sets}
          templates={templates}
          project={meta}
          onClose={() => setWizOpen(false)}
          onDone={(text) => {
            const doc = source.doc
            onSaveTable(doc, text)
            setWizOpen(false)
            // si riparte con il tavolo nuovo e si apre Prepara il tavolo per ritoccarlo
            const i = sources.findIndex((x) => x.kind === 'table' && x.doc === doc)
            // è un ref di useTableView: la regola non lo riconosce quando arriva dentro c
            // eslint-disable-next-line react-hooks/immutability
            reopenAfterCode.current = true
            newGame(Math.max(0, i))
          }}
        />
      )}
      {promoOpen && state && (
        <PromoDialog project={project} position={state} onClose={() => setPromoOpen(false)} />
      )}
      {simOpen && (
        <SimDialog
          players={players}
          profiles={botProfiles}
          initial={Array.from({ length: players }, (_, k) => seats[k]?.bot ?? '')}
          seatName={seatName}
          table={sourceName(source)}
          sets={Object.entries(usedData()).map(([name, d]) => ({
            name,
            headers: d.headers,
            names: d.names
          }))}
          play={simPlay}
          cardName={simCardName}
          onSave={simSave}
          onClose={() => setSimOpen(false)}
        />
      )}
      {picking && (
        <div className="table-bot-ask table-pick-ask" role="dialog">
          <div className="table-bot-ask-title">{picking.prompt}</div>
          <div className="table-bot-ask-rule">{t('table.pick.hint')}</div>
          <div className="table-bot-ask-buttons">
            <button type="button" onClick={() => picking.resolve(null)}>
              {t('dialog.cancel')}
            </button>
          </div>
        </div>
      )}
      {guestWait && (
        <div className="table-bot-ask table-pick-ask" role="status">
          <div className="table-bot-ask-title">
            {t('table.pick.wait', { name: guestWait.name, auto: guestWait.auto })}
          </div>
          <div className="table-bot-ask-buttons">
            <button type="button" onClick={() => guestAsks.current.get(guestWait.id)?.done(null)}>
              {t('dialog.cancel')}
            </button>
          </div>
        </div>
      )}
      {botAsk && (
        <div className="table-bot-ask" role="dialog">
          <div className="table-bot-ask-title">
            {t(botAsk.plays.length > 1 ? 'table.bot.askChoose' : 'table.bot.askConfirm', {
              name: seatName(botAsk.seat)
            })}
          </div>
          {botAsk.plays.length > 1 && (
            <div className="table-bot-ask-list">
              {botAsk.plays.map((p, k) => (
                <label key={k} className={k === botAsk.sel ? 'on' : undefined}>
                  <input
                    type="radio"
                    name="bot-ask"
                    checked={k === botAsk.sel}
                    onChange={() => setBotAsk({ ...botAsk, sel: k })}
                  />
                  <span>
                    {/^#\d+$/.test(p.rule) || !p.rule
                      ? t('table.bot.ruleN', { n: p.index + 1 })
                      : p.rule}
                    {p.detail && <code className="table-bot-ask-detail">{p.detail}</code>}
                  </span>
                </label>
              ))}
            </div>
          )}
          {botAsk.plays.length === 1 && (
            <div className="table-bot-ask-rule">
              {/^#\d+$/.test(botAsk.plays[0].rule) || !botAsk.plays[0].rule
                ? t('table.bot.ruleN', { n: botAsk.plays[0].index + 1 })
                : botAsk.plays[0].rule}
              {botAsk.plays[0].detail && (
                <code className="table-bot-ask-detail">{botAsk.plays[0].detail}</code>
              )}
            </div>
          )}
          <div className="table-bot-ask-buttons">
            <button type="button" className="primary" onClick={() => botAnswer(botAsk.sel)}>
              {t('table.bot.confirm')}
            </button>
            <button
              type="button"
              onClick={() => {
                setBotPause(true)
                setBotAsk(null)
              }}
            >
              {t('table.bot.pause')}
            </button>
          </div>
        </div>
      )}
      {/* i messaggi del tavolo, dove e come li vuole chi guarda */}
      {(gameNotice || prefsOpen) && (
        <div
          className={`table-toast pos-${msgLook.pos}${gameNotice?.startsWith('⛔') ? ' stop' : ''}`}
          style={{
            background: `color-mix(in srgb, var(--panel) ${100 - msgLook.clear}%, transparent)`,
            fontSize: msgLook.size
          }}
          role="status"
          onClick={() => setGameNotice(null)}
        >
          {gameNotice ?? t('table.msg.sample')}
        </div>
      )}
      {/* la vista: inquadrature delle aree, zoom, divisione, ruolo e testi del regolamento */}
      <div className="table-view-box">
        {frames.length > 1 && framing && (
          <div className="table-view-frames">
            <span className="muted">{t('table.areas')}</span>
            {frames.slice(0, 9).map((f, i) => {
              const color = players > 1 && f.seat !== null ? seatColor(f.seat) : null
              return (
                <button
                  key={i}
                  className={color ? 'table-seat-btn' : undefined}
                  style={
                    color
                      ? ({
                          '--seat': color,
                          '--seat-text': lightColor(color) ? '#1b1b1d' : '#ffffff'
                        } as React.CSSProperties)
                      : undefined
                  }
                  onClick={() => {
                    zoomTo(f, f.seat)
                    setFraming(false)
                  }}
                >
                  {frameButton(f)} (⇧{i + 1})
                </button>
              )
            })}
            <button
              onClick={() => {
                fitAll()
                setFraming(false)
              }}
            >
              <TableIcon n="wholeTable" />
              {t('table.wholeTable')} (⇧0)
            </button>
          </div>
        )}
        {viewBarClosed ? (
          <div className="table-view-row">
            <button
              className="table-view-toggle"
              onClick={() => toggleViewBar(false)}
              title={t('table.viewBar.open')}
              aria-label={t('table.viewBar.open')}
            >
              ‹ <TableIcon n="camera" />
            </button>
          </div>
        ) : (
          <div className="table-view-row">
            {frames.length > 1 && (
              <button
                className={`table-view-camera${framing ? ' on' : ''}`}
                onClick={() => setFraming((v) => !v)}
                aria-label={t('table.areas')}
                aria-expanded={framing}
                title={`${t('table.areas')} (⇧1-9, ⇧0)`}
              >
                <TableIcon n="camera" />
              </button>
            )}
            <button
              onClick={() => zoomBy(1 / 1.25)}
              aria-label={t('table.zoomOut')}
              title={t('table.zoomOut')}
            >
              <TableIcon n="zoomOut" />
            </button>
            <button
              className="table-iconable"
              aria-label={t('table.fit')}
              onClick={() => setVb(fitView(paneRef.current))}
            >
              <TableIcon n="fit" />
              <span className="table-btn-label">{t('table.fit')}</span>
            </button>
            <button
              onClick={() => zoomBy(1.25)}
              aria-label={t('table.zoomIn')}
              title={t('table.zoomIn')}
            >
              <TableIcon n="zoomIn" />
            </button>
            {!!layout?.cardScores?.length && (
              <label className="table-players" title={t('table.cardPointsHint')}>
                <input
                  type="checkbox"
                  checked={showPoints}
                  onChange={(e) => setShowPoints(e.target.checked)}
                />
                {t('table.cardPoints')}
              </label>
            )}
            {source && (
              <label className="table-players" title={t('table.splitHint')}>
                {t('table.split')}
                <select
                  value={split}
                  onChange={(e) => setSplit(e.target.value as 'single' | 'rows' | 'cols')}
                >
                  <option value="single">{t('table.splitSingle')}</option>
                  <option value="rows">{t('table.splitRows')}</option>
                  <option value="cols">{t('table.splitCols')}</option>
                </select>
              </label>
            )}
            {players > 1 && source && !guest && (
              <label className="table-players" title={t('table.viewAsHint')}>
                {t('table.viewAs')}
                <select
                  value={role}
                  onChange={(e) => {
                    const next =
                      e.target.value === 'admin' || e.target.value === 'observer'
                        ? e.target.value
                        : Number(e.target.value)
                    // l'host che gioca e guarda come amministratore vede tutto: lo sanno tutti
                    if (
                      next === 'admin' &&
                      typeof role === 'number' &&
                      hosting &&
                      netPeople.some((p) => p.online)
                    )
                      setActions((prev) => [
                        ...prev,
                        {
                          type: 'note',
                          id: '',
                          text: t('table.net.peekAdmin', { name: seatName(role) }),
                          shared: true,
                          n: prev.length + 1,
                          at: new Date().toISOString(),
                          by: seatName(role)
                        } as TableAction
                      ])
                    setRole(next)
                  }}
                >
                  <option value="admin">{t('table.admin')}</option>
                  <option value="observer">{t('table.observer')}</option>
                  {Array.from({ length: players }, (_, k) => (
                    <option key={k} value={k}>
                      {seatName(k)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {anyNotes && (
              <button
                aria-pressed={notes}
                className={notes ? 'active' : undefined}
                onClick={() => setNotes((v) => !v)}
                title={t('table.notesHint')}
              >
                <TableIcon n="notes" />
                {t(notes ? 'table.hideNotes' : 'table.showNotes')}
              </button>
            )}
            <button
              className="table-view-toggle"
              onClick={() => toggleViewBar(true)}
              title={t('table.viewBar.close')}
              aria-label={t('table.viewBar.close')}
            >
              ›
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
