import HexSwatch from '../HexSwatch'
import { TableIcon } from '../icons'
import TurnBar from '../TurnBar'
import { SEAT_COLORS } from '../../../../shared/table'
import { VariantControls, ScreenVideos } from './parts'
import type { TableCtl } from './useTableView'

/** La barra in alto del tavolo: nome, turno, menu Partita, rete, Prepara il tavolo, preferenze */
export function TableBar({ c }: { c: TableCtl }): React.ReactNode {
  const {
    act,
    actions,
    answerSeats,
    askEndTest,
    barRef,
    barStacked,
    blocksOff,
    botOf,
    botPause,
    botProfiles,
    botSelect,
    cardBad,
    closeGameMenu,
    closeTable,
    code,
    editPanel,
    editing,
    endButton,
    game,
    gameMenu,
    gameName,
    guest,
    hosting,
    layout,
    loadGame,
    netOpen,
    netPeople,
    newGame,
    observer,
    onHelp,
    onRenameTable,
    openCode,
    openEditor,
    palette,
    picks,
    players,
    prefsOpen,
    project,
    questions,
    range,
    redo,
    refreshGames,
    replayAt,
    role,
    saveGame,
    saveSchema,
    savedGames,
    scoresOpen,
    seatColor,
    seatName,
    seats,
    setBlocksOff,
    setBotOnce,
    setBotPause,
    setEditPanel,
    setFeedbackOpen,
    setGameNotice,
    setNetOpen,
    setPalette,
    setPrefsOpen,
    setReplayAt,
    setScoresOpen,
    setSeatField,
    setSideOpen,
    setSimOpen,
    setPromoOpen,
    sheet,
    sideOpen,
    source,
    sourceName,
    sources,
    state,
    t,
    tableBad,
    turnAct,
    undo,
    undone,
    variantLabel,
    variants,
    viewSeat,
    watching
  } = c
  return (
    <header className={`table-bar${barStacked ? ' stacked' : ''}`} ref={barRef}>
      {!guest && (
        <span className="table-project muted" data-phone="hide" title={project.folder}>
          {project.file.name}
        </span>
      )}
      <strong data-phone="hide">{t('table.title')}</strong>
      {editing && <span className="table-mode">{t('table.edit.button')}</span>}
      {variantLabel && !editing && (
        <span className="table-variant" data-phone="hide" title={t('table.variantsHint')}>
          {variantLabel}
        </span>
      )}
      {sources.length > 1 && !guest && (
        <select
          data-phone="hide"
          aria-label={t('table.setupOf')}
          value={game.source}
          onChange={(e) => newGame(Number(e.target.value))}
        >
          {sources.map((s, i) => (
            <option key={i} value={i}>
              {sourceName(s)}
            </option>
          ))}
        </select>
      )}
      {(sources.length === 1 || guest) && source && (
        <span className="muted" data-phone="hide">
          {sourceName(source)}
        </span>
      )}
      {source?.kind === 'table' && !editing && !guest && (
        <input
          key={source.doc}
          className="table-name"
          data-phone="hide"
          aria-label={t('tables.rename')}
          title={t('tables.rename')}
          defaultValue={source.doc}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') {
              e.currentTarget.value = source.doc
              e.currentTarget.blur()
            }
          }}
          onBlur={(e) => {
            const to = e.currentTarget.value.trim()
            const input = e.currentTarget
            if (to && to !== source.doc)
              void onRenameTable(source.doc, to).then((ok) => {
                if (!ok) input.value = source.doc
              })
            else input.value = source.doc
          }}
        />
      )}
      {guest && (
        <span
          className="table-guest-you"
          style={{ '--seat': guest.you.color } as React.CSSProperties}
        >
          {typeof guest.you.role === 'number'
            ? seatName(guest.you.role)
            : `${guest.you.name} · ${t(guest.you.role === 'admin' ? 'table.admin' : watching ? 'table.watcher' : 'table.observer')}`}
        </span>
      )}
      {state?.flow && !editing && (
        <div className="table-bar-turn">
          <TurnBar
            flow={state.flow}
            turn={state.turn}
            players={state.players ?? players}
            role={role}
            disabled={observer || replayAt !== null}
            seatName={seatName}
            seatColor={seatColor}
            onAct={turnAct}
            onPlayers={
              botProfiles.length && players > 1 && !guest && !hosting
                ? () => {
                    const menu = gameMenu.current
                    if (!menu) return
                    // è un ref di useTableView: la regola non lo riconosce quando arriva dentro c
                    // eslint-disable-next-line react-hooks/immutability
                    menu.open = true
                    const seats = menu.querySelector<HTMLDetailsElement>('.table-seats')
                    if (seats) seats.open = true
                  }
                : undefined
            }
            bots={
              !guest && Array.from({ length: players }, (_, k) => k).some((k) => botOf(k))
                ? {
                    paused: botPause,
                    onToggle: () => setBotPause((v) => !v),
                    onStep: () => setBotOnce((n) => n + 1)
                  }
                : undefined
            }
          />
          {endButton}
        </div>
      )}
      {(!state?.flow || editing || barStacked) && <span className="spacer" />}
      {!observer &&
        (layout?.frames ?? [])
          .filter((f) => f.hidden && !f.hideOwner && f.seat === viewSeat)
          .map((f) => {
            const shown = !!state?.revealed?.includes(f.hidden!)
            return (
              <button
                key={f.hidden}
                aria-pressed={shown}
                title={t('table.revealHint')}
                onClick={() => act({ type: 'reveal', id: f.hidden!, shown: !shown })}
              >
                {t(shown ? 'table.unrevealButton' : 'table.revealButton', { area: f.label })}
              </button>
            )
          })}
      {/* le mani di chi guarda che gli altri non vedono già scoperte */}
      {!observer &&
        !editing &&
        (layout?.hands ?? [])
          .filter((h) => h.seat === viewSeat && h.others !== 'front')
          .map((h) => {
            const shown = !!state?.revealed?.includes(h.zone)
            return (
              <button
                key={h.zone}
                aria-pressed={shown}
                title={t('table.revealHandHint')}
                onClick={() => act({ type: 'reveal', id: h.zone, shown: !shown })}
              >
                {t(shown ? 'table.unrevealButton' : 'table.revealButton', { area: h.name })}
              </button>
            )
          })}
      {!editing && !observer && (
        <span className="tool-group">
          <button
            className="tool"
            onClick={() => undo()}
            disabled={!actions.length}
            title={t('table.undoHint')}
            aria-label={t('table.undo')}
          >
            ↶
          </button>
          {!guest && (
            <button
              className="tool"
              onClick={redo}
              disabled={!undone.current.length}
              title={t('table.redoHint')}
              aria-label={t('table.redo')}
            >
              ↷
            </button>
          )}
        </span>
      )}
      {sheet && (
        <button
          aria-pressed={scoresOpen}
          className={scoresOpen ? 'active' : undefined}
          onClick={() => setScoresOpen((v) => !v)}
          title={t('table.score.hint')}
          data-phone="hide"
        >
          <TableIcon n="score" />
          {t('table.score.button')}
        </button>
      )}
      {!state?.flow && endButton && endButton}
      {questions.length > 0 && !observer && !editing && answerSeats.length > 0 && (
        <button onClick={() => setFeedbackOpen('answer')} title={t('table.feedback.hint')}>
          <TableIcon n="feedback" />
          {t('table.feedback.button')}
        </button>
      )}
      {source && !guest && !editing && (
        <details className="table-menu" ref={gameMenu}>
          <summary>
            <TableIcon n="game" />
            {gameName ? t('table.game.current', { name: gameName }) : t('table.game.menu')} ▾
          </summary>
          <div className="table-menu-list" onClick={closeGameMenu}>
            {source && !guest && (
              <button onClick={() => newGame()} title={t('table.newGameHint')}>
                <TableIcon n="newGame" />
                {t('table.newGame')}
              </button>
            )}
            {range && range.max > range.min && !guest && (
              <label className="table-players">
                {t('table.players')}
                <select
                  value={players}
                  onChange={(e) => newGame(game.source, Number(e.target.value))}
                >
                  {Array.from({ length: range.max - range.min + 1 }, (_, k) => range.min + k).map(
                    (n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    )
                  )}
                </select>
              </label>
            )}
            {!guest && (
              <VariantControls
                variants={variants}
                value={picks}
                players={players}
                onChange={(next) => newGame(game.source, players, next)}
              />
            )}
            {!guest && (
              <select
                value=""
                title={t('table.game.loadHint')}
                onFocus={refreshGames}
                onChange={(e) => e.target.value && void loadGame(e.target.value)}
              >
                <option value="">
                  <TableIcon n="open" />
                  {t('table.game.load')}
                </option>
                {savedGames.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                    {g.turn ? ` · ${t('table.game.turnOf', { name: g.turn })}` : ''}
                    {g.moves !== undefined ? ` · ${t('table.game.moves', { n: g.moves })}` : ''}
                  </option>
                ))}
              </select>
            )}
            {source && !guest && (
              <button onClick={() => void saveGame()} title={t('table.game.saveHint')}>
                <TableIcon n="save" />
                {t('table.game.saveKeys')}
              </button>
            )}
            {source && !guest && (
              <button
                onClick={() => setReplayAt(replayAt === null ? actions.length : null)}
                aria-pressed={replayAt !== null}
                disabled={!actions.length}
                title={t('table.replay.hint')}
              >
                <TableIcon n="replay" />
                {t('table.replay.button')}
              </button>
            )}
            {source && !guest && state && (
              <button
                data-promo="open"
                onClick={() => setPromoOpen(true)}
                title={t('promo.tableHint')}
              >
                <TableIcon n="eye" />
                {t('promo.menu')}
              </button>
            )}
            {source && !guest && !hosting && botProfiles.length > 0 && state?.flow && (
              <button onClick={() => setSimOpen(true)} title={t('table.sim.hint')}>
                <TableIcon n="replay" />
                {t('table.sim.menu')}
              </button>
            )}
            {source && !guest && (
              <button
                onClick={askEndTest}
                disabled={!actions.length}
                title={t('table.endTestHint')}
              >
                <TableIcon n="endTest" />
                {t('table.endTest')}
              </button>
            )}
            {!guest &&
              (layout?.automations ?? []).some((a) =>
                [a, ...(a.alts ?? [])].some((br) => br.steps.some((st) => st.verb === 'block'))
              ) && (
                <button
                  aria-pressed={blocksOff}
                  className={blocksOff ? 'active' : undefined}
                  title={t('table.blocksHint')}
                  onClick={() => {
                    setBlocksOff((v) => !v)
                    setGameNotice(t(blocksOff ? 'table.blocksOnNotice' : 'table.blocksOffNotice'))
                  }}
                >
                  <TableIcon n={blocksOff ? 'unlock' : 'lock'} />
                  {t(blocksOff ? 'table.blocksOn' : 'table.blocksOff')}
                </button>
              )}
            {source?.kind !== 'table' && !guest && (
              <button onClick={() => void saveSchema()} title={t('table.saveSchemaHint')}>
                <TableIcon n="save" />
                {t('table.saveSchema')}
              </button>
            )}
            {/* i nomi e i colori dei giocatori: un pannello che resta aperto mentre si scrive */}
            {players > 1 && source && !guest && (
              <details className="table-seats">
                <summary title={t('table.seatsHint')}>{t('table.seats')}</summary>
                <div className="table-seats-list">
                  {Array.from({ length: players }, (_, k) => (
                    <div key={k} className="table-seats-row">
                      <input
                        type="text"
                        value={seats[k]?.name ?? ''}
                        placeholder={t('table.seat', { n: k + 1 })}
                        onChange={(e) => setSeatField(k, 'name', e.target.value)}
                        aria-label={t('table.seatName', { n: k + 1 })}
                      />
                      {!hosting && botSelect(k, true)}
                      <span
                        className="table-swatches"
                        aria-label={t('table.seatColor', { n: k + 1 })}
                      >
                        {palette.map((c) => {
                          const other = Array.from({ length: players }, (_, j) => j).some(
                            (j) => j !== k && seatColor(j) === c
                          )
                          return (
                            <button
                              key={c}
                              className="table-swatch"
                              style={{ background: c }}
                              aria-pressed={seatColor(k) === c}
                              title={other ? t('table.colorTaken') : c}
                              disabled={other}
                              onClick={() => setSeatField(k, 'color', c)}
                            />
                          )
                        })}
                        {/* un colore fuori dalla tavolozza, solo per questo posto */}
                        <span
                          className={`table-custom${palette.includes(seatColor(k)) ? '' : ' on'}`}
                        >
                          <HexSwatch
                            value={seatColor(k)}
                            title={t('table.colorCustom')}
                            onChange={(c) => setSeatField(k, 'color', c)}
                          />
                        </span>
                      </span>
                    </div>
                  ))}
                  <div className="table-palette">
                    <strong>{t('table.palette')}</strong>
                    <span className="muted">{t('table.paletteHint')}</span>
                    <span className="table-swatches">
                      {palette.map((c) => (
                        <button
                          key={c}
                          className="table-swatch removable"
                          style={{ background: c }}
                          title={t('table.paletteRemove')}
                          disabled={palette.length <= 2}
                          onClick={() => setPalette(palette.filter((x) => x !== c))}
                        />
                      ))}
                      <span className="table-custom">
                        <HexSwatch
                          value=""
                          title={t('table.paletteAdd')}
                          onChange={(c) => !palette.includes(c) && setPalette([...palette, c])}
                        />
                      </span>
                      <button
                        onClick={() => setPalette(SEAT_COLORS)}
                        disabled={palette.join() === SEAT_COLORS.join()}
                      >
                        {t('table.paletteReset')}
                      </button>
                    </span>
                  </div>
                </div>
              </details>
            )}
          </div>
        </details>
      )}
      {!guest && !window.api.isWeb && source?.kind === 'table' && (
        <button
          aria-pressed={netOpen}
          aria-label={t('table.net.button')}
          className={`table-iconable table-btn-net${hosting ? ' active' : ''}`}
          onClick={() => setNetOpen((v) => !v)}
          title={t('table.net.hint')}
          data-phone="hide"
        >
          <TableIcon n="net" />
          <span className="table-btn-label">
            {hosting
              ? t('table.net.buttonOn', { n: netPeople.filter((p) => p.online).length })
              : t('table.net.button')}
          </span>
        </button>
      )}
      {!observer && !guest && tableBad.length > 0 && !code && (
        <button
          className="table-bad-lines"
          data-phone="hide"
          onClick={openCode}
          title={t('table.badLinesHint', { n: tableBad.length, lines: tableBad.join(', ') })}
        >
          ⚠ {t('table.badLines', { n: tableBad.length })}
        </button>
      )}
      {!observer && !guest && cardBad.length > 0 && !code && (
        <button
          className="table-bad-lines"
          data-phone="hide"
          onClick={openCode}
          title={[
            t('table.missingCardsHint'),
            ...cardBad.map((p) =>
              t('table.missingCardsLine', { line: p.line, ref: p.ref, problem: t(p.message) })
            )
          ].join('\n')}
        >
          ⚠ {t('table.missingCards', { n: cardBad.length })}
        </button>
      )}
      {!observer && !editing && !guest && (
        <button
          className="table-iconable table-btn-prepare"
          data-phone="hide"
          onClick={openEditor}
          title={t('table.edit.buttonHint')}
          aria-label={t('table.edit.button')}
        >
          <TableIcon n="edit" />
          <span className="table-btn-label">{t('table.edit.button')}</span>
        </button>
      )}
      {/* il pannello di destra (anteprima, mosse, note) si apre e si chiude; sul telefono
                stretto ci sono le schede in fondo */}
      {/* in Prepara il tavolo apre e chiude il pannello dell'editor */}
      <button
        className={`table-panel-btn${(editing ? editPanel : sideOpen) ? ' active' : ''}`}
        aria-pressed={editing ? editPanel : sideOpen}
        aria-label={t('table.mobileSide')}
        title={t('table.mobileSide')}
        onClick={() => (editing ? setEditPanel((v) => !v) : setSideOpen((v) => !v))}
      >
        <TableIcon n="panel" />
        <span className="table-btn-label">{t('table.mobileSide')}</span>
      </button>
      <button
        className={`table-iconable table-prefs-btn${prefsOpen ? ' active' : ''}`}
        aria-pressed={prefsOpen}
        aria-label={t('table.prefs.title')}
        title={t('table.prefs.hint')}
        onClick={() => setPrefsOpen((v) => !v)}
      >
        <TableIcon n="prefs" />
        <span className="table-btn-label">{t('table.prefs.title')}</span>
      </button>
      {!guest && <ScreenVideos />}
      {onHelp && (
        <button onClick={onHelp} title={t('tip.help')} data-phone="hide">
          {t('app.help')}
        </button>
      )}
      <button
        className="table-close"
        aria-label={t('table.close')}
        title={t('table.close')}
        onClick={() => void closeTable()}
      >
        ✕
      </button>
    </header>
  )
}
