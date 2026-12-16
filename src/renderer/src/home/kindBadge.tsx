import { kindOf, type Template } from '../../../shared/model/template'
import { DieIcon, KindIcon } from '../export/exportIcons'
import type { Translate } from '../i18n/context'
import type { HomeKind } from './HomeList'

// Il tipo di un componente per le schede delle case: il bollino nell'angolo e il gruppo del
// filtro per tipo. I dadi mostrano la forma della loro faccia, il filtro li tiene tutti insieme.

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

export function homeKind(
  t: Translate,
  template: Pick<Template, 'kind' | 'die'> | null | undefined
): HomeKind {
  const k = kindOf(template)
  const icon = <KindIcon kind={k} size={18} />
  return {
    key: k,
    label: t(`kind.${k}`),
    // le righe di un dado sono le sue facce: nel filtro si contano i dadi
    many: k === 'die' ? t('home.kindDice') : capital(t(`kind.${k}.many`)),
    icon,
    badge: k === 'die' && template?.die ? <DieIcon die={template.die} size={18} /> : icon
  }
}
