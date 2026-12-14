// I percorsi guidati: piccoli lavori veri fatti passo passo, con la nuvoletta accanto al tasto da
// usare. I testi stanno in `path.<id>.<passo>.title/.text`, più `path.<id>.title`, `.hint` e `.done`.

/** La schermata in cui il passo porta prima di mostrarsi */
export type PathGo = 'components' | 'documents' | 'playtest' | 'firstSet'

export interface PathStep {
  /** Il passo nei testi */
  key: string
  /** La parte da indicare: vale il primo selettore visibile; nessuna, la nuvoletta sta in basso */
  target?: string[]
  /** Il passo è fatto quando compare uno di questi */
  done?: string[]
  /** Il passo è fatto quando sparisce (una finestra chiusa) */
  gone?: string[]
  go?: PathGo
}

export interface GuidedPath {
  id: PathId
  steps: PathStep[]
}

export type PathId = 'fields' | 'first' | 'images' | 'icons' | 'pdf' | 'tts' | 'rules' | 'play'

const DIALOG = ['[role="dialog"]:not(.guided-path):not(.table-view):not(.tour):not(.styles-drawer)']
const MORE = ['.set-more > button']
const ADD_FIELD = ['[data-path="add-field"]']
const FORM = ['.card-form']
const TEMPLATE_TAB = ['.component-tabs button:nth-child(2)']
const ITEMS_TAB = ['.component-tabs button:first-child']
const LAYERS = ['aside.layers']
const NEW = (what: string): string[] => [`[data-path="new-${what}"]`]

/** Aggiungere un campo: Altro ▾, Aggiungi campo, la finestra del nome */
const addField: PathStep[] = [
  { key: 'more', target: MORE, done: ADD_FIELD, go: 'firstSet' },
  { key: 'add', target: ADD_FIELD, done: DIALOG },
  { key: 'name', target: DIALOG, gone: DIALOG }
]

const exportTo = (goal: 'home' | 'tts'): PathStep[] => [
  {
    key: 'open',
    target: ['.tour-export > button:first-child'],
    done: ['.export-dialog'],
    go: 'firstSet'
  },
  { key: 'goal', target: [`.export-goal[data-goal="${goal}"]`] },
  { key: 'options', target: ['.export-options'] },
  { key: 'run', target: ['.export-dialog .dialog-buttons .primary'] }
]

export const GUIDED_PATHS: GuidedPath[] = [
  {
    id: 'fields',
    steps: [
      ...addField,
      { key: 'fill', target: FORM },
      { key: 'template', target: TEMPLATE_TAB, done: LAYERS },
      { key: 'layer', target: LAYERS },
      { key: 'source', target: ['.value-source'] },
      { key: 'see', target: ITEMS_TAB, done: ['.card-grid'] }
    ]
  },
  {
    id: 'first',
    steps: [
      { key: 'new', target: NEW('component'), done: DIALOG, go: 'components' },
      { key: 'dialog', target: DIALOG, done: [...LAYERS, '[data-path="add-card"]'] },
      { key: 'tools', target: ['.editor-toolbar .tool-group'] },
      { key: 'cards', target: ITEMS_TAB, done: ['[data-path="add-card"]'] },
      { key: 'card', target: ['[data-path="add-card"]'], done: FORM },
      { key: 'fill', target: FORM }
    ]
  },
  {
    id: 'images',
    steps: [
      { key: 'folder', target: ['[data-path="images"]'], go: 'components' },
      ...addField,
      { key: 'pick', target: FORM },
      { key: 'template', target: TEMPLATE_TAB, done: LAYERS },
      { key: 'layer', target: ['.editor-toolbar .tool-group'] },
      { key: 'source', target: ['.value-source'] }
    ]
  },
  {
    id: 'icons',
    steps: [
      { key: 'open', target: ['.styles-open'], done: ['.styles-drawer'], go: 'firstSet' },
      {
        key: 'tab',
        target: ['.styles-drawer-tabs button:nth-child(2)'],
        done: ['[data-path="add-variable"]']
      },
      { key: 'add', target: ['[data-path="add-variable"]'], done: DIALOG },
      { key: 'kind', target: DIALOG, gone: DIALOG },
      { key: 'use', target: FORM }
    ]
  },
  { id: 'pdf', steps: exportTo('home') },
  { id: 'tts', steps: exportTo('tts') },
  {
    id: 'rules',
    steps: [
      { key: 'new', target: NEW('document'), done: ['[data-path="page-add"]'], go: 'documents' },
      { key: 'write', target: ['.doc-page'] },
      { key: 'add', target: ['[data-path="page-add"]'], done: ['.menu-panel'] },
      { key: 'component', target: ['.menu-panel'], done: DIALOG },
      { key: 'pick', target: DIALOG, gone: DIALOG },
      { key: 'see', target: ['.doc-page'] }
    ]
  },
  {
    id: 'play',
    steps: [
      { key: 'new', target: NEW('table'), done: ['.table-view'], go: 'playtest' },
      { key: 'prepare', target: ['.table-btn-prepare'], done: ['.table-edit-bar'] },
      { key: 'add', target: ['.table-edit-bar button.primary'] },
      { key: 'place', target: ['.table-stage'] },
      { key: 'play', target: ['[data-path="table-play"]'], gone: ['.table-edit-bar'] },
      { key: 'move', target: ['.table-view'] }
    ]
  }
]
