import { useContext, useRef, useState } from 'react'
import type { DocItem } from '../../../shared/model/docBlocks'
import { BUILTIN_STYLES } from '../../../shared/model/markup'
import { useI18n } from '../i18n/context'
import { PageIndexContext, StylesContext, VariablesContext } from '../render/assets'
import { MenuPanel, type MenuEntry } from './Menu'
import type { EditorApi } from './PageTextEditor'
import { insertEntries, PageIndexInsertContext, type InsertKind, type TextKind } from './pageInsert'
import { ImageIcon } from './icons'

// La barra sopra la pagina del documento: aggiunge blocchi, formatta il testo che si sta
// scrivendo sulla pagina e agisce sul blocco scelto (modifica, tipo, allineamento, testo accanto,
// su e giù, duplica, elimina). Tasti grandi con l'etichetta scritta, come chiesto per chi parte.

interface Props {
  /** Il blocco scelto o quello che si scrive */
  item: DocItem | null
  /** Tipo del blocco di testo scelto, se è testo */
  textKind: TextKind | null
  /** Si sta scrivendo sulla pagina: i tasti di formattazione agiscono sul campo */
  editor: React.RefObject<EditorApi | null> | null
  /** L'immagine scelta in una riga di immagini */
  image: number | null
  /** Allineamento e testo accanto del blocco scelto, dove contano */
  align: 'left' | 'center' | 'right' | null
  wrap: 'left' | 'right' | null | undefined
  onInsert(kind: InsertKind, at?: { x: number; y: number }): void
  onTextKind(kind: TextKind): void
  onEdit(): void
  onAlign(a: 'left' | 'center' | 'right'): void
  onWrap(w: 'left' | 'right' | null): void
  onMove(dir: -1 | 1): void
  onDuplicate(): void
  onDelete(): void
  onFormat(): void
  /** L'HTML di un richiamo come lo disegna la pagina: la miniatura nel menu delle icone */
  atomHtml(raw: string): string
}

export default function PageToolbar({
  item,
  textKind,
  editor,
  image,
  align,
  wrap,
  onInsert,
  onTextKind,
  onEdit,
  onAlign,
  onWrap,
  onMove,
  onDuplicate,
  onDelete,
  onFormat,
  atomHtml
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const pageIndex = useContext(PageIndexInsertContext)
  const pageRefs = useContext(PageIndexContext)
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuEntry[] } | null>(null)
  const bar = useRef<HTMLDivElement>(null)

  /** Apre un menu sotto il tasto; mentre è aperto il campo che si scrive resta aperto */
  const open = (e: React.MouseEvent, items: MenuEntry[]): void => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    editor?.current?.hold()
    setMenu({ x: r.left, y: r.bottom + 4, items })
  }
  const close = (): void => {
    setMenu(null)
    editor?.current?.release()
  }
  /** Un tasto che non toglie il fuoco al campo che si scrive */
  const tool = (
    label: React.ReactNode,
    title: string,
    onClick: (e: React.MouseEvent) => void,
    opts: { active?: boolean; disabled?: boolean; danger?: boolean } = {}
  ): React.JSX.Element => (
    <button
      type="button"
      className={['page-tool', opts.active ? 'active' : '', opts.danger ? 'danger' : '']
        .filter(Boolean)
        .join(' ')}
      title={title}
      disabled={opts.disabled}
      aria-pressed={opts.active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {label}
    </button>
  )

  const styleNames = [...new Set([...Object.keys(styles), ...Object.keys(BUILTIN_STYLES)])].sort()
  const icons = Object.entries(variables)
    .filter(([, v]) => v.type === 'image' || v.type === 'text' || v.type === 'value')
    .map(([name]) => name)
    .sort()

  const kinds: { k: TextKind; label: string }[] = [
    { k: 'paragraph', label: t('page.paragraph') },
    { k: 'h1', label: t('docTools.heading', { n: 1 }) },
    { k: 'h2', label: t('docTools.heading', { n: 2 }) },
    { k: 'h3', label: t('docTools.heading', { n: 3 }) },
    { k: 'h4', label: t('docTools.heading', { n: 4 }) },
    { k: 'h5', label: t('docTools.heading', { n: 5 }) },
    { k: 'h6', label: t('docTools.heading', { n: 6 }) },
    { k: 'bullet', label: t('page.list') },
    { k: 'number', label: t('page.numbered') },
    { k: 'quote', label: t('page.quote') }
  ]
  const kindLabel = kinds.find((x) => x.k === textKind)?.label

  const figureLike = item?.kind === 'figure'
  const wrapLike = item?.kind === 'figure' || item?.kind === 'anatomy' || item?.kind === 'setup'

  return (
    <div className="page-toolbar" role="toolbar" ref={bar}>
      <button
        type="button"
        className="page-tool primary"
        data-path="page-add"
        title={t('page.addHint')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) =>
          open(
            e,
            insertEntries(t, (k) => onInsert(k), pageIndex)
          )
        }
      >
        + {t('page.add')}
      </button>
      {editor && (
        <>
          <span className="sep" />
          {tool(<b>B</b>, t('docTools.bold'), () => editor.current?.mark('**'))}
          {tool(<i>I</i>, t('docTools.italic'), () => editor.current?.mark('*'))}
          {tool(<u>U</u>, t('docTools.underline'), () => editor.current?.mark('++'))}
          {tool(<s>S</s>, t('docTools.strike'), () => editor.current?.mark('~~'))}
          {tool(t('docTools.style'), t('page.styleHint'), (e) =>
            open(e, [
              ...styleNames.map((name) => ({
                label: name,
                onClick: () => editor.current?.span(`.${name}`)
              })),
              'sep' as const,
              {
                label: t('page.noStyle'),
                title: t('page.noStyleHint'),
                onClick: () => editor.current?.span(null)
              },
              { label: t('format.button'), title: t('format.buttonHint'), onClick: onFormat }
            ])
          )}
          {tool(t('page.icon'), t('page.iconHint'), (e) =>
            open(
              e,
              icons.length
                ? icons.map((name) => ({
                    label: name,
                    icon: (
                      <span
                        className="page-icon-thumb"
                        dangerouslySetInnerHTML={{ __html: atomHtml(`{${name}}`) }}
                      />
                    ),
                    onClick: () => editor.current?.atom(`{${name}}`)
                  }))
                : [{ label: t('page.noIcons'), disabled: true, onClick: () => undefined }]
            )
          )}
          {pageRefs &&
            tool(`${t('docIndex.ref')} ▾`, t('docIndex.refHint'), (e) =>
              open(
                e,
                pageRefs.entries.length
                  ? pageRefs.entries.map((x) => ({
                      label: `${'\u2003'.repeat(Math.min(3, x.level - 1))}${x.text} · ${x.page}`,
                      onClick: () => editor.current?.atom(`{page:${x.text}}`)
                    }))
                  : [{ label: t('docIndex.noRefs'), disabled: true, onClick: () => undefined }]
              )
            )}
        </>
      )}
      {item && (
        <>
          <span className="sep" />
          {textKind &&
            tool(`${kindLabel} ▾`, t('page.kindHint'), (e) =>
              open(
                e,
                kinds.map((x) => ({
                  label: x.label,
                  checked: x.k === textKind,
                  onClick: () => onTextKind(x.k)
                }))
              )
            )}
          {!textKind &&
            item.kind !== 'rule' &&
            item.kind !== 'code' &&
            tool(
              <>
                {figureLike && <ImageIcon />} {t('page.edit')}
              </>,
              t('page.editHint'),
              onEdit
            )}
          {figureLike && (
            <>
              {tool('◧', t('page.alignLeft'), () => onAlign('left'), { active: align === 'left' })}
              {tool('▣', t('page.alignCenter'), () => onAlign('center'), {
                active: align === 'center'
              })}
              {tool('◨', t('page.alignRight'), () => onAlign('right'), {
                active: align === 'right'
              })}
            </>
          )}
          {wrapLike &&
            tool(
              `${t('page.wrap')}: ${wrap === 'left' ? t('page.wrapLeft') : wrap === 'right' ? t('page.wrapRight') : t('page.wrapNone')} ▾`,
              t('page.wrapHint'),
              (e) =>
                open(e, [
                  { label: t('page.wrapNone'), checked: !wrap, onClick: () => onWrap(null) },
                  {
                    label: t('page.wrapLeft'),
                    checked: wrap === 'left',
                    onClick: () => onWrap('left')
                  },
                  {
                    label: t('page.wrapRight'),
                    checked: wrap === 'right',
                    onClick: () => onWrap('right')
                  }
                ])
            )}
          {figureLike && image === null && (
            <span className="muted small">{t('page.pickImage')}</span>
          )}
          <span className="sep" />
          {tool('↑', t('page.up'), () => onMove(-1))}
          {tool('↓', t('page.down'), () => onMove(1))}
          {tool(t('page.duplicate'), t('page.duplicateHint'), onDuplicate)}
          {tool(t('page.delete'), t('page.deleteHint'), onDelete, { danger: true })}
        </>
      )}
      {menu && <MenuPanel x={menu.x} y={menu.y} items={menu.items} keep={bar} onClose={close} />}
    </div>
  )
}

/** Il menu del + accanto alla maniglia di un blocco */
export function InsertMenu({
  x,
  y,
  onInsert,
  onClose
}: {
  x: number
  y: number
  onInsert(k: InsertKind): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const pageIndex = useContext(PageIndexInsertContext)
  return <MenuPanel x={x} y={y} items={insertEntries(t, onInsert, pageIndex)} onClose={onClose} />
}
