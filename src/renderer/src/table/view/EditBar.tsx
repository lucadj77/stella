import { TableIcon } from '../icons'
import Menu from '../../components/Menu'
import { editContexts } from '../../../../shared/tableVariants'
import { ADD_ICONS } from './shared'
import { VariantControls } from './parts'
import type { TableCtl } from './useTableView'

/** La barra di «Prepara il tavolo»: aree, aggiungi, schede */
export function EditBar({ c }: { c: TableCtl }): React.ReactNode {
  const {
    addToSchema,
    changeCtx,
    choice,
    closeEditor,
    codeFromPrepare,
    editCtx,
    editFuture,
    editHistory,
    editSaved,
    editTarget,
    editing,
    newSet,
    openCode,
    picks,
    players,
    range,
    redoEditor,
    setNewSet,
    setTray,
    source,
    t,
    tableSets,
    tray,
    undoEditor,
    variants,
    viewAs
  } = c
  return (
    <>
      {editing && (
        <nav className="table-areas table-edit-bar" aria-label={t('table.edit.button')}>
          {tableSets.length > 1 && (
            <label className="table-edit-from" title={t('table.edit.fromHint')}>
              {t('table.edit.from')}
              <select value={newSet} onChange={(e) => setNewSet(e.target.value)}>
                <option value="">{tableSets[0]?.name ?? ''}</option>
                {tableSets.slice(1).map((x) => (
                  <option key={x.name} value={x.name}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {/* prima si sceglie da quale set, poi si aggiunge */}
          <Menu
            className="primary"
            label={<>+ {t('table.edit.addMenu')} ▾</>}
            title={t('table.edit.addHint')}
            items={(
              [
                'grid',
                'deck',
                'card',
                'zone',
                'text',
                'supply',
                'bag',
                'piece',
                'die',
                'counter',
                'note',
                'snap',
                'button',
                'hand'
              ] as const
            ).map((k) => ({
              label: t(`table.edit.kind.${k}`),
              icon: <TableIcon n={ADD_ICONS[k]} />,
              onClick: () => addToSchema(k)
            }))}
          />
          <button
            aria-pressed={tray}
            className={tray ? 'active' : undefined}
            onClick={() => setTray((v) => !v)}
            title={t('table.trayEditHint')}
          >
            <TableIcon n="tray" />
            {t('table.tray')}
          </button>
          {source?.kind === 'table' && range && (range.max > range.min || variants.length > 0) && (
            <span className="table-view-as" title={t('table.edit.viewAsHint')}>
              {t('table.edit.viewAs')}
              {range.max > range.min && (
                <label className="table-players">
                  <select
                    value={players}
                    onChange={(e) => void viewAs(Number(e.target.value), picks)}
                  >
                    {Array.from({ length: range.max - range.min + 1 }, (_, k) => range.min + k).map(
                      (n) => (
                        <option key={n} value={n}>
                          {t('table.edit.viewAsPlayers', { n })}
                        </option>
                      )
                    )}
                  </select>
                </label>
              )}
              <VariantControls
                variants={variants}
                value={picks}
                players={players}
                onChange={(next) => void viewAs(players, next)}
              />
            </span>
          )}
          {source?.kind === 'table' &&
            (() => {
              const ctxs = editContexts(variants, choice, !!range && range.max > range.min)
              if (!ctxs.length) return null
              return (
                <label
                  className={`table-edit-ctx${editCtx ? ' on' : ''}`}
                  title={t('table.edit.ctxHint')}
                >
                  {t('table.edit.ctx')}
                  <select
                    value={editCtx ?? ''}
                    onChange={(e) => void changeCtx(e.target.value || null)}
                  >
                    <option value="">{t('table.edit.ctxAll')}</option>
                    {ctxs.map((c) => (
                      <option key={c} value={c}>
                        {/^players = /.test(c)
                          ? t('table.edit.ctxPlayers', { n: c.replace(/\D+/g, '') })
                          : t('table.edit.ctxVariant', { name: c.replace(/"/g, '') })}
                      </option>
                    ))}
                  </select>
                </label>
              )
            })()}
          {source?.kind === 'table' && (
            <button
              onClick={() =>
                void closeEditor().then((ok) => {
                  if (!ok) return
                  // chiuso il codice si torna in Prepara il tavolo, non in gioco
                  codeFromPrepare.current = true
                  openCode()
                })
              }
              title={t('table.code.hint')}
            >
              <TableIcon n="code" />
              {t('table.code.button')}
            </button>
          )}
          <span className="spacer" />
          <span className="tool-group">
            <button
              className="tool"
              onClick={undoEditor}
              disabled={!editHistory.length}
              title={t('table.edit.undo')}
              aria-label={t('table.edit.undo')}
            >
              ↶
            </button>
            <button
              className="tool"
              onClick={redoEditor}
              disabled={!editFuture.length}
              title={t('table.edit.redo')}
              aria-label={t('table.edit.redo')}
            >
              ↷
            </button>
          </span>
          <span className="muted table-edit-status">
            {editSaved
              ? editTarget
                ? t('table.edit.saved', { doc: editTarget.doc })
                : ''
              : editCtx
                ? t('table.edit.savesOnLeave')
                : t('table.edit.saving')}
          </span>
          <button className="primary" data-path="table-play" onClick={() => void closeEditor()}>
            {t('table.edit.cancel')}
          </button>
        </nav>
      )}
    </>
  )
}
