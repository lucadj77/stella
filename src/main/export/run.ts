import { playtestDieMemo, playtestMemo } from '../../shared/playtest'
import { DIE_ROWS, dieOf, isCubeDie } from '../../shared/model/dice'
import { dieColliderObj, dieObj, dieRotations, dieSolid } from '../../shared/model/solids'
import { mkdir, readdir, rm, writeFile } from 'fs/promises'
import { dirname, join, resolve } from 'path'
import {
  stellaTtsFolder,
  ttsImageUrl,
  pageSize,
  safeName,
  uniqueNames,
  ttsExtras,
  ttsSavedObject,
  ttsSavedPieces,
  ttsSavedDice,
  ttsRotations,
  TTS_UNITS_PER_MM,
  ttsTileType,
  type ExportCard,
  type ExportContext,
  type ExportJob,
  type ExportProgress,
  type ExportResult,
  MAX_OPEN_FILES,
  type ExportSet,
  type ImageOptions,
  type PdfOptions,
  type Scene,
  type TtsDeckCard,
  type TtsOptions,
  type TtsTableMode,
  type TableUpdateResult,
  type TtsPiece,
  isTokenLike,
  type TtsPieceKind,
  type TtsDie,
  type TtsSheet,
  type CutOptions
} from '../../shared/export'
import { cutDxf, cutSvg, planCut, pngWithDpi, sheetFiles } from '../../shared/cutPlan'
import {
  cardPage,
  imageExtension,
  planImages,
  planPdf,
  piecePage,
  diePage,
  planTts,
  sheetPage,
  type TtsChunk,
  type TtsPiecePlan,
  type TtsSetPlan
} from '../../shared/exportPlan'
import { plainText } from '../../shared/model/markup'
import { substituteFields } from '../../shared/model/bind'
import { palette, resolveColor } from '../../shared/model/variables'
import { msg, type Message } from '../../shared/messages'
import { duplexTestPages, type DuplexTestText } from '../../shared/duplexTest'
import type { Side, Template } from '../../shared/model/template'
import { isLanguageCode } from '../../shared/model/language'
import { pdfHasFades } from '../../shared/pdfFades'

// Esegue un'esportazione: prepara le scene, le fa disegnare alla finestra nascosta e scrive i file.
// La finestra arriva da chi chiama (window.ts nell'app, un iframe nella versione web), così questo
// file non dipende da Electron.

/** 96 pixel CSS per pollice: le pagine del PDF si misurano così */
const PDF_SCALE = 96 / 25.4

/** Immagine catturata, come NativeImage di Electron */
export interface CapturedImage {
  toPNG(): Buffer
  toJPEG(quality: number): Buffer
}

/** Ciò che disegna le scene: la finestra nascosta di Electron o, nel browser, un iframe */
export interface RenderWindow {
  /** Disegna la scena e aspetta che immagini, font e adattamenti del testo siano finiti */
  show(scene: Scene, width: number, height: number): Promise<void>
  capture(width: number, height: number): Promise<CapturedImage>
  toWebp(png: Buffer, quality: number): Promise<Buffer>
  toSvg(background: string | null, flattenFades?: boolean): Promise<Buffer>
  /** PDF delle pagine; null se le pagine sono andate alla stampa del browser e non c'è un file */
  printToPdf(): Promise<Buffer | null>
  close(): void
}

export interface RunEnv {
  openWindow(context: ExportContext): Promise<RenderWindow>
  /** Conversione del PDF in CMYK; null se non riesce, assente dove non si può fare */
  toCmyk?(pdf: Buffer): Promise<Buffer | null>
  /**
   * Versione web: il percorso vero di un file sul computer (il browser ne conosce uno virtuale),
   * per gli indirizzi delle immagini di Tabletop Simulator, e il sistema a cui appartiene
   */
  realPath?(file: string): { path: string; platform: string }
  projectFolder: string
  platform: string
  home: string
  documents: string
  context: ExportContext
  onProgress(p: ExportProgress): void
  isCancelled(): boolean
  /**
   * Caricamento su Steam Cloud attraverso Tabletop Simulator 2 (solo nell'app per computer):
   * check prima di disegnare, per non esportare a metà; upload dopo, sui JSON scritti
   */
  ttsCloud?: TtsCloudEnv
}

export interface TtsCloudEnv {
  /** Lancia un MessageError se il gioco non è raggiungibile */
  check(): Promise<void>
  upload(o: {
    project: string
    jsonFiles: string[]
    replace: boolean
    /** Il tavolo aperto dopo il caricamento */
    table: TtsTableMode
    /** I set esportati e se solo in parte: per dire quali pezzi del tavolo non ci sono più */
    sets: string[]
    partial: boolean
    /** Nome del mazzetto delle carte nuove */
    newCards: string
    onTotal(n: number): void
    onStep(): void
  }): Promise<{
    uploaded: number
    reused: number
    deleted: number
    added?: number
    table?: TableUpdateResult
    warnings: Message[]
  }>
}

interface Ctx {
  env: RunEnv
  win: RenderWindow
  result: ExportResult
  progress: ExportProgress
  /** Sottocartella della lingua delle carte, se non è la principale */
  language?: string
  /** JSON degli oggetti TTS scritti, per il caricamento su Steam Cloud */
  ttsJson?: string[]
}

export async function runExport(job: ExportJob, env: RunEnv): Promise<ExportResult> {
  const result: ExportResult = { files: 0, folders: [], warnings: [], cancelled: false }
  const sets = job.sets.filter((s) => s.cards.length)
  if (!sets.length && !(job.kind === 'pdf' && job.duplexTest)) return result
  const win = await env.openWindow(env.context)
  const ctx: Ctx = {
    env,
    win,
    result,
    progress: { done: 0, total: 0 },
    // il codice diventa il nome di una cartella: solo un codice valido
    ...(job.language && isLanguageCode(job.language) ? { language: job.language } : {})
  }
  try {
    if (job.kind === 'images') await exportImages(ctx, job.options, sets)
    else if (job.kind === 'pdf' && job.duplexTest)
      await exportDuplexTest(ctx, job.options, job.duplexTest)
    else if (job.kind === 'pdf') await exportPdf(ctx, job.options, sets, job.project)
    else if (job.kind === 'cut')
      await exportCut(ctx, job.options, sets, job.project, job.instructions, job.locale)
    else await exportTts(ctx, job.options, sets, job.project, job)
  } catch (e) {
    if (!(e instanceof Cancelled)) throw e
    result.cancelled = true
  } finally {
    win.close()
  }
  return result
}

export class Cancelled extends Error {}

function step(ctx: Ctx): void {
  if (ctx.env.isCancelled()) throw new Cancelled()
  ctx.progress.done += 1
  ctx.env.onProgress({ ...ctx.progress })
}

function outputFolder(ctx: Ctx, folder: string): string {
  const base = folder.trim() ? resolve(folder) : join(ctx.env.projectFolder, 'export')
  const out = ctx.language ? join(base, ctx.language) : base
  if (!ctx.result.folders.includes(out)) ctx.result.folders.push(out)
  return out
}

async function writeTtsJson(ctx: Ctx, file: string, object: unknown): Promise<void> {
  await write(ctx, file, JSON.stringify(object, null, 2) + '\n')
  ctx.ttsJson?.push(file)
}

async function write(ctx: Ctx, file: string, data: Buffer | string): Promise<void> {
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, data)
  ctx.result.files += 1
  const paths = (ctx.result.paths ??= [])
  if (paths.length <= MAX_OPEN_FILES) paths.push(file)
}

/** Una carta da sola, in pixel interi */
async function renderCard(
  ctx: Ctx,
  t: Template,
  side: Side,
  scale: number,
  opts: { bleed: boolean; mode: 'trim' | 'cut'; background: string | null }
): Promise<CapturedImage> {
  const page = cardPage(t, side, opts.bleed, opts.mode)
  const w = Math.round(page.width * scale)
  const h = Math.round(page.height * scale)
  // pixel interi: la scala si corregge di poco perché la carta riempia tutta l'immagine
  const scene: Scene = {
    pages: [page],
    scale: w / page.width,
    background: opts.background,
    lineColor: '#000',
    lineWidth: 0,
    linesOver: false
  }
  await ctx.win.show(scene, w, h)
  return ctx.win.capture(w, h)
}

// ——— Immagini ———

async function exportImages(ctx: Ctx, o: ImageOptions, sets: ExportSet[]): Promise<void> {
  const folder = outputFolder(ctx, o.folder)
  const ext = imageExtension(o)
  const files = planImages(o, sets)
  ctx.progress.total = files.length
  const scale = o.dpi / 25.4
  const transparent = o.transparent && o.format !== 'jpg'
  const render = (f: (typeof files)[number]): Promise<CapturedImage> =>
    renderCard(ctx, f.card.template, f.side, scale, {
      bleed: o.bleed,
      mode: 'trim',
      background: transparent ? null : '#FFFFFF'
    })
  // PNG e JPEG: mentre il processo principale codifica una carta, la finestra nascosta disegna già
  // la successiva e aspetta che sia ferma. Il WebP no: lo codifica la stessa finestra
  const ahead = ext === 'png' || ext === 'jpg'
  let next: Promise<CapturedImage> | null = null
  try {
    for (let i = 0; i < files.length; i++) {
      const f = files[i]
      if (f.names.length && ext === 'svg') {
        const page = cardPage(f.card.template, f.side, o.bleed, 'trim')
        await ctx.win.show(
          {
            pages: [page],
            scale,
            background: null,
            lineColor: '#000',
            lineWidth: 0,
            linesOver: false
          },
          page.width * scale,
          page.height * scale
        )
        const data = await ctx.win.toSvg(o.transparent ? null : '#FFFFFF', o.flattenFades)
        for (const name of f.names) await write(ctx, join(folder, `${name}.svg`), data)
      } else if (f.names.length) {
        const img = await (next ?? render(f))
        next = null
        if (ahead) {
          const following = files.slice(i + 1).find((g) => g.names.length)
          if (following) next = render(following)
        }
        const data =
          ext === 'jpg'
            ? img.toJPEG(clampQuality(o.quality))
            : ext === 'webp'
              ? await ctx.win.toWebp(img.toPNG(), clampQuality(o.quality))
              : img.toPNG()
        // le copie sono la stessa immagine: si disegna una volta sola
        for (const name of f.names) await write(ctx, join(folder, `${name}.${ext}`), data)
      }
      step(ctx)
    }
  } finally {
    // annullata o fallita a metà: la carta già chiesta non lascia un errore non gestito
    next?.catch(() => undefined)
  }
}

function clampQuality(q: number): number {
  return Math.max(1, Math.min(100, Math.round(q) || 92))
}

// ——— PDF ———

async function exportPdf(
  ctx: Ctx,
  o: PdfOptions,
  sets: ExportSet[],
  project: string
): Promise<void> {
  const folder = outputFolder(ctx, o.folder)
  const page = pageSize(o)
  const { docs, overflow, notes } = planPdf(o, sets, project)
  let cmykWarned = false
  // Anteprima del Mac non disegna le dissolvenze: lo si dice una volta sola
  let fadesWarned = false
  let printed = false
  for (const set of overflow) ctx.result.warnings.push(msg('export.gridOverflow', { set }))
  ctx.result.warnings.push(...notes)
  ctx.progress.total = docs.length
  for (const doc of docs) {
    const scene: Scene = {
      pages: doc.pages,
      scale: PDF_SCALE,
      background: '#FFFFFF',
      lineColor: o.markColor,
      lineWidth: o.markWidth,
      linesOver: o.marksOver,
      ink: o.ink
    }
    await ctx.win.show(scene, page.width * PDF_SCALE, page.height * PDF_SCALE)
    let pdf = await ctx.win.printToPdf()
    if (!pdf) {
      printed = true
      step(ctx)
      continue
    }
    if (o.cmyk) {
      const converted = ctx.env.toCmyk ? await ctx.env.toCmyk(pdf) : null
      if (converted) pdf = converted
      else if (!cmykWarned) {
        ctx.result.warnings.push(msg('export.cmykUnavailable'))
        cmykWarned = true
      }
    }
    if (process.platform === 'darwin' && !fadesWarned && pdfHasFades(pdf)) {
      ctx.result.warnings.push(msg('export.previewFades'))
      fadesWarned = true
    }
    await write(ctx, join(folder, `${doc.name}.pdf`), pdf)
    step(ctx)
  }
  if (printed) ctx.result.warnings.push(msg('export.printed'))
}

// ——— Plotter da taglio ———

/**
 * Un PNG per foglio, trasparente fuori dai componenti, più i tracciati di taglio e di piega con
 * lo stesso riquadro e le istruzioni, in una cartella sola
 */
/** I file di un foglio per il plotter: «sheet-01 (18 x 26.4 cm).png», « cut.svg», « folds.svg»… */
const OLD_SHEET = /^sheet-\d+ \([^)]* cm\)( cut| folds)?\.(png|svg|dxf)$/

async function exportCut(
  ctx: Ctx,
  o: CutOptions,
  sets: ExportSet[],
  project: string,
  instructions: string | undefined,
  locale: string | undefined
): Promise<void> {
  const plan = planCut(o, sets, project, locale)
  const folder = join(outputFolder(ctx, o.folder), plan.folder)
  for (const set of plan.overflow) ctx.result.warnings.push(msg('export.cutOverflow', { set }))
  ctx.result.warnings.push(...plan.notes)
  ctx.progress.total = plan.sheets.length
  // i fogli di un'esportazione precedente hanno altri nomi (le misure): si tolgono, così nella
  // cartella restano solo quelli da caricare
  const old = await readdir(folder).catch(() => [] as string[])
  for (const f of old.filter((n) => OLD_SHEET.test(n)))
    await rm(join(folder, f), { force: true }).catch(() => undefined)
  const dpi = Math.max(72, Math.min(1200, o.dpi || 300))
  for (const sheet of plan.sheets) {
    const w = Math.max(1, Math.round((sheet.width * dpi) / 25.4))
    const h = Math.max(1, Math.round((sheet.height * dpi) / 25.4))
    const scene: Scene = {
      pages: [sheet.page],
      // pixel interi: la scala si corregge di poco perché il foglio riempia l'immagine
      scale: w / sheet.width,
      background: null,
      lineColor: '#000',
      lineWidth: 0,
      linesOver: false
    }
    await ctx.win.show(scene, w, h)
    const png = (await ctx.win.capture(w, h)).toPNG()
    await write(ctx, join(folder, `${sheet.name}.png`), Buffer.from(pngWithDpi(png, dpi)))
    for (const f of sheetFiles(o, sheet))
      await write(
        ctx,
        join(folder, f.name),
        f.kind === 'dxf' ? cutDxf(sheet) : cutSvg(sheet, f.kind)
      )
    step(ctx)
  }
  if (instructions && plan.sheets.length)
    await write(ctx, join(folder, 'instructions.txt'), instructions)
}

/** La pagina di prova del fronte-retro, nella cartella dei PDF */
async function exportDuplexTest(ctx: Ctx, o: PdfOptions, text: DuplexTestText): Promise<void> {
  const page = pageSize(o)
  ctx.progress.total = 1
  await ctx.win.show(
    {
      pages: duplexTestPages(o, text),
      scale: PDF_SCALE,
      background: '#FFFFFF',
      lineColor: '#000000',
      lineWidth: 0.12,
      linesOver: true
    },
    page.width * PDF_SCALE,
    page.height * PDF_SCALE
  )
  const pdf = await ctx.win.printToPdf()
  if (pdf) await write(ctx, join(outputFolder(ctx, o.folder), 'duplex-test.pdf'), pdf)
  else ctx.result.warnings.push(msg('export.printed'))
  step(ctx)
}

// ——— Tabletop Simulator ———

interface RenderedSheet {
  face: Buffer
  back: Buffer
  cols: number
  rows: number
  uniqueBack: boolean
}

async function exportTts(
  ctx: Ctx,
  o: TtsOptions,
  sets: ExportSet[],
  project: string,
  job: { partial?: boolean; newCards?: string }
): Promise<void> {
  const cloud = o.cloud ? ctx.env.ttsCloud : undefined
  // prima di disegnare: se il gioco non risponde, niente esportazione a metà
  if (cloud) await cloud.check()
  ctx.ttsJson = []
  await exportTtsFiles(ctx, o, sets, project)
  if (!cloud || !ctx.ttsJson.length) return
  const r = await cloud.upload({
    project,
    jsonFiles: ctx.ttsJson,
    replace: o.cloudReplace !== false,
    table: o.cloudTable ?? 'saved',
    sets: sets.map((s) => s.name),
    partial: !!job.partial,
    newCards: job.newCards || `${project || 'Stella'} +`,
    onTotal: (n) => {
      ctx.progress.total += n
      ctx.env.onProgress({ ...ctx.progress })
    },
    onStep: () => step(ctx)
  })
  ctx.result.cloud = {
    uploaded: r.uploaded,
    reused: r.reused,
    deleted: r.deleted,
    ...(r.added !== undefined ? { added: r.added } : {}),
    ...(r.table ? { table: r.table } : {})
  }
  ctx.result.warnings.push(...r.warnings)
}

async function exportTtsFiles(
  ctx: Ctx,
  o: TtsOptions,
  sets: ExportSet[],
  project: string
): Promise<void> {
  const env = ctx.env
  const targets: string[] = []
  const lang = ctx.language ? [ctx.language] : []
  if (o.destination !== 'tts') targets.push(join(env.projectFolder, 'export', ...lang, 'tts'))
  if (o.destination !== 'project') {
    const root = o.ttsFolder.trim() || stellaTtsFolder(env.platform, env.home, env.documents)
    targets.push(join(root, safeName(project || 'Stella'), ...lang))
  }
  for (const t of targets) if (!ctx.result.folders.includes(t)) ctx.result.folders.push(t)

  const plans = planTts(o, sets)
  ctx.progress.total = plans.reduce(
    (n, p) =>
      n +
      p.chunks.length * 2 +
      p.pieces.length * (p.object.type === 'token' || p.object.type === 'standee' ? 1 : 2) +
      p.dice.length +
      1,
    0
  )

  // set con nomi che differiscono solo per caratteri non ammessi (a/b e a_b) non si sovrascrivono
  const stems = uniqueNames(plans.map((p) => safeName(p.set.name)))
  for (const [index, plan] of plans.entries()) {
    if (plan.pieces.length) {
      await exportPieces(ctx, o, plan, stems[index], targets, project)
      continue
    }
    if (plan.dice.length) {
      await exportDice(ctx, o, plan, stems[index], targets, project)
      continue
    }
    const { set, chunks, uniqueBack: unique } = plan
    if (!chunks.length) continue
    const t0 = chunks[0].cards[0].template

    const sheets: RenderedSheet[] = []
    let singleBack: Buffer | null = null
    for (const chunk of chunks) {
      const face = await renderSheet(ctx, chunk, 'front')
      step(ctx)
      let back: Buffer
      if (unique) back = await renderSheet(ctx, chunk, 'back')
      else {
        singleBack ??= (
          await renderCard(ctx, t0, 'back', chunk.scale, {
            bleed: false,
            mode: 'cut',
            background: '#FFFFFF'
          })
        ).toPNG()
        back = singleBack
      }
      step(ctx)
      sheets.push({ face, back, cols: chunk.cols, rows: chunk.rows, uniqueBack: unique })
    }
    const thumb = (
      await renderCard(ctx, t0, 'front', 256 / t0.width, {
        bleed: false,
        mode: 'trim',
        background: null
      })
    ).toPNG()
    step(ctx)

    const deck: TtsDeckCard[] = []
    chunks.forEach((chunk, sheet) =>
      chunk.cards.forEach((card, slot) => {
        for (let i = 0; i < chunk.counts[slot]; i++)
          deck.push({
            sheet,
            slot,
            nickname: fieldText(card, o.nickname),
            description: fieldText(card, o.description),
            memo: playtestMemo(project, set.name, card.n),
            extras: ttsExtras(card.template, setTags(plan.object.tags, card), env.context)
          })
      })
    )

    const stem = stems[index]
    for (const target of targets) {
      const ttsSheets: TtsSheet[] = []
      for (let i = 0; i < sheets.length; i++) {
        const s = sheets[i]
        const faceFile = join(target, 'images', `${stem}_faces_${i + 1}.png`)
        await write(ctx, faceFile, s.face)
        let backFile: string
        if (s.uniqueBack) {
          backFile = join(target, 'images', `${stem}_backs_${i + 1}.png`)
          await write(ctx, backFile, s.back)
        } else {
          backFile = join(target, 'images', `${stem}_back.png`)
          if (i === 0) await write(ctx, backFile, s.back)
        }
        ttsSheets.push({
          faceUrl: imageUrl(env, faceFile),
          backUrl: imageUrl(env, backFile),
          cols: s.cols,
          rows: s.rows,
          uniqueBack: s.uniqueBack
        })
      }
      const object = ttsSavedObject(set.name, ttsSheets, deck, t0.width, t0.height)
      await writeTtsJson(ctx, join(target, `${stem}.json`), object)
      // miniatura mostrata da Tabletop Simulator tra gli oggetti salvati
      await write(ctx, join(target, `${stem}.png`), thumb)
    }
  }
}

/** Segnalini o tessere di un set: un'immagine per lato di ogni carta, un sacchetto con le copie */
async function exportPieces(
  ctx: Ctx,
  o: TtsOptions,
  plan: TtsSetPlan,
  stem: string,
  targets: string[],
  project: string
): Promise<void> {
  const kind = plan.object.type as TtsPieceKind
  const images: { face: Buffer; back: Buffer | null }[] = []
  for (const p of plan.pieces) {
    const face = await renderPiece(ctx, p, 'front', kind)
    step(ctx)
    let back: Buffer | null = null
    if (!isTokenLike(kind)) {
      back = await renderPiece(ctx, p, 'back', kind)
      step(ctx)
    }
    images.push({ face, back })
  }
  const t0 = plan.pieces[0].card.template
  const thumb = (
    await renderCard(ctx, t0, 'front', 256 / Math.max(t0.width, t0.height), {
      bleed: false,
      mode: 'trim',
      background: null
    })
  ).toPNG()
  step(ctx)

  const env = ctx.env
  // numeri con gli zeri davanti: i file restano in ordine anche nelle cartelle
  const digits = String(plan.pieces.length).length
  for (const target of targets) {
    const pieces: TtsPiece[] = []
    for (const [i, p] of plan.pieces.entries()) {
      const n = String(i + 1).padStart(digits, '0')
      const faceFile = join(target, 'images', `${stem}_${n}.png`)
      await write(ctx, faceFile, images[i].face)
      let backUrl = ''
      if (images[i].back) {
        const backFile = join(target, 'images', `${stem}_${n}_back.png`)
        await write(ctx, backFile, images[i].back as Buffer)
        backUrl = imageUrl(env, backFile)
      }
      pieces.push({
        faceUrl: imageUrl(env, faceFile),
        backUrl,
        nickname: fieldText(p.card, o.nickname),
        description: fieldText(p.card, o.description),
        memo: playtestMemo(project, plan.set.name, p.card.n),
        count: p.count,
        extras: ttsExtras(p.card.template, setTags(plan.object.tags, p.card), env.context),
        card: { w: p.card.template.width, h: p.card.template.height }
      })
    }
    // il colore del bordo può essere un colore del progetto, scritto per nome
    const edgeColor = resolveColor(plan.object.edgeColor, palette(env.context.variables))
    const settings = { ...plan.object, edgeColor }
    const size = piecePage(t0, 'front', kind)
    const object = ttsSavedPieces(plan.set.name, kind, settings, ttsTileType(t0), pieces, {
      w: size.width,
      h: size.height
    })
    await writeTtsJson(ctx, join(target, `${stem}.json`), object)
    await write(ctx, join(target, `${stem}.png`), thumb)
  }
}

/**
 * Dadi di un set: per ogni dado il foglio delle sei facce; il modello del cubo è uno per set,
 * perché tutte le carte del set hanno la stessa misura
 */
async function exportDice(
  ctx: Ctx,
  o: TtsOptions,
  plan: TtsSetPlan,
  stem: string,
  targets: string[],
  project: string
): Promise<void> {
  const images: Buffer[] = []
  for (const die of plan.dice) {
    const page = diePage(die)
    const w = Math.round(page.width * die.scale)
    const h = Math.round(page.height * die.scale)
    const scene: Scene = {
      pages: [page],
      scale: w / page.width,
      background: '#FFFFFF',
      lineColor: '#000',
      lineWidth: 0,
      linesOver: false
    }
    await ctx.win.show(scene, w, h)
    images.push((await ctx.win.capture(w, h)).toPNG())
    step(ctx)
  }
  if (plan.dice.some((d) => d.padded))
    ctx.result.warnings.push(
      msg('export.ttsDicePadded', {
        set: plan.set.name,
        n: DIE_ROWS[dieOf(plan.dice[0].cards[0].template) ?? 'd6']
      })
    )
  const t0 = plan.dice[0].cards[0].template
  const thumb = (
    await renderCard(ctx, t0, 'front', 256 / Math.max(t0.width, t0.height), {
      bleed: false,
      mode: 'trim',
      background: null
    })
  ).toPNG()
  step(ctx)

  const env = ctx.env
  const digits = String(plan.dice.length).length
  // il solido del dado, con gli spigoli arrotondati; la moneta è spessa quanto l'oggetto
  const die = dieOf(t0) ?? 'd6'
  const mesh = dieObj(
    die,
    { width: t0.width * TTS_UNITS_PER_MM, height: t0.height * TTS_UNITS_PER_MM },
    { thickness: plan.object.thickness * TTS_UNITS_PER_MM }
  )
  const collider = dieColliderObj(
    die,
    { width: t0.width * TTS_UNITS_PER_MM, height: t0.height * TTS_UNITS_PER_MM },
    plan.object.thickness * TTS_UNITS_PER_MM
  )
  const rotations = isCubeDie(die) ? null : dieRotations(die, dieSolid(die, t0))
  for (const target of targets) {
    const meshFile = join(target, 'models', `${stem}_${die}.obj`)
    await write(ctx, meshFile, Buffer.from(mesh))
    // per gli urti un solido a spigoli vivi: il modello arrotondato ha troppi triangoli
    const colliderFile = join(target, 'models', `${stem}_${die}_collider.obj`)
    await write(ctx, colliderFile, Buffer.from(collider))
    const dice: TtsDie[] = []
    for (const [i, die] of plan.dice.entries()) {
      const n = String(i + 1).padStart(digits, '0')
      const file = join(target, 'images', `${stem}_die_${n}.png`)
      await write(ctx, file, images[i])
      const first = die.cards[0]
      const values = plan.dice[i].cards.map((c, k) => fieldText(c, o.nickname) || String(k + 1))
      dice.push({
        imageUrl: imageUrl(env, file),
        values,
        ...(rotations ? { rotations: ttsRotations(values, rotations) } : {}),
        nickname: plan.dice.length === 1 ? plan.set.name : `${plan.set.name} ${i + 1}`,
        description: fieldText(first, o.description),
        count: die.count,
        memo: playtestDieMemo(project, plan.set.name, i + 1)
      })
    }
    const object = ttsSavedDice(
      plan.set.name,
      dice,
      imageUrl(env, meshFile),
      die === 'd2' ? 3 : 2,
      imageUrl(env, colliderFile)
    )
    await writeTtsJson(ctx, join(target, `${stem}.json`), object)
    await write(ctx, join(target, `${stem}.png`), thumb)
  }
}

async function renderPiece(
  ctx: Ctx,
  p: TtsPiecePlan,
  side: Side,
  kind: TtsPieceKind
): Promise<Buffer> {
  const page = piecePage(p.card.template, side, kind)
  const w = Math.round(page.width * p.scale)
  const h = Math.round(page.height * p.scale)
  const scene: Scene = {
    pages: [page],
    scale: w / page.width,
    // le tessere hanno il fondo bianco; i segnalini trasparente, perché TTS li ritaglia lì
    background: isTokenLike(kind) ? null : '#FFFFFF',
    lineColor: '#000',
    lineWidth: 0,
    linesOver: false
  }
  await ctx.win.show(scene, w, h)
  return (await ctx.win.capture(w, h)).toPNG()
}

/** Indirizzo di un'immagine scritta per Tabletop Simulator, come lo legge TTS */
function imageUrl(env: RunEnv, file: string): string {
  const real = env.realPath?.(file) ?? { path: file, platform: env.platform }
  return ttsImageUrl(real.path, real.platform)
}

/** Tag TTS scelti per il set, con i {campi} della carta; assenti: quelli del template */
function setTags(tags: string | undefined, card: ExportCard): string | undefined {
  return tags === undefined ? undefined : substituteFields(tags, card.fields)
}

function fieldText(card: ExportCard, field: string): string {
  if (!field) return ''
  return plainText(card.fields[field] ?? '').trim()
}

/** Foglio di carte a griglia, in pixel interi */
async function renderSheet(ctx: Ctx, chunk: TtsChunk, side: Side): Promise<Buffer> {
  const page = sheetPage(chunk, side)
  const scene: Scene = {
    pages: [page],
    scale: chunk.scale,
    background: '#FFFFFF',
    lineColor: '#000',
    lineWidth: 0,
    linesOver: false
  }
  const w = Math.round(page.width * chunk.scale)
  const h = Math.round(page.height * chunk.scale)
  await ctx.win.show(scene, w, h)
  return (await ctx.win.capture(w, h)).toPNG()
}
