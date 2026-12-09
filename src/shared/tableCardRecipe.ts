// L'assistente dei punti per componente: invece di scrivere la formula di una riga `card score`,
// si sceglie una o più "ricette" in parole semplici, che diventano la formula. La formula si può
// rileggere come ricette solo se ha la forma che l'assistente scrive; se no resta una formula libera.

/** Dove guardare intorno al componente */
export type RecipeGroup = 'line' | 'row' | 'col' | 'adjacent' | 'around' | 'on' | 'grid'

export const RECIPE_GROUPS: RecipeGroup[] = [
  'line',
  'row',
  'col',
  'adjacent',
  'around',
  'on',
  'grid'
]

/** Un numero di punti: un numero o un campo del componente (`{card.ptA}`) */
export type Points = string

export type Recipe =
  /** Vale il numero scritto sul componente (un suo campo) */
  | { kind: 'value'; field: string }
  /** Tot punti per ogni componente vicino che ha un campo uguale a un valore (o a un suo campo) */
  | {
      kind: 'each'
      group: RecipeGroup
      /** Solo i componenti di questo set; vuoto = tutti */
      set?: string
      /** Il campo da confrontare; vuoto = ogni componente conta */
      field?: string
      /** Il valore: un testo o un campo del componente ({card.a}) */
      value?: string
      points: Points
    }
  /** Bonus se i componenti vicini hanno un campo tutto uguale o tutto diverso */
  | {
      kind: 'same'
      group: RecipeGroup
      field: string
      /** Quanti ne servono perché valga (0 = nessun minimo) */
      need: number
      same: Points
      different: Points
    }
  /** Una formula scritta a mano */
  | { kind: 'free'; formula: string }

export interface RecipeSet {
  parts: Recipe[]
  /** Mai sotto 0 */
  minZero: boolean
}

const isNumber = (v: string): boolean => /^-?\d+(?:[.,]\d+)?$/.test(v.trim())

/** Un valore di filtro: `{card.x}` com'è, un testo tra virgolette se ha spazi */
const filterValue = (v: string): string =>
  /^\{card\.[^{}]+\}$/.test(v) || !/[\s,;"]/.test(v) ? v : `"${v.replace(/"/g, '')}"`

/** Il pezzo di formula di una ricetta (senza segno davanti) */
function partFormula(r: Recipe): string {
  switch (r.kind) {
    case 'value':
      return `{card.${r.field}}`
    case 'each': {
      const filters = [
        r.set ? `set=${filterValue(r.set)}` : '',
        r.field && r.value ? `${r.field}=${filterValue(r.value)}` : ''
      ].filter(Boolean)
      const count = `COUNT(${[r.group, ...filters].join(', ')})`
      const pts = r.points.trim() || '1'
      return pts === '1' ? count : pts === '-1' ? `-${count}` : `${pts}*${count}`
    }
    case 'same': {
      const n = `COUNT(${r.group})`
      const d = `DISTINCT(${r.group}.${r.field})`
      const same = r.same.trim() || '0'
      const diff = r.different.trim() || '0'
      const inner = `IF(${d} = 1; ${same}; IF(${d} = ${n}; ${diff}; 0))`
      return r.need > 0 ? `IF(${n} < ${r.need}; 0; ${inner})` : `IF(${n} = 0; 0; ${inner})`
    }
    case 'free':
      return r.formula.replace(/^\s*=/, '').trim() || '0'
  }
}

/** La formula (con = davanti) delle ricette */
export function recipeFormula(set: RecipeSet): string {
  const parts = set.parts.map(partFormula).filter(Boolean)
  let body = ''
  parts.forEach((p, i) => {
    if (i === 0) body = p
    else if (p.startsWith('-')) body += ` - ${p.slice(1)}`
    else body += ` + ${p}`
  })
  if (!body) body = '0'
  return set.minZero ? `=MAX(0; ${body})` : `=${body}`
}

const GROUP = `(${RECIPE_GROUPS.join('|')})`
const POINTS = '(-?\\d+(?:[.,]\\d+)?|\\{card\\.[^{}]+\\})'
const VALUE = '("[^"]*"|\\{card\\.[^{}]+\\}|[^\\s,;()"]+)'

/** Rilegge un pezzo di formula come ricetta; null se non ha una forma nota */
function partRecipe(src: string): Recipe | null {
  const p = src.trim()
  let m = /^\{card\.([^{}]+)\}$/.exec(p)
  if (m) return { kind: 'value', field: m[1] }
  m = new RegExp(
    `^(?:${POINTS}\\s*\\*\\s*)?COUNT\\(${GROUP}(?:,\\s*set=${VALUE})?(?:,\\s*([\\p{L}\\p{N}_-]+)=${VALUE})?\\)$`,
    'u'
  ).exec(p)
  if (m) {
    const un = (v?: string): string | undefined => v?.replace(/^"(.*)"$/, '$1')
    return {
      kind: 'each',
      group: m[2] as RecipeGroup,
      ...(m[3] ? { set: un(m[3]) } : {}),
      ...(m[4] ? { field: m[4], value: un(m[5]) } : {}),
      points: m[1] ?? '1'
    }
  }
  m = new RegExp(
    `^IF\\(COUNT\\(${GROUP}\\) (<|=) (\\d+); 0; IF\\(DISTINCT\\(\\1\\.([\\p{L}\\p{N}_-]+)\\) = 1; ${POINTS}; IF\\(DISTINCT\\(\\1\\.\\4\\) = COUNT\\(\\1\\); ${POINTS}; 0\\)\\)\\)$`,
    'u'
  ).exec(p)
  if (m) {
    const need = m[2] === '<' ? Number(m[3]) : 0
    return {
      kind: 'same',
      group: m[1] as RecipeGroup,
      field: m[4],
      need,
      same: m[5],
      different: m[6]
    }
  }
  return null
}

/** Divide una somma ai + e - fuori dalle parentesi; il segno meno resta sul pezzo */
function splitSum(src: string): string[] {
  const out: string[] = []
  let depth = 0
  let cur = ''
  let quote = false
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (ch === '"') quote = !quote
    if (!quote && ch === '(') depth++
    if (!quote && ch === ')') depth--
    if (!quote && depth === 0 && (ch === '+' || ch === '-') && /\s/.test(src[i - 1] ?? '')) {
      out.push(cur)
      cur = ch === '-' ? '-' : ''
      continue
    }
    cur += ch
  }
  out.push(cur)
  return out.map((x) => x.trim()).filter((x) => x && x !== '-')
}

/** Rilegge una formula come ricette; una formula di forma diversa diventa una ricetta libera */
export function formulaRecipes(formula: string): RecipeSet {
  let body = formula.replace(/^\s*=/, '').trim()
  let minZero = false
  const mz = /^MAX\(0;\s*(.*)\)$/s.exec(body)
  if (mz) {
    minZero = true
    body = mz[1].trim()
  }
  const parts: Recipe[] = []
  for (const piece of splitSum(body)) {
    const neg = piece.startsWith('-')
    const r = partRecipe(neg ? piece.slice(1).trim() : piece)
    if (!r)
      return {
        parts: [{ kind: 'free', formula: formula.replace(/^\s*=/, '').trim() }],
        minZero: false
      }
    if (neg) {
      if (r.kind !== 'each' || !isNumber(r.points))
        return {
          parts: [{ kind: 'free', formula: formula.replace(/^\s*=/, '').trim() }],
          minZero: false
        }
      r.points = `-${r.points}`
    }
    parts.push(r)
  }
  return { parts: parts.length ? parts : [{ kind: 'free', formula: '0' }], minZero }
}
