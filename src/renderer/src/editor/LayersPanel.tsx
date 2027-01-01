import { useContext, useEffect, useRef, useState } from 'react'
import { SendPieceContext } from './libraryPiece'
import { findParent, isNameTaken, moveLayerTo, patchLayer } from '../../../shared/model/edit'
import { sourceChoice, switchSource, type SourceChoice } from '../../../shared/model/bind'
import {
  innerLayers,
  LIST_TYPES,
  listOptions,
  type GridLayer,
  type Layer,
  type Template
} from '../../../shared/model/template'
import { layerStatus, revertLayer } from '../../../shared/model/inherit'
import { useI18n } from '../i18n/context'
import HelpTip from '../components/HelpTip'
import { useCoarsePointer } from '../shell/useWidthClass'
import {
  ColumnIcon,
  FixedIcon,
  GridIcon,
  SnapIcon,
  ImageIcon,
  LinkIcon,
  RevertIcon
} from '../components/icons'
import type { Commands } from './commands'
import type { EditorAction, EditorState } from './useEditor'
import PanelSideButton from '../components/PanelSideButton'
import { useContextMenu } from '../components/useContextMenu'
import type { PanelSide } from '../components/usePanelWidth'

interface Props {
  state: EditorState
  dispatch: React.Dispatch<EditorAction>
  cmd: Commands
  width: number
  side: PanelSide
  onToggleSide(): void
  /** Template base già risolto, se il template è derivato */
  base?: Template | null
}

type DropWhere = 'before' | 'after' | 'inside'

const ICONS: Record<string, React.ReactNode> = {
  text: 'T',
  image: <ImageIcon />,
  group: '▤',
  rect: '■',
  ellipse: '●',
  polygon: '⬢',
  star: '★',
  line: '╱',
  path: '✎',
  grid: <GridIcon />,
  value: '#',
  snap: <SnapIcon />
}

const SOURCE_KINDS: SourceChoice[] = ['column', 'list', 'fixed', 'formula']

function SourceIcon({ kind }: { kind: SourceChoice }): React.ReactNode {
  return kind === 'column' ? (
    <ColumnIcon />
  ) : kind === 'formula' ? (
    'ƒx'
  ) : kind === 'list' ? (
    '☰'
  ) : (
    <FixedIcon />
  )
}

export default function LayersPanel({
  state,
  dispatch,
  cmd,
  width,
  side: panelSide,
  onToggleSide,
  base = null
}: Props): React.JSX.Element {
  const sendPiece = useContext(SendPieceContext)
  const { t } = useI18n()
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [renaming, setRenaming] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [drop, setDrop] = useState<{ id: string; where: DropWhere } | null>(null)
  const [sourceMenu, setSourceMenu] = useState<string | null>(null)
  const { template: tpl, side, selection } = state
  const layers = tpl[side]

  // il menu della fonte si chiude con un clic altrove o con Esc
  useEffect(() => {
    if (!sourceMenu) return
    const close = (e: Event): void => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return
      if (e.target instanceof Element && e.target.closest('.source-menu')) return
      setSourceMenu(null)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [sourceMenu])

  // si seleziona il livello, così il pannello proprietà mostra la colonna o la formula
  const changeSource = (l: Layer, kind: SourceChoice): void => {
    setSourceMenu(null)
    const source = switchSource(l, kind)
    const parent = findParent(layers, l.id)?.id ?? null
    if (source === l.source) dispatch({ type: 'select', ids: [l.id], scope: parent })
    else
      dispatch({
        type: 'change',
        template: patchLayer(tpl, side, l.id, { source }),
        selection: [l.id]
      })
  }

  /** Ultimo livello scelto senza Maiuscolo: un estremo dell'intervallo */
  const anchor = useRef<string | null>(null)
  // ⌘ (Ctrl) aggiunge o toglie un livello; Maiuscolo seleziona l'intervallo tra l'ultimo
  // livello scelto e quello cliccato, nello stesso gruppo
  // con il dito non c'è ⌘/Ctrl: l'interruttore «Più livelli» fa aggiungere ogni tocco alla selezione
  const coarse = useCoarsePointer()
  const [multi, setMulti] = useState(false)
  const select = (l: Layer, e: React.MouseEvent): void => {
    const parentLayer = findParent(layers, l.id)
    const parent = parentLayer?.id ?? null
    const siblings = parentLayer ? (innerLayers(parentLayer) ?? layers) : layers
    const sameParent = selection.every((id) => (findParent(layers, id)?.id ?? null) === parent)
    let ids = [l.id]
    // l'estremo vale finché è selezionato (la selezione può cambiare anche dalla carta)
    const start =
      anchor.current && selection.includes(anchor.current) ? anchor.current : selection[0]
    const from = siblings.findIndex((x) => x.id === start)
    if (e.shiftKey && sameParent && from >= 0) {
      const to = siblings.findIndex((x) => x.id === l.id)
      const [a, b] = from < to ? [from, to] : [to, from]
      ids = siblings.slice(a, b + 1).map((x) => x.id)
    } else {
      if ((e.metaKey || e.ctrlKey || multi) && sameParent)
        ids = selection.includes(l.id)
          ? selection.filter((id) => id !== l.id)
          : [...selection, l.id]
      anchor.current = l.id
    }
    dispatch({ type: 'select', ids, scope: parent })
  }

  // menu del tasto destro (o della pressione lunga sul tablet): le azioni della barra in basso
  // valgono per la selezione, che si aggiorna prima che si scelga una voce
  const menu = useContextMenu()
  const latest = useRef(cmd)
  useEffect(() => {
    latest.current = cmd
  })
  const rowMenu = (l: Layer, own: boolean, e: React.MouseEvent): void => {
    if (!selection.includes(l.id)) {
      anchor.current = l.id
      dispatch({ type: 'select', ids: [l.id], scope: findParent(layers, l.id)?.id ?? null })
    }
    const c = (): Commands => latest.current
    const one = selection.includes(l.id) ? selection.length <= 1 : true
    // le voci spente dicono perché: in un derivato i livelli del base non si spostano né si
    // raggruppano; si raggruppano solo livelli dello stesso gruppo
    const base = !own ? { disabled: true, disabledWhy: t('layers.fromBaseWhy') } : {}
    const groupOff = own && !one && !cmd.canGroup
    menu.open(e, [
      ...(own && one ? [{ label: t('layers.rename'), onClick: () => setRenaming(l.id) }] : []),
      { label: t('layers.up'), onClick: () => c().move('up'), ...base },
      { label: t('layers.down'), onClick: () => c().move('down'), ...base },
      {
        label: t('layers.groupShort'),
        onClick: () => c().group(),
        ...base,
        ...(groupOff ? { disabled: true, disabledWhy: t('layers.groupWhy') } : {})
      },
      ...(l.type === 'group'
        ? [{ label: t('layers.ungroupShort'), onClick: () => c().ungroup(), ...base }]
        : []),
      { label: t('layers.duplicateShort'), onClick: () => c().duplicate() },
      ...(sendPiece ? [{ label: t('pieces.toLibrary'), onClick: sendPiece }] : []),
      { label: t('layers.deleteShort'), onClick: () => c().remove(), ...base }
    ])
  }

  const rename = (l: Layer, name: string): void => {
    setRenaming(null)
    const clean = name.trim()
    if (!clean || clean === l.name || /[.{}[\]]/.test(clean) || isNameTaken(tpl, clean, l.id))
      return
    dispatch({ type: 'change', template: patchLayer(tpl, side, l.id, { name: clean }) })
  }

  const rows = (list: Layer[], depth: number, grid?: GridLayer): React.ReactNode =>
    list.map((l) => {
      const inner = innerLayers(l)
      const nested = !!inner?.length
      const open = nested && !collapsed.has(l.id)
      // nei gruppi di una griglia: a cosa serve il gruppo
      const rule = grid ? grid.cellRules.findIndex((r) => r.content?.trim() === l.name) : -1
      const role = !grid
        ? null
        : grid.content.trim() === l.name
          ? t('layers.gridContent')
          : rule >= 0
            ? t('layers.gridRule', { n: rule + 1 })
            : null
      // in un derivato: livello del base, cambiato, o solo di questo template
      const status = base ? layerStatus(base, l).status : null
      const own = status === null || status === 'added'
      return (
        <li key={l.id}>
          <div
            className={[
              'layer-row',
              selection.includes(l.id) && 'selected',
              !l.visible && 'hidden',
              dragging === l.id && 'dragging',
              drop?.id === l.id && `drop-${drop.where}`
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ paddingLeft: 6 + depth * 14 }}
            onClick={(e) => select(l, e)}
            onDoubleClick={() => own && setRenaming(l.id)}
            onContextMenu={(e) => rowMenu(l, own, e)}
            draggable={renaming !== l.id && own}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', l.name)
              setDragging(l.id)
            }}
            onDragEnd={() => {
              setDragging(null)
              setDrop(null)
            }}
            onDragOver={(e) => {
              if (!dragging || dragging === l.id) return
              e.preventDefault()
              const r = e.currentTarget.getBoundingClientRect()
              const f = (e.clientY - r.top) / r.height
              // al centro di un gruppo si entra nel gruppo, ai bordi si va sopra o sotto
              const where: DropWhere =
                l.type === 'group' && f > 0.25 && f < 0.75 ? 'inside' : f < 0.5 ? 'before' : 'after'
              if (drop?.id !== l.id || drop.where !== where) setDrop({ id: l.id, where })
            }}
            onDrop={(e) => {
              e.preventDefault()
              if (dragging && drop) {
                const moved = moveLayerTo(tpl, side, dragging, drop.id, drop.where)
                if (moved !== tpl)
                  dispatch({ type: 'change', template: moved, selection: [dragging] })
              }
              setDragging(null)
              setDrop(null)
            }}
          >
            <span
              className="layer-twisty"
              onClick={(e) => {
                if (!nested) return
                e.stopPropagation()
                const next = new Set(collapsed)
                if (open) next.add(l.id)
                else next.delete(l.id)
                setCollapsed(next)
              }}
            >
              {nested ? (open ? '▾' : '▸') : ''}
            </span>
            <span className="layer-icon">{ICONS[l.type === 'shape' ? l.shape : l.type]}</span>
            {renaming === l.id ? (
              <input
                className="layer-rename"
                autoFocus
                defaultValue={l.name}
                onClick={(e) => e.stopPropagation()}
                onBlur={(e) => rename(l, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') rename(l, e.currentTarget.value)
                  if (e.key === 'Escape') setRenaming(null)
                }}
              />
            ) : (
              <span className="layer-name">{l.name}</span>
            )}
            {role && <span className="layer-role">{role}</span>}
            {status === 'inherited' && (
              <span className="layer-inherit" title={t('inherit.layerFromBase')}>
                <LinkIcon />
              </span>
            )}
            {status === 'changed' && (
              <button
                className="layer-inherit changed"
                title={`${t('inherit.layerChanged')}\n${t('inherit.revertLayer')}`}
                onClick={(e) => {
                  e.stopPropagation()
                  dispatch({ type: 'change', template: revertLayer(base!, tpl, l.id) })
                }}
              >
                <RevertIcon />
              </button>
            )}
            {status === 'added' && (
              <span className="layer-inherit added" title={t('inherit.layerAdded')}>
                +
              </span>
            )}
            {l.type !== 'group' && (
              <span className="layer-source-wrap">
                <button
                  className={`layer-source ${sourceChoice(l)}${sourceMenu === l.id ? ' open' : ''}`}
                  title={`${
                    listOptions(l)
                      ? t('layers.sourceList', { n: String(listOptions(l)!.length) })
                      : l.source.kind === 'column'
                        ? t('layers.sourceColumn', { column: l.source.column ?? l.name })
                        : l.source.kind === 'formula'
                          ? t('layers.sourceFormula', { expr: l.source.expr })
                          : t('layers.sourceFixed')
                  }\n${t('layers.sourceChange')}`}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation()
                    setSourceMenu(sourceMenu === l.id ? null : l.id)
                  }}
                >
                  <SourceIcon kind={sourceChoice(l)} />
                </button>
                {sourceMenu === l.id && (
                  <div className="source-menu" role="menu" onClick={(e) => e.stopPropagation()}>
                    {SOURCE_KINDS.filter((k) => k !== 'list' || LIST_TYPES.includes(l.type)).map(
                      (kind) => (
                        <button
                          key={kind}
                          role="menuitemradio"
                          aria-checked={sourceChoice(l) === kind}
                          className={sourceChoice(l) === kind ? 'on' : undefined}
                          onClick={() => changeSource(l, kind)}
                        >
                          <span className={`layer-source ${kind}`}>
                            <SourceIcon kind={kind} />
                          </span>
                          {t(`source.kind.${kind}`)}
                        </button>
                      )
                    )}
                  </div>
                )}
              </span>
            )}
            <button
              className={`icon-btn${l.locked ? ' on' : ''}`}
              title={l.locked ? t('layers.unlock') : t('layers.lock')}
              onClick={(e) => {
                e.stopPropagation()
                cmd.toggle(l.id, 'locked')
              }}
            >
              {l.locked ? '🔒' : '🔓'}
            </button>
            <button
              className={`icon-btn${l.visible ? '' : ' on'}`}
              title={l.visible ? t('layers.hide') : t('layers.show')}
              onClick={(e) => {
                e.stopPropagation()
                cmd.toggle(l.id, 'visible')
              }}
            >
              {l.visible ? '👁' : '–'}
            </button>
          </div>
          {open && <ul>{rows(inner!, depth + 1, l.type === 'grid' ? l : undefined)}</ul>}
        </li>
      )
    })

  const none = selection.length === 0
  return (
    <aside className="layers" data-side={panelSide} style={{ width }}>
      <h2 className="with-action">
        {t('layers.title')}
        <HelpTip text={t('layers.hint')} />
        <PanelSideButton side={panelSide} onToggle={onToggleSide} />
      </h2>
      <div className="layers-list">
        {layers.length ? (
          <ul>{rows(layers, 0)}</ul>
        ) : (
          <p className="muted small">{t('layers.empty')}</p>
        )}
      </div>
      {coarse && (
        <label className="layers-multi" title={t('layers.multiHint')}>
          <input type="checkbox" checked={multi} onChange={(e) => setMulti(e.target.checked)} />{' '}
          {t('layers.multi')}
        </label>
      )}
      <div className="layers-actions">
        <button disabled={!cmd.canMove} title={t('layers.up')} onClick={() => cmd.move('up')}>
          ↑
        </button>
        <button disabled={!cmd.canMove} title={t('layers.down')} onClick={() => cmd.move('down')}>
          ↓
        </button>
        <button disabled={!cmd.canGroup} title={t('layers.group')} onClick={cmd.group}>
          <span aria-hidden="true">⊞</span>{' '}
          <span className="layers-action-label">{t('layers.groupShort')}</span>
        </button>
        <button disabled={!cmd.canUngroup} title={t('layers.ungroup')} onClick={cmd.ungroup}>
          <span aria-hidden="true">⊟</span>{' '}
          <span className="layers-action-label">{t('layers.ungroupShort')}</span>
        </button>
        <button disabled={none} title={t('layers.duplicate')} onClick={cmd.duplicate}>
          <span aria-hidden="true">⧉</span>{' '}
          <span className="layers-action-label">{t('layers.duplicateShort')}</span>
        </button>
        <button disabled={none} title={t('layers.delete')} onClick={cmd.remove}>
          <span aria-hidden="true">🗑</span>{' '}
          <span className="layers-action-label">{t('layers.deleteShort')}</span>
        </button>
      </div>
      {menu.node}
    </aside>
  )
}
