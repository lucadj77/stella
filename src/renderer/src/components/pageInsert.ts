import { createContext } from 'react'
import type { MenuEntry } from './Menu'
import type { useI18n } from '../i18n/context'
import { MEDIUM_FROM } from '../shell/useWidthClass'

// I blocchi che si aggiungono dalla pagina di un documento (barra e + accanto alla maniglia)

export type InsertKind =
  | 'heading'
  | 'paragraph'
  | 'list'
  | 'numbered'
  | 'quote'
  | 'rule'
  | 'table'
  | 'box'
  | 'image'
  | 'component'
  | 'anatomy'
  | 'setup'
  | 'index'
  | 'contents'
  | 'contentsPictures'
  | 'space'

/** Si scrive il testo di una pagina di un documento avanzato: c'è anche l'indice delle pagine */
export const PageIndexInsertContext = createContext(false)

/** Il tipo di un blocco di testo */
export type TextKind =
  'paragraph' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'bullet' | 'number' | 'quote'

/** Le voci del menu Aggiungi */
export function insertEntries(
  t: ReturnType<typeof useI18n>['t'],
  onInsert: (k: InsertKind) => void,
  /** Con l'indice delle pagine (il testo di un documento avanzato) */
  pageIndex = false
): MenuEntry[] {
  const item = (k: InsertKind, label: string, title: string): MenuEntry => ({
    label,
    title,
    onClick: () => onInsert(k)
  })
  return [
    { heading: t('page.groupText') },
    item('heading', t('page.heading'), t('page.headingHint')),
    item('paragraph', t('page.paragraph'), t('page.paragraphHint')),
    item('list', t('page.list'), t('page.listHint')),
    item('numbered', t('page.numbered'), t('page.numberedHint')),
    item('quote', t('page.quote'), t('page.quoteHint')),
    item('rule', t('page.rule'), t('page.ruleHint')),
    item('space', t('docSpace.insert'), t('docSpace.insertHint')),
    { heading: t('page.groupGame') },
    item('component', t('documents.insertCard'), t('documents.insertCardHint')),
    item('image', t('docTools.image'), t('docTools.imageHint')),
    item('table', t('documents.table'), t('documents.tableButtonHint')),
    item('box', t('documents.box'), t('documents.boxButtonHint')),
    item('contents', t('docContents.insert'), t('docContents.insertHint')),
    item('contentsPictures', t('docContents.insertPictures'), t('docContents.insertPicturesHint')),
    ...(pageIndex ? [item('index', t('docIndex.insert'), t('docIndex.insertHint'))] : []),
    // anatomia e schema del tavolo si preparano su tablet o computer, non sul telefono
    ...(window.innerWidth < MEDIUM_FROM
      ? []
      : [
          item('anatomy', t('documents.anatomy'), t('documents.anatomyButtonHint')),
          item('setup', t('documents.setup'), t('documents.setupButtonHint'))
        ])
  ]
}
