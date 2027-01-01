import HelpDialog from '../components/HelpDialog'
import { publishAssetsUpdate } from '../render/assets'
import UpdateNotice from '../components/UpdateNotice'
import PlaytestDialog from '../components/PlaytestDialog'
import PhysicalPlaytestDialog from '../components/PhysicalPlaytestDialog'
import PromoDialog from '../promo/PromoDialog'
import OpenPointsDialog from '../components/OpenPointsDialog'
import LexiconDialog from '../components/LexiconDialog'
import TuckBoxDialog from '../components/TuckBoxDialog'
import ImagePrototypeDialog from '../components/ImagePrototypeDialog'
import { type OpenPoint } from '../../../shared/model/openPoints'
import PlaytestView from '../components/PlaytestView'
import FeedbackDialog from '../table/FeedbackDialog'
import { PasteRepliesDialog, SendQuestionsDialog } from '../components/QuestionnaireDialogs'
import GamesCompareDialog from '../components/GamesCompareDialog'
import TableView from '../table/TableView'
import PlaytestBar from '../components/PlaytestBar'
import CommandSearch from '../components/CommandSearch'
import { Selected } from './shared'
import type { AppCtl } from './useApp'

/** Le finestre degli strumenti del progetto: playtest, tavolo, punti aperti, lessico, scatola, immagine promozionale, ricerca, aiuto */
export function ToolDialogs({ c }: { c: AppCtl }): React.ReactNode {
  const {
    addPastedReplies,
    anyDirty,
    botStart,
    collectPlaytestNotes,
    createPrototype,
    gamesCompare,
    help,
    helpPart,
    laterAnswers,
    lexiconOpen,
    openLaterAnswers,
    openSendQuestions,
    pasteReplies,
    physicalOpen,
    playtest,
    playtestDialog,
    playtestStopping,
    pointsOpen,
    project,
    promoOpen,
    promoName,
    setPromoName,
    tuckName,
    setTuckName,
    protoOpen,
    regeneratePlaytest,
    saveLaterAnswer,
    searchCommands,
    searching,
    selected,
    sendQuestions,
    setAiTools,
    setFileDirty,
    setGamesCompare,
    setHelp,
    setHelpPart,
    setHistory,
    setLaterAnswers,
    setLexiconOpen,
    setOpenRow,
    setPasteReplies,
    setPhysicalOpen,
    setPlaytestDialog,
    setPointsOpen,
    setProject,
    setPromoOpen,
    setProtoOpen,
    setSearching,
    setSelected,
    setSendQuestions,
    setTableOpen,
    setTouring,
    setTuckOpen,
    setViewingPlaytest,
    stopPlaytest,
    t,
    tableOpen,
    tableStart,
    tables,
    tuckOpen,
    viewingPlaytest
  } = c
  return (
    <>
      {playtest.recording && (
        <PlaytestBar
          status={playtest}
          stopping={playtestStopping}
          onStop={() => void stopPlaytest()}
        />
      )}
      {playtestDialog && project && (
        <PlaytestDialog project={project} onClose={() => setPlaytestDialog(false)} />
      )}
      {tableOpen && project && (
        <TableView
          project={project}
          onClose={() => setTableOpen(false)}
          initialTable={tableStart}
          initialBot={botStart}
          onCreateTable={(text) => tables.restore(t('tables.newName'), text)}
          onSaveTable={(name, text) => {
            tables.change(name, text)
            tables.flush(name)
          }}
          onRenameTable={(from, to) => tables.rename(from, to)}
          onHelp={() => setHelp(true)}
          onPlaytest={(name, text) =>
            setProject(
              (p) =>
                p && {
                  ...p,
                  playtests: [{ name, text }, ...(p.playtests ?? []).filter((x) => x.name !== name)]
                }
            )
          }
        />
      )}
      {gamesCompare && project && (
        <GamesCompareDialog
          onOpen={(name) => {
            setGamesCompare(false)
            setViewingPlaytest(name)
          }}
          onClose={() => setGamesCompare(false)}
        />
      )}
      {viewingPlaytest && project && (
        <PlaytestView
          name={viewingPlaytest}
          text={project.playtests?.find((p) => p.name === viewingPlaytest)?.text ?? ''}
          onRegenerate={() => regeneratePlaytest(viewingPlaytest)}
          onAnswer={() => void openLaterAnswers(viewingPlaytest)}
          onSend={() => void openSendQuestions(viewingPlaytest)}
          onPaste={() => setPasteReplies(true)}
          onCollectNotes={(lines) => void collectPlaytestNotes(viewingPlaytest, lines)}
          onClose={() => setViewingPlaytest(null)}
        />
      )}
      {sendQuestions && (
        <SendQuestionsDialog link={sendQuestions} onClose={() => setSendQuestions(null)} />
      )}
      {pointsOpen && project && (
        <OpenPointsDialog
          project={project}
          target={pointsOpen.target}
          onSave={async (points: OpenPoint[]) => {
            const saved = await window.api.savePoints(points)
            setProject((p) => p && { ...p, points: saved })
          }}
          onGo={(name, row) => {
            const index = project.sets.findIndex((s) => s.name === name)
            if (index < 0) return
            const sel: Selected = { kind: 'set', index }
            setOpenRow(row === undefined ? null : { for: sel, row: row - 1 })
            setSelected(sel)
            setPointsOpen(null)
          }}
          onClose={() => setPointsOpen(null)}
        />
      )}
      {lexiconOpen && project && (
        <LexiconDialog
          project={project}
          onSave={(lexicon) => {
            setHistory((h) => ({
              past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
              future: [],
              at: 0
            }))
            setProject({
              ...project,
              file: {
                ...project.file,
                lexicon: lexicon.length ? lexicon : undefined
              }
            })
            setFileDirty(true)
          }}
          onGo={(place) => {
            if (place.kind === 'document') {
              if (!project.documents?.some((d) => d.name === place.name)) return
              setSelected({ kind: 'document', name: place.name })
            } else {
              const index = project.sets.findIndex((s) => s.name === place.set)
              if (index < 0) return
              const sel: Selected = { kind: 'set', index }
              setOpenRow({ for: sel, row: place.row - 1 })
              setSelected(sel)
            }
            setLexiconOpen(false)
          }}
          onClose={() => setLexiconOpen(false)}
        />
      )}
      {protoOpen && project && (
        <ImagePrototypeDialog
          project={project}
          onAssets={publishAssetsUpdate}
          onCreate={createPrototype}
          onClose={() => setProtoOpen(false)}
        />
      )}
      {tuckOpen && project && (
        <TuckBoxDialog
          project={project}
          initialSet={selected?.kind === 'set' ? project.sets[selected.index]?.name : undefined}
          saved={project.file.boxes?.find((b) => b.name === tuckName)}
          onClose={() => {
            setTuckOpen(false)
            setTuckName(null)
          }}
        />
      )}
      {promoOpen && project && (
        <PromoDialog
          project={project}
          saved={project.file.promos?.find((x) => x.name === promoName)}
          onClose={() => {
            setPromoOpen(false)
            setPromoName(null)
          }}
        />
      )}
      {physicalOpen && project && (
        <PhysicalPlaytestDialog
          project={project}
          onSaved={(name, text) => {
            setProject(
              (p) =>
                p && {
                  ...p,
                  playtests: [{ name, text }, ...(p.playtests ?? []).filter((x) => x.name !== name)]
                }
            )
            setPhysicalOpen(false)
            setViewingPlaytest(name)
          }}
          onClose={() => setPhysicalOpen(false)}
        />
      )}
      {pasteReplies && (
        <PasteRepliesDialog onAdd={addPastedReplies} onClose={() => setPasteReplies(false)} />
      )}
      {laterAnswers && (
        <FeedbackDialog
          questions={laterAnswers.questions}
          seats={laterAnswers.seats}
          answered={laterAnswers.answered}
          later
          onAnswer={(seat, values) => void saveLaterAnswer(seat, values)}
          onClose={() => setLaterAnswers(null)}
        />
      )}
      {!window.api.isWeb && <UpdateNotice dirty={anyDirty} />}
      {searching && project && (
        <CommandSearch
          getCommands={searchCommands}
          onClose={() => setSearching(false)}
          onGuide={(anchor) => {
            setHelpPart(anchor)
            setHelp(true)
          }}
        />
      )}
      {help && (
        <HelpDialog
          part={helpPart}
          onClose={() => {
            setHelp(false)
            setHelpPart(undefined)
          }}
          onTour={
            // il giro guidato mostra la schermata del progetto, che il tavolo copre
            tableOpen
              ? undefined
              : () => {
                  setHelp(false)
                  setTouring(project ? 'project' : 'welcome')
                }
          }
          onAiTools={() => {
            setHelp(false)
            setAiTools(true)
          }}
          start={!project || !project.sets.some((s) => (s.data?.rows.length ?? 0) > 0)}
        />
      )}
    </>
  )
}
