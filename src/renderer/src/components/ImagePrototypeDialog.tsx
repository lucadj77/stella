// Un componente da immagini già pronte: una cartella di immagini del progetto (o scelte dal
// computer, o le pagine di un PDF) diventa un set, una carta per immagine o per casella di un
// foglio tagliato in griglia.
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  heightFor,
  imageFolders,
  isBlank,
  nameFromFile,
  prototypeSheet,
  prototypeTemplate,
  sheetWidthAt300,
  sliceRects,
  type SliceGrid
} from '../../../shared/model/imagePrototype'
import { isValidSheetName } from '../../../shared/model/sheet'
import type { Template } from '../../../shared/model/template'
import type { AssetsUpdate } from '../../../shared/library'
import { messageFromError, type Message } from '../../../shared/messages'
import type { LoadedProject, Sheet } from '../../../shared/project'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { MAX_PDF_PAGES, pdfPages } from './pdfPages'

const num = (text: string, fallback: number): number => {
  const n = Number(text.replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

async function bitmapOf(path: string): Promise<ImageBitmap> {
  const [file] = await window.api.readAssetFiles([path])
  if (!file) throw new Error('Image not found: ' + path)
  return createImageBitmap(new Blob([file.data as BlobPart]))
}

/** Le caselle disegnate di un foglio, in PNG; quelle vuote si saltano se richiesto */
async function cutSheet(
  bitmap: ImageBitmap,
  grid: SliceGrid,
  skipBlank: boolean
): Promise<Uint8Array[]> {
  const out: Uint8Array[] = []
  for (const r of sliceRects(bitmap.width, bitmap.height, grid)) {
    const canvas = document.createElement('canvas')
    canvas.width = r.w
    canvas.height = r.h
    const g = canvas.getContext('2d', { willReadFrequently: true })!
    g.drawImage(bitmap, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h)
    if (skipBlank) {
      // un campione piccolo basta a dire se la casella è vuota
      const small = document.createElement('canvas')
      small.width = 48
      small.height = 48
      const sg = small.getContext('2d', { willReadFrequently: true })!
      sg.drawImage(canvas, 0, 0, 48, 48)
      if (isBlank(sg.getImageData(4, 4, 40, 40).data)) continue
    }
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/png'))
    if (blob) out.push(new Uint8Array(await blob.arrayBuffer()))
  }
  return out
}

export default function ImagePrototypeDialog({
  project,
  onAssets,
  onCreate,
  onClose
}: {
  project: LoadedProject
  /** Immagini nuove nel progetto: copiate dal computer o tagliate da un foglio */
  onAssets(update: AssetsUpdate): void
  onCreate(name: string, template: Template, sheet: Sheet): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const folders = useMemo(() => imageFolders(project.assets), [project.assets])
  const [name, setName] = useState('')
  const [folder, setFolder] = useState(folders[0]?.folder ?? '')
  const [mode, setMode] = useState<'cards' | 'sheets'>('cards')
  const [cols, setCols] = useState('3')
  const [rows, setRows] = useState('3')
  const [sheetW, setSheetW] = useState('')
  const [edges, setEdges] = useState({ top: '0', right: '0', bottom: '0', left: '0' })
  const [gapX, setGapX] = useState('0')
  const [gapY, setGapY] = useState('0')
  const [zoom, setZoom] = useState(1)
  const [skipBlank, setSkipBlank] = useState(true)
  const [lastIsBack, setLastIsBack] = useState(false)
  const [width, setWidth] = useState('63.5')
  const [first, setFirst] = useState<{ path: string; w: number; h: number; url: string } | null>(
    null
  )
  const [busy, setBusy] = useState(false)
  const [reading, setReading] = useState<{ done: number; total: number } | null>(null)
  const [pdfNote, setPdfNote] = useState('')
  const pdfInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<Message | null>(null)

  const images = useMemo(
    () => folders.find((f) => f.folder === folder)?.images ?? [],
    [folders, folder]
  )
  const grid: SliceGrid = {
    cols: Math.max(1, Math.round(num(cols, 1))),
    rows: Math.max(1, Math.round(num(rows, 1))),
    // vuota, la larghezza del foglio è quella dei suoi punti a 300 per pollice
    sheetW: num(sheetW, 0) || (first ? sheetWidthAt300(first.w) : 0),
    top: num(edges.top, 0),
    right: num(edges.right, 0),
    bottom: num(edges.bottom, 0),
    left: num(edges.left, 0),
    gapX: num(gapX, 0),
    gapY: num(gapY, 0)
  }
  const back =
    mode === 'cards' && lastIsBack && images.length > 1 ? images[images.length - 1] : undefined
  const sources = back ? images.slice(0, -1) : images

  // la prima immagine dice le proporzioni della carta e fa da anteprima
  const firstPath = sources[0]
  useEffect(() => {
    if (!firstPath) return
    let live = true
    void (async () => {
      try {
        const bitmap = await bitmapOf(firstPath)
        const canvas = document.createElement('canvas')
        // abbastanza punti da ingrandire l'anteprima e vedere dove cadono i tagli
        const k = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
        canvas.width = Math.max(1, Math.round(bitmap.width * k))
        canvas.height = Math.max(1, Math.round(bitmap.height * k))
        canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        if (live)
          setFirst({
            path: firstPath,
            w: bitmap.width,
            h: bitmap.height,
            url: canvas.toDataURL('image/jpeg', 0.85)
          })
        bitmap.close()
      } catch (e) {
        if (live) setError(messageFromError(e))
      }
    })()
    return () => {
      live = false
    }
  }, [firstPath])

  const shown = first && first.path === firstPath ? first : null
  const cells = shown && mode === 'sheets' ? sliceRects(shown.w, shown.h, grid) : []
  const cardPx = shown
    ? mode === 'sheets'
      ? cells[0]
        ? { w: cells[0].w, h: cells[0].h }
        : null
      : { w: shown.w, h: shown.h }
    : null
  const w = num(width, 63.5) || 63.5
  const h = cardPx ? heightFor(w, cardPx.w, cardPx.h) : 0
  const taken = useMemo(
    () =>
      new Set([
        ...project.sets.map((s) => s.name),
        ...project.sets.flatMap((s) => (s.data ? [s.data.name] : [])),
        ...project.unusedSheets,
        ...project.templates.map((x) => x.name)
      ]),
    [project]
  )
  const clean = name.trim()
  const nameError = !clean
    ? null
    : !isValidSheetName(clean)
      ? t('newSet.invalidName')
      : taken.has(clean)
        ? t('newSet.exists')
        : null
  const csv = project.file.dataFile.toLowerCase().endsWith('.csv')
  const count = mode === 'sheets' ? sources.length * cells.length : sources.length
  const can = !!clean && !nameError && sources.length > 0 && !!cardPx && h > 0 && !busy && !csv

  const add = async (): Promise<void> => {
    setError(null)
    try {
      const to = `images/${clean && isValidSheetName(clean) ? clean : 'prototype'}`
      const update = await window.api.addImages(to)
      if (!update) return
      onAssets(update)
      setFolder(to)
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  /** Le pagine di un PDF diventano immagini del progetto, in una cartella con il suo nome */
  const addPdf = async (file: File): Promise<void> => {
    setError(null)
    setPdfNote('')
    setReading({ done: 0, total: 0 })
    try {
      const pages = await pdfPages(new Uint8Array(await file.arrayBuffer()), (done, total) =>
        setReading({ done, total })
      )
      if (pages.length === 0) throw new Error(t('proto.pdfEmpty'))
      const base =
        file.name
          .replace(/\.pdf$/i, '')
          .replace(/[\\/:*?"<>|]/g, ' ')
          .trim() || 'pdf'
      // una cartella nuova a ogni lettura: le pagine di prima non si mescolano
      let to = `images/${base}`
      for (let n = 2; folders.some((f) => f.folder === to); n++) to = `images/${base} ${n}`
      const digits = String(pages.length).length
      onAssets(
        await window.api.writeAssetFiles(
          pages.map((page, i) => ({
            path: `${to}/page-${String(i + 1).padStart(Math.max(2, digits), '0')}.png`,
            data: page.data
          })),
          [],
          {}
        )
      )
      setFolder(to)
      // pagine piccole sono carte, e il PDF ne dice la misura vera; pagine grandi sono fogli
      const { w: pw } = pages[0]
      if (pw <= 130) {
        setMode('cards')
        setWidth(String(Math.round(pw * 10) / 10))
      } else setMode('sheets')
      if (!name.trim() && isValidSheetName(base)) setName(base)
      setPdfNote(
        t(pages.length >= MAX_PDF_PAGES ? 'proto.pdfCut' : 'proto.pdfDone', {
          n: pages.length,
          folder: to
        })
      )
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setReading(null)
    }
  }

  const create = async (): Promise<void> => {
    if (!can) return
    setBusy(true)
    setError(null)
    try {
      let cards = sources
      if (mode === 'sheets') {
        const files: { path: string; data: Uint8Array }[] = []
        for (const path of sources) {
          const bitmap = await bitmapOf(path)
          const pieces = await cutSheet(bitmap, grid, skipBlank)
          bitmap.close()
          const base = nameFromFile(path).replace(/\s+/g, '-') || 'sheet'
          pieces.forEach((data, i) =>
            files.push({
              path: `images/${clean}/${base}-${String(i + 1).padStart(2, '0')}.png`,
              data
            })
          )
        }
        if (files.length === 0) throw new Error(t('proto.noCards'))
        onAssets(await window.api.writeAssetFiles(files, [], {}))
        cards = files.map((f) => f.path)
      }
      const template = prototypeTemplate(clean, w, h, back?.replace(/\.[a-z0-9]+$/i, ''))
      onCreate(clean, template, prototypeSheet(clean, template, cards))
    } catch (e) {
      setError(messageFromError(e))
      setBusy(false)
    }
  }

  return (
    <Dialog title={t('proto.title')} onClose={onClose}>
      <div className="proto-dialog">
        <p className="muted proto-intro">{t('proto.intro')}</p>
        <div className="proto-body">
          <div className="proto-side">
            <label>
              {t('newComponent.name')}
              <input
                value={name}
                autoFocus
                data-proto="name"
                onChange={(e) => setName(e.target.value)}
              />
              {nameError && <span className="playtest-bad">{nameError}</span>}
            </label>
            <label>
              {t('proto.folder')}
              <select
                value={folder}
                data-proto="folder"
                onChange={(e) => setFolder(e.target.value)}
              >
                {folders.length === 0 && <option value="">{t('proto.noFolders')}</option>}
                {folders.map((f) => (
                  <option key={f.folder} value={f.folder}>
                    {t('proto.folderOption', { folder: f.folder, n: f.images.length })}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => void add()} title={t('proto.addHint')}>
              {t('proto.add')}
            </button>
            <button
              disabled={!!reading}
              data-proto="pdf"
              title={t('proto.pdfHint')}
              onClick={() => pdfInput.current?.click()}
            >
              {reading
                ? reading.total
                  ? t('proto.pdfReading', reading)
                  : t('proto.pdfOpening')
                : t('proto.pdf')}
            </button>
            <input
              ref={pdfInput}
              type="file"
              accept="application/pdf,.pdf"
              hidden
              data-proto="pdf-file"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void addPdf(file)
              }}
            />
            {pdfNote && (
              <span className="muted proto-pdf-note" data-proto="pdf-note">
                {pdfNote}
              </span>
            )}
            <label>
              {t('proto.each')}
              <select
                value={mode}
                data-proto="mode"
                onChange={(e) => setMode(e.target.value as 'cards' | 'sheets')}
              >
                <option value="cards">{t('proto.each.card')}</option>
                <option value="sheets">{t('proto.each.sheet')}</option>
              </select>
            </label>
            {mode === 'sheets' ? (
              <>
                <span className="proto-inline">
                  <label>
                    {t('proto.cols')}
                    <input
                      type="number"
                      min={1}
                      value={cols}
                      data-proto="cols"
                      onChange={(e) => setCols(e.target.value)}
                    />
                  </label>
                  <label>
                    {t('proto.rows')}
                    <input
                      type="number"
                      min={1}
                      value={rows}
                      data-proto="rows"
                      onChange={(e) => setRows(e.target.value)}
                    />
                  </label>
                </span>
                <label title={t('proto.sheetWHint')}>
                  {t('proto.sheetW')}
                  <input
                    type="number"
                    min={10}
                    step={0.5}
                    value={sheetW}
                    placeholder={first ? String(sheetWidthAt300(first.w)) : ''}
                    data-proto="sheetW"
                    onChange={(e) => setSheetW(e.target.value)}
                  />
                </label>
                <span className="proto-label" title={t('proto.marginsHint')}>
                  {t('proto.margins')}
                </span>
                <span className="proto-inline proto-edges">
                  {(['top', 'right', 'bottom', 'left'] as const).map((edge) => (
                    <label key={edge}>
                      {t(`proto.edge.${edge}`)}
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={edges[edge]}
                        data-proto={`margin-${edge}`}
                        onChange={(e) => setEdges((m) => ({ ...m, [edge]: e.target.value }))}
                      />
                    </label>
                  ))}
                </span>
                <span className="proto-label" title={t('proto.gapsHint')}>
                  {t('proto.gaps')}
                </span>
                <span className="proto-inline">
                  <label>
                    {t('proto.gapX')}
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={gapX}
                      data-proto="gapX"
                      onChange={(e) => setGapX(e.target.value)}
                    />
                  </label>
                  <label>
                    {t('proto.gapY')}
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={gapY}
                      data-proto="gapY"
                      onChange={(e) => setGapY(e.target.value)}
                    />
                  </label>
                </span>
                <label className="proto-check">
                  <input
                    type="checkbox"
                    checked={skipBlank}
                    onChange={(e) => setSkipBlank(e.target.checked)}
                  />
                  {t('proto.skipBlank')}
                </label>
              </>
            ) : (
              <label className="proto-check" title={t('proto.lastIsBackHint')}>
                <input
                  type="checkbox"
                  checked={lastIsBack}
                  data-proto="back"
                  onChange={(e) => setLastIsBack(e.target.checked)}
                />
                {t('proto.lastIsBack')}
              </label>
            )}
            <label title={t('proto.widthHint')}>
              {t('proto.width')}
              <input
                type="number"
                min={5}
                step={0.5}
                value={width}
                data-proto="width"
                onChange={(e) => setWidth(e.target.value)}
              />
            </label>
          </div>
          <div className="proto-main">
            {shown ? (
              <div className="proto-zoom-bar">
                <button
                  type="button"
                  title={t('proto.zoom.out')}
                  data-proto="zoom-out"
                  disabled={zoom <= 1}
                  onClick={() => setZoom((z) => Math.max(1, z / 1.5))}
                >
                  −
                </button>
                <button type="button" data-proto="zoom-fit" onClick={() => setZoom(1)}>
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  title={t('proto.zoom.in')}
                  data-proto="zoom-in"
                  disabled={zoom >= 8}
                  onClick={() => setZoom((z) => Math.min(8, z * 1.5))}
                >
                  +
                </button>
              </div>
            ) : null}
            {shown ? (
              <div
                className="proto-scroll"
                data-proto="scroll"
                onWheel={(e) => {
                  // con ⌘ o Ctrl la rotella ingrandisce, come nelle altre anteprime
                  if (!e.ctrlKey && !e.metaKey) return
                  setZoom((z) => Math.min(8, Math.max(1, z * (e.deltaY < 0 ? 1.2 : 1 / 1.2))))
                }}
              >
                <div
                  className="proto-preview"
                  style={{
                    aspectRatio: `${shown.w} / ${shown.h}`,
                    height: `${zoom * 100}%`
                  }}
                >
                  <img src={shown.url} alt="" draggable={false} />
                  {cells.map((r, i) => (
                    <span
                      key={i}
                      className="proto-cell"
                      style={{
                        left: `${(r.x / shown.w) * 100}%`,
                        top: `${(r.y / shown.h) * 100}%`,
                        width: `${(r.w / shown.w) * 100}%`,
                        height: `${(r.h / shown.h) * 100}%`
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="muted">{sources.length ? t('proto.loading') : t('proto.empty')}</p>
            )}
            {cardPx && (
              <p className="proto-summary" data-proto="summary">
                {mode === 'sheets'
                  ? t('proto.summarySheets', { n: count, w, h })
                  : t('proto.summary', { n: count, w, h })}
                {back ? ' · ' + t('proto.withBack') : ''}
              </p>
            )}
          </div>
        </div>
        {csv && <p className="playtest-bad">{t('save.csvOneSheet')}</p>}
        {error && <p className="playtest-bad">✗ {t(error)}</p>}
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          <button
            className="primary"
            data-proto="create"
            disabled={!can}
            onClick={() => void create()}
          >
            {t('proto.create')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
