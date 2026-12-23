/** Nome libero per un template nuovo: il nome scelto, poi «nome 2», «nome 3»… */
export function freeTemplateName(name: string, taken: string[]): string {
  let out = name
  for (let n = 2; taken.includes(out); n++) out = `${name} ${n}`
  return out
}
