// Un lettore XML minimo, senza DOM: basta per i file di Office (docx) letti sia nell'app sia
// nei test. Niente DTD né spazi dei nomi risolti: i nomi restano con il prefisso (w:p, a:blip).

export interface XmlNode {
  name: string
  attrs: Record<string, string>
  children: XmlChild[]
}

export type XmlChild = XmlNode | string

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

export function decodeXml(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1))
      return Number.isFinite(code) ? String.fromCodePoint(code) : m
    }
    return ENTITIES[e] ?? m
  })
}

/** L'albero del documento; la radice finta «#doc» contiene l'elemento principale */
export function parseXml(xml: string): XmlNode {
  const root: XmlNode = { name: '#doc', attrs: {}, children: [] }
  const stack: XmlNode[] = [root]
  const tag =
    /<(\/?)([^\s/>!?]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<![^>]*>/g
  let last = 0
  for (const m of xml.matchAll(tag)) {
    const top = stack[stack.length - 1]
    if (m.index > last) top.children.push(decodeXml(xml.slice(last, m.index)))
    last = m.index + m[0].length
    if (m[5] !== undefined) {
      top.children.push(m[5])
      continue
    }
    if (!m[2]) continue
    if (m[1]) {
      // chiusura: si risale fino all'elemento con quel nome
      for (let i = stack.length - 1; i > 0; i--)
        if (stack[i].name === m[2]) {
          stack.length = i
          break
        }
      continue
    }
    const attrs: Record<string, string> = {}
    for (const a of (m[3] ?? '').matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
      attrs[a[1]] = decodeXml(a[2] ?? a[3] ?? '')
    const node: XmlNode = { name: m[2], attrs, children: [] }
    top.children.push(node)
    if (!m[4]) stack.push(node)
  }
  if (last < xml.length) stack[stack.length - 1].children.push(decodeXml(xml.slice(last)))
  return root
}

export const isNode = (c: XmlChild | undefined): c is XmlNode => typeof c === 'object'

/** I figli con quel nome */
export const kids = (n: XmlNode | undefined, name: string): XmlNode[] =>
  n ? n.children.filter((c): c is XmlNode => isNode(c) && c.name === name) : []

/** Il primo figlio con quel nome */
export const kid = (n: XmlNode | undefined, name: string): XmlNode | undefined =>
  n?.children.find((c): c is XmlNode => isNode(c) && c.name === name)

/** Il primo discendente con quel nome, a qualsiasi profondità */
export function find(n: XmlNode | undefined, name: string): XmlNode | undefined {
  if (!n) return undefined
  for (const c of n.children) {
    if (!isNode(c)) continue
    if (c.name === name) return c
    const f = find(c, name)
    if (f) return f
  }
  return undefined
}

/** Tutti i discendenti con quel nome */
export function findAll(n: XmlNode | undefined, name: string, out: XmlNode[] = []): XmlNode[] {
  if (!n) return out
  for (const c of n.children) {
    if (!isNode(c)) continue
    if (c.name === name) out.push(c)
    findAll(c, name, out)
  }
  return out
}
