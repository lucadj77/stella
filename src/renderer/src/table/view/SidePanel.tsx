import { bagContents, topCard, genericOf } from '../../../../shared/table'
import { TableFace } from '../GenericFace'
import { boardGridSpec } from '../../render/setupGeometry'
import { TableKeys } from '../TableKeys'
import SchemaPanel from '../SchemaPanel'
import type { TableCtl } from './useTableView'

/** La barra a destra: carta ingrandita, mosse, note, persone, tasti */
export function SidePanel({ c }: { c: TableCtl }): React.ReactNode {
  const {
    addNote,
    calcFields,
    cardName,
    cardNames,
    cardPreview,
    cardWrites,
    changeSchema,
    diskBots,
    editArea,
    editCells,
    editPanel,
    editSel,
    editing,
    game,
    guest,
    initialBot,
    log,
    logChips,
    logEntries,
    logSeatStyle,
    meta,
    noteShared,
    goal,
    setGoal,
    noteText,
    online,
    peek,
    peekCard,
    peekFlip,
    peekSize,
    peekWaiting,
    peopleNow,
    players,
    points,
    project,
    replayAt,
    reservedNow,
    role,
    roleKey,
    seatColor,
    seatName,
    setDiskBots,
    setEditArea,
    setEditCells,
    setEditSel,
    setNoteShared,
    setNoteText,
    setReplayAt,
    setSideOpen,
    setSideTab,
    setTemplates,
    sets,
    side,
    sideOpen,
    sideTab,
    source,
    t,
    templates,
    what
  } = c
  return (
    <aside
      className={`table-side${editing ? ' editing' : ''}${sideOpen ? ' open' : ''}${editing && !editPanel ? ' collapsed' : ''}`}
      style={{ width: side }}
    >
      {editing && (
        <SchemaPanel
          schema={editing}
          area={Math.min(editArea, editing.areas.length - 1)}
          selected={editSel}
          cells={editCells}
          sets={sets}
          fields={calcFields}
          setTemplates={setTemplates}
          cardPreview={cardPreview}
          names={cardNames}
          onChange={changeSchema}
          onArea={setEditArea}
          onSelect={(r) => {
            setEditSel(r)
            setEditCells([])
          }}
          onCells={setEditCells}
          boardGrid={(ai, name) => {
            const it = editing.areas[ai]?.setup.items.find((x) => x.name === name)
            return it ? boardGridSpec(it, sets, templates) : null
          }}
          bots={
            source?.kind === 'table'
              ? {
                  table: source.doc,
                  list: diskBots ?? project.bots ?? [],
                  onSave: async (name, text, oldName) => {
                    await window.api.saveBot(name, text, oldName)
                    setDiskBots(await window.api.listBots())
                  },
                  onDelete: async (name) => {
                    await window.api.deleteBot(name)
                    setDiskBots(await window.api.listBots())
                  },
                  ...(initialBot ? { initial: initialBot } : {})
                }
              : undefined
          }
        />
      )}
      <div className="table-peek">
        {peek && peekCard && peekSize ? (
          <svg
            viewBox={`0 0 ${peekSize.w} ${peekSize.h}`}
            width="100%"
            style={{ maxHeight: '75vh' }}
            aria-label={what(peek)}
          >
            <TableFace
              card={peekCard}
              faceUp={peekWaiting ? false : peekFlip ? !peek.faceUp : peek.faceUp}
              w={peekSize.w}
              h={peekSize.h}
              sets={sets}
              templates={templates}
              project={meta}
              sharp={Infinity}
              value={peek.value}
              // i testi scritti sul tavolo al posto di quelli della carta
              writes={peek.kind === 'card' ? cardWrites.get(peek.id) : undefined}
              id={peek.id}
              label={
                peek.kind === 'counter' ? peek.label : peek.kind === 'note' ? peek.text : undefined
              }
            />
          </svg>
        ) : (
          <p className="muted">{t('table.preview')}</p>
        )}
        {peek && (
          <div className="table-peek-name">
            {peekFlip && !peekWaiting
              ? t('table.peekOther', { what: cardName(peekCard!) })
              : what(peek)}
          </div>
        )}
        {peek && points.get(peek.id) && (
          <div className="table-peek-points">
            {points.get(peek.id)!.error
              ? t('table.cardPointsError', {
                  label: points.get(peek.id)!.label,
                  error: points.get(peek.id)!.error ?? ''
                })
              : t('table.cardPointsPeek', {
                  label: points.get(peek.id)!.label,
                  n: Math.round(points.get(peek.id)!.value * 100) / 100
                })}
          </div>
        )}
        {peek?.kind === 'bag' && role === 'admin' && peek.cards.length > 0 && (
          <ul className="table-bag-list">
            {bagContents(peek).map((c) => (
              <li key={`${c.set}:${c.row}`}>
                {c.count} × {cardName(c)}
              </li>
            ))}
          </ul>
        )}
        {peek && !peekFlip && !genericOf(topCard(peek)) && peek.kind !== 'die' && (
          <div className="muted table-help">{t('table.peekHint')}</div>
        )}
      </div>
      <div className="table-side-tabs" role="tablist">
        {(online
          ? (['moves', 'notes', 'people', 'keys'] as const)
          : (['moves', 'notes', 'keys'] as const)
        ).map((k: 'moves' | 'notes' | 'people' | 'keys') => (
          <button
            key={k}
            role="tab"
            aria-selected={sideTab === k}
            data-side-tab={k}
            className={sideTab === k ? 'active' : undefined}
            onClick={() => setSideTab(k)}
          >
            {t(`table.side.${k}`)}
            {k === 'people' && (
              <span className="table-side-count">{peopleNow.filter((p) => p.online).length}</span>
            )}
          </button>
        ))}
        <button
          className="table-side-close"
          onClick={() => setSideOpen(false)}
          title={t('table.side.close')}
          aria-label={t('table.side.close')}
        >
          ✕
        </button>
      </div>
      {sideTab === 'moves' && (
        <>
          {log.length === 0 && <p className="muted">{t('table.noMoves')}</p>}
          <ol className="table-log" reversed>
            {[...logEntries].reverse().map((e, i) => (
              <li
                key={log.length - i}
                value={log.length - i}
                className={replayAt !== null && e.a.n > replayAt ? 'later' : undefined}
                style={e.a.type === 'turn' ? undefined : logSeatStyle(e.a.by)}
                title={t('table.replay.goTo')}
                onClick={() => !guest && setReplayAt(e.a.n)}
              >
                {logChips(e.text)}
              </li>
            ))}
          </ol>
        </>
      )}
      {sideTab === 'notes' && (
        <>
          {!guest && (
            <label className="table-goal" title={t('table.goalHint')}>
              {t('physical.goal')}
              <input
                value={goal}
                data-table="goal"
                placeholder={t('physical.goalHint')}
                onChange={(e) => setGoal(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </label>
          )}
          <div className="table-notes">
            <textarea
              value={noteText}
              rows={2}
              placeholder={t('table.notePlaceholder')}
              onChange={(e) => setNoteText(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                // ⏎ manda la nota, Maiusc+⏎ va a capo (non mentre si compone un carattere)
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  addNote()
                }
              }}
            />
            <div className="table-notes-row">
              <label>
                <input
                  type="checkbox"
                  checked={noteShared}
                  onChange={(e) => setNoteShared(e.target.checked)}
                />
                {t('table.noteShared')}
              </label>
              <button onClick={addNote} disabled={!noteText.trim()}>
                {t('table.noteAdd')} (↵)
              </button>
            </div>
          </div>

          <ol className="table-log" reversed>
            {[...logEntries].reverse().map(
              (e, i) =>
                e.a.type === 'note' && (
                  <li
                    key={log.length - i}
                    value={log.length - i}
                    className={replayAt !== null && e.a.n > replayAt ? 'later' : undefined}
                    style={logSeatStyle(e.a.by)}
                    title={t('table.replay.goTo')}
                    onClick={() => !guest && setReplayAt(e.a.n)}
                  >
                    {logChips(e.text)}
                  </li>
                )
            )}
          </ol>
        </>
      )}
      {sideTab === 'people' && online && (
        <ul className="table-net-people table-people-list">
          {Array.from({ length: players }, (_, k) => {
            const held = reservedNow[k]
            const p = peopleNow.find((x) => x.role === k)
            return (
              <li key={k} style={{ '--seat': seatColor(k) } as React.CSSProperties}>
                <span className={!p || p.online ? 'table-net-on' : 'table-net-off'}>●</span>
                <span className="table-score-seat">{seatName(k)}</span>
                <span className="muted">
                  {p
                    ? p.name + (p.online ? '' : ` (${t('table.net.offline')})`)
                    : held === 'host'
                      ? t('table.people.host')
                      : held === 'bot'
                        ? t('table.net.seatBot')
                        : t('table.people.free')}
                  {guest && p?.id === guest.you.id ? ` · ${t('table.people.you')}` : ''}
                </span>
              </li>
            )
          })}
          {peopleNow
            .filter((p) => typeof p.role !== 'number')
            .map((p) => (
              <li key={p.id} style={{ '--seat': p.color } as React.CSSProperties}>
                <span className={p.online ? 'table-net-on' : 'table-net-off'}>●</span>
                <span className="table-score-seat">{p.name}</span>
                <span className="muted">
                  {t(roleKey(p.role))}
                  {p.online ? '' : ` (${t('table.net.offline')})`}
                  {guest && p.id === guest.you.id ? ` · ${t('table.people.you')}` : ''}
                </span>
              </li>
            ))}
        </ul>
      )}
      {sideTab === 'keys' && (
        <>
          <TableKeys />
          {!guest && <p className="table-help muted">{t('table.seed', { seed: game.seed })}</p>}
        </>
      )}
    </aside>
  )
}
