// Il collegamento di un ospite al tavolo in rete, come lo vede la finestra del tavolo
import type { NetGame, NetPerson, NetRequest } from '../../../shared/tableNet'
import type { TableCard } from '../../../shared/table'

export interface GuestLink {
  you: NetPerson
  people: NetPerson[]
  game: NetGame | null
  request(r: NetRequest): void
  /** Un avviso dell'host (blocchi, automazioni) da mostrare, e chi lo ha mostrato lo toglie */
  notice: string | null
  clearNotice(): void
  /** Le facce nascoste che l'host ha mandato a chi guarda (Maiusc), per pezzo */
  faces: Record<string, TableCard>
}

/** La versione web pubblica, per gli ospiti quando l'app non ha la sua (beta: ha il tavolo) */
export const PUBLIC_WEB = 'https://stella.lucadj.eu/beta/'

/** Il link da dare agli ospiti per un indirizzo del server */
export const guestLink = (address: string, servesPage: boolean): string =>
  `${servesPage ? `${address}/` : PUBLIC_WEB}?join=${encodeURIComponent(address)}`

/** L'indirizzo dell'host dalla barra degli indirizzi, senza la barra finale */
export const joinAddress = (): string | null => {
  const v = new URLSearchParams(location.search).get('join')
  return v ? v.replace(/\/+$/, '') : null
}
