import { OverflowCheckContext } from '../render/assets'
import { FaceImageContext } from './faceImage'
import FaceBitmapBaker from './FaceBitmapBaker'
import TableTray from './TableTray'
import { SIDE_DEFAULT, SIDE_MIN, SIDE_MAX } from './view/shared'
import { FaceBaker } from './view/parts'
import { PieceMenu } from './view/PieceMenu'
import { PieceOverlays } from './view/PieceOverlays'
import { TableBar } from './view/TableBar'
import { NetPanel } from './view/NetPanel'
import { PrefsPanel } from './view/PrefsPanel'
import { ScoresPanel } from './view/ScoresPanel'
import { TableNotices } from './view/TableNotices'
import { EditBar } from './view/EditBar'
import { CodePanel } from './view/CodePanel'
import { TableStage } from './view/TableStage'
import { HandTray } from './view/HandTray'
import { SidePanel } from './view/SidePanel'
import { useTableView } from './view/useTableView'

export default function TableView(props: Parameters<typeof useTableView>[0]): React.JSX.Element {
  const c = useTableView(props)
  const {
    cardName,
    editPanel,
    editing,
    faceJobs,
    faceStore,
    faceUrl,
    frames,
    framing,
    handAside,
    handPlace,
    meta,
    onKeyDown,
    pickFromTray,
    placing,
    project,
    root,
    saved,
    scoresOpen,
    setFaceJobs,
    setFraming,
    setScoresOpen,
    setSide,
    setSideOpen,
    setSideTab,
    setTray,
    sets,
    sheet,
    side,
    sideOpen,
    sideTab,
    size,
    spaceHeld,
    t,
    templates,
    tray
  } = c
  return (
    <OverflowCheckContext.Provider value={false}>
      <FaceImageContext.Provider value={faceUrl}>
        <div
          className={`table-view size-${size}${size !== 'wide' ? ' compact' : ''}${spaceHeld ? ' space-pan' : ''}${placing ? ' placing' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={t('table.title')}
          tabIndex={-1}
          ref={root}
          onKeyDown={onKeyDown}
        >
          <PieceMenu c={c} />
          <PieceOverlays c={c} />
          <TableBar c={c} />
          {saved && (
            <div className="banner info lab-notice">{t('table.schemaSaved', { name: saved })}</div>
          )}
          <NetPanel c={c} />
          <PrefsPanel c={c} />
          <ScoresPanel c={c} />
          <TableNotices c={c} />
          <EditBar c={c} />
          <div className="table-body">
            {editing && tray && (
              <aside className="table-tray-side">
                <TableTray
                  sets={sets}
                  templates={templates}
                  project={meta}
                  cardName={cardName}
                  onPick={pickFromTray}
                />
              </aside>
            )}
            <div className={`table-main${handAside ? ` hand-${handPlace}` : ''}`}>
              <CodePanel c={c} />
              <TableStage c={c} />
              <HandTray c={c} />
            </div>
            <div
              className={`table-split${(editing ? editPanel : sideOpen) ? '' : ' closed'}`}
              role="separator"
              aria-orientation="vertical"
              title={t('table.resizeSide')}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                const sx = e.clientX
                const w0 = side
                const move = (ev: PointerEvent): void =>
                  setSide(Math.min(SIDE_MAX, Math.max(SIDE_MIN, w0 + sx - ev.clientX)))
                const up = (): void => {
                  window.removeEventListener('pointermove', move)
                  window.removeEventListener('pointerup', up)
                }
                window.addEventListener('pointermove', move)
                window.addEventListener('pointerup', up)
              }}
              onDoubleClick={() => setSide(SIDE_DEFAULT)}
            />
            <SidePanel c={c} />
          </div>
          {/* sul telefono in verticale: le schede in fondo (tavolo, mosse, note, punteggi, inquadra) */}
          {size === 'narrow' && !editing && (
            <nav className="table-phone-nav" aria-label={t('table.title')}>
              <button
                aria-pressed={!sideOpen && !scoresOpen && !framing && !tray}
                onClick={() => {
                  setSideOpen(false)
                  setScoresOpen(false)
                  setFraming(false)
                  setTray(false)
                }}
              >
                {t('table.phone.table')}
              </button>
              {(['moves', 'notes'] as const).map((tab) => (
                <button
                  key={tab}
                  aria-pressed={sideOpen && sideTab === tab}
                  onClick={() => {
                    const on = sideOpen && sideTab === tab
                    setSideTab(tab)
                    setSideOpen(!on)
                    setScoresOpen(false)
                    setFraming(false)
                  }}
                >
                  {t(`table.side.${tab}`)}
                </button>
              ))}
              {sheet && (
                <button
                  aria-pressed={scoresOpen}
                  onClick={() => {
                    setScoresOpen((v) => !v)
                    setSideOpen(false)
                  }}
                >
                  {t('table.score.button')}
                </button>
              )}
              {frames.length > 1 && (
                <button
                  className="table-view-camera"
                  aria-pressed={framing}
                  onClick={() => {
                    setFraming((v) => !v)
                    setSideOpen(false)
                  }}
                >
                  {t('table.areas')}
                </button>
              )}
            </nav>
          )}
        </div>
        {!faceUrl && (
          <FaceBitmapBaker
            store={faceStore}
            sets={sets}
            templates={templates}
            project={meta}
            fonts={project.fonts}
          />
        )}
        {faceJobs[0] && (
          <FaceBaker
            key={faceJobs[0].id}
            job={faceJobs[0]}
            sets={sets}
            templates={templates}
            project={meta}
            fonts={project.fonts}
            onDone={(id, svg) => {
              window.api.tableNetFaceDone(id, svg)
              setFaceJobs((jobs) => jobs.filter((j) => j.id !== id))
            }}
          />
        )}
      </FaceImageContext.Provider>
    </OverflowCheckContext.Provider>
  )
}
