import { useContext, useMemo } from 'react'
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
  const doc = useMemo(() => ({ title, box, onClose }), [title, box, onClose])
  return createPortal(
    <div
      className="layer-document"
      role="dialog"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented && e.target === e.currentTarget) onClose()
      }}
    >
      <PageIndexInsertContext.Provider value={!!pages}>
        <PageIndexContext.Provider value={pages ?? null}>
          <DocumentView
            name={layer.name}
            text={text}
            others={NO_NAMES}
            project={meta.name}
            file={file}
            sets={cards?.sets ?? []}
            templates={cards?.templates ?? []}
            fonts={[]}
            onChange={onChange}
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
