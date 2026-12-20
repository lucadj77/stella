import { useI18n } from '../i18n/context'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { uniqueSvgIds } from '../render/staticIds'
import { BUILTIN_SHAPES, parseAttrs, resolveStyles } from '../../../shared/model/markup'
import { resolveAsset } from '../../../shared/model/assets'
import {
  palette,
  parameterNames,
  imageVariable,
  isValidVariableName,
  resolveColor,
  variableFields,
  type Variable
} from '../../../shared/model/variables'
import { substituteFields } from '../../../shared/model/bind'
import { refOf } from '../../../shared/model/cardInlineEdit'
import {
  AssetsContext,
  IconPlaceholderContext,
  StylesContext,
  VariablesContext,
  assetUrl
} from '../render/assets'
import { MarkupInline } from '../render/MarkupText'
import { DOC_UNIT } from '../render/DocumentPreview'

// Ciò che il pannello di scrittura (WritingPanel) e il campo formattato del modulo della carta
// hanno in comune: il disegno dei gettoni e delle porzioni con uno stile, il richiamo di un
// testo salvato con i suoi parametri, e il modo di aprire il pannello dall'editor del template.

/**
 * Apre il pannello di scrittura per il testo di un livello del template: lo dà l'editor del
 * template, che mostra il pannello sotto la tela
 */
export const WriteLayerContext = createContext<((id: string, fields: string[]) => void) | null>(
  null
)

/** Apre la finestra di una variabile del progetto (dal riquadro di un gettone) */
export const EditVariableContext = createContext<((name: string) => void) | null>(null)

/** Crea una variabile del progetto dal pannello di scrittura (nuova icona, testo scelto) */
export const SaveVariableContext = createContext<((name: string, v: Variable) => void) | null>(null)

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** Un valore di parametro scritto nel richiamo: tra virgolette se contiene separatori */
const argText = (v: string): string => (/[:;"\s{}]/.test(v) ? `"${v.replace(/"/g, '“')}"` : v)

/**
 * Quanti argomenti in ordine aspetta un testo salvato senza nomi, con {1}, {2} nel testo (le
 * variabili create prima dei parametri con nome)
 */
export function numberedCount(text: string): number {
  return Math.max(0, ...[...text.matchAll(/(?<!\\)\{(\d+)[|}]/g)].map((m) => Number(m[1])))
}

/** Segnaposto per i parametri senza valore nelle anteprime */
export const PLACEHOLDER = 'x'

function placeholderCall(name: string, named: string[], numbered: number): string {
  if (named.length)
    return callText(
      name,
      named,
      named.map(() => PLACEHOLDER)
    )
  if (numbered)
    return numberedCall(
      name,
      Array.from({ length: numbered }, () => PLACEHOLDER)
    )
  return `{${name}}`
}

/** Il richiamo con gli argomenti in ordine: {pt:2}, {scambia:3:1} */
export function numberedCall(name: string, values: string[]): string {
  const args = values.map((x) => x.trim())
  while (args.length && !args[args.length - 1]) args.pop()
  return args.length ? `{${name}:${args.map(argText).join(':')}}` : `{${name}}`
}

/** Il richiamo di un testo salvato con i parametri con nome: {pesca:quante=2} */
export function callText(name: string, params: string[], values: string[]): string {
  const args = params
    .map((p, i) => (values[i]?.trim() ? `${p}=${argText(values[i].trim())}` : ''))
    .filter(Boolean)
  return args.length ? `{${name}:${args.join(':')}}` : `{${name}}`
}

/**
 * I campi della carta, che nel pannello non hanno un valore, scritti con il loro nome in blu: così
 * un testo salvato che li richiama ({danni:forza={forza}}) si legge «Danni: forza»
 */
export function fieldNames(fields: string[]): Record<string, string> {
  return Object.fromEntries(fields.map((f) => [f, `[${f}]{color=#2f6fde}`]))
}

/**
 * Il disegno dei gettoni: icone e testi salvati come sulla carta, campi come etichette. base: i
 * valori base dei parametri di una variabile; dentro un gettone composto ({{icona}*{quante}}) un
 * parametro con un valore base prende quello, così l'icona si vede come sulla carta
 */
export function useAtomHtml(
  fields: string[],
  language?: string,
  base?: Record<string, string>
): (raw: string) => string {
  const variables = useContext(VariablesContext)
  const styles = useContext(StylesContext)
  const assets = useContext(AssetsContext)
  // lo stesso elenco di campi ricostruito a ogni disegno non ridisegna i gettoni
  const fieldKey = fields.join('\n')
  const fieldSet = useMemo(() => new Set(fieldKey.split('\n')), [fieldKey])
  const baseKey = JSON.stringify(base ?? {})
  const baseValues = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(JSON.parse(baseKey) as Record<string, string>).filter(
          ([k, x]) => fieldSet.has(k) && x.trim() !== ''
        )
      ),
    [baseKey, fieldSet]
  )
  return useCallback(
    (raw: string): string => {
      const ref = refOf(raw)
      if (ref && fieldSet.has(ref.name))
        return `<span class="write-chip field">${esc(ref.name)}${esc(ref.rest)}</span>`
      if (ref && !variables[ref.name] && !resolveAsset(ref.name, assets).ok)
        return `<span class="write-chip unknown">${esc(raw)}</span>`
      const isText = ref ? variables[ref.name]?.type === 'text' : false
      // un testo con parametri richiamato senza valori mostra una lettera al loro posto
      const v = ref ? variables[ref.name] : undefined
      const shown =
        ref && v?.type === 'text' && !ref.rest
          ? placeholderCall(ref.name, parameterNames(v), numberedCount(v.text))
          : raw
      try {
        const text = substituteFields(shown, {
          // le variabili nella lingua del campo (effetto@en): come sulla carta in quella lingua
          ...variableFields(variables, language),
          ...fieldNames([...fieldSet]),
          ...baseValues
        })
        const html = uniqueSvgIds(
          renderToStaticMarkup(
            <AssetsContext.Provider value={assets}>
              <StylesContext.Provider value={styles}>
                <VariablesContext.Provider value={variables}>
                  <IconPlaceholderContext.Provider value={iconPlaceholder}>
                    <MarkupInline text={text} unit={DOC_UNIT} />
                  </IconPlaceholderContext.Provider>
                </VariablesContext.Provider>
              </StylesContext.Provider>
            </AssetsContext.Provider>
          )
        )
        // {spada*forza}: quante icone lo dice un campo della carta, che qui non ha valore
        const times = ref ? /^\*([^\s{}*]+)/.exec(ref.rest) : null
        const count =
          times && fieldSet.has(times[1])
            ? `<span class="write-chip field">×${esc(times[1])}</span>`
            : ''
        return (isText ? `<span class="write-chip text">${html}</span>` : html) + count
      } catch {
        return `<span class="write-chip unknown">${esc(raw)}</span>`
      }
    },
    [fieldSet, baseValues, variables, styles, assets, language]
  )
}

const SHAPE_BG = new Set<string>(BUILTIN_SHAPES)

/** Nel pannello un parametro senza valore di un'icona composta si vede come una lettera */
const iconPlaceholder = (): string => PLACEHOLDER

/** L'aspetto di una porzione con attributi: colore, grassetto, corsivo… come sulla carta */
export function useSpanLook(): (attrs: string) => Partial<CSSStyleDeclaration> | null {
  const variables = useContext(VariablesContext)
  const styles = useContext(StylesContext)
  const assets = useContext(AssetsContext)
  return useCallback(
    (raw: string) => {
      const pal = palette(variables)
      const a = resolveStyles(parseAttrs(raw).attrs, styles)
      const out: Partial<CSSStyleDeclaration> = {}
      if (a.color) out.color = resolveColor(a.color, pal)
      if (a.highlight) out.backgroundColor = resolveColor(a.highlight, pal)
      // riquadro in linea: un numero bianco in un cerchio colorato resta leggibile
      const box = a.bgColor ?? a.fill
      if (box) {
        out.backgroundColor = resolveColor(box, pal)
        out.padding = '0 0.3em'
        out.borderRadius =
          a.bg === 'circle' || a.radius === 'round'
            ? '1em'
            : a.bg === 'rounded'
              ? '0.3em'
              : '0.15em'
      }
      // sfondo d'immagine ([3]{bg=moneta}): l'immagine dietro il testo, senza tinta
      const img = a.bg && !SHAPE_BG.has(a.bg) ? (imageVariable(a.bg, variables)?.src ?? a.bg) : null
      const file = img ? resolveAsset(img, assets) : null
      if (file?.ok) {
        out.backgroundImage = `url("${assetUrl(file.path)}")`
        out.backgroundSize = 'contain'
        out.backgroundPosition = 'center'
        out.backgroundRepeat = 'no-repeat'
        out.display = 'inline-block'
        out.minWidth = '1.6em'
        out.lineHeight = '1.6em'
        out.textAlign = 'center'
      }
      if (a.border) out.border = `1px solid ${resolveColor(a.border.color, pal)}`
      if (a.weight) out.fontWeight = String(a.weight)
      if (a.italic) out.fontStyle = 'italic'
      if (a.transform === 'upper') out.textTransform = 'uppercase'
      if (a.transform === 'lower') out.textTransform = 'lowercase'
      if (a.transform === 'smallcaps') out.fontVariant = 'small-caps'
      // testo che non va a capo: una linea tratteggiata sotto lo fa vedere nel pannello
      if (a.nowrap) {
        out.whiteSpace = 'nowrap'
        out.borderBottom = '1px dashed currentColor'
      }
      return out
    },
    [variables, styles, assets]
  )
}

/** Il nome di una variabile nuova, con l'errore se non è valido o è già usato */
export function useVariableName(): [
  string,
  (n: string) => void,
  string | null,
  (n: string) => boolean
] {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const [name, setName] = useState('')
  const taken = (n: string): boolean => n in variables
  const error = !name
    ? null
    : !isValidVariableName(name)
      ? t('variable.invalidName')
      : taken(name)
        ? t('variable.exists')
        : null
  return [name, setName, error, taken]
}

/** Il parametro del numero sopra un'immagine */
export const BADGE_PARAM = 'n'

/** Una variabile di testo che scrive il numero `n` sopra l'immagine (o la forma) `bg` */
export function badgeText(bg: string, color = 'white'): string {
  return `[{${BADGE_PARAM}}]{bg=${bg} color=${color}}`
}
