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
  { target: ['.sidebar:not(.compact)', '.sidebar'], key: 'tour.project.sidebar' },
  { target: ['.set-header'], key: 'tour.project.set' },
  { target: ['.set-actions:not(.set-view-row)'], key: 'tour.project.setActions' },
  { target: ['.set-view-row'], key: 'tour.project.filters' },
  { target: ['.preview'], key: 'tour.project.preview' },
  { target: ['.tour-save'], key: 'tour.project.save' },
  { target: ['.tour-export'], key: 'tour.project.export' },
  { target: ['.tour-playtest'], key: 'tour.project.playtest' },
  { target: ['.tour-project'], key: 'tour.project.menu' },
  { target: ['.tour-help'], key: 'tour.project.help' },
  { target: ['.settings-button'], key: 'tour.settings' }
]
