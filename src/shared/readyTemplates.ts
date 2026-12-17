import type { ComponentKind } from './model/template'

// Template pronti (resources/ready-templates): template già fatti, con varianti, variabili,
// immagini, font, un set d'esempio e una nota su come sono fatti, da aggiungere a un progetto da
// «Nuovo template» o con `stella add-template`. Ognuno è un pacchetto (model/package.ts) per
// lingua: resources/ready-templates/<en|it>/<id>.zip, con l'anteprima in
// resources/ready-templates/previews/<id>-<en|it>.png (fronte e retro).

export interface ReadyTemplate {
  id: string
  kind: ComponentKind
  /** Nome del template nel pacchetto di ogni lingua */
  name: { en: string; it: string }
  /** Cosa mostra, in una o due frasi */
  text: { en: string; it: string }
}

export const READY_TEMPLATES: ReadyTemplate[] = [
  {
    id: 'french-card',
    kind: 'card',
    name: { en: 'french card', it: 'carta francese' },
    text: {
      en: 'A full French-suited deck from a single template: pick the suit and the rank, everything else lays itself out.',
      it: 'Un mazzo francese completo da un solo template: scegli seme e valore, tutto il resto si dispone da solo.'
    }
  },
  {
    id: 'color-card',
    kind: 'card',
    name: { en: 'color card', it: 'carta a colori' },
    text: {
      en: 'Full-color cards with numbers and actions, in a pop style.',
      it: 'Carte a colori pieni con numeri e azioni, in stile pop.'
    }
  },
  {
    id: 'character',
    kind: 'card',
    name: { en: 'character', it: 'personaggio' },
    text: {
      en: 'A dark fantasy hero card: stats in medallions, health as a row of hearts, rarity as a variant.',
      it: 'Una carta eroe dark fantasy: statistiche nei medaglioni, la vita come fila di cuori, la rarità come variante.'
    }
  },
  {
    id: 'holo-character',
    kind: 'card',
    name: { en: 'holo character', it: 'personaggio olografico' },
    text: {
      en: 'The character in science fiction: a holographic portrait, stats on plates, health as a segmented bar.',
      it: 'Il personaggio in fantascienza: ritratto olografico, statistiche in piastre, la vita come barra a tacche.'
    }
  },
  {
    id: 'action',
    kind: 'card',
    name: { en: 'action', it: 'azione' },
    text: {
      en: 'A medieval deck-building card: illustration on top, cost in a coin, points in a shield.',
      it: 'Una carta da deck-building medievale: illustrazione in alto, costo in una moneta, punti in uno scudo.'
    }
  },
  {
    id: 'space-action',
    kind: 'card',
    name: { en: 'space action', it: 'azione spaziale' },
    text: {
      en: 'The deck-building card in science fiction: metal panels, a screen, cost and points in hexagons.',
      it: 'La carta da deck-building in fantascienza: pannelli metallici, uno schermo, costo e punti in esagoni.'
    }
  },
  {
    id: 'trading-card',
    kind: 'card',
    name: { en: 'trading card', it: 'carta collezionabile' },
    text: {
      en: 'The trading card game layout, in a stained-glass style.',
      it: 'L’impostazione dei giochi di carte collezionabili, in stile vetrata.'
    }
  },
  {
    id: 'mission',
    kind: 'card',
    name: { en: 'mission', it: 'missione' },
    text: {
      en: 'An objective card on an old nautical chart: requirements as icons and calculated points.',
      it: 'Una carta obiettivo su una carta nautica antica: requisiti a icone e punti calcolati.'
    }
  },
  {
    id: 'event',
    kind: 'card',
    name: { en: 'event', it: 'evento' },
    text: {
      en: 'A landscape almanac event card, with the season in an engraved medallion.',
      it: 'Una carta evento orizzontale da almanacco, con la stagione in un medaglione inciso.'
    }
  },
  {
    id: 'resource',
    kind: 'token',
    name: { en: 'resource', it: 'risorsa' },
    text: {
      en: 'A 25 mm round token in enamel and metal: bronze, silver and gold by value.',
      it: 'Un segnalino tondo da 25 mm in smalto e metallo: bronzo, argento e oro secondo il valore.'
    }
  },
  {
    id: 'flat-resource',
    kind: 'token',
    name: { en: 'flat resource', it: 'risorsa piatta' },
    text: {
      en: 'The resource in a flat modern style.',
      it: 'La risorsa in grafica moderna piatta.'
    }
  },
  {
    id: 'number-token',
    kind: 'token',
    name: { en: 'number token', it: 'numerico' },
    text: {
      en: 'A 20 mm chip-style token, for damage, coins or points.',
      it: 'Un segnalino da 20 mm in stile fiche, per danni, monete o punti.'
    }
  },
  {
    id: 'terrain',
    kind: 'tile',
    name: { en: 'terrain', it: 'terreno' },
    text: {
      en: 'A 50 mm watercolor hex tile, with a number disc and probability dots.',
      it: 'Una tessera esagonale da 50 mm ad acquerello, con il gettone numerato e i puntini di probabilità.'
    }
  },
  {
    id: 'player-board',
    kind: 'board',
    name: { en: 'player board', it: 'plancia' },
    text: {
      en: 'A landscape A5 sci-fi player board, with numbered tracks, a card space and a turn summary.',
      it: 'Una plancia A5 orizzontale in fantascienza, con tracciati numerati, spazio per una carta e riepilogo del turno.'
    }
  },
  {
    id: 'track-board',
    kind: 'board',
    name: { en: 'track board', it: 'tabellone' },
    text: {
      en: 'An A3 board with the score track around the edge, an illustrated plate and spaces for deck and discards.',
      it: 'Un tabellone A3 con il percorso dei punti sul bordo, una tavola illustrata e gli spazi per mazzo e scarti.'
    }
  },
  {
    id: 'icon-die',
    kind: 'die',
    name: { en: 'icon die', it: 'dado a icone' },
    text: {
      en: 'A bright 16 mm d6, one face per row.',
      it: 'Un d6 da 16 mm a colori vivaci, una faccia per riga.'
    }
  }
]

export const readyTemplate = (id: string): ReadyTemplate | undefined =>
  READY_TEMPLATES.find((t) => t.id === id)

/** La lingua dei pacchetti per l'interfaccia: italiano o, per tutte le altre, inglese */
export const readyLanguage = (lang: string): 'en' | 'it' => (lang === 'it' ? 'it' : 'en')
