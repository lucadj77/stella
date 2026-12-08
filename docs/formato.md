# Formato di progetto

La versione inglese è [format.md](format.md).

Un progetto Stella è una cartella:

```
progetto/
  stella.json           # nome, file dati, elenco dei set
  <nome>.stella         # apre il progetto con un doppio clic (lo scrive l'app desktop; vedi sotto)
  data/carte.xlsx       # un foglio per set (oppure un .csv per un solo set)
  templates/<nome>.json # i template delle carte
  notes/<nome>.md       # note del progetto in Markdown, scritte nell'app o con un editor qualsiasi
  docs/<nome>.md        # documenti del progetto (regolamento, sell sheet…) in Markdown
  assets/               # immagini e icone
  assets/icons/         # icone importate da game-icons.net
  assets/fonts/         # font del progetto (ttf, otf, woff, woff2)
  assets/sources.json   # provenienza e licenza dei file importati dall'app
```

Il file `.stella` contiene solo una spiegazione: l'app installata è associata a questa estensione e, con un doppio clic, apre la cartella che lo contiene. L'app desktop lo scrive quando apre un progetto che non ne ha uno (con il nome del progetto); si può cancellare o rinominare senza conseguenze.

Le note in `notes/` sono appunti liberi: l'app le mostra nella sezione **Note** della barra laterale e le salva mentre si scrive; un'IA le legge con `stella notes` (vedi [cli.md](cli.md)). Una nota eliminata va in `deleted/`.

I documenti in `docs/` sono i testi che accompagnano il gioco (regolamento, sell sheet, appendici): l'app li mostra nella sezione **Documenti** con l'anteprima accanto e li salva mentre si scrive. Sono Markdown (titoli `#`, `##` e `###`, paragrafi separati da una riga vuota, elenchi, citazioni `>`, tabelle con `|`, linee `---`, blocchi di codice), con il markup di Stella dentro le righe (vedi [specifica.md](specifica.md), 2.1), le variabili di testo e valore e `{project.name}` e `{date}`. Un'immagine `![didascalia](sorgente)` da sola su una riga (più immagini sulla stessa riga stanno affiancate) mostra un file degli asset o, con una sorgente `card:`, una carta del progetto disegnata com'è adesso: `card:<set>/<n>` è la carta della riga n (da 1), `card:<set>/<colonna>=<valore>` la prima carta con quel valore nella colonna (prima uguale, poi senza badare alle maiuscole). Dopo `?`, unite da `&`, le opzioni `side=front|back`, `width=<mm>` (di base la larghezza vera della carta) `align=left|center|right` e `caption=top|bottom` (didascalia sopra o sotto, di base sotto). Anche un file degli asset accetta dopo `?` le opzioni `width=<mm>` (di base la misura dell'immagine, ridotta alla pagina), `align` e `caption`, come `icone/mappa.png?width=40&align=right`; un indirizzo `http(s)` resta intero. L'allineamento vale per tutta la riga di immagini: conta il primo che lo indica, di base al centro. Nel nome del set e nel valore `%29`, `%3F` e `%26` stanno per `)`, `?` e `&`. In testa al file, tra due righe `---`, possono stare le impostazioni della pagina, una per riga come `chiave: valore`: `page` (`A4`, `A5`, `Letter`), `margin` (mm), `font` e `headingFont` (famiglia, anche `{variabile}`; vuote per quella di base e per quella del testo), `size` (corpo in punti), `lineHeight` (multipli del corpo), `paragraphSpacing` (punti dopo ogni paragrafo), `align` (`left`, `justify`), `color` e `headingColor` (codice o colore del progetto), `language` (o `lang`: la lingua in cui il documento disegna le carte e traduce le variabili, un codice di `languages`; senza, la lingua principale). Quelle non scritte hanno il valore di base (A4, 18 mm, 11 pt, 1,4, 6 pt, a sinistra); il pannello **Pagina** dell'app le scrive e toglie quelle tornate al valore di base. Le altre voci della testa sono le proprietà del documento (come in Obsidian: `title`, `tags`, `autore`…): YAML semplice, con valori di testo, tra virgolette, su più righe o elenchi (`[a, b]` o righe `- voce`). Non si stampano, a meno di `showProperties: true`, che le mostra in una tabella di due colonne in testa al documento e nelle esportazioni. L'app riscrive solo le proprietà cambiate; un nome che differisce di una lettera da quello di un'impostazione (`colour`) viene segnalato come impostazione sbagliata. Un blocco di codice ` ```anatomy ` è l'anatomia di una carta: una riga `card: <set>/<n o colonna=valore>[?side=…&width=…]` e una riga `- <livello>[ (left|right)]: <etichetta>` per ogni livello da spiegare; l'app disegna la carta con le etichette collegate ai livelli. In un'anatomia e in uno schema del tavolo `width: <n>%` fa occupare al blocco al massimo quella parte della larghezza della riga (10-100%) e `font: <n>%` dà alle etichette quella parte del corpo di base (30-300%); i due punti sono facoltativi; `caption: <testo>` dà al blocco una didascalia, sotto il disegno o sopra con `caption-position: top`. Le etichette dell'anatomia possono indicare anche gli elementi del contenuto di una griglia: `(cell <n>)` (anche insieme a `left`/`right`, come `(left, cell 3)`) sceglie la casella, da 1 riga per riga; senza, la prima. `(at <x>% <y>%)` sposta il punto dove arriva la linea, come posizione nell'area del livello (`0% 0%` in alto a sinistra); `(label <n>%)` dà l'altezza dell'etichetta in parte dell'altezza della carta (`0%` in alto): le etichette senza si allontanano tra loro per non sovrapporsi, quelle con restano lì e non spostano le altre. Un blocco ` ```setup ` è lo schema della preparazione del tavolo, un elemento per riga con misure in mm dall'angolo in alto a sinistra: `size <L>x<A>` (misura del tavolo, facoltativa), `margin <mm>` (senza `size`, il margine intorno agli elementi e ai loro testi, di base 3), `zone <x>,<y> <L>x<A> ["etichetta"]`, `card <carta> <x>,<y> [rotate=0|90|180|270] ["etichetta"]`, `deck <carta> <x>,<y> [count=<n>] [rotate=…] ["etichetta"]`, `text <x>,<y> [width=<mm>] "testo"`, `arrow <x>,<y> -> <x2>,<y2> [bend=<mm>] [shift=<mm>] [heads=end|start|both|none] [size=<n>%] [thickness=<mm>] ["etichetta"]` (`bend` curva la freccia: il suo centro si scosta di tanti mm a destra della direzione dalla coda alla punta, a sinistra se negativo; con `bend`, `shift` sposta il centro della curva lungo la freccia, verso la punta se positivo; `heads` dice dove stanno le punte, di base `end`; `size` ingrandisce linea e punte, di base 100%; `thickness` cambia solo la linea, di base 0,5 mm × `size`), `image <file o {variabile}> <x>,<y> [width=<mm>] [rotate=…]`, più le righe facoltative `width <n>%` e `font <n>%`. `<carta>` è un riferimento come dopo `card:` (prefisso facoltativo), con `%20` per gli spazi; nei testi tra virgolette `\"` è una virgoletta; le righe vuote e quelle che iniziano con `#` si ignorano. Una carta ruotata occupa il riquadro girato, con `x,y` nel suo angolo in alto a sinistra. Altri elementi: `shape rect|ellipse|polygon|star <x>,<y> <L>x<A> [sides=<n>] [inner=<n>%]`, `row <carte> <x>,<y> [gap=<mm>] [direction=right|down]` e `hand <carte> <x>,<y> [spread=<gradi>]`, dove `<carte>` è un elenco di riferimenti separati da virgole (una voce senza `<set>/`, un numero o un intervallo `1-3`, usa il set della voce prima; al massimo 60 carte). Zone e forme accettano `fill=` e `stroke=` (colore, `{variabile}` o `none`), `thickness=<mm>`, `line=solid|dash|dot`, `radius=<mm>` e `opacity=<n>%`; testi e frecce `color=`, le frecce anche `line=`, i testi anche `stroke=` (contorno delle lettere) e `thickness=<mm>` (di base 0,4); `card`, `deck`, `row` e `hand` accettano `scale=<n>%` e `label=top|bottom|left|right`; `rotate=` vale per tutti gli elementi tranne le frecce. Ogni elemento tranne le frecce può avere `name=<nome>` (lettere, cifre, `-` e `_`) e ogni elemento `lock` (nell'app non si sceglie con un clic sul disegno). Un estremo di una freccia scritto `@<nome>` parte dal bordo di quell'elemento e lo segue; `on=@<nome> cell=<riga>,<colonna>` al posto delle coordinate, su ogni elemento tranne le frecce, mette il centro dell'elemento al centro di quella casella (da 1) della prima griglia del modello dell'elemento nominato. Senza la riga `order: free` zone e forme stanno sotto carte, mazzi, file, mani e immagini, e testi e frecce sopra, in qualsiasi ordine siano scritte le righe; con `order: free` conta l'ordine delle righe, le ultime sopra. L'esportazione (dall'app o con `stella export-doc`) scrive in `export/docs/` `<nome>.pdf`, `<nome>.html` (autonomo), `<nome>.docx` (Word) o `<nome>.md` con la cartella `<nome> images/`. Un documento eliminato va in `deleted/` con estensione `.doc.md`. `stella docs` li mostra a un'IA, `stella check` ne segnala i riferimenti che non si trovano.

Un tavolo di gioco (sperimentale, che l'app mostra dietro il suo interruttore lab, nella sezione **Tavoli di gioco**) è un file `tables/<nome>.table` che prepara una partita da giocare, una riga per elemento, con le stesse righe del blocco ` ```setup ` di un documento (i vecchi blocchi ` ```table ` nei documenti non si leggono più): prende le righe di uno schema della preparazione, con misure in mm dall'angolo in alto a sinistra di ogni area, e aggiunge: una riga che inizia con `#` o `//` è un commento, come ` // <testo>` (o ` # <testo>`) in fondo a una riga, fuori dalle virgolette: il tavolo li ignora e **Prepara il tavolo** li lascia al loro posto quando salva; `players <n>` o `<min>-<max>` (1-12, di base 1-4); `color <codice o nome>` (il piano del tavolo); `turns [order=clockwise|counterclockwise] [first=random|choose|<n>] [pass=yes]`, `round ["<nome>"] [max=<n>]`, `phase "<nome>" [mode=turn|simultaneous|auto]` e `step "<nome>"` danno i turni alla partita: una barra sopra il tavolo mostra il round, la fase, il giocatore di turno (nel suo colore) e il passo, con **Inizia la partita** (scegliendo il primo giocatore con `first=choose`), **Passo successivo** (⏎), **Fine turno** (⇧⏎), **Passo** (con `pass=yes`, salta il giocatore fino alla fine del round), **Fatto** per ogni giocatore in una fase simultanea e, per l'amministratore, **Correggi…** (round, fase, giocatore, passo, o chiude la partita); ogni passaggio è una mossa nel log (una fase `auto` passa subito, dopo le sue automazioni); i passi appartengono all'ultima fase a turni, o al turno intero senza righe `phase`; dopo `max` round la partita finisce; `automation "<nome>"` seguita da righe rientrate è una regola che il tavolo esegue da solo: `on <momento> ["<fase o passo>"]` dice quando (`game.start`, `game.end`, `round.start`, `round.end`, `phase.start`, `phase.end`, `turn.start`, `turn.end`, `step.start`, `step.end`; il nome la limita a quella fase o a quel passo; più righe `on` per più momenti; `on enter @<posto>` e `on leave @<posto>` la fanno partire quando un pezzo entra o esce da una griglia, una zona o un pezzo con nome, dopo qualsiasi mossa, `on counter @<nome>` quando quel segnalino cambia, `on deck.empty @<mazzo>` quando si prende l'ultima carta di quel mazzo; agiscono per il giocatore di cui è il posto, se no per chi è di turno o per chi ha mosso), `ask` chiede prima una conferma, le righe `if <cosa> <confronto>` sono condizioni che devono valere tutte (`empty @<posto>`, `count @<posto> > 2`, `placed @<posto> < 1` (le carte entrate in quel posto da quando è iniziato il passo in corso, quello del giocatore in un'area del giocatore: con `block` su `step.end` controlla che vi sia stata giocata una carta), `round > 1`, `hand > 5`, le carte in mano al giocatore di turno, `counter @<nome> >= 10`, `players = 2`, `score >= 20` (il totale di chi è di turno, o `score "<riga>" > 3` una riga del foglio dei punteggi); confronti `<`, `<=`, `>`, `>=`, `=`, `!=`), e le altre righe sono le azioni, in ordine: `refill @<griglia> from=@<mazzo> [face=up|down] [reshuffle=@<zona>]` riempie le caselle vuote (quando il mazzo finisce le carte della zona vengono mescolate in un mazzo nuovo), `deal <n> from=@<mazzo> ["<mano>"] [each] [reshuffle=@<zona>]` dà carte alla mano del giocatore di turno (a tutti con `each`), `move @<da> to=@<a> [count=<n>] [face=up|down]`, `flip @<posto> [face=up|down]`, `shuffle @<mazzo>`, `counter @<nome> +<n>|-<n>|=<n>`, `roll @<nome>`, `log "<testo>"` (una riga nel log), `message "<testo>"` (mostrato a tutti; nei testi di `message`, `log` e `block` `{player}` è il giocatore di turno, `{round}` il numero del round, `{players}` quanti giocano, `{phase}` e `{step}` la fase e il passo in corso, `{score}` il totale di quel giocatore, `{@<nome>}` il numero di un segnalino o la faccia di un dado e `{<nome>}` il testo o il valore di una variabile del progetto; un campo che non esiste resta com'è), `block "<testo>"` (su un momento `….end`: finché le condizioni valgono la partita non può lasciare quel passo, turno, fase o round, e il testo viene mostrato; **Correggi…** dell'amministratore passa comunque; altrove è un messaggio), `next step`, `end turn`, `end game`; un posto è una griglia, una zona o un pezzo (mazzo, segnalino, dado) con `name=`, quello del proprio posto in un'area del giocatore; le mosse di un'automazione vanno nel log come una mossa sola, firmata ⚙ con il suo nome, e si annullano insieme al passaggio che l'ha fatta partire (⌘Z / Ctrl+Z); una catena di automazioni si ferma dopo 20; `score "<etichetta>" =<formula>` o `score "<etichetta>" manual` sono le righe del foglio dei punteggi (il pulsante **Punteggi** sopra il tavolo, che si apre da solo a fine partita, una colonna per giocatore con il totale; il foglio finisce nel riassunto di **Fine test**): una formula è una formula di Stella (IF, MAX, ROUND…, le righe sopra come `{<etichetta>}`, `{round}`, `{players}`, `{seat}`) con dei termini del tavolo calcolati per ogni giocatore: `COUNT(<posto>[, <filtro>…])` conta i pezzi (ogni carta di un mazzo, i pezzi di una riserva), `SUM(<posto>.<colonna>[, <filtro>…])` somma una colonna del foglio delle carte che ci sono (una cella con testo o icone, come `{pt:2}`, vale il primo numero che contiene; `value` per segnalini e dadi), `@<nome>` è il numero di un segnalino o la faccia di un dado (prima quello del posto); il posto è `area` (le aree del giocatore), `hand` (le sue aree nascoste), `common` (le aree comuni), `table` (tutto il tavolo) o il nome di una griglia, zona o pezzo; i filtri sono `tag=`, `set=`, `face=up|down`, `shape=`, `color=` e `<colonna>=<valore>`; una riga `manual` la scrive nel foglio l'amministratore o quel giocatore (una mossa del log); `counter <x>,<y> score` in un'area giocatore mostra il totale di quel giocatore invece del suo numero; **Prepara il tavolo** ha una sezione **Punteggi**; `button <x>,<y> ["<etichetta>"] run "<automazione>" [size=<L>x<A>] [who=active|admin|<n>] [key=<tasto>] [when "<fase o passo>"] [color=<colore>]` mette sul tavolo un pulsante (30×10 mm se non si dice, nel colore del giocatore in un'area del giocatore) che esegue quell'automazione quando lo si preme (un'automazione eseguita solo dai pulsanti non ha bisogno di righe `on`): lo può premere chiunque, a meno che `who` lo limiti al giocatore di turno, all'amministratore o a un posto (da 1); `key` è una lettera, una cifra o F1-F12 che lo preme, prima degli altri tasti del tavolo; con `when` funziona solo durante quella fase o quel passo; in un'area del giocatore agisce per quel giocatore, se no per il giocatore di turno; **Prepara il tavolo** lo aggiunge (**Aggiungi… → Pulsante**), lo sposta trascinandolo e ne imposta le opzioni; si annulla da solo con ⌘Z / Ctrl+Z; in un'area del giocatore `{seat}` in una riga diventa il numero del posto (da 1) e `{color}` il suo colore, così `card Plance/{seat} 0,0` dà a ogni giocatore la riga del set con il suo numero e `piece cube:{color} 0,0` un cubetto del suo colore (in **Prepara il tavolo** i menu di un elemento in un'area del giocatore offrono **Colore del giocatore** e **Numero del giocatore**, e i pezzi nuovi lì prendono il suo colore); `area common|player|private ["etichetta"] [size=<L>x<A>] [grow]`, che inizia un'area (`size` è la sua misura minima in mm, dal suo angolo, anche se contiene meno; con `grow` si allarga attorno ai pezzi lasciati sul suo bordo o appena fuori, e le aree accanto, sopra o sotto si spostano con i loro pezzi, così si possono posare tessere senza sapere prima lo spazio; ⌘Z / Ctrl+Z la annulla con la mossa; **Prepara il tavolo** imposta entrambe per l'area scelta con ●; le comuni una sotto l'altra e centrate, quella del giocatore ripetuta per ogni posto, una accanto all'altra sotto di esse; le righe prima della prima `area` vanno in un'area comune; un'area `private` si ripete come quella del giocatore, ma gli altri giocatori la vedono coperta, senza ciò che ci sta dentro, finché chi la possiede non la mostra con il pulsante **Mostra … agli altri**); `grid <nome> <x>,<y> <R>x<C> cell=<set>|<L>x<A> [gap=<mm>] [snap]`, una griglia di caselle grandi come le carte del set (o in mm), che di base accettano solo quel set, con `snap` per centrare ciò che vi si lascia; `cell <griglia> all|<r>,<c>|<r>,<c>-<r>,<c> [accepts=any|none|<set>,<set>] [face=up|down|any] [rotate=locked|free] [tag=<tag>,<tag>] [write]`, che cambia le regole di quelle caselle (da 1; `accepts=none` le toglie, `rotate=locked` dà al pezzo la rotazione della casella; `face=up` o `face=down` gira su quella faccia una carta lasciata lì; `write` permette ai giocatori di scriverci un testo breve con un doppio clic, per prendere appunti); `fill <griglia> <caselle> from=@<nome> [face=up|down|any]`, una carta per casella all'inizio dal mazzo con quel nome; `supply <carta> <x>,<y> [count=<n>] ["etichetta"]` o `supply <carta> on=@<griglia> each [count=<n>]`, una pila di pezzi uguali che si prendono uno alla volta (senza fine senza `count`), una per casella con `on`; `snap <x>,<y> [rotate=<gradi>] [accepts=…] [face=…]`, un punto dove i pezzi si agganciano (gli snap point dei template, fatti per Tabletop Simulator, valgono anche sul tavolo: un pezzo lasciato vicino a uno di essi su un componente scoperto ci si aggancia, con la rotazione del punto se ne ha una, e il punto si sposta con il componente; un punto con dei tag prende solo i pezzi che ne hanno uno, come in Tabletop Simulator: i tag TTS del loro template e, per un pezzo generico, la forma, come `cube`; `tag=` su una casella, una zona o uno snap fa lo stesso; anche in **Prepara il tavolo** un elemento trascinato vicino a uno snap point si centra lì); `snapgrid <L>[x<A>] [hex] [flat] [offset=<x>,<y>] [snap=center|lines|both] [hide] [color=<colore>]`, la griglia dell'area, come in Tabletop Simulator (ogni area la sua, un'area del giocatore per ogni posto): un pezzo lasciato nell'area va al centro della casella più vicina, all'angolo più vicino con `snap=lines` o al più vicino dei due con `both`, a meno che lo prenda prima una casella di una griglia, uno snap point o una zona; quadrati L×A mm (un numero solo = quadrato) o esagoni con `hex` (a punta in su, a lato in su con `flat`; L tra due lati, l'altezza segue se non è data); `offset` sposta la griglia dall'angolo dell'area; le linee si disegnano salvo `hide`; ⌘ / Ctrl tenuto mentre si lascia il pezzo lo mette libero; **Prepara il tavolo** la imposta per l'area scelta con ●; `piece pawn|meeple|cube|disc[:<colore>] <x>,<y>`, un pezzo generico; `die d4|d6|d8|d10|d12|d20[:<colore>] <x>,<y> ["etichetta"]`, un dado con i numeri, o `die <set>[/<n>] <x>,<y>`, l'n-esimo dado di un set di facce di dado (da 1); `counter <x>,<y> [value=<n>] [color=<colore>] [score] ["etichetta"]`, un segnalino con un numero (R tira i dadi, + e − cambiano i segnalini); `note <x>,<y> [size=<L>x<A>] [color=<colore>] ["testo"] [label "<etichetta>"]`, un segnalino di testo su cui i giocatori scrivono con un doppio clic (36×14 mm se non si dice; sul tavolo, quando è scelto, si ridimensiona dalla maniglia nell'angolo; il testo va a capo e si stringe per starci; `label` scrive un'etichetta sopra); anche una `supply` accetta un pezzo generico, come `supply cube:red 0,0 count=20`; `bag <x>,<y> <pezzo>[*<n>] … [color=<colore>] [shuffle=no] ["etichetta"]`, un sacchetto come in Tabletop Simulator con pezzi di tipi diversi (generici o carte del progetto), ognuno tante volte quanto `*n`, da cui se ne pesca uno a caso (nell'ordine scritto con `shuffle=no`), come `bag 0,0 cube:red*10 cube:blue*5 tessere/3*2 "Sacchetto"`; i pezzi lasciati su un sacchetto ci entrano; `hand ["nome"] [others=none|back|front|flip] [from=@<nome> count=<n>]…`, in un'area del giocatore, un'area nascosta del giocatore (mano, obiettivi), con quello che ne vedono gli altri giocatori: solo quante carte, i retri (di base), i fronti o la faccia opposta a quella che vede chi la tiene; una carta ci entra con la faccia che aveva; con `from` ogni giocatore inizia con `count` carte dal mazzo con quel nome (più `from` per più mazzi) (quello del suo posto, se c'è, se no quello comune), date dopo i fill; una carta lasciata sulla mano di un altro giocatore gli viene data. Un `deck` contiene tutte le copie del set che non sono già sul tavolo; `name=<nome>` gli dà il nome per `fill` (in un'area del giocatore ogni posto ha il suo); `hidden` o `leftover=box` lo toglie dal tavolo dopo i fill; all'inizio viene mescolato, a meno che `shuffle=no` lo lasci nell'ordine del foglio con la prima riga in cima; `where=<colonna>=<valore>` gli fa prendere solo le carte con quel valore nella colonna (un altro mazzo dello stesso set prende poi le altre; un set senza quella colonna, mescolato con `with`, dà tutte le sue carte); `with=<set>,<set>` ci mescola le carte di quei set; `stack=yes` (anche su una riga `card` o `supply`) ne fa una pila che prende ciò che ci si lascia sopra (se no una carta lasciata su un mazzo, su una carta della stessa misura o sulla sua riserva ci si posa e basta, a meno di tenere G, o B per il fondo, mentre la si lascia; sul tavolo la casella **Pila** del mazzo, della carta o della riserva scelta lo cambia); `split=<n>` lo divide, dopo i fill e le mani iniziali, in n mazzetti quasi uguali affiancati; `accepts=`, `face=`, `tag=` e `snap` su una riga `zone` o `card` ne fanno un posto dove i pezzi si agganciano. **Prepara il tavolo** nel tavolo cambia questo file sul tavolo stesso (aree, griglie e regole delle caselle, fill, mazzi, riserve, sacchetti, pezzi, aree nascoste, pulsanti, e nelle sezioni **Turni** e **Automazioni** del suo pannello i turni, i round, le fasi e i passi e ogni riga delle automazioni, scelta dai menu; ⌘C / Ctrl+C e ⌘V / Ctrl+V copiano l'elemento scelto sotto il puntatore) e lo salva; **Codice** mostra il testo del file per leggerlo e cambiarlo (⌘S / Ctrl+S lo salva, le righe non capite vengono elencate, Esc torna al tavolo, che riparte con il testo nuovo); **Salva come nuovo tavolo**, sul tavolo libero o sulla preparazione di un documento, scrive i pezzi come sono in un nuovo tavolo di gioco. **Salva partita** scrive `games/<nome>.json` (lo stato di partenza e ogni mossa, e per ogni set usato il nome e un hash dei dati di ogni riga, così una partita riaperta dopo che il foglio è cambiato ritrova ogni carta dove sta adesso: stessi dati, poi stesso nome, se unico; una carta che non si ritrova resta nella riga di prima e viene segnalata; dopo il primo salvataggio si salva da sola a ogni mossa) e **Apri partita…** la riprende. **Fine test** scrive il riassunto e il log completo della partita in `playtest/` (`<nome>.md` e `<nome>.jsonl`, come una registrazione su Tabletop Simulator, con `table` uguale a `Stella: <tavolo>` nella prima riga del log); il pannello **Note** aggiunge al log una nota, privata o condivisa con il tavolo, in quel momento (nel riassunto sono elencate con la loro mossa); **Replay** ripercorre la partita con un cursore (un clic su una mossa del log va a quel momento) e **Riprendi da qui** riparte da quel momento, tenendo le note. **Nomi e colori** dà a ogni giocatore un nome e un colore, usati dai pulsanti delle aree, dal log e dalle note e tenuti nella partita salvata (`seats`). Nella barra laterale un playtest si rinomina (riassunto, log ed eventi grezzi insieme) o si elimina (in `deleted/`).

`assets/sources.json` si scrive quando si importano icone, si scaricano font o si scaricano immagini da un indirizzo dall'app: per ogni file (percorso relativo ad `assets/`) indica tipo (`icon`, `font` o `image`), fonte, identificativo, autore, licenza in forma SPDX (`CC-BY-3.0`, `OFL-1.1`…), indirizzo e data di importazione. Serve a comporre i crediti; le voci dei file che non esistono più si tolgono alla scrittura successiva. I file aggiunti a mano non compaiono.

```json
{
  "icons/spada.svg": {
    "kind": "icon",
    "source": "game-icons.net",
    "id": "lorc/broadsword",
    "title": "broadsword",
    "author": "Lorc",
    "license": "CC-BY-3.0",
    "url": "https://game-icons.net/1x1/lorc/broadsword.html",
    "imported": "2026-10-18"
  }
}
```

## stella.json

I progetti creati quando l'app si chiamava Naibi hanno `naibi.json`, quelli ancora precedenti (GameCreator) `gamecreator.json`: si aprono come gli altri e continuano a salvare in quel file. Se una cartella ne ha più di uno vale `stella.json`, poi `naibi.json`.

```json
{
  "formatVersion": 1,
  "name": "Demo",
  "dataFile": "data/carte.xlsx",
  "sets": [{ "name": "Personaggi", "template": "personaggio", "sheet": "Personaggi" }]
}
```

`author` e `version` (facoltativi) sono autore e versione del gioco, per `{project.author}` e `{project.version}`. `cover` (facoltativo) è la copertina del progetto nella schermata di ingresso: `{ "image": "scatola" }` (un'immagine sotto `assets/`, con il nome come nei livelli immagine) oppure `{ "card": "Personaggi/nome=Strega?side=back" }` (il componente scritto come nei documenti, senza `card:`). Senza `cover`, o se ciò che indica non c'è più, la copertina è la prima carta del primo set. Si impostano in **Informazioni progetto…**.

`sheet` è facoltativo: se manca si usa il foglio con lo stesso nome del set. `hiddenColumns` (facoltativo) elenca le colonne nascoste nella tabella e nei campi della carta; `showComputed: true` mostra anche i livelli fissi e con formula, in sola lettura. `pinnedProperties` (facoltativo) elenca le proprietà fissate nei campi della carta, come colonne `livello.proprietà`. Sono solo preferenze di vista: non cambiano le carte.

`seed` (facoltativo, un numero intero) è il seed dei numeri a caso del set: `RAND()`, `RANDBETWEEN()`, `{cell.random}` e `DEAL` nelle formule. Se manca i numeri sono quelli di base, sempre uguali; lo stesso seed dà sempre le stesse carte. `generator` (facoltativo) conserva le impostazioni dell'ultima generazione a caso (Strumenti > Genera) e la prima riga che ha scritto (`from`), perché Rigenera possa riscrivere le carte con un altro seed. `generations` (facoltativo) è l'elenco delle generazioni salvate con un nome in Genera: ognuna ha `name`, `spec` (le impostazioni del generatore), `mode` (`append`, `update` o `replace`) e, se servono, `wholeSet`, `rounds` e `allSet`; richiamarne una in Genera ne compila la finestra.

`styles` (facoltativo) contiene gli stili di testo del progetto, scritti con gli stessi attributi del markup (docs/specifica.md, 2.1). Gli stili `heading1`, `heading2` e `note` esistono sempre e si possono ridefinire qui. Finché non c'è l'editor degli stili si modificano a mano.

```json
"styles": {
  "keyword": "weight=800 color=#7A3FA0 smallcaps",
  "flavor": "italic size=90% color=#6B6255 center"
}
```

`variables` (facoltativo) contiene le variabili del progetto (docs/specifica.md, 6.1), una per nome, con un campo `type`:

```json
"variables": {
  "spada": { "type": "image", "src": "spada", "tint": "rosso", "scale": 1.2, "raise": 10 },
  "pino": { "type": "text", "text": "[pino]{color=green weight=700}" },
  "rosso": { "type": "color", "color": "#A33A2A" },
  "mano": { "type": "value", "value": "7" }
}
```

- `image`: `src` è il nome di un file in `assets/`; `tint` (facoltativo) ricolora l'icona; `scale` è l'altezza rispetto alle icone normali nel testo (1 = normale); `raise` sposta l'icona in alto, in % della riga; `rotate` (gradi, senso orario), `flip` (`h`, `v`, `hv`) e `opacity` (0-1) sono facoltativi. `stroke` (facoltativo) è un contorno che segue la sagoma dell'immagine, `{ "color": "white", "width": 0.3 }`, con `width` in mm o come testo in % dell'altezza dell'immagine (`"8%"`); un livello immagine che usa la variabile lo prende se non ne ha uno suo. `bg` (facoltativo) mette uno sfondo dietro l'immagine ovunque si usi la variabile: una forma predefinita (`circle`, `square`, `rounded`, `hexagon`, `diamond`), un file di `assets/` o un'altra variabile immagine; `bgColor` lo colora (senza, una forma prende il colore del testo e un'immagine tiene i suoi colori, o la tinta della sua variabile) e `bgPad` è lo spazio tra l'immagine e il bordo dello sfondo, in frazione del lato per ogni parte (0-0,45, di base 0,18). Esempio: `"acqua": { "type": "image", "src": "goccia", "tint": "white", "bg": "circle", "bgColor": "#C0392B" }`.
- `text`: testo con markup che prende il posto di `{nome}`. `texts` (facoltativo) dà il testo nelle altre lingue del progetto, per codice: `"texts": { "en": "[pine]{color=green}" }`; una lingua assente o un testo vuoto usano `text`.
- `color`: un colore usabile per nome in ogni proprietà colore; un nome standard (`red`) ridefinito qui cambia in tutto il progetto.
- `value`: testo o numero costante, usabile nei testi e nelle formule. `values` (facoltativo) dà il valore nelle altre lingue, come `texts`: i testi e le formule senza `=` lo usano, le formule con `=` usano sempre `value`.

Un campo della carta con lo stesso nome di una variabile vince sulla variabile.

`export` (facoltativo) ricorda le opzioni dell'ultima esportazione, con una chiave per tipo: `images`, `pdf`, `tts`, `cut` (plotter da taglio). La scrive l'app quando si esporta; i nomi delle opzioni sono in `src/shared/export.ts` e il loro significato in docs/specifica.md, sezione 9. Sotto `named` stanno i profili con nome, ciascuno con `name`, `kind` e `options`. La cartella `export/` del progetto contiene i file esportati e si può rigenerare.

`languages` (facoltativo) elenca le lingue del progetto come codici di due o tre lettere, con una variante facoltativa (`pt-BR`); la prima è la principale, quella delle colonne senza `@`. Con meno di due lingue il progetto ha una lingua sola. `names` (facoltativo, nel progetto e in ogni set) dà il nome nelle altre lingue, per codice; un nome assente è quello della lingua principale. Vedi docs/specifica.md, 7.1.

```json
"languages": ["it", "en"],
"names": { "en": "Siege" },
"sets": [{ "name": "Eroi", "template": "eroe", "names": { "en": "Heroes" } }]
```

`numberFormat` (facoltativo) dice come si scrivono i numeri sulle carte nella lingua principale: `plain` (1 234.5, il valore di base), `it` (1.234,5), `en` (1,234.5), `fr` (1 234,5). Con la virgola per i decimali (`it`, `fr`) nelle formule `2,5` è un numero. `numberFormats` (facoltativo) dà lo stile delle altre lingue, per codice; una lingua assente usa il suo stile abituale (`en` per l'inglese, `it` per l'italiano e il tedesco, `fr` per il francese). Il separatore delle migliaia compare solo dove il formato della cella del foglio lo prevede. Vedi `src/shared/model/numberFormat.ts`.

```json
"numberFormat": "it",
"numberFormats": { "de": "fr" }
```

`imagesFolder` (facoltativo) è la cartella sotto `assets/` dove l'app mette le immagini nuove: aggiunte, trascinate dal computer o scaricate. Può essere annidata (`images/eroi`); senza il campo è `images`. Le icone importate non la seguono.

```json
"imagesFolder": "images/eroi"
```

`order` (facoltativo) ricorda l'ordine scelto a mano trascinando le voci della barra laterale, con una chiave per elenco: `templates`, `styles`, `variables`. Senza la chiave l'elenco è in ordine alfabetico; i nomi che non compaiono vanno in fondo, in ordine alfabetico. L'ordine dei set è quello di `sets`. Sotto `groups` stanno i gruppi di stili e variabili nella barra laterale, per nome: `"groups": { "variables": { "oro": "Risorse" } }`; una voce assente non ha gruppo.

```json
"order": { "variables": ["spada", "scudo", "rosso"] }
```

## Fogli dati

- La prima riga contiene le intestazioni; ogni riga successiva è una carta.
- `amount` indica il numero di copie (1 se vuoto o assente).
- Un'intestazione con il nome di un pannello del template ne sostituisce il valore; `pannello.proprietà` sostituisce un'altra proprietà (per esempio `nome.color`). La colonna vince su una proprietà scritta con un campo nel template (vedi sotto).
- Le celle vuote lasciano il valore del template.
- `campo@lingua` (per esempio `nome@en`, `nome.size@en`) è la traduzione di `campo` in una delle lingue del progetto: vale solo quando le carte si mostrano in quella lingua, e una cella vuota lascia il valore della lingua principale.

### Perché xlsx

Il file dati di riferimento resta `.xlsx`. È uno standard pubblico (ECMA-376, ISO/IEC 29500) ed è il formato letto e scritto meglio da Excel, Numbers, LibreOffice e Google Fogli. Inoltre tiene più set in un file, conserva le formule e non ha problemi di codifica o di separatore.

- `.csv` è supportato per un singolo set, ma non regge più fogli e su Excel dà problemi con accenti e separatore (virgola o punto e virgola a seconda della lingua di sistema).
- `.ods` (OpenDocument, ISO/IEC 26300) è aperto quanto xlsx e si legge e scrive come l'xlsx: più set in un file, e nel salvataggio si riscrivono solo le celle delle colonne con intestazione (le celle con lo stesso testo restano com'erano, con formule, formattazione e note). Excel però lo gestisce peggio, per questo il formato consigliato resta xlsx. Si sceglie alla creazione del progetto, o cambiando `dataFile` in `stella.json`.

## Template

Un file JSON per template in `templates/`. Le unità sono millimetri, la dimensione del testo è in punti. Ogni livello riporta solo le proprietà diverse dai default: l'elenco completo è in `src/shared/model/template.ts` e i default in `src/shared/model/normalize.ts`.

```json
{
  "name": "personaggio",
  "width": 63,
  "height": 88,
  "bleed": 3,
  "cornerRadius": 3,
  "front": [
    {
      "type": "text",
      "name": "nome",
      "x": 6,
      "y": 4.5,
      "w": 51,
      "h": 9.5,
      "size": 14,
      "weight": 800,
      "fit": "shrink"
    },
    { "type": "image", "name": "cover", "x": 4, "y": 15.5, "w": 55, "h": 31, "src": "{nome}" },
    {
      "type": "shape",
      "name": "banda",
      "x": 4,
      "y": 4,
      "w": 55,
      "h": 10.5,
      "radius": 2,
      "fill": "#2F5DA8"
    }
  ],
  "back": []
}
```

- Un template derivato ha un formato a parte: vedi sotto.
- Facoltativi: `kind`, il tipo di componente (`card` di base, `token`, `tile`, `board`, `die` per una faccia di dado, solo fronte, `back` non si usa (con `die`: `d2` moneta, `d3`, `d4`, `d6` di base, `d8`, `d10`, `d12`, `d20`; il template prende la forma della faccia: triangolo per d4, d8 e d20, aquilone per d10, pentagono regolare per d12, cerchio per d2, quadrato per d3 e d6; una riga del set per faccia, sul d3 ogni riga va su due facce), `standee` per una pedina in piedi, su fondo trasparente, con il retro uguale al fronte specchiato: `back` non si usa): cambia le parole dell'app («+ Segnalino», «6 facce») e l'oggetto proposto nell'esportazione per Tabletop Simulator quando `objects` non nomina il set. `backFromFront` (`true`: il retro si disegna con i livelli del fronte, non specchiati, e `back` resta da parte; i segnalini nuovi nascono così, il lucchetto di **Retro** nelle proprietà del template lo toglie), `shape` (`rect` di base, `ellipse`, `hexagon`, `path` con `shapePath`, tracciato SVG in coordinate 0–1 della carta), `shapeRotation` (0, 90, 180, 270: gira solo il contorno; con 90 e 270 la forma è disegnata con i lati scambiati, quindi di solito si scambiano anche `width` e `height`), `shapeFlipH` e `shapeFlipV` (specchiano il contorno) e `guides` (`{ "x": [mm...], "y": [mm...] }`, guide manuali dell'editor; `"locked": true` le blocca sulla tela).
- Il primo livello dell'elenco è quello in cima.
- Tipi: `text`, `image`, `shape` (`rect`, `ellipse`, `polygon`, `star`, `line`, `path`), `grid`, `group` (con `children`), `value`, `snap`. Una `line` va dal centro del lato sinistro al centro del lato destro del suo riquadro, ruotato di `rotation`: `w` è la lunghezza; `bend` (0 di base) la curva, in mm: di quanto il centro della linea si scosta dalla retta, verso il basso del riquadro (verso l'alto se negativo); `bendShift` (0) sposta il centro della curva lungo la linea, verso la fine se positivo. Un `path` ha in `path` il tracciato in coordinate 0–1 del riquadro, ricavato dalla sagoma di un'immagine o scritto modificando i punti; `radius` ne arrotonda tutti gli angoli, e `corners` (facoltativo, `{ "2": 3 }`) arrotonda singoli punti: indice del segmento del punto → raggio in mm, solo per un punto tra due segmenti dritti.
- Una `grid` disegna nel riquadro `rows` × `columns` caselle uguali: `cell` (`square`, `circle`, `hex`, `triangle`, `diamond`, `path` con `cellPath`, tracciato SVG in coordinate 0–1 della casella), `cellRotation` (gradi: gira la forma di ogni casella intorno al centro, non il contenuto), `interlock` (alveare, triangoli alternati, rombi e cerchi negli spazi tra gli altri, quadrati a mattoncino), `orientation` degli esagoni (`pointy`, `flat`), `cellRatio` (larghezza/altezza di quadrati, cerchi e rombi), `cellSize` (`null` di base: la casella si ricava dal riquadro; `{ "w": mm, "h": mm }`: casella a misura fissa, il riquadro prende la misura che ne risulta con l'angolo in alto a sinistra fermo; per gli esagoni `w` è la misura da lato a lato, per i triangoli il lato), `gap` (anche negativo: le caselle si sovrappongono) e `padding` in mm, `rowGap` (null di base: lo spazio tra le righe è `gap`; un numero in mm lo rende diverso, e `gap` vale solo tra le colonne), `zoom` (1 = la griglia più grande che sta nel riquadro senza deformare le caselle), `alignX` e `alignY` (`start`, `center`, `end`), `clip`, `radius` delle caselle; `fill` e `stroke` delle caselle, `background`, `border` e `backgroundRadius` dello sfondo; `groups` è l'elenco dei gruppi della griglia (in coordinate della carta, come i figli di un gruppo; non si disegnano da soli e non stanno nell'elenco dei livelli); `content` è il nome di uno di questi gruppi, ripetuto in ogni casella (disegnato nella prima, spostato nelle altre), con i campi `cell.index`, `cell.row`, `cell.column`, `cell.count`, `cell.rows`, `cell.columns`, `cell.hidden` (le caselle nascoste, separate da virgole) e `cell.random`; `centered` (true di base) tiene il gruppo al centro della prima casella; `clipCells` (false di base) taglia il contenuto di ogni casella alla forma della casella. Un file vecchio con il gruppo del contenuto nell'elenco dei livelli si apre con il gruppo spostato in `groups`; `cellRules` è un elenco di regole delle caselle, applicate in ordine (una dopo prevale): `when` è la condizione, una formula con i campi della carta, quelli `cell.*` e il valore dei livelli con formula del contenuto, per nome, prima delle regole (il `=` iniziale si può omettere), e dove è vera la casella prende `fill` (null: nessuno), `stroke` (null: nessuno), `radius` o `hidden` (true: non si disegnano la casella, il suo contenuto e il suo snap point), e `values` dà un valore ai livelli del contenuto per nome (`{ "icona": "spada" }`: il valore principale, scritto come una formula con i campi e `{cell.*}`); `content` nomina un gruppo di `groups` che nelle caselle della regola prende il posto del contenuto comune (disegnato nella prima casella dove vale la regola, `centered` come sopra); le proprietà assenti restano quelle della griglia, per esempio `{ "when": "=MOD({cell.index}; 5) = 0", "fill": "#C62828" }`. `writable` (true) sulla griglia permette ai giocatori di scrivere un appunto nelle sue caselle sul tavolo di gioco (doppio clic); una regola con `writable` true o false rende scrivibili o no solo le sue caselle. Geometria in `src/shared/model/grid.ts`.
- La colonna con il nome del livello ne sostituisce il valore principale: il testo per `text`, il file per `image`, il riempimento per `shape` e `grid`, la visibilità per `group` e `snap`.
- Tabletop Simulator: il template può avere `ttsTags`, i tag di ogni componente separati da virgole (ammessi i `{campi}`, per esempio `"{tipo}, carta"`). Ogni livello può avere `snap`, uno snap point esportato al centro del livello (al centro di ogni casella per una `grid`): `{ "tags": "edificio", "rotated": true, "angle": null }`. I `tags` sono separati da virgole e ammettono i `{campi}`: il punto attira solo gli oggetti con uno di quei tag. Con `rotated` l'oggetto che si aggancia prende anche una rotazione, `angle` in gradi in senso orario, o quella del livello se `angle` è `null`. Un livello `snap` è solo uno snap point al centro del suo riquadro (6 × 6 mm di base): l'editor lo mostra come un mirino e non si stampa mai. Gli snap point vengono dal fronte.
- Un `group` con `layout` (`row`, `column`, `grid`) o con `repeat` diverso da 1 salva il proprio riquadro (`x`, `y`, `w`, `h`): i figli vi si dispongono dentro con `gap`, `columns`, `justify` e `alignItems` (`start`, `center`, `end`). `repeat` è un numero o un campo, come `"{forza}"`; le copie non si salvano.
- Un `group` con `combine` (`union`, `intersect`, `subtract`, `exclude`; di base `none`) disegna le sue forme visibili (di ogni tipo tranne `line`, e i gruppi combinati dentro) come una forma sola: unione, intersezione, il figlio in fondo (l'ultimo dell'elenco) meno gli altri, o le parti coperte da un numero dispari di forme. Il risultato ha l'aspetto della forma in fondo (riempimento, contorno, ombra, opacità, fusione, dissolvenza); gli altri figli si disegnano sopra. Con `combine`, `clip` non conta e `radius` (0 mm) arrotonda tutti gli angoli del risultato. Le curve diventano segmenti entro 0,01 mm. Geometria in `src/shared/model/combine.ts`.
- In testi e nomi di file, `{campo}` prende il valore di quella colonna della stessa riga.
- In un progetto con più lingue un livello `text` con fonte fissa può avere `texts` e un livello `value` con fonte fissa `values`: il testo o il valore nelle altre lingue, per codice (`"texts": { "en": "strength" }`). Una lingua assente o vuota usa `text` o `value`. In un template derivato, un livello che cambia `text` senza dare anche `texts` perde le traduzioni del base.

### Proprietà dai campi

Una proprietà di un livello che è un numero o un sì/no si può scrivere come un testo con un campo, o come una formula, al posto del valore: `"rotation": "{orientamento}"`, `"opacity": "=IF({rara}; 1; 0.5)"`, `"visible": "{mostra}"`. Su ogni carta prende il valore del campo, letto come in una colonna `livello.proprietà` (quindi per l'opacità vale anche `50%`); un risultato vuoto lascia il valore predefinito della proprietà, che è anche quello che il template mostra senza dati. Colori e testi accettano già i campi. Una colonna `livello.proprietà` vince sul campo. Nell'app i campi numerici di posizione, dimensioni, rotazione e opacità accettano `{campo}` o `=formula`; scrivere un numero lo toglie. In memoria i testi stanno in `bound` (`{ "rotation": "{orientamento}" }`) e la proprietà tiene il valore predefinito.

### Template derivati

Un template derivato ha `extends` con il nome del template base e in `changes` solo le differenze. Il resto lo eredita: una modifica al base arriva ai derivati, salvo le proprietà che il derivato ha cambiato. Un derivato può a sua volta fare da base.

```json
{
  "extends": "personaggio",
  "changes": {
    "template": { "cornerRadius": 5 },
    "layers": {
      "banda": { "fill": "#B3261E" },
      "nome": { "color": "#FFD27A", "y": 70 },
      "stemma": { "visible": false }
    },
    "added": [
      {
        "side": "front",
        "after": "nome",
        "layer": { "type": "image", "name": "fiamma", "x": 4, "y": 4, "w": 8, "h": 8 }
      }
    ]
  }
}
```

- `changes.template`: le proprietà del template che cambiano tra `kind`, `bleed`, `safeMargin`, `cornerRadius`, `shape`, `shapePath`, `shapeRotation`, `shapeFlipH`, `shapeFlipV`, `guides`, `labelField`, `ttsTags`. Le misure della carta (`width`, `height`) sono sempre quelle del base.
- `changes.layers`: per nome del livello del base, le proprietà cambiate. Una proprietà composta (contorno, ombra, fonte del valore) si scrive per intero.
- `changes.added`: livelli che esistono solo nel derivato, nell'ordine in cui si inseriscono. `side` è `front` o `back`; `parent` il nome del gruppo ereditato che li contiene (assente: primo livello del lato); `after` il livello dopo il quale vengono nell'elenco, cioè subito sotto (assente: in cima).
- I livelli ereditati non si eliminano e non cambiano ordine: per toglierli dalla carta si scrive `"visible": false`. I loro nomi sono quelli del base, e quindi anche le colonne.
- Rinominando un livello nel base, Stella aggiorna le differenze dei derivati. Una differenza per un livello che il base non ha più si ignora e Stella la segnala.
- Stella 1.1 e precedenti non leggono i template derivati.

### Template per carta

Una colonna facoltativa `template` nel foglio sceglie il template di una singola carta; vuota vale il template del set. Il template scelto deve avere le misure di quello del set, perché le carte di un set si stampano insieme; altrimenti la carta usa il template del set e Stella lo segnala.

