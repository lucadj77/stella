// I passi del giro guidato e il suo stato, separati dal componente

export interface TourStep {
  /** Selettori CSS: vale il primo che trova un elemento visibile */
  target: string[]
  /** Chiave dei testi: `${key}.title` e `${key}.text` */
  key: string
}

/** Lo stato del giro, in localStorage: mai chiesto, rifiutato, da fare sul progetto, fatto */
export type TourState = 'ask' | 'off' | 'project' | 'done'
const TOUR_KEY = 'tour'

export function loadTourState(): TourState {
  try {
    const v = localStorage.getItem(TOUR_KEY)
    return v === 'off' || v === 'project' || v === 'done' ? v : 'ask'
  } catch {
    return 'off'
  }
}

export function saveTourState(s: TourState): void {
  try {
    localStorage.setItem(TOUR_KEY, s)
  } catch {
    // senza memoria locale il giro si richiede alla prossima apertura
  }
}

/** Il giro della schermata d'ingresso, al primo avvio */
export const WELCOME_TOUR: TourStep[] = [
  { target: ['.welcome-choice.main', '.start-actions .primary'], key: 'tour.start.new' },
  { target: ['.welcome-choice:not(.main)'], key: 'tour.start.example' },
  { target: ['.recent-list:not(:empty)'], key: 'tour.start.recent' },
  { target: ['.welcome-links', '.start-learn'], key: 'tour.start.learn' },
  { target: ['.start-footer'], key: 'tour.start.footer' },
  { target: ['.settings-button'], key: 'tour.settings' }
]

/** Il giro della schermata del progetto, la prima volta che se ne apre uno */
export const PROJECT_TOUR: TourStep[] = [
  { target: ['.toolbar .project-name'], key: 'tour.project.name' },
  { target: ['.tour-areas'], key: 'tour.project.areas' },
  { target: ['.sidebar:not(.compact)', '.sidebar'], key: 'tour.project.sidebar' },
  { target: ['.set-header'], key: 'tour.project.set' },
  { target: ['.set-actions:not(.set-view-row)'], key: 'tour.project.setActions' },
  { target: ['.set-view-row'], key: 'tour.project.filters' },
  { target: ['.preview'], key: 'tour.project.preview' },
  { target: ['.tour-save'], key: 'tour.project.save' },
  { target: ['.tour-export'], key: 'tour.project.export' },
  { target: ['.tour-playtest'], key: 'tour.project.playtest' },
  { target: ['.tour-search'], key: 'tour.project.search' },
  { target: ['.tour-project'], key: 'tour.project.menu' },
  { target: ['.tour-help'], key: 'tour.project.help' },
  { target: ['.settings-button'], key: 'tour.settings' }
]

/** Le sezioni con un giro breve, mostrato la prima volta che ci si entra */
export type TourSection = 'template' | 'document' | 'note' | 'table' | 'prepare'

/**
 * Le sezioni nell'ordine in cui si cercano: la prima il cui elemento è sullo schermo vince
 * (Prepara il tavolo sta dentro il tavolo, il tavolo sopra il resto)
 */
export const SECTION_TOURS: { id: TourSection; when: string; steps: TourStep[] }[] = [
  {
    id: 'prepare',
    when: '.table-edit-panel',
    steps: [
      { target: ['.table-edit-bar'], key: 'tour.prepare.bar' },
      { target: ['.table-edit-groups'], key: 'tour.prepare.groups' },
      { target: ['.table-edit-tabs'], key: 'tour.prepare.tabs' },
      { target: ['.table-stage'], key: 'tour.prepare.stage' }
    ]
  },
  {
    id: 'table',
    when: '.table-view',
    steps: [
      { target: ['.table-bar'], key: 'tour.table.bar' },
      { target: ['.table-bar-turn'], key: 'tour.table.turn' },
      { target: ['.table-stage'], key: 'tour.table.stage' },
      { target: ['.table-view-box'], key: 'tour.table.view' },
      { target: ['.table-hand'], key: 'tour.table.hand' },
      { target: ['.table-side-tabs'], key: 'tour.table.side' }
    ]
  },
  {
    id: 'note',
    when: '.note-panel',
    steps: [
      { target: ['.note-panel-head'], key: 'tour.note.head' },
      { target: ['.note-text'], key: 'tour.note.text' }
    ]
  },
  {
    id: 'template',
    when: '.editor-body',
    steps: [
      { target: ['.editor-toolbar .tool-group'], key: 'tour.template.tools' },
      { target: ['aside.layers'], key: 'tour.template.layers' },
      { target: ['.canvas-viewport'], key: 'tour.template.canvas' },
      { target: ['.preview-data-group'], key: 'tour.template.data' },
      { target: ['aside.properties'], key: 'tour.template.properties' },
      { target: ['.zoom-controls'], key: 'tour.template.zoom' }
    ]
  },
  {
    id: 'document',
    when: '.document-view',
    steps: [
      { target: ['.document-head'], key: 'tour.document.head' },
      { target: ['.document-properties'], key: 'tour.document.properties' },
      { target: ['.page-toolbar'], key: 'tour.document.toolbar' },
      { target: ['.document-preview'], key: 'tour.document.preview' },
      { target: ['.document-editor:not(.code-hidden) .markup-field'], key: 'tour.document.text' }
    ]
  }
]

const SECTIONS_KEY = 'tour.sections'

/** Le sezioni il cui giro è già stato visto (o saltato) */
export function loadSeenSections(): TourSection[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(SECTIONS_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is TourSection => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveSeenSections(list: TourSection[]): void {
  try {
    localStorage.setItem(SECTIONS_KEY, JSON.stringify(list))
  } catch {
    // senza memoria locale i giri delle sezioni tornano alla prossima apertura
  }
}

/** La sezione sullo schermo che ha un giro da mostrare, o null */
export function sectionToShow(seen: TourSection[]): TourSection | null {
  // una finestra aperta sopra: si aspetta che si chiuda
  if (document.querySelector('.dialog-backdrop')) return null
  for (const s of SECTION_TOURS) {
    const el = document.querySelector<HTMLElement>(s.when)
    if (!el || el.getBoundingClientRect().width === 0) continue
    return seen.includes(s.id) ? null : s.id
  }
  return null
}
