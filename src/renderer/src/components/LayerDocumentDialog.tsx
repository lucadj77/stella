import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { TextLayer } from '../../../shared/model/template'
import { docLayerBox } from '../../../shared/model/document'
import { projectMeta } from '../../../shared/model/system'
import { AllCardsContext, PageIndexContext, ProjectLanguagesContext } from '../render/assets'
import type { PageEntry } from '../../../shared/model/pageIndex'
import DocumentView from './DocumentView'
import { PageIndexInsertContext } from './pageInsert'

// Il testo di un livello con i blocchi del documento (TextLayer.blocks) si scrive come un
// documento semplice, sopra tutta la finestra: pagina, barra Inserisci, codice e indice. La pagina
// è larga come il riquadro del livello e una riga rossa segna dove il riquadro finisce.

interface Props {
  /**
   * Il testo è quello di una pagina di un documento avanzato: le voci dell'indice delle pagine e
   * il numero della pagina. Si possono aggiungere l'indice e i rimandi, e si vedono come sulla pagina
   */
  pages?: { entries: PageEntry[]; page: number }
  /** Il livello, con il testo da scrivere: quello del template o della carta */
  layer: TextLayer
  title: string
  text: string
  onChange(text: string): void
  onClose(): void
}

const NO_NAMES: string[] = []
const nothing = (): void => undefined

/**
 * Quanto si aspetta, dopo l'ultimo tasto, prima di passare il testo al progetto: ogni passaggio
 * riscrive il foglio e rifà i conti di tutta la finestra, e a ogni lettera ferma la scrittura.
 * Le pagine dietro, nascoste da questa finestra, si aggiornano poi con calma (SetView, Activity).
 */
const WRITE_PAUSE = 1000

export default function LayerDocumentDialog({
  layer,
  title,
  text,
  onChange,
  onClose,
  pages
}: Props): React.JSX.Element {
  const cards = useContext(AllCardsContext)
  const languages = useContext(ProjectLanguagesContext)
  const meta = projectMeta(cards?.project ?? '')
  const box = useMemo(() => docLayerBox(layer), [layer])
  const file = useMemo(
    () => ({
      languages,
      ...(meta.author ? { author: meta.author } : {}),
      ...(meta.version ? { version: meta.version } : {})
    }),
    [languages, meta.author, meta.version]
  )
  // il testo che si sta scrivendo vive qui e arriva al progetto dopo una pausa (WRITE_PAUSE),
  // alla chiusura e prima di un salvataggio: `from` è l'ultimo testo arrivato dal progetto
  const [draft, setDraft] = useState({ text, from: text, dirty: false })
  if (text !== draft.from)
    // un cambio arrivato da fuori (annulla, ricarica) vale solo se qui non c'è testo in attesa
    setDraft({ text: draft.dirty ? draft.text : text, from: text, dirty: draft.dirty })
  const waiting = useRef<{ timer: number; text: string } | null>(null)
  const send = useRef(onChange)
  useEffect(() => {
    send.current = onChange
  }, [onChange])
  const flush = useCallback((): boolean => {
    const w = waiting.current
    if (!w) return false
    window.clearTimeout(w.timer)
    waiting.current = null
    send.current(w.text)
    return true
  }, [])
  const write = useCallback(
    (v: string): void => {
      if (waiting.current) window.clearTimeout(waiting.current.timer)
      waiting.current = {
        text: v,
        timer: window.setTimeout(() => {
          flush()
          setDraft((d) => ({ ...d, dirty: false }))
        }, WRITE_PAUSE)
      }
      setDraft((d) => ({ ...d, text: v, dirty: true }))
    },
    [flush]
  )
  // ⌘S / Ctrl+S con del testo in attesa: prima il testo va al progetto, poi il tasto riparte.
  // Si ascolta sulla finestra, prima di tutti: il tasto può arrivare anche rilanciato dall'app,
  // che per salvare esce dal paragrafo in scrittura (e uscendo lascia qui il suo testo)
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 's' || !waiting.current) return
      e.preventDefault()
      e.stopImmediatePropagation()
      flush()
      setDraft((d) => ({ ...d, dirty: false }))
      const again = new KeyboardEvent('keydown', e)
      window.setTimeout(() => window.dispatchEvent(again), 60)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [flush])
  // chiudendo la finestra, in qualunque modo, il testo in attesa non si perde
  useEffect(() => () => void flush(), [flush])
  const close = useCallback((): void => {
    flush()
    onClose()
  }, [flush, onClose])
  const doc = useMemo(() => ({ title, box, onClose: close }), [title, box, close])
  return createPortal(
    <div
      className="layer-document"
      role="dialog"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented && e.target === e.currentTarget) close()
      }}
    >
      <PageIndexInsertContext.Provider value={!!pages}>
        <PageIndexContext.Provider value={pages ?? null}>
          <DocumentView
            name={layer.name}
            text={draft.text}
            others={NO_NAMES}
            project={meta.name}
            file={file}
            sets={cards?.sets ?? []}
            templates={cards?.templates ?? []}
            fonts={[]}
            onChange={write}
            onRename={nothing}
            onDelete={nothing}
            onDuplicate={nothing}
            layer={doc}
          />
        </PageIndexContext.Provider>
      </PageIndexInsertContext.Provider>
    </div>,
    document.body
  )
}
