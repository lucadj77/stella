import { TEMPLATE_COLUMN } from '../../../shared/model/inherit'
import type { LoadedProject } from '../../../shared/project'

/**
 * I template usati: quelli dei set, quelli scelti per singole carte (colonna template) e, per
 * ognuno, i template da cui deriva, che servono a disegnarlo
 */
export function usedTemplateNames(project: LoadedProject): Set<string> {
  const used = new Set<string>()
  for (const s of project.sets) {
    used.add(s.template)
    const col = s.data?.headers.indexOf(TEMPLATE_COLUMN) ?? -1
    if (col >= 0) for (const row of s.data!.rows) if (row[col]) used.add(String(row[col]).trim())
  }
  const byName = new Map(project.templates.map((t) => [t.name, t]))
  for (const name of [...used]) {
    let base = byName.get(name)?.extends
    while (base && !used.has(base)) {
      used.add(base)
      base = byName.get(base)?.extends
    }
  }
  return used
}
