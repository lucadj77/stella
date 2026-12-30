import { useMemo, useRef } from 'react'
import { buildSets } from '../../../shared/exportJob'
import type { DocExportFile } from '../../../shared/api'
import type { LoadedProject } from '../../../shared/project'
import DocumentExportDialog, {
  type DocExportKind,
  type DocExportOptions,
  type DocExportResult
} from '../components/DocumentExportDialog'
import { docFileName } from '../../../shared/booklet'
import { pdfHasFades } from '../../../shared/pdfFades'
import CardSvg from '../render/CardSvg'
import { printHtml } from './printHtml'
import { settle } from './settle'
import { svgOfCard } from './toSvg'
import { pagePngNames, pagesHtml } from '../../../shared/pagesExport'
import { cardPng } from './documentExport'
import { useI18n } from '../i18n/context'

/** Pixel per mm a 96 punti per pollice: le misure delle pagine in pixel CSS */
const PX = 96 / 25.4

/**
 * Esportazione di un documento avanzato: la finestra dei formati e, nascoste, le pagine
 * disegnate alla loro misura, da cui si fanno PDF, HTML e PNG
 */
export default function PageDocumentExport({
  project,
  set,
  language,
  onClose
}: {
  project: LoadedProject
  /** Nome del set di pagine */
  set: string
  language?: string | null
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const box = useRef<HTMLDivElement>(null)
  const pages = useMemo(
    () => buildSets(project, [set], language)[0]?.cards ?? [],
    [project, set, language]
  )
  const first = pages[0]?.template
  // nelle altre lingue il file ha il codice della lingua, per non sovrascrivere la principale
  const base = language ? `${set}-${language}` : set
  const svgs = async (): Promise<SVGSVGElement[]> => {
    const root = box.current
    if (!root) return []
    await settle(root)
    return [...root.querySelectorAll<SVGSVGElement>(':scope > div > svg')]
  }
  const run = async (kind: DocExportKind, options: DocExportOptions): Promise<DocExportResult> => {
    if (!first) return { folder: '' }
    const live = await svgs()
    if (kind === 'png') {
      const names = pagePngNames(base, live.length)
      const files: DocExportFile[] = []
      for (let i = 0; i < live.length; i++)
        files.push({ path: names[i], data: await cardPng(live[i], project.fonts) })
      return { folder: await window.api.exportDocumentFiles(files) }
    }
    const texts: string[] = []
    for (const s of live)
      texts.push(await svgOfCard(s, project.fonts, null, undefined, kind === 'pdf'))
    const html = pagesHtml(texts, first.width, first.height, set)
    if (kind === 'pdf' && window.api.isWeb) {
      await printHtml(html, set)
      return { folder: '' }
    }
    if (kind === 'pdf' && options.booklet) {
      const { data, ...booklet } = await window.api.documentBooklet(html, options.booklet)
      const folder = await window.api.exportDocumentFiles([
        { path: docFileName(base, kind, true), data }
      ])
      return { folder, booklet }
    }
    const data = kind === 'pdf' ? await window.api.documentPdf(html) : html
    const folder = await window.api.exportDocumentFiles([{ path: docFileName(base, kind), data }])
    return data instanceof Uint8Array && pdfHasFades(data) ? { folder, fades: true } : { folder }
  }
  return (
    <>
      <DocumentExportDialog
        name={base}
        problems={0}
        kinds={['pdf', 'png', 'html']}
        hints={{ pdf: t('documents.export.pdfPagesHint') }}
        onExport={run}
        onClose={onClose}
      />
      {/* le pagine alla loro misura, fuori dallo schermo: si misurano come le disegna il browser */}
      <div
        ref={box}
        aria-hidden="true"
        style={{ position: 'fixed', left: -100000, top: 0, pointerEvents: 'none' }}
      >
        {pages.map((p) => (
          <div key={p.n}>
            <CardSvg template={p.template} scale={PX} guides={false} />
          </div>
        ))}
      </div>
    </>
  )
}
