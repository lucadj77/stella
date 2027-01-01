# Specifica funzionale

Definisce gli oggetti dell'app, le proprietà modificabili di ciascuno, variabili, stili, campi calcolati ed esportazione. Le unità sono millimetri, i colori `#RRGGBB` o `#RRGGBBAA`, le dimensioni del testo in punti (pt).

Ogni proprietà segnata con ◆ può essere esposta in tabella, cioè diventare una colonna del foglio dati (`livello.proprietà`) modificabile carta per carta. Le altre valgono per tutte le carte del template.

## 1. Proprietà comuni a tutti i livelli

| Proprietà            | Valori                                                       | Note                                                                 |
| -------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------- |
| nome                 | testo univoco nel template                                   | è anche il nome della colonna nel foglio                             |
| visibile ◆           | sì/no                                                        |                                                                      |
| bloccato             | sì/no                                                        | non selezionabile sulla tela                                         |
| x, y ◆               | mm                                                           | posizione dell'angolo in alto a sinistra rispetto al bordo di taglio |
| larghezza, altezza ◆ | mm                                                           |                                                                      |
| rotazione ◆          | gradi                                                        | attorno al punto di ancoraggio                                       |
| punto di ancoraggio  | 9 posizioni                                                  | centro di rotazione; resta fermo cambiando le misure dal pannello    |
| opacità ◆            | 0–100%                                                       |                                                                      |
| fusione              | normale, moltiplica, scolora, sovrapponi                     |                                                                      |
| ombra                | colore, sfocatura, distanza x e y                            |                                                                      |
| vincoli              | sinistra, destra, centro, entrambi (orizzontale e verticale) | comportamento quando cambia la dimensione del template o del gruppo  |
| sorgente del valore  | fissa, colonna, formula                                      | vedi sezione 7                                                       |

Stato (ottobre 2026): fusione e vincoli ci sono. I vincoli si applicano quando si cambia il formato del template scegliendo "lascia i livelli"; "scala" ridimensiona il livello in proporzione alla carta. Nei gruppi vale il vincolo di ciascun figlio. Nelle celle il contorno si scrive `colore/spessore/tratteggio`, per esempio `red/0.3/dashed` o `#333/0.5/dotted`.

**Avanzate.** Nel pannello proprietà ogni sezione mostra sempre le voci più usate e raccoglie le altre in **Avanzate**, chiusa (si ricorda se la si apre). Passando sopra una voce compare a sinistra una freccia: ↓ la sposta in Avanzate, ↑ la riporta tra quelle sempre visibili. La disposizione è una preferenza dell'interfaccia, uguale per tutti i progetti, per sezione (geometria, aspetto, testo, immagine, forma); **Ripristina la disposizione predefinita** in fondo ad Avanzate torna a quella di base. Di base stanno in Avanzate: punto di ancoraggio e vincoli; fusione, dissolvenza, ombra e blocco; per il testo spaziatura tra lettere e paragrafi, rientro, margini interni, maiuscole, sottolineato, barrato, a capo e contorno; per le immagini riflessioni, regolazioni, raggio, contorno e immagine mancante.

La dissolvenza dell'opacità (pannello Aspetto) rende il livello trasparente in modo graduale. Si sceglie la direzione (verso il basso, l'alto, destra, sinistra, con un angolo, verso i bordi o verso il centro) e con tre cursori dove comincia, dove finisce e quanto resta visibile alla fine; una barra mostra l'effetto. Non si imposta dal foglio.

## 2. Testo

| Proprietà                | Valori                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------- |
| contenuto ◆              | testo con formattazione inline e variabili (sezione 2.1)                           |
| stile                    | nome di uno stile di testo (sezione 6)                                             |
| font, peso, corsivo ◆    | famiglia di Google Fonts o font del progetto                                       |
| dimensione ◆             | pt                                                                                 |
| colore ◆                 | colore o variabile colore                                                          |
| allineamento orizzontale | sinistra, centro, destra, giustificato                                             |
| allineamento verticale   | alto, centro, basso                                                                |
| interlinea               | % della dimensione                                                                 |
| spaziatura caratteri     | ‰                                                                                  |
| spaziatura paragrafi     | mm                                                                                 |
| rientro prima riga       | mm                                                                                 |
| margini interni          | mm sui quattro lati                                                                |
| trasformazione           | nessuna, MAIUSCOLO, minuscolo, Iniziali                                            |
| decorazione              | sottolineato, barrato                                                              |
| contorno del testo       | colore, spessore in mm o in % della dimensione del testo                           |
| adattamento              | nessuno, riduci per stare nel riquadro (dimensione minima e massima), tronca con … |
| a capo                   | automatico, nessuno; righe bilanciate (di lunghezza simile, fino a 6 righe)        |
| icone inline             | altezza rispetto alla riga (%), spostamento verticale                              |

Stato: ci sono tutte le proprietà della tabella tranne il troncamento con … e la trasformazione in Iniziali, che segue la regola del browser (ogni parola). I margini interni sono uguali sui quattro lati o, con **Margini per lato**, diversi per ciascuno. Senza a capo automatico ogni paragrafo resta su una riga.

### 2.1 Markup del testo

Il testo si salva, nel progetto e nel foglio, con un unico markup: Markdown per la formattazione di base più un'estensione per colore, dimensione, evidenziazione e stili. L'editor della carta lo mostra già formattato e lo scrive tramite la barra strumenti, ma si può scrivere a mano anche in Excel. Non si usa HTML.

#### Markdown

| Scrivi                       | Ottieni                                                                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `**testo**`                  | grassetto                                                                                                                                                                            |
| `*testo*`                    | corsivo                                                                                                                                                                              |
| `++testo++`                  | sottolineato                                                                                                                                                                         |
| `~~testo~~`                  | barrato                                                                                                                                                                              |
| `==testo==`                  | evidenziato con il colore di evidenziazione del progetto                                                                                                                             |
| `^testo^` / `~testo~`        | apice / pedice                                                                                                                                                                       |
| `# Titolo`, `## Sottotitolo` | paragrafo con lo stile `heading1` / `heading2`                                                                                                                                       |
| `> testo`                    | paragrafo con lo stile `note`                                                                                                                                                        |
| `- voce` / `1. voce`         | elenco puntato / numerato                                                                                                                                                            |
| `---`                        | linea separatrice                                                                                                                                                                    |
| a capo                       | nuovo paragrafo                                                                                                                                                                      |
| riga vuota                   | paragrafo vuoto (spazio verticale)                                                                                                                                                   |
| `\` a fine riga              | a capo senza nuovo paragrafo                                                                                                                                                         |
| `<br>`                       | a capo dove il testo sta su una riga sola (celle delle tabelle dei documenti, etichette dell'anatomia, testi dello schema del tavolo); è l'unico HTML letto, `\<br>` lo scrive com'è |
| `_testo_`                    | non va mai a capo, come `[testo]{nowrap}`                                                                                                                                            |
| `{balance} testo`            | righe di lunghezza simile quando il paragrafo va a capo, anche in uno stile; titoli dei documenti, etichette dell'anatomia e testi dello schema lo sono sempre                       |

Gli stili `heading1`, `heading2` e `note` esistono in ogni progetto e si modificano come gli altri. Da `heading1` a `heading6`, se il progetto li definisce, danno l'aspetto anche ai titoli `#`…`######` dei documenti (`headingAttrs` in model/document.ts): gli attributi dello stile prevalgono sulle impostazioni del documento, `size=` in percentuale è del corpo del testo, `{center}` sul titolo prevale sullo stile; quelli predefiniti valgono solo per le carte. In Word lo stile va nei run del titolo, sopra lo stile Heading N; l'export Markdown non lo porta.

Diversamente dal Markdown, ogni a capo inizia un nuovo paragrafo: è ciò che ci si aspetta scrivendo in una cella di Excel con Alt+Invio. Gli asterischi staccati dal testo (`3 * 4`) restano asterischi.

#### Attributi: `[testo]{...}`

Le parentesi quadre delimitano il testo, le graffe subito dopo dicono come formattarlo. Gli attributi si combinano separati da spazi. Le parole chiave sono in inglese, come tutti gli identificatori dell'app (sezione 2.2).

**Carattere**

| Attributo                               | Esempio                                       | Effetto                                                                                         |
| --------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `.name`                                 | `[pino]{.keyword}`                            | applica uno stile                                                                               |
| `color=`                                | `[Attenzione]{color=red}` · `{color=#A33A2A}` | colore del testo, da palette o esadecimale                                                      |
| `highlight=`                            | `[raro]{highlight=yellow}`                    | colore di evidenziazione dietro il testo                                                        |
| `size=`                                 | `{size=14}` · `{size=+2}` · `{size=80%}`      | dimensione in pt, relativa o in percentuale                                                     |
| `font=`                                 | `{font=Cinzel}` · `{font=Open_Sans}`          | famiglia; `_` al posto degli spazi                                                              |
| `weight=`                               | `{weight=800}`                                | peso del carattere                                                                              |
| `stroke=`                               | `{stroke=white/0.3}` · `{stroke=white/8%}`    | contorno delle lettere: colore/spessore in mm o in % della dimensione del testo                 |
| `spacing=`                              | `{spacing=50}`                                | spaziatura caratteri in ‰, vale anche per le immagini nel testo                                 |
| `features=`                             | `[1904]{features=lnum}`                       | caratteristiche OpenType separate da virgole; sostituiscono quelle del livello per quella parte |
| `raise=`                                | `{raise=1}`                                   | spostamento dalla linea di base in pt                                                           |
| `upper`, `lower`, `smallcaps`           | `[Fase]{smallcaps}`                           | trasformazione                                                                                  |
| `nowrap`                                | `[4 monete]{nowrap}`                          | la porzione non va a capo                                                                       |
| `bold`, `italic`, `underline`, `strike` | `{.flavor italic}`                            | come i segni Markdown, utili negli stili                                                        |
| `left`, `center`, `right`, `justify`    | `{.flavor center}`                            | allineamento, solo per un paragrafo o in uno stile                                              |

**Riquadro attorno al testo**

Trasformano la porzione di testo in un riquadro in linea, che segue la riga come un'icona.

| Attributo     | Esempio                             | Effetto                                                                                  |
| ------------- | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `border=`     | `[Rapido]{border=red/0.3}`          | bordo attorno al testo, colore/spessore in mm                                            |
| `fill=`       | `[Rapido]{fill=#EDE4D3}`            | colore di sfondo del riquadro                                                            |
| `radius=`     | `{radius=1}` · `{radius=round}`     | raggio degli angoli in mm, `round` per una pillola o un cerchio                          |
| `pad=`        | `{pad=0.5}` · `{pad=0.5/1}`         | margine interno in mm (verticale/orizzontale)                                            |
| `bg=`         | `[7]{bg=square}` · `[3]{bg=shield}` | immagine di sfondo: una variabile immagine o un file; il testo è centrato sopra          |
| `bg-color=`   | `{bg=shield bg-color=blue}`         | tinta dell'immagine di sfondo                                                            |
| `bg-size=`    | `{bg-size=140%}` · `{bg-size=4}`    | dimensione dello sfondo rispetto alla riga o in mm; di base si adatta al testo più `pad` |
| `text-raise=` | `[-1]{bg=cuore text-raise=1}`       | sposta in su (in pt, negativo in giù) solo il testo dentro il riquadro, non il riquadro  |

Esempi:

- `[7]{bg=square color=white weight=800}`: il numero 7 in bianco dentro l'icona quadrata.
- `[3]{bg=shield bg-color=blue color=white size=-1}`: un 3 dentro uno scudo colorato di blu.
- `[{forza}]{bg=circle bg-color=red color=white}`: il valore del campo forza dentro un cerchio rosso.
- `[Rapido]{border=red/0.3 radius=round pad=0.3/1}`: una parola chiave in una pillola bordata.

Le forme `circle`, `square`, `rounded`, `hexagon` e `diamond` sono sempre disponibili come sfondo senza definire variabili.

#### Variabili e campi

| Scrivi                                   | Ottieni                                                                                                           |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `{spada}`                                | variabile del progetto (icona, testo formattato, colore, valore)                                                  |
| `{forza}`                                | valore di un campo della carta, anche calcolato                                                                   |
| `{spada*3}` · `{spada*forza}`            | icona ripetuta tre volte o tante volte quanto vale il campo                                                       |
| `{img}` · `{img*3}`                      | l'immagine che il livello immagine `img` mostra su quella carta, una o tre volte                                  |
| `{pesca:2}` · `{scambia:dai=3:ricevi=1}` | variabile di testo con parametri: `{quante}`, `{dai}`, `{ricevi}` (o `{1}`, `{2}`) nel suo testo prendono 2, 3, 1 |
| `\{`, `\*`, `\[`                         | carattere letterale                                                                                               |

Se una variabile e un campo hanno lo stesso nome vince il campo, e l'app lo segnala. Il nome di un livello immagine (o della colonna da cui prende il valore) richiama l'immagine che quel livello mostra sulla carta, non il nome del file: con `img` = `spada`, `Ottieni {img}` disegna la spada. Nelle ripetizioni anche un campo di testo dà il nome dell'immagine: con `risorsa` = `legno` o `{legno}`, `{risorsa*2}` vale `{legno*2}`.

`{nome}` che non è né un campo né una variabile si cerca tra le immagini di `assets/` (sezione 3.1) e si disegna come icona alta quanto la riga. Se non si trova, il testo resta com'è, sottolineato in rosso, e il problema compare sotto la carta.

#### Aiuto alla scrittura

Nell'editor della carta, nei campi di testo del pannello e nelle celle della tabella:

- digitando `{` compaiono variabili e campi, con anteprima;
- dentro `{...}` dopo `]` compaiono gli attributi, ciascuno con una riga che spiega cosa fa, poi i valori possibili (stili dopo `.`, colori dopo `color=`, forme dopo `bg=`);
- il markup è colorato e gli errori (attributo sconosciuto, variabile inesistente, immagine ambigua) sono sottolineati con la spiegazione al passaggio del mouse.

Stato attuale: i suggerimenti funzionano nel pannello proprietà, nei campi della carta e nelle celle della tabella (↑↓ per scegliere, Invio o Tab per inserire, Esc per chiudere); gli errori sono elencati sotto il campo e sotto la carta. Mentre si scrive, il campo colora il markup: graffe e quadre, nomi di campi e variabili, stili, attributi e valori, segni Markdown e caratteri letterali; gli errori sono sottolineati. Tra i suggerimenti le variabili immagine mostrano l'icona, e sotto l'elenco si vede l'anteprima della variabile scelta: l'icona, il testo già formattato, il colore o il valore.

#### Editor del formato e degli stili

Nei campi del pannello e della carta, il pulsante "Aa Formatta…" apre un editor visuale degli attributi: si seleziona del testo (che diventa `[testo]{...}`) oppure si mette il cursore dentro una porzione `[testo]{...}` esistente per modificarla. L'editor mostra un'anteprima, i campi per ciascun attributo e il testo degli attributi come si scrive, sincronizzato. "Rimuovi formattazione" toglie le parentesi; "Salva come stile…" salva gli attributi come stile del progetto e sostituisce la formattazione con `{.nome}`.

Gli stili del progetto sono elencati nella sezione "Stili" della barra laterale e si modificano con lo stesso editor; uno stile del progetto con il nome di uno predefinito lo sostituisce. Rinominare uno stile aggiorna i testi che lo usano (`{.nome}`, `[testo]{.nome}`), lo stile dei livelli e gli stili che si basano su di esso.

#### Esempio completo

```
# Cavaliere
Quando attacchi, pesca **una carta**.
Bonus +1 {spada} contro i [pino]{.keyword}.
Costo: [3]{bg=circle bg-color=blue color=white}

{.flavor center} *Il castello non cadrà stanotte.*
```

### 2.2 Lingua

L'interfaccia è in inglese, con la traduzione italiana come prima lingua aggiuntiva. Tutto ciò che si scrive nei file resta in inglese e non dipende dalla lingua dell'interfaccia: parole chiave del markup, nomi degli stili predefiniti, funzioni delle formule, chiavi dei file di progetto, colonna `amount`, forme predefinite. I nomi scelti dall'utente (livelli, campi, variabili, stili, set) restano come li scrive.

### 2.3 Font

Un font si indica con il nome della famiglia (`Cinzel`, `Open Sans`), nel livello o nel markup (`font=Open_Sans`). Al posto del nome si può scrivere una variabile di testo tra graffe, `{titoli}`, nel campo del font, negli stili e nel markup (`font={titoli}`): cambiando il testo della variabile cambia il font di tutti i livelli che la usano, come per le variabili colore. Il campo del font propone le variabili di testo e mostra il font che ne risulta.

- I file di font del progetto stanno in `assets/fonts/` (`.ttf`, `.otf`, `.woff`, `.woff2`), anche in sottocartelle. All'apertura del progetto l'app legge da ogni file famiglia, peso e stile, compresi i font variabili, e li usa in anteprima e nell'esportazione; dopo aver copiato un font serve **Ricarica**. Se un file non si legge, la famiglia è il nome della sottocartella (`fonts/Open Sans/...`) o la parte del nome del file prima di `-`.
- Nunito, il font predefinito, è incluso nell'app e funziona senza rete.
- Anche i font installati sul computer si possono usare, ma un progetto che li usa non si vede uguale su un altro computer: conviene copiarli in `assets/fonts/` quando la licenza lo permette.
- Un font che non è né nel progetto, né nell'app, né installato viene segnalato sotto la carta, sotto il campo del font e al termine dell'esportazione. Il testo usa intanto un font predefinito.

## 3. Immagine

| Proprietà                 | Valori                                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| sorgente ◆                | file in `assets/`, variabile immagine, oppure colonna o formula che restituisce un nome di file (risoluzione dei nomi: sezione 3.1) |
| ritaglio ◆                | parte dell'immagine da usare: x, y, larghezza, altezza in % del file; nessuno = immagine intera                                     |
| adattamento               | riempi (ritaglia), riempi (lascia uscire), adatta (bande vuote), allunga, dimensione originale, ripeti                              |
| allineamento interno      | 9 posizioni                                                                                                                         |
| zoom, spostamento x e y ◆ | %, mm                                                                                                                               |
| rotazione dell'immagine ◆ | gradi; ruota l'immagine dentro il riquadro, che resta fermo                                                                         |
| specchia                  | orizzontale, verticale ◆                                                                                                            |
| tinta ◆                   | colore e intensità; ricolora le icone monocromatiche                                                                                |
| regolazioni               | scala di grigi, luminosità, contrasto, saturazione                                                                                  |
| raggio angoli             | mm                                                                                                                                  |
| contorno                  | colore, spessore                                                                                                                    |
| immagine mancante         | mostra segnaposto, nascondi livello                                                                                                 |

Stato: **ripeti** affianca l'immagine alla sua dimensione originale (300 DPI per le immagini raster; per gli SVG width e height in pixel CSS, con `1em` pari a 16 px, oppure il viewBox se mancano o sono in percentuale), a partire dalla posizione data dall'allineamento interno; lo zoom cambia la dimensione delle piastrelle. Con una variabile immagine che ha uno sfondo (`bg`) ogni piastrella è la variabile intera, sfondo compreso, come nel testo; con gli altri adattamenti lo sfondo occupa il riquadro del livello. La rotazione dell'immagine gira intorno al centro dell'immagine; l'adattamento tiene conto della rotazione: con **riempi** l'immagine ruotata copre sempre tutto il riquadro (vale anche per **riempi (lascia uscire)**, che ha la stessa misura ma non ritaglia: la parte che esce dal riquadro resta visibile, fino al bordo della carta; utile con zoom oltre il 100% o per un'immagine che sborda di proposito), con **adatta** ci sta tutta dentro. Un'immagine orizzontale ruotata di 90° riempie così un riquadro verticale senza bande. Con **ripeti** ruota tutta la trama. Il **ritaglio** non modifica il file: sceglie la parte dell'immagine che il livello usa, e adattamento, allineamento, zoom e rotazione trattano quella parte come se fosse l'immagine intera. Si sceglie con il pulsante **Ritaglia…**, che mostra l'immagine intera con un rettangolo da spostare e ridimensionare, libero o con le proporzioni del riquadro del livello (così con **riempi** non si perde altro), oppure con i campi in percentuale. Nel foglio la colonna `livello.crop` vale `x y larghezza altezza` in percentuale (`10 0 50 50`; il simbolo % è facoltativo), `none` per l'immagine intera anche se il template ha un ritaglio, vuota per il ritaglio del template. Le regolazioni si applicano prima della tinta. Il contorno può essere continuo, tratteggiato o a punti, come quello delle forme.

### 3.1 Risoluzione dei nomi di file

Ovunque si indichi un'immagine (livello, campo, formula, variabile, `bg=`) basta il nome del file, senza percorso e senza estensione. Accanto al campo dell'immagine, nel pannello delle proprietà e nei campi della carta, un pulsante apre le miniature delle immagini di `assets/`, con ricerca approssimata per nome e filtro per cartella; un clic scrive il nome. Nell'editor di formattazione il campo **Sfondo** (`bg=`) si scrive a mano, con i suggerimenti, o si sceglie con lo stesso pulsante, che qui propone prima le forme predefinite e le variabili immagine e poi le immagini di `assets/`.

1. Si cerca in tutto `assets/`, sottocartelle comprese.
2. Un nome con estensione (`spada.png`) o con percorso (`icone/spada`) vale così com'è.
3. Senza estensione si accettano `.svg`, `.png`, `.webp`, `.jpg`, `.jpeg`.
4. Se il nome corrisponde a più file (`spada.png` e `spada.svg`, oppure `spada.png` in due sottocartelle) l'app non sceglie da sola: segnala l'ambiguità sulla carta e in tabella, e chiede di aggiungere estensione o percorso.
5. Una variabile immagine con lo stesso nome di un file prevale sul file.
6. Un indirizzo `https://...` (o `http://`) vale come immagine collegata: nel livello, nella colonna, nella formula, nella variabile immagine e in `bg=`; non nel testo tra graffe.
7. `qr:` seguito da un testo (`qr:https://esempio.it/regole`) è un codice QR: nel livello, nella colonna e nella formula. Si disegna come SVG nero su bianco, livello di correzione M, con due moduli di margine bianco; tinta e regolazioni del livello non si applicano. Un testo con un campo ancora tra graffe si mostra come segnaposto; un testo vuoto è un'immagine vuota.
8. `card:` seguito da un riferimento come nei documenti (`card:Set/3`, `card:Set/colonna=valore`, con `?side=back` per il retro) è un componente del progetto: nel livello, nella colonna e nella formula. Si disegna la carta rifilata, con la sua forma e i dati della sua riga, adattata al riquadro come un'immagine (adattamento e allineamento; non tinta, regolazioni, ritaglio e cornice). Fino a tre componenti uno dentro l'altro; un riferimento che non si trova, scritto male o che porta a un giro è un problema del componente e il livello mostra un segnaposto con il riferimento. Il componente mostrato non si salva nel template: si ricava ogni volta dal foglio.

Immagini da internet: nella scelta delle immagini **Da internet…** chiede un indirizzo e propone due modi. **Scarica nel progetto** salva il file in `assets/<cartella delle immagini nuove>/<nome>` (di base `assets/images/`, 3.2) (PNG, JPG, WebP o SVG, al massimo 50 MB; il nome si propone dall'indirizzo) e lo registra in `assets/sources.json` con `kind: "image"`, il sito e l'indirizzo: i crediti lo citano e la scelta delle immagini, con quel file selezionato, offre **Riscarica**. **Usa il collegamento** scrive l'indirizzo al posto del nome: l'app desktop scarica l'immagine la prima volta e ne tiene una copia nella cartella dell'app su quel computer (non nel progetto), che poi usa anche senza rete; con un collegamento scritto nel campo, la scelta delle immagini mostra **Riscarica** per aggiornarla. Un collegamento che non si raggiunge e non è nella copia si disegna come un'immagine mancante («non raggiungibile») ed è segnalato all'esportazione. I crediti citano anche le immagini collegate usate dalle carte. Nell'app web le immagini collegate si caricano dal sito e restano nella cache del browser; scaricarle nel progetto, ed esportarle, funziona solo con i siti che lo permettono (CORS). Per Tabletop Simulator non cambia nulla: le immagini finiscono nei fogli esportati.

### 3.2 Immagini del progetto

La scheda **Immagini** di **Gestisci il progetto** (3.3; anche **Gestisci…** nella scelta delle immagini) mostra le immagini di `assets/` con dove sono usate. L'uso si calcola nel renderer (`model/imageUsage.ts`):

- **template**: l'immagine è scritta nei livelli del template (sorgente di un livello immagine, sfondo della variabile immagine, `{nome}` e `bg=` nel testo, anche come valore d'esempio che una colonna sostituisce);
- **set**: le carte del set la disegnano, legando ogni riga, quindi conta anche quando la sceglie una colonna o una formula;
- **documenti**: `![testo](nome)`, `{nome}` e `bg=` nei documenti;
- variabili immagine, stili con `bg=` e copertina del progetto.

I filtri sono **Tutte**, **Nei template**, **Solo nei set** (usate dalle carte e da nessun template), **Nei documenti** e **Non usate** (nessuno degli usi sopra). **Mostra raggruppate per** divide le miniature per cartella, per template (quelli che la usano direttamente o con i loro set) o non le divide: cambia solo la vista, i file restano dove sono. Si selezionano con clic, ⌘/Ctrl+clic, ⇧+clic e con un rettangolo trascinato da uno spazio vuoto; ⌘A / Ctrl+A le seleziona tutte.

- **Elimina** (anche Canc / ⌫ e il menu del tasto destro) chiede conferma, avvisando se qualcuna è ancora usata, e sposta i file in `deleted/assets/<data e ora>/<percorso in assets>`, con le loro voci di `sources.json` in `sources.json` accanto. Il cestino del progetto le elenca come **Immagine** e le rimette al loro posto (con un numero nel nome se nel frattempo c'è un altro file), con la licenza; **Ripristina tutte le immagini** le rimette tutte. Le cartelle rimaste vuote si tolgono.
- **Sposta in cartella…** sposta i file in una cartella sotto `assets/`, esistente o nuova, anche annidata (`images/Eroi`). Non sposta niente se nella cartella c'è già un file con lo stesso nome. I riferimenti con il solo nome continuano a funzionare (3.1); quelli scritti con la cartella (`images/spada`, `images/spada.png`, `assets/images/spada`) si riscrivono in template, celle, documenti, variabili, stili e copertina, come una modifica che si salva e si annulla con ⌘Z (i file restano spostati). Le voci di `sources.json` seguono i file.
- **Crea cartelle per template…** propone di spostare in `<cartella principale>/<template>` (per esempio `icons/personaggio`) le immagini usate da un solo template, con i suoi set, e da nient'altro; prima di spostare dice quante immagini e in quali cartelle.

- **Aggiungi immagini…** e **Importa icone…** come nella scelta delle immagini; le immagini trascinate dal computer sulla scheda si copiano nella cartella delle immagini nuove, e con il raggruppamento per cartella quelle lasciate su un gruppo vanno in quella cartella. Dopo l'aggiunta le immagini nuove sono selezionate (filtro e ricerca si azzerano).

**Cartella delle immagini nuove.** Le immagini aggiunte (**Aggiungi immagini…**), trascinate dal computer (tela, celle della tabella, campi del modulo, scelta delle immagini, scheda Immagini) o scaricate (**Scarica nel progetto**) vanno in `assets/<cartella>`, dove la cartella è `imagesFolder` di `stella.json` (assente: `images`). Il campo **Cartella** nella scelta delle immagini, nella scheda Immagini e nella finestra **Da internet…** la cambia (elenco delle cartelle con immagini, o un nome nuovo, anche annidato; lo stesso controllo di **Sposta in cartella…**, `imagesTarget`): è una modifica del progetto da salvare. Le icone importate restano in `assets/icons/` e `assets/images/`.

Nella scelta delle immagini il filtro per cartella elenca anche le cartelle annidate; le immagini trascinate dal computer sulla finestra entrano nel progetto, e se è una sola viene scelta.

### 3.3 Gestisci il progetto

Il pulsante **Gestisci il progetto** in cima alla barra laterale (anche nella barra ridotta a icone e nel menu File dell'app per computer) apre una finestra con una scheda per sezione della barra: Set, Template, Stili, Variabili, Immagini, Documenti, Note. Il ⤢ nel titolo di ogni sezione apre la sua scheda; senza indicazione si apre l'ultima usata (ricordata nel browser, `localStorage`). La finestra usa le funzioni della barra laterale (`ManageActions` in `src/renderer/src/manage/`): non c'è un modello a parte.

- Ogni scheda: ricerca, filtri con il conteggio, tabella con selezione multipla (clic, ⌘/Ctrl, ⇧, ⌘A), dettagli e azioni a destra, menu del tasto destro, doppio clic o Invio per aprire, Canc / ⌫ per eliminare dove si può eliminare più di una voce.
- **Variabili** e **Stili**: dove sono usati con `findUsages` (la stessa ricerca della rinomina), che ora guarda anche il testo dei documenti e delle note (anche le note si mostrano con il markup, e seguono le rinomine come i documenti). Filtri per tipo (variabili), del progetto / predefiniti (stili) e non usati. Modifica nella finestra di sempre, aperta sopra questa; duplica con un nome libero (`nome-2`) nello stesso gruppo; elimina più voci in un passo solo, annullabile, avvisando di quelle ancora usate. Gli stili predefiniti non si eliminano: si toglie solo la versione del progetto.
- Lo sfondo delle anteprime (nessuno, chiaro, scuro), come nella scelta delle immagini, vale per esempi degli stili, icone delle variabili, miniature di template, set e immagini.
- **Template** e **Set**: miniatura, misure, base, set che usano il template; righe e carte del set. Le azioni sono quelle del menu ⋯ della barra; **Apri nell'editor** e **Apri la griglia** chiudono la finestra.
- Il contrario degli usi (`usesIndex` in `model/overview.ts`) dice per ogni template, set e documento quali variabili, stili e immagini richiama.

- Usi calcolati (`model/computedUsage.ts`), aggiunti a quelli di `findUsages`: per ogni riga di ogni set si lega la carta (`bindRow`) e si cercano nei valori dei livelli visibili `{nome}`, il nome da solo e, nelle formule, `"nome"`; un nome uguale a un campo del template o a una colonna non conta. `heading1`, `heading2` e `note` sono usati dai paragrafi `#`, `##` e `>` nei testi dei livelli, nelle celle delle colonne di testo, nelle variabili di testo e nelle note; `heading1`…`heading6` definiti nel progetto anche dai titoli dei documenti.
- Ogni nome di un altro elemento è un collegamento alla sua scheda, con quell'elemento selezionato.

### 3.4 Cartelle condivise

Una cartella condivisa è una cartella del computer con immagini usate da più progetti, che non si copiano nei progetti (`main/project/sharedFolders.ts`, `shared/model/sharedFolders.ts`).

- Il progetto le conosce per nome: `sharedFolders` di `stella.json` (`["Base"]`). Dove stanno lo dicono le impostazioni dell'app di ogni computer, `shared-folders.json` nei dati dell'app (`{ "folders": { "Base": "/percorso" } }`): lo stesso progetto funziona sul Mac e su Windows con percorsi diversi.
- Se il computer non conosce la cartella, o il percorso non c'è più, vale la copia dentro il progetto, `shared/<nome>/`, se esiste. Altrimenti la cartella manca: un avviso in cima al progetto per ogni cartella mancante, con **Scegli dov'è…** (solo nell'app per computer) e **Togli dal progetto**.
- I file di una cartella condivisa entrano nell'elenco degli asset come `@<nome>/<percorso>` (`@Base/armi/spada.png`); `sources.json` alla radice della cartella dà le licenze, con gli stessi percorsi. Nella ricerca dei nomi (3.1) un file del progetto vince su uno condiviso con lo stesso nome; `@Base/spada` cerca solo in Base (anche nelle sottocartelle); lo stesso nome in due cartelle condivise è ambiguo.
- La scheda **Immagini** (3.2) mostra le immagini condivise in gruppi **Cartella condivisa Base**. Non si eliminano, non si spostano e **Crea cartelle per template…** le salta, perché le usano anche altri progetti: **Copia nel progetto** ne fa una copia in `assets/<cartella delle immagini nuove>` (che poi vince per nome) e **Mostra nella cartella** apre il Finder o Esplora file. Il dettaglio di un'immagine condivisa coperta da una del progetto lo dice e propone `@Base/nome`. In fondo, **Cartelle condivise** elenca quelle del progetto con il percorso su questo computer, **Cambia…** / **Scegli dov'è…**, **Togli dal progetto** (modifica da salvare) e **Aggiungi cartella condivisa…**, che sceglie una cartella del computer: se il computer la conosce già si usa il suo nome, altrimenti il nome della cartella (reso valido, con un numero se è già preso).
- **Cartella delle immagini nuove** (3.2) può essere `@Base` o `@Base/eroi`: le immagini aggiunte vanno nella cartella condivisa. Un'immagine trascinata dal computer che sta già in una cartella condivisa del progetto non si copia: si usa da lì (`droppedPath`, solo nell'app per computer); lo stesso per **Aggiungi immagini…**.
- Tornando alla finestra di Stella le cartelle condivise si rileggono: un file cambiato, aggiunto o tolto in un altro programma si vede subito (le immagini condivise hanno nell'indirizzo interno un numero di versione che cambia).
- Quando il progetto esce dal computer porta con sé le immagini condivise che usa (template, carte, documenti, variabili, stili, copertina; `model/imageUsage.ts` sul progetto salvato), in `shared/<nome>/`, con le loro voci di `sources.json`: lo **ZIP del progetto**, il progetto mandato agli ospiti del **tavolo in rete** e i **backup** (nella cartella comune dei file, come `assets/`; il ripristino le rimette in `shared/<nome>/`, che vale solo dove la cartella condivisa non c'è). I **pacchetti** di template e set (8.4) contengono le immagini condivise usate con il loro percorso `@Base/...`; importandoli, un file di una cartella che il computer ha non si scrive mai (resta quello della cartella), altrimenti va in `shared/<nome>/` del progetto.
- **App web**: per ora solo le copie dentro il progetto (`shared/<nome>/`); la scheda Immagini lo dice e non offre di aggiungere cartelle.
- **Comando stella**: legge le stesse impostazioni dell'app; `--shared Nome=<cartella>`, ripetibile, le sostituisce per quel comando. `info` elenca le cartelle condivise, `check` dice quando un'immagine manca perché la sua cartella non c'è.

### 3.5 Libreria di stili, variabili e template

Una cartella condivisa (3.4) può avere alla radice `stella-library.json`, la libreria di stili e variabili da riusare in più progetti (`shared/model/sharedLibrary.ts`, `main/project/sharedLibrary.ts`): Lo stesso file può avere `pieces`: per nome, `{ "layers": [...] }` con livelli nel formato dei template, da incollare in copia in un template (senza legame con la libreria).

```json
{
  "version": 1,
  "styles": { "titolo": "bold size=14" },
  "variables": { "oro": { "type": "color", "color": "#c9a227" } }
}
```

- Le voci sono scritte come in `stella.json` (`styles`, `variables`). Il file non entra nell'elenco degli asset.
- **Prendere** una voce la copia nel progetto: da lì in poi è uno stile o una variabile del progetto come gli altri. `library` di `stella.json` ricorda, per cartella e per nome, l'impronta della definizione com'era nella libreria: `{ "Base": { "styles": { "titolo": "…" }, "variables": { "oro": "…" } } }`.
- **Mandare** una voce la scrive nella libreria (sostituendo l'omonima) e la collega allo stesso modo. Le immagini di `assets/` usate dalle variabili mandate si copiano nella cartella condivisa allo stesso percorso, se non ci sono già: negli altri progetti lo stesso nome le trova lì (3.1). Si scrive solo nella cartella vera, mai nella copia dentro il progetto.
- Stato di una voce della libreria rispetto al progetto: nuova (il nome non c'è), uguale, **aggiornata** (collegata, e l'impronta di adesso nella libreria è diversa da quella ricordata), diversa (cambiata nel progetto o omonima mai presa). Solo le aggiornate danno l'avviso in cima al progetto, controllato all'apertura e quando si torna alla finestra.
- Il progetto funziona senza la cartella: la libreria serve solo a prendere, mandare e sapere che cosa è cambiato. Togliere `library` da `stella.json` non cambia il progetto.
- **Template**: `templates` del file della libreria elenca i template per nome, `{ "carta": { "file": "stella-templates/carta.zip", "print": "…" } }`. Il file è un pacchetto di template (8.4) e `print` l'impronta di template, variabili e stili che contiene. Mandare un template scrive il pacchetto e aggiorna la voce, rileggendo prima il file della libreria dal disco; prenderlo lo importa come ogni pacchetto e ricorda l'impronta in `library.<cartella>.templates`. La cartella `stella-templates/` non entra nell'elenco degli asset.
- **App web**: legge la libreria dalla copia dentro il progetto, non la scrive.

## 4. Forma

| Proprietà     | Valori                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| tipo          | rettangolo, ellisse, poligono regolare (n lati), stella (n punte, rapporto interno), linea, da un'immagine |
| raggio angoli | mm, uguale o diverso per ogni angolo                                                                       |
| riempimento ◆ | nessuno, colore, gradiente lineare o radiale, immagine ripetuta                                            |
| contorno ◆    | colore, spessore, posizione (interno, centrato, esterno), tratteggio, terminazioni                         |
| punti         | modificabili sulla tela per poligoni e tracciati                                                           |

Stato (ottobre 2026): il riempimento accetta un colore o un gradiente in sintassi CSS, sia nel pannello sia nelle celle: `linear-gradient(90deg, #A33A2A, #FFD27A 70%)` o `radial-gradient(white, rosso)`. Nei gradienti si possono usare le variabili di colore. Il passaggio tra due colori è ammorbidito: si mescolano in OKLab con un'accelerazione graduale, così il centro non si spegne e non si vede uno spigolo sui colori intermedi. La linea va da un punto A a un punto B: si trascinano gli estremi sulla carta (Maiuscolo tiene l'angolo a scatti di 15°) o si scrivono le coordinate. La forma "da un'immagine" usa la sagoma di una PNG con trasparenza o di una SVG del progetto (nelle immagini senza trasparenza, le parti scure); l'altezza segue le proporzioni dell'immagine. L'immagine ripetuta come riempimento non c'è: si ottiene con un livello immagine in modalità "ripeti".

## 5. Gruppo

| Proprietà               | Valori                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| figli                   | qualsiasi livello, compresi altri gruppi                                                                        |
| ritaglia ai bordi       | sì/no; con il primo figlio come maschera                                                                        |
| disposizione automatica | nessuna, riga, colonna, griglia; spaziatura e allineamento                                                      |
| ripetizione ◆           | ripete il contenuto N volte, con N fisso o da un campo (per esempio un'icona di forza ripetuta `{forza}` volte) |

Stato (ottobre 2026): disposizione e ripetizione ci sono. Con la disposizione il riquadro del gruppo diventa l'area in cui i figli si mettono, uno dopo l'altro nell'ordine del pannello livelli, con la spaziatura scelta. "Contenuto" sposta l'insieme all'inizio, al centro o alla fine dell'area (nella griglia in entrambe le direzioni); "ogni figlio" allinea ciascun figlio nell'altra direzione. I figli tengono la loro misura e quelli nascosti non occupano spazio; nella griglia le celle hanno la misura del figlio più grande.

"Ripeti" accetta un numero o un campo, per esempio `{forza}`, e si può cambiare anche dalla colonna `nome.repeat`. Una cella vuota vale 0; nel template senza dati un campo vale 1. Le copie seguono la disposizione; senza disposizione l'insieme dei figli si ripete in riga. Con "ritaglia" la maschera resta ferma e non si ripete. Nell'editor le copie si vedono ma non si selezionano: si modifica il primo esemplare.

## 6. Variabili e stili

### 6.1 Variabili

Definite a livello di progetto, si richiamano con `{nome}` in qualunque testo e in qualunque campo.

| Tipo             | Contenuto                                                           | Esempio                                         |
| ---------------- | ------------------------------------------------------------------- | ----------------------------------------------- |
| immagine         | file, tinta, altezza, spostamento, rotazione, ribaltamento, opacità | `{spada}` → icona della spada in rosso          |
| testo formattato | testo di sostituzione e stile o formattazione                       | `{pino}` → "pino" in verde e grassetto          |
| colore           | un colore con nome                                                  | `{rosso}` usabile in qualsiasi proprietà colore |
| valore           | testo o numero costante                                             | `{max_mano}` → 7                                |

Ogni variabile ha un'anteprima nell'elenco. Rinominare una variabile aggiorna i riferimenti in template e fogli.

Stato attuale: le variabili sono nella sezione "Variabili" della barra laterale, con un editor che mostra l'anteprima in una frase di prova, e si salvano in `stella.json` (docs/formato.md). Le variabili immagine hanno file, tinta, dimensione rispetto alla riga, spostamento verticale e contorno (sezione 6.1, attributo `stroke=`); quelle di testo possono contenere markup e richiamare altre variabili, e avere parametri con nome (`params`, in ordine: con `["dai", "ricevi"]` il testo scrive `{dai}` e `{ricevi}`, anche `{dai|carta|carte}`; il parametro vince su un campo o una variabile con lo stesso nome; si richiama con `{scambia:dai=3:ricevi=1}` in qualsiasi ordine, o `{scambia:3:1}` nell'ordine dei parametri, e gli argomenti senza nome riempiono in ordine i posti liberi; gli argomenti si dividono con `:` o `;`, e con uno spazio prima di un argomento con il nome di un parametro; tra virgolette (`"a:b"`, anche “ ”) un argomento resta intero, model/variables.ts argumentSegments; un nome che la variabile non ha lascia l'argomento com'è; rinominare un parametro aggiorna i richiami con il nome in template, celle, variabili e documenti; nel calcolo i nomi diventano numeri, model/variables.ts numberParameters, e i nomi viaggiano tra i campi sotto una chiave nascosta) oppure numerati: `{1}`, `{2}` nel loro testo prendono i valori di `{nome:a:b}` (un parametro può essere un campo, `{nome:{forza}}`; `{1|carta|carte}` sceglie la prima forma se il parametro 1 vale 1, la terza facoltativa se vale 0, altrimenti la seconda, anche per un parametro che non è un numero; le forme possono contenere `{1}`; `\:` è un due punti scritto; un parametro mancante resta vuoto ed è un problema della carta; nel testo di una variabile `{1}` è sempre un parametro, e i nomi nuovi di sole cifre non sono ammessi; la finestra ha **Prova con** per i parametri dell'anteprima); quelle valore entrano nelle formule come i campi; quelle colore valgono in ogni proprietà colore dei livelli e negli attributi del markup (`color=`, `bg-color=`, `fill=`, `border=`, `highlight=`), scritte come `rosso` o `{rosso}`, e compaiono tra i suggerimenti. Nelle proprietà colore dei livelli (riempimento, anche dentro un gradiente, colore del testo, contorno, ombra, tinta) `{nome}` può essere anche un campo della carta, per esempio un livello valore calcolato con `=IF({forza}>3; "rosso"; "#2F5DA8")`: il valore del campo può essere un codice, un nome di colore o una variabile colore. Come nei testi, un campo vince su una variabile con lo stesso nome; un campo vuoto non colora. I livelli valore compaiono tra i suggerimenti del campo colore. Rinominare una variabile aggiorna i richiami nei template, nelle celle dei fogli, nelle altre variabili e negli stili (`{nome}`, `{nome*3}`, `color=nome`, e il nome senza graffe nelle proprietà colore e immagine); dove un campo ha lo stesso nome, `{nome}` è il campo e resta com'è. ⌘Z annulla la rinomina. Una variabile immagine con tinta "colore del testo" (`currentColor`) prende il colore del testo in cui è inserita. Una variabile immagine può avere uno sfondo (`bg`: forma predefinita, file o un'altra variabile immagine, con `bgColor` e `bgPad`, lo spazio attorno all'immagine): nei testi, nei livelli immagine, negli schemi del tavolo e negli export dei documenti l'immagine si disegna al centro dello sfondo, in un quadrato (model/shapes.ts). Un `bg=` del markup che richiama una variabile con sfondo usa solo l'immagine della variabile. Una variabile immagine può essere un'icona composta (`layers`: `width` e `height` in mm e `layers` scritti come nei file dei template, con `params` come le variabili di testo; model/iconLayers.ts): nei testi e nei livelli immagine si disegnano i suoi livelli legati ai valori del richiamo (`{costo:3}`, `{costo:n=3}`), dove un livello con il nome di un parametro lo legge come una colonna; si modifica nell'editor dei template a tutto schermo, e un gruppo del template si salva come icona composta lasciando al suo posto un livello immagine che la richiama. Un'icona composta dentro un'altra si disegna fino al secondo livello.

Le immagini nel testo, variabili o file di `assets/`, accettano attributi dopo il nome, che per quel solo uso prevalgono su quelli della variabile: `{spada tint=red size=150% rotate=90 flip=h opacity=50%}`, anche con le ripetizioni (`{spada*3 tint=red}`).

| Attributo  | Esempio            | Effetto                                                                                                                                                          |
| ---------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tint=`    | `tint=red`         | ricolora l'immagine; `none` tiene i colori originali, `currentColor` usa il colore del testo                                                                     |
| `size=`    | `size=150%`        | altezza rispetto alle icone normali (anche `1.5`)                                                                                                                |
| `raise=`   | `raise=10`         | spostamento verticale in % della riga; negativo abbassa                                                                                                          |
| `rotate=`  | `rotate=90`        | rotazione in gradi, in senso orario                                                                                                                              |
| `flip=`    | `flip=h`           | ribaltamento orizzontale (`h`), verticale (`v`), entrambi (`hv`) o `none`                                                                                        |
| `opacity=` | `opacity=50%`      | opacità                                                                                                                                                          |
| `stroke=`  | `stroke=white/0.3` | contorno che segue la sagoma: colore/spessore in mm, o in % dell'altezza dell'immagine (`white/8%`); senza spessore 0,3 mm; `none` toglie quello della variabile |

Se il nome è un campo, il suo valore diventa il nome dell'immagine: con `icona` = `spada`, `{icona tint=red}` dà `{spada tint=red}`. Una variabile immagine usata come sorgente di un livello immagine porta con sé tinta, ribaltamento e opacità; la rotazione è quella del livello. Porta anche il contorno, se il livello non ne ha uno suo; uno spessore in % vale dell'altezza del livello.

Il contorno (`stroke` della variabile o `stroke=` nel testo) è lo stesso dei livelli: allarga la sagoma dell'immagine, la sua trasparenza, con gli angoli arrotondati, e passa anche attorno allo sfondo della variabile. Si vede nell'app, negli export in immagine, PDF e SVG, nello schema del tavolo e negli export HTML e PDF dei documenti; l'export Word e quello Markdown dei documenti mettono l'icona senza contorno.

### 6.1.1 Variabili di sistema

Valori che Stella conosce da sé, scritti come i campi nei testi e nelle formule. Il punto nel nome li distingue dalle variabili del progetto, che non lo ammettono; un campo o una variabile con lo stesso nome ha comunque la precedenza.

| Variabile           | Valore                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `{project.name}`    | nome del progetto (nella lingua delle carte, se tradotto)                                                                       |
| `{project.author}`  | autore del progetto (`author` in stella.json, da Informazioni progetto)                                                         |
| `{project.version}` | versione del progetto (`version` in stella.json)                                                                                |
| `{set.name}`        | nome del set (nella lingua delle carte, se tradotto)                                                                            |
| `{set.seed}`        | seed dei numeri a caso del set (vuoto se non c'è)                                                                               |
| `{template.name}`   | nome del template della carta (anche quello scelto nella colonna `template`)                                                    |
| `{card.number}`     | riga della carta nel set, da 1                                                                                                  |
| `{set.rows}`        | righe del set                                                                                                                   |
| `{set.cards}`       | carte del set con le copie: somma della colonna delle copie (`copies` nei set nuovi, `amount` in quelli di prima; vuoto vale 1) |
| `{card.copies}`     | la colonna delle copie della carta                                                                                              |
| `{card.copy}`       | copia disegnata, da 1; diversa per ogni copia solo esportando PDF e immagini con le copie                                       |
| `{card.side}`       | `front` o `back`                                                                                                                |
| `{date}`            | data di oggi, AAAA-MM-GG                                                                                                        |

Dove manca il contesto (l'editor senza carta in anteprima, la miniatura di un template senza set) i valori del set e della carta sono vuoti. In Tabletop Simulator tutte le copie mostrano `{card.copy}` = 1, perché il mazzo ripete la stessa immagine.

L'aiuto interno (pulsante **Aiuto**, F1) elenca markup, campi e variabili, variabili di sistema, formule e scorciatoie.

### 6.2 Stili di testo

Uno stile raggruppa proprietà di carattere (font, peso, corsivo, dimensione, colore, trasformazione, decorazione, contorno) e, se applicato a un intero livello, anche di paragrafo (allineamento, interlinea, spaziature).

- Uno stile può basarsi su un altro ed ereditarne le proprietà non ridefinite.
- Si applica a un intero livello di testo (proprietà `style`), a un paragrafo (`{.name}` a inizio riga) o a una porzione (`[testo]{.name}`).
- Modificare uno stile aggiorna tutte le carte che lo usano.
- La formattazione locale prevale sullo stile.

### 6.3 Colori

- **Nomi predefiniti.** I nomi di colore standard del web (`red`, `yellow`, `blue`, `darkgreen`, ... sono 148 in tutto) funzionano ovunque senza creare variabili.
- **Palette del progetto.** Le variabili di tipo colore formano la palette. Una variabile con lo stesso nome di un colore predefinito lo ridefinisce in tutto il progetto: per esempio `red` = `#A33A2A`.
- **Selettore.** Il campione accanto a ogni campo colore apre il selettore dell'app: area saturazione/valore, cursori per tonalità e trasparenza, codice esadecimale, campi RGB o HSL (si sceglie quale, e la scelta resta), contagocce che prende un colore da qualunque punto dello schermo, colori del progetto e gli ultimi 12 colori scelti (comuni a tutti i progetti). Scrive sempre `#RRGGBB`, o `#RRGGBBAA` se il colore è trasparente; un colore del progetto si scrive per nome. Esc o un clic fuori lo chiudono.

## 7. Campi calcolati

Scelta rivista il 2026-10-18: i calcoli stanno nel template, non nei set.

- **Fonte del valore.** Ogni livello prende il valore principale da una colonna del foglio (di base quella con il suo nome), da un elenco, da un valore fisso o da una formula.
- **Elenco.** Per testi, immagini, forme e livelli valore. Nel file è una colonna con le voci: `{ "kind": "column", "column": null, "options": ["oro", "argento"] }`, quindi tutto ciò che vale per le colonne (celle vuote, traduzioni, proprietà, rinomine) vale anche qui. Le voci sono il valore principale del livello: nomi di immagini (o variabili immagine), colori (anche variabili colore), testi. Il valore del template è quello delle celle vuote, e il pannello lo sceglie con il pallino accanto a una voce; se non è tra le voci lo segnala. Nel modulo della carta (`ListChoice`) immagini e colori si scelgono dalle miniature, testi e valori da una tendina; la voce uguale al valore del template porta il segno «di base» e, scelta, lascia la cella vuota (una casella «Template» a parte compare solo se il valore del template non è tra le voci); oltre 8 voci (`MAX_TILES`) le miniature stanno in un menu con la ricerca, aperto dalla scelta attuale (Invio prende la prima voce trovata, Esc chiude); nella tabella la cella apre una tendina e una lettera scritta non diventa il valore. Una cella con un valore fuori elenco (confronto senza spazi e maiuscole, `findOption`) si disegna comunque ed è un problema della carta (`bind.notInList`), salvo i testi e i valori tradotti in un'altra lingua; la tabella colora la cella. Una forma con l'elenco è tra le colonne di un set nuovo (`templateColumns`). Le immagini delle voci contano come uso del template (3.2), quindi vanno nel pacchetto (8.4) anche se nessuna carta le sceglie, e si riscrivono quando si spostano. Rinominare una variabile rinomina anche le voci uguali al suo nome. La voce **Vuoto** (`EMPTY_OPTION`, uno spazio: **+ Vuoto** nel pannello) svuota il livello anche quando il template ha un valore, perché una cella di soli spazi svuota il valore principale (bind.ts); la cella vuota resta il valore del template (`cellChoice` li distingue). Scelta come valore del template con il pallino, il livello del template resta vuoto. Nel modulo, nella tabella e nel generatore si mostra come «Vuoto»; nel generatore si scrive `""` (`EMPTY_VALUE`), che la cella generata trasforma in uno spazio. Per le immagini **Aggiungi immagine…** mostra anche le variabili immagine, che si scrivono tra graffe (`{cuore}`, per non confonderle con un file con lo stesso nome; il disegno e l'uso delle immagini tolgono le graffe), con la loro miniatura anche nelle voci, e sceglie più immagini insieme: un clic seleziona o deseleziona, **Seleziona tutte quelle mostrate** prende quelle della cartella e della ricerca, **Aggiungi N** le mette in fondo nell'ordine scelto, senza doppioni. Per testi e valori **+ Variabile…** aggiunge una variabile del progetto come voce `{nome}` (per i valori senza le variabili immagine).
- **Livello valore.** Un livello di tipo `value` non si disegna: contiene un valore della carta che le formule e i testi degli altri livelli usano come `{nome}`. Una colonna con lo stesso nome lo cambia carta per carta; può avere a sua volta una formula. I livelli valore si calcolano in ordine, quindi uno può usare quelli che lo precedono.
- **Campi disponibili.** `{campo}` vale, nell'ordine di precedenza: il livello valore calcolato, la cella non vuota della riga, il valore del livello nel template. Senza dati (nell'editor) le formule mostrano il risultato con i valori del template. Una cella vuota lascia il valore del template; una cella con soli spazi lo svuota (per le colonne delle proprietà, come `titolo.size`, conta come vuota).
- **Composizione.** Una formula senza `=` iniziale compone testo: `{nome}.png`, `Forza {forza}`. Se contiene `+ - * /` e il risultato è numerico, si calcola: `{forza}+2`.
- **Espressione.** Con `=` iniziale è un'espressione come in Excel: `=IF({forza}>3; "Forte"; "Debole")`. Testi tra virgolette, confronti `= <> < > <= >=`, `&` per unire testi, argomenti separati da `;` o `,`. Una virgola tra due cifre (`2,5`) è il separatore dei decimali se la lingua principale usa la virgola (`numberFormat` in stella.json, vedi docs/formato.md), altrimenti è un errore: `=MIN(2,5; 3)` non diventa `MIN(2; 5; 3)`. I numeri del foglio e i risultati scritti sui livelli di testo seguono il formato della lingua della carta; nomi di file, colori e misure no. Funzioni (nomi in inglese): `IF`, `AND`, `OR`, `NOT`, `MIN`, `MAX`, `ABS`, `ROUND`, `FLOOR`, `CEILING`, `UPPER`, `LOWER`, `LEN`, `CONCAT`, `ISBLANK`, `COUNTIN` (quante volte un testo compare in un altro, senza badare alle maiuscole: `COUNTIN({risorse}; "legno")`), `COUNTICONS` (quante icone ci sono in un testo: ogni `{nome}` conta uno, `{nome*3}` tre, `{nome*forza}` quanto vale il campo; conta i richiami tra graffe, quindi anche le variabili di testo; `\{` non conta), `INLIST` (vero se il valore è in un elenco: voci separate da `;` o scritte con le virgole in un solo testo, `1-5` vale per i numeri da 1 a 5, i testi senza badare alle maiuscole: `INLIST({cell.index}; "3, 8, 11")`), `MOD` (resto della divisione, con il segno del divisore come in Excel), `PICK` (l'elemento n-esimo di una lista, da 1, che ricomincia dopo l'ultimo: `PICK({cell.index}; "a"; "b")`; un solo argomento con le virgole si divide in una lista), `CELLNUMBER` (nel contenuto di una griglia, il numero continuo della casella: `CELLNUMBER("up"; "rows"; "snake"; "all"; 1)` dà 1 2 3 4 / 8 7 6 5; `"down"` decrescente, `"columns"` per colonna, `"straight"` in sequenza, `"snake"` riparte a ogni riga dal lato più vicino a dove è finita la riga prima, `"path"` passa sempre alla casella accanto non ancora contata (dritto, poi a destra, poi a sinistra; senza caselle accanto salta alla più vicina) e fa il giro di un anello sul bordo, `"visible"` salta le caselle nascoste, l'ultimo argomento è il numero da cui partire), `DEAL` (nel contenuto di una griglia, distribuisce a caso delle voci nelle caselle visibili con le quantità scelte: `DEAL("spada"; 4; "scudo"; "3-5"; "mano"; "")`; la quantità è esatta, un intervallo, `"2-"` almeno, `"-3"` al massimo o vuota; il mescolamento è fisso per carta e griglia), `RAND()` (un numero a caso da 0 a 1) e `RANDBETWEEN(da; a)` (un intero a caso, estremi compresi). Tutti i numeri a caso (`RAND`, `RANDBETWEEN`, `DEAL`, `{cell.random}`) sono uguali a ogni disegno della stessa carta: dipendono dal seed del set (`seed` in stella.json), dal numero della carta, dalla casella e, per `RAND` e `RANDBETWEEN`, dal testo della formula. Un set senza seed dà i numeri delle versioni precedenti. Rigenera, nella barra di un set che usa il caso, sceglie un nuovo seed e, se le righe vengono da una generazione a caso, le riscrive con quel seed (`generator` in stella.json).
- **Numeri.** Un campo è un numero anche scritto come lo mostra un foglio: `1,5`, `50%` (vale 0,5), `1 234,50 €`, `1.234,5`. Nei calcoli e nei confronti vale il numero; dove non si calcola resta com'è scritto, quindi `=IF({forza}>1; {prob}; "")` dà `50%`.
- I campi mancanti e gli errori sono segnalati sotto la carta e nel pannello proprietà.

### 7.1 Lingue

Un progetto può avere più lingue (`languages` in `stella.json`, la prima è la principale; vedi docs/formato.md). I testi tradotti stanno nelle colonne `campo@lingua` del foglio, accanto a quelle della lingua principale.

- **Lingua delle carte.** Il selettore accanto al nome del progetto sceglie in che lingua mostrare le carte: anteprime, griglia, editor e documenti. In un'altra lingua una cella `nome@en` non vuota prende il posto di `nome`; una vuota lascia il testo della lingua principale. Doppio clic sulla carta e clic su un campo vanno alla colonna tradotta, se il foglio la ha.
- **Cosa si traduce.** Solo ciò che si legge: il testo dei livelli di testo, `{campo}` dentro i testi, le formule senza `=` dei livelli di testo e dei livelli valore. Nomi di immagini e font, colori, ripetizioni e formule con `=` usano i valori della lingua principale: così `=IF({tipo}="Attacco"; ...)` funziona in ogni lingua e `{nome}.png` resta il nome del file. Per cambiare apposta un'immagine o un'altra proprietà in una lingua si usa la sua colonna tradotta: `icona@en`, `nome.size@en`.
- **Testi fissi e variabili.** Un livello di testo o valore con fonte fissa ha un campo per ogni altra lingua sotto il suo testo (`texts`, `values`), e così le variabili di testo e valore nella loro finestra. Un campo vuoto usa il testo della lingua principale. Le formule con `=` confrontano sempre i valori della lingua principale, ma il loro risultato si traduce se è una variabile: `=IF({tipo}="Attacco";"{attacco}";"{difesa}")` scrive la variabile `attacco` nella lingua della carta.
- **Documenti.** `language: en` (o `lang: en`) nella testa di un documento disegna le sue carte in inglese e traduce le variabili del testo; senza, il documento usa la lingua principale, qualunque sia la lingua scelta nell'app. Il pannello **Pagina** ha **Lingua delle carte**. `stella export-doc --lang en` esporta in un'altra lingua senza cambiare il file. Una lingua che il progetto non ha è segnalata come problema del documento.
- **Traduzioni mancanti.** `stella check` elenca come avvisi, senza farlo fallire, i testi fissi e le variabili di testo con parole ma senza traduzione, le variabili e i livelli valore tradotti in un'altra lingua ma non in questa, e le celle `@lingua` vuote quando la lingua principale ha parole; `--lang en` controlla una lingua sola e lega le carte in quella lingua. La finestra **Lingue** mostra il numero per ogni lingua. Nell'app i testi non tradotti non sono segnati in rosso.
- **Nomi.** Progetto e set hanno un nome per lingua (`names`), usato da `{project.name}` e `{set.name}`. I nomi dei file esportati restano quelli della lingua principale.
- **Esportazione.** La finestra **Esporta** sceglie la lingua, o tutte. La lingua principale va nella cartella di sempre, le altre in una sottocartella con il loro codice (`export/en/`); per Tabletop Simulator `export/en/tts` e, nella cartella di Tabletop Simulator, `<progetto>/en`. Da riga di comando: `stella render --lang en`, `stella export --profile NOME --lang en|all`.
- **Finestra Lingue** (menu **Progetto**): aggiunge e toglie lingue, scrive i nomi tradotti e aggiunge ai fogli le colonne da tradurre (una per ogni colonna letta da un livello di testo o valore, tranne quelle con soli numeri).

Prossimi passi: controllo dei caratteri che il font non ha, comando per esportare e reimportare i testi da tradurre.

## 8. Template e set

### 8.1 Template

| Proprietà        | Valori                                                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| dimensioni       | mm, scelte alla creazione e modificabili; preset: poker 63×88, bridge 57×89, mini 44×63, tarocchi 70×120, quadrata 70×70, segnalino tondo, plancia A4 |
| forma            | rettangolo con raggio, cerchio, esagono, sagoma di un'immagine                                                                                        |
| abbondanza       | mm (default 3)                                                                                                                                        |
| area sicura      | mm dal bordo di taglio, solo come guida                                                                                                               |
| retro            | nessuno, unico per il set, per carta (livelli del retro collegati al foglio)                                                                          |
| griglia e guide  | passo in mm, guide manuali                                                                                                                            |
| nome delle carte | campo (colonna o livello) mostrato sotto ogni carta nella vista del set; di base il numero di riga                                                    |

Quando si cambiano le dimensioni di un template che contiene già livelli, l'app chiede cosa fare:

- **ridimensiona in proporzione**: posizioni, dimensioni e testi scalano con il nuovo formato (se le proporzioni cambiano, si sceglie se adattare alla larghezza, all'altezza o deformare);
- **mantieni**: i livelli restano dove sono e si applicano solo i vincoli di ciascun livello (sezione 1);
- **annulla**.

Accanto a larghezza e altezza, sia del template (nel pannello proprietà e nella finestra del nuovo template) sia dei livelli, un lucchetto mantiene le proporzioni: chiuso, cambiando una misura l'altra segue. Sul livello vale anche per le maniglie sulla carta, comprese quelle sui lati (l'altra misura cresce centrata); senza lucchetto Maiuscolo tiene le proporzioni solo per il trascinamento in corso. Lo stato del lucchetto è una preferenza dell'interfaccia, ricordata per tipo di livello e per i template.

Stato (ottobre 2026): la forma della carta può essere rettangolo con raggio, cerchio o ellisse, esagono regolare (il più grande che sta nella carta, al centro, con i lati piatti in alto se la carta è più larga che alta, con le punte in alto altrimenti; riempie la carta quando il lato corto è il lato lungo × √3/2, e **Adatta la carta all'esagono** cambia il lato corto in questo modo) o la sagoma di un'immagine del progetto (PNG con trasparenza o SVG), salvata come tracciato SVG in coordinate 0–1. La forma ritaglia la carta nell'editor, nelle anteprime, nelle immagini e nel PDF senza abbondanza; con l'abbondanza la carta resta rettangolare e la forma compare come linea di taglio, perché la tipografia la ritaglia da lì. L'area sicura segue la forma. In Tabletop Simulator il mazzo resta di carte rettangolari, con la forma disegnata all'interno. Le guide manuali si aggiungono dal pannello del template (verticali e orizzontali), si spostano trascinandole sulla carta e si tolgono trascinandole fuori; i livelli vi si agganciano quando è attivo l'aggancio agli oggetti, e una guida trascinata si aggancia ai lati e al centro della carta e dell'area sicura.

Le voci della barra laterale (set, template, stili, variabili) si riordinano trascinandole; ⌘Z annulla. Quando un elenco non è in ordine alfabetico, accanto al + compare **A–Z**, che lo riporta in ordine alfabetico. L'ordine si salva nel progetto (docs/formato.md).

Con più livelli selezionati il pannello delle proprietà mostra, sotto le azioni sulla selezione, le proprietà comuni: rotazione, ancoraggio, vincoli e aspetto per tutti i livelli disegnati, più quelle del tipo quando i livelli sono tutti dello stesso tipo. Nome, fonte del valore, posizione e dimensioni restano di ciascun livello. I campi mostrano i valori del primo livello; ogni modifica vale per tutti, e nelle proprietà composte (contorno, ombra, vincoli) arriva agli altri livelli solo la voce cambiata. ⌘Z annulla in un passo.

Soffermando il puntatore su una voce della barra laterale compare accanto alla barra un'anteprima del contenuto: per un set le prime tre carte (fronte), per un template il fronte e il retro con i dati della prima carta di un set che lo usa (altrimenti con i valori predefiniti), per uno stile una frase di prova con i suoi attributi, per una variabile l'icona, il colore, il testo o il valore.

Nei campi numerici del pannello delle proprietà, trascinare l'etichetta a destra o a sinistra cambia il valore come un cursore: un passo ogni 4 pixel, con Maiuscolo passi da 10, con Alt decimi di passo. I campi con un minimo e un massimo (rotazione, opacità) hanno anche un cursore accanto alla casella. Le frecce su e giù cambiano il valore di un passo, come prima.

### 8.2 Set

| Proprietà            | Valori                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| template             | uno per set                                                                                                                     |
| foglio               | foglio del file dati                                                                                                            |
| copie                | colonna delle copie del set (1 se vuota)                                                                                        |
| viste                | tabella con anteprima; griglia di anteprime (zoom, fronte/retro, filtro, selezione multipla per modifiche in blocco)            |
| ordine delle carte   | manuale, trascinando righe in tabella o carte nella griglia; è l'ordine delle righe nel foglio e quello di esportazione         |
| ordinamento e filtro | per qualsiasi colonna, solo nella vista, senza cambiare l'ordine salvato; si può rendere definitivo con "Applica questo ordine" |

- Ordinamento e filtro: nella tabella un clic sull'intestazione ordina per quella colonna (crescente, decrescente, poi l'ordine del foglio); nella griglia si sceglie la colonna dal menu. I numeri si ordinano come numeri, i testi senza markup, maiuscole e accenti, le celle vuote vanno in fondo. Il filtro cerca il testo in tutte le colonne o in una sola. Con ordinamento o filtro attivi le righe non si trascinano; **Applica questo ordine** riordina il foglio (⌘Z annulla), **Mostra tutto** torna alla vista normale.
- Selezione multipla: nella tabella e nella griglia Maiuscolo seleziona un intervallo e ⌘ aggiunge o toglie una carta. Nella griglia, trascinando sullo spazio vuoto intorno alle carte si traccia un rettangolo che seleziona le carte che tocca (con Maiuscolo o ⌘ si aggiungono a quelle già selezionate). ⌘A seleziona tutte le carte della vista, Esc torna alla sola carta in anteprima; sopra la griglia una barra dice quante carte sono selezionate. Trascinando una carta che fa parte della selezione si spostano tutte, nel loro ordine. Duplica ed Elimina valgono per tutte le carte selezionate. Con più carte selezionate il modulo accanto all'anteprima diventa la modifica in blocco: un campo mostra il valore solo se è uguale in tutte le carte, altrimenti resta vuoto con la scritta "valori diversi"; scrivere in un campo mette lo stesso valore in tutte le carte selezionate, i campi non toccati non cambiano. ⌘Z annulla.
- PagSu e PagGiù passano alla carta precedente o successiva, nell'ordine della vista (con ordinamento e filtro), sia nella tabella sia nella griglia. Valgono anche mentre si scrive in un campo della carta accanto all'anteprima, e il cursore resta nello stesso campo della carta nuova; non valgono mentre si modifica una cella della tabella.
- Il template del set si cambia dal menu nell'intestazione del set; i dati restano gli stessi, e le colonne che il nuovo template non usa vengono ignorate. ⌘Z annulla.
- Sotto l'anteprima della carta, **Modifica template** apre nell'editor il template del set.
- Il cestino accanto a un set lo toglie dal progetto dopo una conferma. Al salvataggio il suo foglio esce dal file dei dati e va in `deleted/` come file a sé (stesso formato, con formattazione, data e ora nel nome), così il nome torna libero per un altro set; prima di salvare ⌘Z annulla. Con un file .csv il foglio resta. I fogli che non erano collegati a nessun set restano nel file.
- Il cestino accanto a un template lo elimina dopo una conferma, spostando il file in `deleted/` nel progetto, con data e ora nel nome (il cestino del sistema non funziona in tutte le cartelle, per esempio quelle sincronizzate). Un template usato da un set non si elimina: prima vanno eliminati i set che lo usano.
- **Rinomina set** cambia il nome del set; se il foglio dei dati ha lo stesso nome, al salvataggio cambia nome anche il foglio (xlsx e ods), con formattazione e formule. Un set collegato a un foglio con un nome diverso, o un file .csv, tiene il foglio com'è. I profili di esportazione che scelgono il set seguono il nome nuovo. ⌘Z annulla.
- **Rinomina** nell'editor cambia il nome di un template: il nome nuovo va nei set, nei derivati che lo usano come base e nella colonna `template` delle carte; al salvataggio il file in `templates/` cambia nome. La rinomina non si annulla con ⌘Z (si rinomina di nuovo), e la cronologia di ⌘Z dei set riparte.
- **Varianti.** Una variante è un derivato con `"variant": true` nel file (`Template.variant`): si risolve come ogni derivato, ma nella barra laterale non compare da sola (`isVariant`, che vale solo se il base esiste e non è a sua volta una variante); il base mostra il numero delle varianti, e la riga resta attiva quando nell'editor c'è una variante. **Varianti…** nel menu del template (su una variante apre quelle del base) apre `VariantsDialog`: righe = base e varianti con la miniatura (`CardSvg` senza dati); colonne = i livelli del base il cui valore principale (`PRIMARY_PROPERTY`: `src`, `fill`, `text`, `value`, `visible` per i gruppi) cambia in almeno una variante, più quelli aggiunti con **+ Livello…** (solo per la finestra aperta). Ogni modifica passa per `rebase` e `updateTemplate`, quindi entra nella cronologia; ↺ rimette il valore del base. **Aggiungi variante** usa `newDerived(base, nome, true, posto)`; ✕, Canc sulla riga selezionata e il menu del tasto destro eliminano la variante. L'ordine delle varianti è `variantOrder` (da 1) nel file di ciascuna; `variantsOf` ordina per quello, le varianti senza posto dopo; frecce, trascinamento e menu passano per `reorderVariants`, che riscrive solo le varianti che cambiano posto. Eliminando un template con derivati o varianti (anche di secondo grado, `descendantsOf`) si sceglie tra eliminarli insieme e rendere indipendenti i diretti (`detach`); se un set usa uno di loro, solo la seconda. Nell'editor, i nomi della famiglia (`variantFamily`: base e varianti) passano da un template all'altro. Nel modulo della carta, se il template del set ha varianti (o è una variante), il campo della colonna `template` diventa **Variante**: miniature della carta legata a ciascun template della famiglia, il base segnato «di base»; oltre 8 varianti (`VariantChoice`) la scelta attuale apre un menu con le miniature e la ricerca, come l'elenco; scegliere il template del set svuota la cella; gli altri template della stessa misura restano in una tendina. Nella tabella la colonna `template` diventa un elenco (`ListColumn`) con i nomi della famiglia, senza segnare fuori elenco gli altri template. Il pacchetto di un template (8.4) porta anche le sue varianti (`variantsOf`); `stella template` e `info` dicono `variant of`.

### 8.3 Generare le carte

**Genera…** nell'intestazione del set crea le righe del foglio combinando insiemi di valori, con un'anteprima prima di aggiungerle.

- **Insiemi.** Ogni insieme ha una colonna di destinazione, un elenco di valori e quanti valori mettere su ogni carta. I valori si scrivono uno per riga o separati da `,` o `;`; `1-5` o `1..5` diventa 1, 2, 3, 4, 5. **Da una cartella…** riempie l'elenco con i nomi delle immagini di una cartella degli asset.
- **Più insiemi** si combinano in tutti i modi possibili (prodotto cartesiano): 6 semi × i numeri 1-5 danno 30 carte. Due insiemi con la stessa colonna finiscono nella stessa cella, separati da uno spazio: `{spade} 3`.
- **Più valori per carta.** Con più di un valore per carta si sceglie se ammettere le ripetizioni e se conta l'ordine: combinazioni o permutazioni, con o senza ripetizioni. I valori si uniscono con il separatore scelto (di base nessuno). 4 risorse, 3 per carta, con ripetizioni e senza ordine danno 20 carte.
- **Limiti per valore.** Per ogni valore si possono fissare un minimo e un massimo di presenze sulla carta, diversi da valore a valore (per esempio oro al massimo una volta, legno almeno una).
- **Come icona.** Se attivo, ogni valore si scrive come `{valore}`, così il testo mostra l'icona o la variabile con quel nome; i numeri e i valori già tra graffe restano come sono. Per le colonne che alimentano un livello immagine è spento di base, perché lì serve il nome del file.
- **Colonne con le voci.** La colonna `template` (se il template del set ha varianti o ci sono altri template con le stesse misure: il base e le varianti, poi gli altri) e le colonne dei livelli con la fonte «Elenco» compaiono sempre tra le colonne e i loro valori si scelgono a spunte (`ChoicePicker`), con miniature e campioni come nei campi della carta. La spunta riscrive il testo dei valori nell'ordine delle voci (`choiceText`), con la quantità come `voce*N`, mostrata solo in sequenza e a caso; i valori scritti a mano fuori dalle voci restano in fondo e si segnalano (`outsideOptions`: per i template esatti, per gli elenchi senza badare alle maiuscole), anche nelle celle dell'anteprima. Per queste colonne **Come icona** è spento e i valori per carta sono sempre 1. Il testo resta modificabile in **Scrivi i valori a mano**. Rinominare un template aggiorna i valori della colonna `template` in `generator` e `generations` (`renameInSpec`). Il formato non cambia.
- **Filtro.** Un'espressione come quelle dei campi calcolati (sezione 7, senza `=`) che tiene solo le carte per cui è vera. Usa `{colonna}` per il contenuto della cella e `{colonna_1}`, `{colonna_2}`… per i singoli valori scelti, oltre a `COUNTIN`. Esempio: `COUNTIN({costo}; "oro") + COUNTIN({costo}; "gemma") <= 1`.
- **Copie.** Valore della colonna delle copie del set per ogni carta generata.
- **A caso.** **Come** sceglie tra **Tutte le combinazioni** e **A caso**. A caso si chiede il numero di carte; ogni insieme può riempire più colonne (**+ Colonna**, campo `more` del modello) e per ogni carta estrae `pick` valori per colonna. Con le ripetizioni ogni estrazione è indipendente; senza, lo stesso valore non torna in nessuna colonna dell'insieme. I limiti per valore contano le presenze in tutte le colonne dell'insieme: l'estrazione sceglie solo tra i valori ancora sotto il massimo e, quando i posti rimasti bastano appena per i minimi, tra quelli sotto il minimo; poi i valori si mescolano tra le colonne. Se i limiti non si possono rispettare la finestra lo segnala. Le carte scartate dal filtro, o già uscite con **Tutte diverse**, si estraggono di nuovo, fino a 200 tentativi per carta chiesta (al massimo 50000). Il **seed** (mulberry32) rende l'estrazione ripetibile; **Rimescola** ne sceglie uno nuovo.
- **Quantità.** Nell'elenco `valore*N` vale il valore N volte (`parseWeighted`): a caso è un peso (campo `weights`, l'estrazione sceglie con probabilità proporzionale), in sequenza N presenze di seguito nel giro (campo `sequence`, che tiene anche i doppi). Con tutte le combinazioni conta solo il valore.
- **In sequenza.** Terza scelta di **Come** (`spec.sequence`: `count`, `shuffle`, `seed`). Ogni insieme scrive la sua `sequence` nell'ordine, `pick` valori per carta, e ricomincia quando finisce; gli insiemi girano ognuno per conto suo. **Quanti**: tutti i componenti del set (count = righe del set, modo **Aggiorna**) o un numero di giri (count = giri × la sequenza più lunga in carte, `sequenceRound`). `shuffle`: `none` come scritto; `block` mescola ogni giro; `distinct` mescola ogni giro con un ordine non ancora usato, fino a n!/(k1!·k2!…) ordini (`countOrders`), poi ricomincia; `all` mescola i valori di tutti i giri insieme. Seed mulberry32 come a caso; nessun filtro.
- **Anteprima.** Mostra quante carte nasceranno (e su quante combinazioni, se c'è un filtro) e le prime righe con le icone. Oltre 5000 carte la generazione si ferma e lo segnala.
- **Aggiungi in fondo** accoda le righe a quelle del set; **Sostituisci le carte** cancella prima le righe esistenti, dopo una conferma. **Aggiorna le carte** (solo se il set ha già carte) scrive le colonne generate nelle righe presenti, una carta generata per riga nell'ordine del foglio, senza toccare le altre colonne né `amount`: per esempio, dopo aver generato 30 carte da 6 semi e i numeri 1-5, si riempie la colonna del ritratto con le 30 immagini di una cartella. Le carte generate in più si aggiungono in fondo; se sono meno, le ultime righe restano come sono. Le colonne che mancano nel foglio si aggiungono in fondo. ⌘Z annulla.
- **Generazioni salvate.** **Salva come** dà un nome alla generazione: generando, il set la salva in `generations` (stella.json) con `name`, `spec`, `mode` e le scelte della finestra che non stanno in `spec` (`wholeSet`, `rounds` in sequenza, `allSet` con tutte le combinazioni). Senza nome non si salva. Lo stesso nome, senza badare alle maiuscole, sostituisce quella salvata al suo posto. **Generazioni salvate** in cima alla finestra ne richiama una: tutti i campi, compreso il seed, partono da quella. **Elimina** la toglie subito dal set (dopo una conferma) senza toccare le righe. È indipendente da `generator`, che resta l'ultima generazione a caso per Rigenera.

### 8.4 Pacchetti di template e set

**Esporta pacchetto…**, nel menu di un template o di un set (tasto destro o ⋯ nella barra laterale), salva uno ZIP da importare in un altro progetto (`model/package.ts`, `renderer/src/package/`). Contiene `stella-package.json` (formato 1) e i file sotto `assets/`:

- il template, come nel suo file, con le sue varianti; un derivato porta con sé i suoi base. Per un set: la definizione (senza il nome del foglio), le intestazioni e le righe del foglio come testo, il template del set e quelli scelti riga per riga dalla colonna `template`, con i loro base;
- le variabili e gli stili richiamati dai template e dal set, anche attraverso altre variabili o altri stili (stessa ricerca di "dove è usato");
- le immagini usate (3.2: nei template, nelle carte del set, nelle variabili e negli stili presi) e i file dei font scritti nei livelli e nel markup, con le loro voci di `sources.json`.

Nell'app per computer si sceglie dove salvarlo (si propone `export/<nome>.stella-template.zip` o `export/<nome>.stella-set.zip`); nell'app web va lì nella cartella del progetto. I pacchetti fino alla 1.13 finivano in `.stella.zip` e si importano lo stesso.

**Progetto ▾ › Importa pacchetto…**, o un file .zip lasciato cadere in un punto qualsiasi della finestra (`readPackage`: le zone che accettano immagini lasciano passare gli .zip), legge lo ZIP e mostra cosa contiene; senza un progetto aperto un avviso chiede di aprirne uno. Il pacchetto si riconosce da `stella-package.json`, non dal nome: va bene ogni .zip che lo contiene. Un elemento uguale a quello del progetto non si chiede: resta quello del progetto. Per quelli diversi si sceglie, uno per uno o per tutti:

- template e set con lo stesso nome: **Tieni entrambi** (proposta: il nuovo prende un numero, "Eroe 2"; i set e i derivati del pacchetto, e la colonna `template`, seguono il nome nuovo), **Sostituisci quello del progetto**, **Tieni quello del progetto**;
- variabili e stili con lo stesso nome: **Tieni quello del progetto** (proposta) o **Sostituisci**;
- file: un'immagine con lo stesso nome in qualunque cartella (anche con un'altra estensione, perché le carte la cercano per nome) o un font con lo stesso percorso. **Tieni quello del progetto** (proposta) o **Sostituisci**: il file va nella cartella di quello del progetto e, se aveva un altro nome, quello va nel cestino.

Prima di importare Stella fa un backup. I file si scrivono subito in `assets/`; template, set, variabili e stili sono modifiche da salvare, che ⌘Z annulla. I set non si importano in un progetto con i dati in un file .csv (un solo foglio) o in sola lettura. Alla fine Stella dice quali elementi hanno preso un nome nuovo.

### 8.5 Documenti avanzati

Un template di tipo `page` (`"kind": "page"`) fa del suo set un documento avanzato: una riga per pagina, la colonna `template` sceglie la variante (di solito una copertina). Formati proposti: A4 210×297, A5 148×210, Letter 215,9×279,4, A4 orizzontale 297×210, o una misura scelta. La pagina ha solo il fronte (come le facce dei dadi) e niente abbondanza di base. **Nuovo documento avanzato** crea il template «<nome> pagina» (livelli `title`, `text`, `image` nascosta se vuota, `background`), la variante «<nome> copertina» e il foglio con due righe.

I set di pagine stanno nell'area Documenti e non tra i componenti; restano fuori dall'esportazione dei componenti (quando non si nominano i set: `buildSets` li salta se non sono chiesti per nome), da Tabletop Simulator e dal tavolo di gioco (`playtestCatalog`). **Esporta documento…** e `stella export-doc <progetto> <nome> --format pdf|html|png` li esportano in `export/docs/`: PDF e HTML con un foglio per pagina della misura del template (`@page` senza margini), PNG a 300 dpi in `export/docs/<nome>/<nome>-01.png`. Word e Markdown non ci sono: per quelli c'è il documento semplice.

Funzioni avanzate del testo: un livello testo con `"blocks": true` disegna i blocchi del documento semplice (paragrafi, titoli, elenchi, citazioni, riquadri, tabelle, immagini, carte `card:`, anatomie, schemi del tavolo) dentro il suo riquadro, uno sotto l'altro, con l'HTML dell'anteprima dei documenti in un `foreignObject`. Valgono font, corpo, peso, corsivo, colore, allineamento, interlinea, spazio fra i paragrafi e margini interni del livello; curva, adattamento, contorno e trasformazioni no. Il riquadro non cresce: quello che non ci sta si taglia e il livello porta `data-overflow` come un testo che esce. Il livello `text` del template di pagina nasce con `blocks`. Nelle carte legate ai dati il livello porta con sé (`docCards`, non salvato) i set nominati nel testo e i template, così la finestra di esportazione disegna le carte senza il progetto. Il campo si scrive con l'editor dei documenti (`DocumentView` con `layer`): pagina larga come il riquadro, riga rossa dove finisce. Un testo del documento dentro una carta mostrata da un altro testo del documento si ferma al secondo livello.

Indice e rimandi (`model/pageIndex.ts`): le voci di un set di pagine sono, riga per riga, il valore del `labelField` del template (livello 1) (livello 0) e i titoli da `#` a `######` dei livelli con `blocks` (livelli 1-6), con il numero della riga come pagina; i rimandi li usano tutti. Il blocco ` ```index ` (opzioni `from`, `to`, `pages: yes|no`, `headings: 0-6`; di base dalla pagina dopo, con i titoli delle pagine e i titoli fino a `###`; il rientro va per gradi tra i livelli che compaiono) le elenca con titolo, puntini e numero; `{page:Titolo}` in un testo diventa il numero della prima voce con quel titolo (senza badare a maiuscole e spazi), `?` con un problema `bind.pageRefMissing` se non c'è. Si calcolano nel legame della carta dal foglio del set (`system.sheet`); le voci arrivano al livello in `pageIndex`, non salvato.

## 9. Esportazione

Le esportazioni si salvano come profili nel progetto, così si possono rilanciare. Ogni profilo indica i set da includere e se rispettare le copie.

Stato (ottobre 2026): il comando **Esporta…** (⌘E / Ctrl+E) nella barra in alto apre una finestra che comincia dall'obiettivo (stampare a casa, tipografia, plotter da taglio, Tabletop Simulator, immagini). Le opzioni stanno a sinistra in tre livelli: le scelte che contano, a pulsanti con un disegno; sezioni chiuse con il riassunto dei valori nel titolo; una frase sopra **Esporta** che dice cosa verrà scritto (`exportSummary` in `src/shared/exportPreview.ts`). Le opzioni che con le altre scelte non si applicano restano spente, con il motivo. Le opzioni usate per ultime si salvano in `stella.json` sotto la chiave `export`, una per tipo, e `export.last` ricorda il tipo e la lingua dell'ultima esportazione. In basso, il menu **Profilo ▾** sceglie un profilo con nome, il cui tipo e le cui opzioni (set e cartella compresi) passano nella finestra; **Salva in** aggiorna il profilo scelto con le opzioni attuali, **Salva come nuovo profilo…** ne crea uno nuovo ed **Elimina** lo toglie. I profili si scrivono subito nel progetto, sotto `export.named`. Le carte si disegnano in una finestra nascosta con lo stesso codice dell'anteprima, quindi l'esportazione coincide con ciò che si vede, comprese le modifiche non ancora salvate. Le immagini mancanti in `assets/` escono come segnaposto e la finestra elenca le carte coinvolte.

Accanto alle opzioni c'è l'anteprima vera, in piccolo: si disegna solo il file mostrato, gli altri quando li si sceglie con ‹ ›, e finché immagini e font non sono pronti c'è «Attendere…». **Ingrandisci** apre l'anteprima grande, che mostra uno alla volta i file che l'esportazione scriverà, senza scrivere nulla: le immagini delle carte con il nome del file, le pagine del PDF con i segni di taglio, i fogli di Tabletop Simulator con la carta nascosta. L'anteprima e l'esportazione usano lo stesso piano (`src/shared/exportPlan.ts`), quindi impaginazione e nomi coincidono.

Il ▾ accanto a **Esporta…** ha **Ripeti l'ultima esportazione** (⇧⌘E / Ctrl+Maiusc+E), che esporta con `export.last` senza aprire la finestra e mostra avanzamento e risultato in un avviso, e i profili del progetto, che aprono la finestra con il profilo scelto.

### 9.1 Immagini

| Opzione       | Valori                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| formato       | PNG, JPG, WebP (qualità per JPG e WebP)                                                                 |
| risoluzione   | 150, 300, 600 DPI o personalizzata                                                                      |
| abbondanza    | inclusa, esclusa                                                                                        |
| lati          | fronte, retro, entrambi                                                                                 |
| sfondo        | dove non c'è niente e fuori dagli angoli: bianco o trasparente (PNG e WebP)                             |
| nome dei file | modello con `%set`, `%n` (posizione nel set), `%copy`, `%side`, `{campo}`; per esempio `%set/%n_{nome}` |

Con fronte e retro senza `%side` nel modello, il lato si aggiunge in fondo al nome (`_front`, `_back`); con le copie succede lo stesso per `%copy`. I nomi ripetuti ricevono `_2`, `_3`.

### 9.2 PDF di stampa

| Opzione              | Valori                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| pagina               | A4, A3, Letter, personalizzata; verticale, orizzontale                                                                    |
| margini e spaziatura | mm                                                                                                                        |
| disposizione         | automatica (massimo di carte per pagina) o righe × colonne                                                                |
| rotazione            | con la disposizione automatica, carte ruotate di 90° se dritte non entrano nella pagina o ne entrano di più               |
| abbondanza           | inclusa o no; se inclusa le carte si toccano e i segni di taglio sono esterni                                             |
| segni di taglio      | nessuno, angoli, linee intere; lunghezza, spessore, colore, sopra o sotto le carte                                        |
| fronte-retro         | nessuno; pagine alternate con retro speculari (rilegatura lato lungo o corto); compensazione del disallineamento x e y    |
| poster               | le carte più grandi della pagina si dividono su più pagine che si sovrappongono (mm), con il nome di ogni parte (A1, B1…) |
| piegatura            | fronte e retro affiancati sulla stessa pagina, con linea di piegatura                                                     |
| dadi                 | set di facce di dado: facce affiancate come le carte, o sviluppi del cubo da piegare con le linguette (`dice: net`)       |
| file                 | unico, uno per set, uno per lato                                                                                          |
| set di seguito       | i set uno dopo l'altro sulla stessa pagina invece che ciascuno da una pagina nuova (non con un file per set)              |
| fogli di prova       | PDF a parte con tutte le carte in piccolo, con set e numero                                                               |

Il poster vale con la disposizione automatica: una carta che non entra nella pagina, nemmeno ruotata, si divide in parti uguali che si sovrappongono almeno quanto indicato (di base 10 mm), scegliendo l'orientamento con meno pagine. Ogni pagina porta i segni di taglio della carta dove cadono, dei trattini corti nei margini dove comincia la parte accanto e, sotto, il nome della parte con set e numero della carta. I retri seguono come pagine a parte, senza fronte-retro. Le carte ruotate girano in senso orario; nel fronte-retro i retri ruotano in modo da combaciare con i fronti quando si gira il foglio. Senza abbondanza gli angoli sono arrotondati come nel template; togliendo l'opzione la carta resta un rettangolo. Con l'abbondanza le carte sono sempre rettangolari. Nel fronte-retro i retri si specchiano sulle colonne quando si gira il foglio sul lato lungo di una pagina verticale (o sul lato corto di una orizzontale), altrimenti sulle righe.

Con la piegatura ogni carta occupa una cella larga il doppio, con il fronte a sinistra e il retro a destra, entrambi dritti: piegando lungo i trattini (sopra e sotto la coppia) il retro finisce dietro il fronte. Con l'abbondanza la coppia la ha solo all'esterno; senza, le carte sono rettangoli di taglio. Fronte-retro, scelta dei lati, rotazione e poster non valgono.

Con **Dadi: Da piegare** (`dice: "net"`) i set il cui template è una faccia di dado escono come sviluppi a croce: ogni sei carte un dado (le ultime ripetono le prime se non sono un multiplo di sei), con le copie della prima carta del gruppo, come in Tabletop Simulator. Faccia 1 al centro, 2 a sinistra, 5 e 6 a destra, 3 sopra e 4 sotto. Sette linguette a trapezio (profonde un quarto del lato, tra 5 e 10 mm, o `tabDepth` mm fino a 20) con la faccia da cui partono specchiata sul lato della piega, sopra un fondo grigio per le facce trasparenti, stanno sui lati sopra e sotto delle facce 2, 5 e 6 e a destra della 6. Con i segni di taglio (di qualsiasi tipo) il contorno è una linea continua e le pieghe tratteggiate, sempre sopra le facce; senza, nessuna linea. Con l'abbondanza ogni faccia la tiene sui lati esterni. Gli sviluppi si centrano nella pagina con almeno 2 mm (o la spaziatura) tra l'uno e l'altro, non si ruotano, non si uniscono ad altri set e non hanno retro: con il fronte-retro ogni pagina è seguita da una pagina vuota. Una faccia non quadrata torna alle facce affiancate, con un avviso.

Con **Uno dopo l'altro sulla stessa pagina** (`continuous`) i set vicini nel PDF non cominciano su una pagina nuova. Set con la stessa griglia (stessa misura della carta, stessa rotazione) diventano una sola sequenza di carte: 10 + 8 carte con 9 per pagina stanno in 2 pagine invece di 3. Un set con un'altra griglia comincia su una riga nuova sotto il precedente, se nella pagina c'è posto in altezza; ogni set tiene le sue colonne, la sua rotazione e la sua centratura orizzontale, le righe della pagina si centrano in verticale e tra un set e l'altro resta lo spazio dei segni di taglio. Con i segni a linee intere le linee verticali restano all'altezza del loro set, perché non attraversino gli altri: si taglia prima tra un set e l'altro. I set divisi a poster restano su pagine loro; nella piegatura si uniscono solo set con la stessa griglia. Con un file per set l'opzione non vale.

Il foglio di prova è un PDF in più (`nome_proof.pdf`) con tutte le carte del set in piccolo, una per riga del foglio senza copie, con set e numero sotto; i retri compaiono se si esportano.

Il PDF è vettoriale, con i font incorporati e in RGB. **Converti in CMYK** passa il PDF a Ghostscript (`-sColorConversionStrategy=CMYK`), se è installato sul computer (cercato nel PATH e nelle cartelle di Homebrew). Senza Ghostscript, o se la conversione non riesce, il PDF resta RGB e la finestra lo segnala. La conversione usa il profilo predefinito di Ghostscript: per un profilo colore preciso della tipografia serve ancora un programma di prestampa.

### 9.3 Tabletop Simulator

| Opzione            | Valori                                                                                                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| griglia            | automatica per set (righe e colonne scelte in base al numero di carte, per ridurre gli spazi vuoti) oppure fissa, fino a 10×7; l'ultima posizione è riservata alla carta nascosta |
| dimensione massima | 4096 o 8192 px per lato                                                                                                                                                           |
| retro              | unico o foglio dei retri                                                                                                                                                          |
| destinazione       | cartella del progetto, cartella di Tabletop Simulator, entrambe                                                                                                                   |
| oggetto salvato    | file JSON del mazzo pronto da caricare                                                                                                                                            |
| Nickname           | vuoto (di base) oppure da un campo a scelta                                                                                                                                       |
| Description        | vuota oppure da un campo a scelta                                                                                                                                                 |
| oggetti            | per set: carte (mazzo), segnalini (`Custom_Token`) o tessere (`Custom_Tile`), con spessore e, per le tessere, colore del bordo                                                    |

La griglia automatica sceglie, tra 2 × 2 e 10 × 7, quella con meno posizioni vuote e, a parità, il foglio più vicino al quadrato. Le carte non superano 300 DPI. Le copie non si ripetono sul foglio: il mazzo richiama più volte la stessa posizione. Si scrivono `<set>.json` (oggetto salvato), `<set>.png` (miniatura) e i fogli in `images/`; i fogli si richiamano con indirizzi locali (`file:///C:\...` su Windows, `file:////Users/...` sul Mac e su Linux, senza codifica degli spazi, come Tabletop Creator: è la forma che il Cloud Manager di TTS sa caricare), quindi il mazzo funziona sul computer che l'ha esportato. Per giocare online le immagini vanno caricate su un servizio web e gli indirizzi cambiati in Tabletop Simulator. La cartella predefinita di Tabletop Simulator è `~/Library/Tabletop Simulator/Saves/Saved Objects` su macOS, `Documenti/My Games/Tabletop Simulator/Saves/Saved Objects` su Windows; dentro si crea una cartella con il nome del progetto.

Le opzioni per set stanno in `objects`, per nome del set: `{ "type": "card" | "token" | "tile", "thickness": 2, "edgeColor": "#FFFFFF" }`; un set assente è un mazzo di carte. Rinominando un set la sua voce segue. Segnalini e tessere non usano i fogli: ogni carta è un'immagine (`<set>_<n>.png`, e `<set>_<n>_back.png` per il retro delle tessere) fino a 300 DPI e alla dimensione massima scelta. Il segnalino è la carta ritagliata sulla sua forma, su fondo trasparente con 1 mm di margine, perché Tabletop Simulator ritaglia il pezzo seguendo la trasparenza; il retro della carta non si usa, perché sotto il segnalino mostra il fronte specchiato. La tessera è il rettangolo della carta su fondo bianco e la sua forma viene dalla carta: rettangolo (Type 0), rettangolo con raggio (3), esagono (1), cerchio o ellisse (2); una sagoma diventa un rettangolo. Il colore del bordo è la tinta della tessera (`ColorDiffuse`), che in Tabletop Simulator colora solo i lati; può essere un colore del progetto, scritto per nome. Lo spessore è in mm. Più pezzi vanno in un sacchetto (`Bag`), una voce per copia; un pezzo solo è l'oggetto salvato.

Tabletop Simulator non ha una scala assoluta: a scala 1 ogni tipo di oggetto ha una misura fissa, qualunque sia l'immagine. Misurate con il righello di TTS (in unità, che mostra come pollici): una carta è larga 2,25 (una carta da 63 mm), una tessera 2 sul lato lungo, un segnalino circa 3,2 sul lato lungo dell'immagine. Stella prende 2,25 unità = 63 mm (`TTS_UNITS_PER_MM` in `src/shared/export.ts`) e dà a carte, segnalini e tessere la scala (X e Z) che li porta alla loro misura in mm; la scala Y resta 1 e lo spessore in mm diventa `Thickness` in unità. Le carte da 63 mm restano a scala 1. Le misure di base sono stime prese a occhio: se un tipo risulta sproporzionato si correggono le costanti.

### 9.4 Preset per tipografie

I preset per i servizi di stampa e per la stampa in casa non sono più nel menu dei profili: **Tipografia** e **Stampare a casa** (A4, Letter con l'app in inglese) partono dal loro preset, e per le immagini la scelta **Per chi** applica quello di MakePlayingCards o di The Game Crafter. Un preset cambia le opzioni ma lascia i set e la cartella scelti.

| Preset                                  | Opzioni                                                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| MakePlayingCards, un'immagine per carta | PNG a 300 DPI con abbondanza, fronte e retro, senza copie, fronti e retri in cartelle separate (`%set/%side/%n`) |
| The Game Crafter, un'immagine per carta | PNG a 300 DPI con abbondanza, fronte e retro, senza copie (`%set/%n_%side`)                                      |
| Stampa in casa, A4 o Letter             | PDF fronte-retro (lato lungo), senza abbondanza, segni di taglio agli angoli, con le copie                       |

La dimensione in pixel dipende dal template. MakePlayingCards chiede per le carte poker almeno 822 × 1122 px a 300 DPI, cioè 36 px (3,05 mm) di abbondanza per lato; The Game Crafter stampa a 300 DPI con 1/8" (3,2 mm) di abbondanza e altrettanto di area sicura. I 3 mm predefiniti dei template vanno bene per entrambi: una carta 63 × 88 con 3 mm esce a 815 × 1110 px. Prima di ordinare conviene controllare le specifiche sul sito del servizio, che possono cambiare.

### 9.5 Plotter da taglio

Esportazione `kind: "cut"` (`src/shared/cutPlan.ts`) per le macchine che stampano e tagliano: Cricut Design Space (Stampa e taglia), Silhouette, Brother ScanNCut.

| Opzione     | Valori                                                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------------- |
| macchina    | `cricut` (PNG e, con le pieghe, SVG delle pieghe) o `other` (PNG, SVG e DXF del taglio, SVG delle pieghe) |
| carta, area | A4, Letter, A3 o personalizzata; area utile in mm (`areaWidth`, `areaHeight`)                             |
| spaziatura  | mm tra i componenti, di base 4                                                                            |
| risoluzione | DPI del PNG, di base 300                                                                                  |
| piegatura   | fronte e retro affiancati come pezzo unico (`fold`); linguette dei dadi (`tabDepth`)                      |

Area di Cricut: non è un rettangolo, perché i segni di registro negli angoli la riducono a gradini. Misurata nella tela di Design Space su A4 (Cricut Maker): fascia larga 18,4 × 20,7 cm, media 16,8 × 25,5, stretta 12 × 27 (i 18,3 × 26,98 cm che Cricut dichiara sono il massimo in larghezza e in altezza, non insieme). Un'immagine deve stare tutta in una fascia. Stella usa le fasce con 2 mm di margine (`CRICUT_AREAS`, la larga, e `CRICUT_BANDS`, le altre: A4 182 × 205, 166 × 252, 120 × 268 mm) e, con Cricut e un foglio non personalizzato, impagina in ciascuna e tiene quella con meno fogli (`cutAreas`). Con le carte poker la fascia larga dà 6 carte girate per foglio (provato: 18 × 19,7 cm passa, 16,9 cm di larghezza e oltre con l'altezza della fascia media no). Letter: le stesse fasce accorciate della differenza di altezza dichiarata (182 × 188, 166 × 235, 120 × 250, da provare); A3 270,3 × 392,2 (da provare). Per gli altri plotter una stima prudente (A4 180 × 267, Letter 185,9 × 249,4, A3 267 × 390).

L'impaginazione riusa quella del PDF (`cutPdfOptions`): pagina grande quanto l'area, margini zero, nessun segno, angoli e forme dei template, solo fronte, set uno dopo l'altro, dadi come sviluppi. Le coppie da piegare non si ruotano nella griglia: se con l'area girata i fogli sono meno, si impagina girata e si gira ogni foglio di 90° in senso orario (le carte diventano matrici). Ogni foglio si ritaglia poi sul riquadro dell'unione dei contorni dei componenti, che parte da 0, 0: PNG e SVG hanno la stessa misura e si allineano in alto a sinistra anche se il programma ritaglia l'SVG sul contenuto.

File per foglio, nella cartella `<progetto>_plotter`, con la misura in cm nel nome (`sheet-01 (18 x 26.4 cm)`):

- PNG trasparente fuori dai componenti, con la risoluzione scritta nel blocco `pHYs`. Design Space la ignora e legge 144 pixel per pollice: la larghezza in cm va scritta a mano, ed è nel nome e in `instructions.txt`.
- SVG in pixel a 72 per pollice, senza unità (`width`/`height` = mm × 72 / 25,4), l'unica forma che Design Space importa alla misura giusta. Taglio: un tracciato chiuso per contorno, fori compresi. Pieghe: gruppo `outline` (il contorno, per allineare il file, da cancellare) e poi gruppo `folds` in blu.
- DXF R12 in mm, con y verso l'alto: contorni come POLYLINE chiuse sul livello CUT, pieghe come LINE sul livello FOLD.
- `instructions.txt` nella lingua dell'app (in inglese dalla riga di comando).

Con Cricut non c'è file di taglio: Stampa e taglia segue il bordo del PNG, fori trasparenti compresi. I segni di registro li aggiunge il programma della macchina; Stella non li disegna. A ogni esportazione si tolgono dalla cartella i file `sheet-NN (… cm)` della volta precedente.

## 10. Icone, font e crediti

Proposta completa e motivazioni in `proposta-icone-font.md` (cartella condivisa del progetto). I cataloghi stanno nell'app (`resources/catalogs/`), quindi la ricerca funziona anche senza rete; si rigenerano con gli script in `scripts/`. Quello che si importa finisce in `assets/` e da lì in poi è un file come gli altri: il progetto resta autonomo e si apre anche su un altro computer.

### 10.1 Icone di game-icons.net

Dalla finestra di scelta delle immagini e dalla finestra di una variabile icona, **Importa icone…** apre il catalogo di game-icons.net (circa 4200 icone, 36 autori), costruito dal repository ufficiale per avere l'autore di ogni icona.

- A sinistra i tag del sito (134, in 19 gruppi), tradotti in italiano; i tag sono stati raccolti una volta dalle pagine del sito e si aggiornano con `scripts/fetch-icon-tags.mjs`.
- La ricerca è approssimata (tollera errori di battitura) e guarda il nome inglese dell'icona, i tag in inglese e in italiano, alcune parole italiane associate ai tag (per esempio "spada" per le lame) e l'autore. Il nome dell'icona pesa più dei tag.
- La tinta e lo sfondo scuro servono solo all'anteprima: il file si salva nero, e il colore sulla carta si sceglie con il livello come per ogni SVG.
- Si possono scegliere più icone e rinominarle prima di importarle. Un nome non valido o ripetuto blocca l'importazione; se il file esiste già o il nome breve diventa ambiguo, compare un avviso ma si può procedere.
- Importando una sola icona, la si assegna subito al livello o alla variabile; una variabile nuova senza nome prende il nome dell'icona.
- Le icone si salvano in `assets/icons/<nome>.svg` (viewBox 512 × 512, un solo tracciato) con una voce in `assets/sources.json`.

Licenza: CC BY 3.0, tranne due autori in CC0. CC BY chiede di citare l'autore: vedi 10.3.

### 10.1.1 Raccolte Kenney

Nella stessa finestra, sopra la ricerca, si sceglie la raccolta: game-icons.net oppure due raccolte di Kenney (kenney.nl), costruite dai pacchetti ufficiali con `scripts/make-kenney-catalogs.mjs`.

- **Icone e motivi**: le 255 icone di Board Game Icons, in 10 categorie (carte, dadi, pedine, segnalini...), e i 168 motivi ripetibili di Pattern Pack e Pattern Pack Extra. Diventano SVG a un colore come quelle di game-icons.net, quindi si colorano con la tinta. I motivi occupano tutto il riquadro, senza margine, perché affiancati non mostrino giunture; il bianco originale diventa trasparente.
- **Carte, dadi e pedine**: le 523 immagini PNG del Boardgame Pack (carte da gioco, fiches, dadi, pedine in sette colori). Si salvano in `assets/images/` così come sono e non si ricolorano. Sono piccole (64 px i dadi, 140 × 190 px le carte): in stampa vanno usate a dimensioni ridotte.

Licenza: CC0, non serve citare l'autore. La voce in `assets/sources.json` resta comunque, con il pacchetto di provenienza.

### 10.1.2 Altre collezioni con Iconify

L'ultima scheda della finestra, **Iconify (online)**, usa l'API pubblica di Iconify (`api.iconify.design`, senza chiave) per le altre collezioni di icone, oltre 200. Funziona solo con la rete; le richieste partono dal processo principale.

- A sinistra l'elenco delle collezioni con il numero di icone e un pallino per la licenza: verde per le licenze libere (MIT, Apache, ISC, BSD, OFL, MPL, CC0...), blu per le CC BY, che chiedono di citare l'autore, arancione per quelle restrittive per un gioco pubblicato (condivisione allo stesso modo, uso non commerciale, GPL, licenza non dichiarata). Le restrittive si possono nascondere; è un'informazione, non un divieto.
- Scrivendo nella ricerca si cerca online (fino a 999 risultati) in tutte le collezioni o in quella scelta. Senza ricerca, una collezione scelta mostra tutte le sue icone, con le categorie in un menu. Le anteprime si scaricano a pagine di 240.
- Le icone a un colore usano `currentColor`: nel file diventa nero e si salvano in `assets/icons/<nome>.svg`, ricolorabili con la tinta come le altre. Quelle delle collezioni a più colori (emoji, bandiere...) vanno in `assets/images/` così come sono.
- Il disegno si richiede di nuovo al momento dell'importazione; dal disegno si tolgono script e attributi di evento. Il file ha solo il viewBox della collezione, senza larghezza e altezza.
- La voce in `assets/sources.json` ha come fonte "Iconify: <collezione>", come id `prefisso:nome`, come autore l'autore della collezione e la licenza SPDX dichiarata; i crediti la raggruppano come le altre.

### 10.1.3 Aggiornare i cataloghi

**Aggiorna catalogo**, nella scheda game-icons.net della finestra delle icone e nella scheda Google Fonts della finestra dei font, scarica i dati più recenti:

- game-icons.net: l'archivio del repository ufficiale da GitHub (circa 4 MB) e le pagine dei tag già noti dal sito; se una pagina non risponde, per quel tag restano le icone di prima. I tag nuovi del sito non si aggiungono: servono le traduzioni, quindi passano dallo script.
- Google Fonts: il pacchetto npm `google-font-metadata` dal registro di npm (circa 5 MB), lo stesso usato da `scripts/make-font-catalog.mjs`. Con il catalogo si aggiornano anche gli stili, da `tags/all/families.csv` del repository google/fonts (circa 1,4 MB).

Il catalogo aggiornato si salva nella cartella dei dati dell'app (`catalogs/`), non nell'app, e vale finché ha almeno tante voci quanto quello incluso: una versione nuova di Stella con un catalogo più grande torna a usare il proprio. Un catalogo scaricato con meno della metà delle voci di quello in uso viene scartato.

### 10.1.4 Cercare immagini

**Cerca immagini…** (`ImageSearchDialog`, nella scelta delle immagini e nella scheda Immagini di Gestisci il progetto) cerca in tre archivi online. Le richieste partono dal processo principale (`src/main/library/imageSearch.ts`) con un User-Agent che nomina l'app; le anteprime tornano come data URL, ridotte a 256 px nel renderer. Nessuna traduzione: il suggerimento accanto al campo dice di cercare in inglese.

- **Openverse** (`api.openverse.org/v1/images`): solo licenze che permettono uso commerciale e modifica (CC0, PDM, BY, BY-SA), 20 risultati a pagina, filtro foto/illustrazioni. Senza chiave il limite è di circa 10 ricerche al giorno per indirizzo. Ogni utente registra la sua chiave dalla finestra **Chiave di Openverse**: `POST /v1/auth_tokens/register/` con nome univoco, descrizione ed email; client id e secret in `openverse.json` nella cartella dei dati dell'app; il token (`/v1/auth_tokens/token/`, scade) si chiede quando serve. Finché l'email non è confermata la chiave non alza i limiti (`/v1/rate_limit/`). L'app dice che Openverse non la sostiene, come chiedono i termini d'uso.
- **Poly Haven** (`api.polyhaven.com`): l'elenco delle texture si scarica una volta per sessione e si filtra nell'app (tutte le parole, nome e tag); categorie dall'elenco. All'importazione `/files/<id>` dà il file Diffuse alla risoluzione scelta (1k, 2k, 4k; la più vicina se manca).
- **Met** (`/public/collection/v1.1/search`, 40 oggetti a pagina): un oggetto per richiesta, otto alla volta; restano solo quelli con `isPublicDomain` e un'immagine. Il totale è quello della ricerca, quindi comprende le opere non di pubblico dominio.

Le licenze usano la classificazione di Iconify (BY-SA arancione, nascondibile). Il file va in `assets/<cartella>/<nome><ext>` e in `assets/sources.json` con fonte "Openverse (<provider>)", "Poly Haven" o "The Metropolitan Museum of Art", id `<archivio>:<id>`, titolo, autore, licenza SPDX, `url` del file (per riscaricarlo) e `page`, la pagina d'origine. Un nome già usato da un altro file non si sovrascrive.

### 10.2 Font di Google Fonts

Il pulsante **Aa** accanto al campo del font apre una finestra con tre schede:

- **Progetto**: i font in `assets/fonts/` più quelli dell'app, con l'anteprima del testo di prova; un clic sceglie la famiglia.
- **Google Fonts**: il catalogo (circa 1900 famiglie) con filtro per categoria e ricerca approssimata. I tag che Google dà ai font (`tags/all/families.csv` del repository google/fonts, in `resources/catalogs/google-fonts-tags.json`, rigenerato da `scripts/make-font-tags.mjs` e aggiornato con il catalogo) danno i filtri **Genere** (gruppi di tag pensati per i giochi, in `src/shared/model/fontSearch.ts`) e **Stile** (un tag, punteggio almeno 50), con l'ordine per attinenza; la ricerca trova anche i nomi tradotti dei tag (punteggio almeno 60) e dei generi. **Con grassetto e corsivo** e **Alfabeto** filtrano sul catalogo. **Font simili** ordina per somiglianza delle sensazioni (/Expressive/), escludendo gli alfabeti che il font di partenza non ha e le varianti della stessa famiglia. Preferiti e recenti (ultimi 12 scaricati) stanno nelle preferenze locali dell'app, non nel progetto. L'anteprima si scarica da Google mentre si scorre, quindi richiede la rete. Aprendo una famiglia si scelgono pesi e corsivi (di base normale e grassetto, più il corsivo se c'è) e **Scarica** salva i file in `assets/fonts/<Famiglia>/` insieme al testo della licenza, aggiunge le voci a `assets/sources.json` e assegna la famiglia al livello.
- **Sul computer**: i font installati, letti dalle cartelle dei font del sistema (macOS, Windows, Linux) alla prima apertura della scheda. Un clic usa la famiglia così com'è installata; **Copia nel progetto** copia i file in `assets/fonts/<Famiglia>/` e li registra in `assets/sources.json` (fonte "computer", con l'autore e, se il file la dichiara, la licenza OFL, Apache o UFL; altrimenti "da verificare"). Non si copiano i font che stanno solo in una raccolta (`.ttc`, frequenti su macOS) né quelli il cui produttore vieta l'incorporamento (OS/2 fsType); restano usabili, ma solo su quel computer.

Si scaricano file TTF statici, uno per peso: nel PDF si incorporano come TrueType, mentre i font variabili diventerebbero Type 3. Un progetto che usa un font del computer senza copiarlo si vede uguale solo dove quel font è installato. Le licenze di Google Fonts (OFL, Apache, UFL) permettono l'uso nei giochi stampati; per circa 160 famiglie il catalogo non indica la licenza, che si ricava al momento del download.

### 10.3 Crediti

Nella finestra di esportazione, **Crediti…** compone il testo da mettere nel regolamento o sulla scatola a partire da `assets/sources.json`: le icone raggruppate per fonte, licenza e autore, poi i font con la loro licenza. Di base si citano solo i file usati dalle carte; togliendo la spunta si citano tutti quelli importati. Il testo si copia o si salva in `export/credits.txt`. Le immagini trovate con Cerca immagini sono raggruppate per archivio e licenza, ognuna con titolo, autore e pagina d'origine. Le immagini copiate a mano in `assets/` non sono elencate.

## 11. Schermata di ingresso

All'avvio l'app mostra la schermata di ingresso, non l'ultimo progetto aperto. Contiene:

- **Nuovo progetto…**: chiede nome e posizione (predefinita `Documenti/Stella`, poi l'ultima usata) e crea la cartella `<posizione>/<nome>` con `stella.json` e le cartelle `data/`, `templates/` e `assets/`. Il file dati `data/cards.xlsx` si scrive al primo salvataggio di un set. Dal nome della cartella si tolgono i caratteri non validi nei nomi di file e gli spazi diventano `_`; la cartella deve essere nuova o vuota. Il nome del progetto resta quello scritto.
- **Informazioni progetto…** (menu Progetto): nome, autore e versione (`name`, `author`, `version`), la copertina della schermata di ingresso (`cover`: prima carta, un componente scelto con la finestra delle carte dell'anatomia, o un'immagine scelta con il pannello delle immagini) e, nell'app per computer, la cartella da aprire o rinominare accanto a dov'è. Rinominare la cartella chiede prima di salvare, poi riapre il progetto; i recenti e i backup la seguono. La cartella dei backup resta quella del progetto anche se il nome del progetto cambia (si riconosce dal file di proprietà).
- **Apri progetto…**: sceglie una cartella che contiene `stella.json` (o `naibi.json` e `gamecreator.json`, nei progetti creati con i nomi precedenti dell'app).
- **Cosa vuol dire Stella?**: link discreto in basso a destra, apre una finestra che racconta l'origine del nome.
- **Importa…**: un solo tasto (`ImportChoiceDialog` in `StartScreen.tsx`) che fa scegliere tra progetto Stella in ZIP, Tabletop Creator, nanDECK e Dextrous, e apre la finestra di ciascuno.
- **Importa da Tabletop Creator…**: converte un progetto Tabletop Creator, o Card Creator (il suo predecessore, con i set in `data/cardsets` e il file `.cc`: `src/shared/import/cardcreator.ts`), in un progetto nuovo, senza modificare l'originale.
- **Importa da Dextrous…**: converte un progetto Dextrous (`src/shared/import/dextrous.ts`, lettura dei file in `src/main/import/dextrous.ts`). Si sceglie una cartella con i file scaricati da Dextrous: il JSON del progetto (`cardTypeArray`), i JSON dei layout (`layoutData`, riconosciuti dall'`id` richiamato da `layoutDocID`) e gli ZIP delle cartelle di immagini. `scanDextrous` elenca layout e cartelle di immagini richiesti e trovati e le note della conversione, così la finestra chiede il resto (**Controlla di nuovo**); `importDextrous` crea il progetto comunque. Zone → livelli (px CSS a 96 dpi → mm; la zona dopo sta sopra; sfondo, bordo e `clipPath` in una forma `<zona>_bg`; zone `container` e `display: flex` → gruppi con `layout`, stretti come flex-shrink); `iN`/`tN` → colonna del livello, `sN` → `livello.visible` (solo mostra/nascondi), `_copies` → `amount`, `_nickname` → livello valore `name` (`labelField`); retro `same as front` → `backFromFront`, `unique cards` → livelli `_back` nella stessa riga, un retro solo → valori del template; `inlineClasses` → `styles`, `{file.png}` nel testo → variabile immagine. Il contenuto del layout delle zone non fisse (`isStatic` falso) è un'anteprima e non si importa.
- **Strumenti IA…**: mostra la skill per gli agenti IA, da copiare o salvare come file; c'è anche nella barra del progetto. Vedi [cli.md](cli.md).
- **Progetti recenti**: fino a 24, dal più recente, con miniatura, nome, data dell'ultima apertura e cartella. Un progetto spostato o cancellato resta nell'elenco come "cartella non trovata"; la × toglie un progetto dall'elenco senza toccare la cartella.

La miniatura è la prima carta del primo set che ha carte (altrimenti il primo template), disegnata come nell'esportazione. Si crea alla prima apertura e si aggiorna a ogni salvataggio. Elenco e miniature stanno nei dati dell'app (`recent-projects.json` e `thumbnails/` nella cartella dati utente di Electron), non nel progetto: aprire un progetto non scrive nulla nella sua cartella.

Nel progetto, la barra in alto ha nome e cartella del progetto, **Esporta…**, **Backup…**, **Strumenti IA…** e, vicini, **Salva**, **Ricarica** e **Chiudi**; **Chiudi** torna alla schermata di ingresso e chiede conferma se ci sono modifiche non salvate.

## 12. Backup

**Backup…** nella barra in alto apre la finestra dei backup del progetto aperto.

- Un backup contiene i file salvati del progetto, senza la cartella `export` e senza i file nascosti. Ogni backup è un file zip, `<progetto> <data> <ora>.zip` (con `auto` alla fine se è automatico), con i dati, i template e le impostazioni.
- I file di `assets` (immagini, icone, font) non stanno nello zip ma nella sottocartella `assets` della cartella dei backup, comune a tutti i backup del progetto: ogni contenuto si salva una volta sola, con il nome dato dal suo hash, e lo zip ne contiene l'elenco (`stella-backup.json`: percorso nel progetto → file). Un backup aggiunge solo le immagini nuove o cambiate; quando si tolgono backup automatici, si tolgono anche i file che nessun backup rimasto usa. La finestra mostra lo spazio occupato da tutti i backup del progetto.
- I backup stanno fuori dal progetto, in una sottocartella con il nome del progetto dentro la cartella dei backup (di base `Documenti/Stella/Backup`, modificabile). Così non finiscono nei backup successivi e non occupano spazio nella cartella del progetto.
- **Automatici.** Di base, all'apertura di un progetto si crea un backup, a meno che l'ultimo abbia meno di un'ora; si tengono gli ultimi 10 automatici per progetto (numero modificabile). I backup fatti a mano non si cancellano mai da soli. Il backup automatico non ritarda l'apertura.
- **A mano.** **Crea un backup ora**; se ci sono modifiche non salvate, il pulsante diventa **Salva e crea un backup**.
- **Ripristino.** Estrae il backup in una cartella nuova accanto al progetto, con il nome del backup, rimette al loro posto i file di `assets` presi dalla cartella comune, e apre la cartella. Il progetto attuale non si modifica, quindi un ripristino non fa perdere nulla.
- Le impostazioni (automatico sì o no, quanti tenerne, cartella) valgono per tutti i progetti e stanno nei dati dell'app, non nel progetto.
- **Progetto che non si apre.** Se il file di progetto è vuoto, pieno di zeri o non è JSON valido, l'errore nella schermata iniziale ha **Ripristina da backup…** (anche con il file mancante, se c'è qualcosa da ripristinare). La finestra (`RescueDialog`, `main/project/rescue.ts`) propone la copia `.stella.json.bak` (vedi sotto), che prende il posto del file rovinato (rinominato `<nome>.damaged`), e i backup della cartella: la cartella dei backup si trova dal file di proprietà `.stella-project`, o per i backup vecchi dal nome del progetto nei recenti. **Importa… › Backup di Stella** estrae uno zip di backup scelto dal disco in una cartella nuova scelta dall'utente; uno zip di backup scelto come progetto ZIP viene rifiutato con una spiegazione, perché le immagini stanno fuori.
- **Salvataggio sicuro.** Ogni file del progetto (file di progetto, template, dati, documenti e note) e i file dell'app si scrivono in un file `.tmp`, forzato sul disco (fsync) e poi rinominato: dopo un blocco della corrente resta la versione di prima o quella nuova, mai un file a metà o pieno di zeri. Prima di riscrivere il file di progetto, la versione precedente (se leggibile) va in `.stella.json.bak`, file nascosto accanto, escluso dai backup e dagli ZIP.
