import { useI18n } from '../i18n/context'
import { isMacPlatform, platformKeys } from '../../../shared/keys'
import type { MessageKey } from '../i18n/en'

/** I tasti e i gesti del tavolo, a gruppi: tasti a sinistra, cosa fanno a destra */
const GROUPS: { id: string; rows: [string[], string][] }[] = [
  {
    id: 'choose',
    rows: [
      [['drag:empty'], 'box'],
      [['⌘ / Ctrl+click'], 'toggle'],
      [['⌘A / Ctrl+A'], 'all'],
      [['Esc'], 'none']
    ]
  },
  {
    id: 'pieces',
    rows: [
      [['drag'], 'move'],
      [['F'], 'flip'],
      [['Q', 'E'], 'rotate'],
      [['U', 'B'], 'raiseLower'],
      [['L'], 'lock'],
      [['T'], 'take'],
      [['I'], 'search'],
      [['Shift'], 'peek'],
      [['⌘C / Ctrl+C', '⌘V / Ctrl+V'], 'copy'],
      [['Delete'], 'remove']
    ]
  },
  {
    id: 'stacks',
    rows: [
      [['drag'], 'top'],
      [['long', 'Alt+drag'], 'stack'],
      [['G', 'B'], 'dropInto'],
      [['G'], 'group'],
      [['1–9'], 'draw'],
      [['1–9'], 'arrange'],
      [['bag'], 'bag'],
      [['R'], 'roll'],
      [['+', '−'], 'counter']
    ]
  },
  {
    id: 'view',
    rows: [
      [['W A S D', '← ↑ → ↓'], 'pan'],
      [['Space+drag', 'right'], 'panDrag'],
      [['wheel', '+', '−'], 'zoom'],
      [['0'], 'fit'],
      [['Shift+1–9'], 'area'],
      [['Shift+0'], 'whole'],
      [['Z'], 'lens'],
      [['H'], 'notes']
    ]
  },
  {
    id: 'turn',
    rows: [
      [['↵'], 'step'],
      [['Shift+↵'], 'end'],
      [['⌘Z / Ctrl+Z', '⇧⌘Z / Ctrl+Y'], 'undo'],
      [['⌘S / Ctrl+S'], 'save'],
      [['Tab'], 'point']
    ]
  }
]

/** Le parole al posto dei tasti (gesti del mouse): tradotte */
const WORDS = new Set(['drag', 'drag:empty', 'long', 'bag', 'right', 'wheel'])

export function TableKeys(): React.JSX.Element {
  const { t, lang } = useI18n()
  const mac = isMacPlatform()
  /**
   * I nomi dei tasti che cambiano con la lingua (Maiusc, Canc, clic, trascina); dentro l'app solo
   * la scorciatoia del sistema in uso
   */
  const keyLabel = (k: string): string =>
    platformKeys(k.replace('⌘ / Ctrl+', mac ? '⌘+' : 'Ctrl+'), mac, lang).replace(
      /Shift|Space|Delete|click|drag/g,
      (m) => t(`table.keys.k.${m.toLowerCase()}` as MessageKey)
    )
  return (
    <div className="table-keys">
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h4>{t(`table.keys.${g.id}` as MessageKey)}</h4>
          <dl>
            {g.rows.map(([keys, what], i) => (
              <div key={i}>
                <dt>
                  {keys.map((k, j) => (
                    <span key={j}>
                      {j > 0 && <span className="muted"> {t('table.keys.or')} </span>}
                      {WORDS.has(k) ? (
                        <em>{t(`table.keys.w.${k.replace(':', '_')}` as MessageKey)}</em>
                      ) : (
                        <kbd>{keyLabel(k)}</kbd>
                      )}
                    </span>
                  ))}
                </dt>
                <dd>{t(`table.keys.${g.id}.${what}` as MessageKey)}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
