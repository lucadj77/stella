# Programmare il tavolo di gioco

Questo manuale insegna a scrivere a mano i file del tavolo di gioco di Stella: il tavolo (`.table`) e i bot (`.bot`). È pensato per chi non ha mai programmato e vuole capire che cosa fa ogni riga, invece di affidarsi a **Prepara il tavolo** o a un agente IA.

La prima parte sono **lezioni**: si costruisce, riga dopo riga, il tavolo di *Meraviglie*, il gioco d'esempio di Stella. La seconda parte è il **riferimento**: tutti i comandi, divisi per argomento, da consultare quando serve.

Non serve sapere niente di programmazione. Servono solo un po' di pazienza con le virgolette e gli spazi.

## Prima di cominciare

### Che cosa serve

- Stella, con il progetto **Meraviglie completo**: dalla schermata iniziale, **Esplora l'esempio › Meraviglie completo**. Il progetto ha già un tavolo finito, `Meraviglie`: tienilo come confronto e scrivi il tuo in un tavolo nuovo.
- Un posto dove scrivere. Ce ne sono due:
  - in Stella: apri il tavolo, **Prepara il tavolo**, poi **Codice**. ⌘S / Ctrl+S salva, Esc torna al tavolo, che riparte con il testo nuovo;
  - in un editor di testo qualsiasi (Blocco note, TextEdit in modalità testo semplice, Visual Studio Code): il file è `tables/<nome>.table` nella cartella del progetto. Stella lo rilegge quando riapri il tavolo.

Per creare il file vuoto: area **Playtest**, **Nuovo tavolo di gioco**, dagli un nome (per esempio `Prova`), poi **Prepara il tavolo › Codice** e cancella quello che c'è.

### Come si legge una riga

Un file del tavolo è un elenco di righe. Ogni riga è un **comando**: la prima parola dice che cosa fa, le altre lo completano.

```table
deck Reperti/1?side=back 440,0 name=reperti "Reperti"
```

- `deck` è il comando: un mazzo;
- `Reperti/1?side=back` è la carta da mostrare: il set `Reperti`, la riga 1, dal retro;
- `440,0` è la posizione, in millimetri, dall'angolo in alto a sinistra dell'area: 440 mm a destra, 0 mm in basso;
- `name=reperti` è un'**opzione**: una parola, un `=` e un valore, senza spazi intorno all'uguale. Le opzioni si scrivono in qualsiasi ordine;
- `"Reperti"` fra virgolette è un **testo**: qui l'etichetta che il tavolo scrive sotto il mazzo. Un testo può contenere spazi, le altre parole no.

Le maiuscole contano nei nomi dei set e delle colonne (`Reperti`, non `reperti`), non nei comandi.

### Commenti

Una riga che comincia con `//` (o `#`) è un **commento**: il tavolo la ignora. Serve a te, per ricordare che cosa fa la riga sotto. Un commento può stare anche in fondo a una riga, dopo uno spazio:

```table
// La mostra al centro del tavolo
players 2-4   // da due a quattro giocatori
```

**Prepara il tavolo** lascia i commenti al loro posto quando salva. Commenta molto: fra un mese non ricorderai perché hai scritto `gap=6`.

### Le righe rientrate

Alcuni comandi aprono un **blocco**: le righe sotto, scritte più a destra (con due spazi davanti), gli appartengono. Succede con le automazioni, con le varianti (`when`) e nei bot:

```table
automation "Riempi il mercato"
  on step.end "Acquista o commercia"
  refill @mercato from=@reperti face=up
```

Il blocco finisce alla prima riga che torna al margine. Usa sempre lo stesso numero di spazi; le tabulazioni funzionano, ma mescolarle con gli spazi confonde.

### Quando qualcosa non va

Se il tavolo non capisce una riga, non si blocca: la salta. In **Codice** le righe non capite vengono elencate, e la barra sopra il tavolo dice quante sono, con un pulsante che apre il codice. Allo stesso modo la barra avvisa delle carte che non può mettere (`card Set/5` quando il set ha solo tre righe, `card Set/Nome=X` quando nessuna riga ha quel valore) e di quelle messe più volte delle copie del set, con il numero di giocatori della partita: il pulsante **⚠ N carte da sistemare** apre il codice, che le elenca in alto e ne colora le righe. Controlla prima di tutto:

- le virgolette: ogni `"` deve avere la sua compagna;
- gli spazi: `name=reperti` va bene, `name = reperti` no;
- i nomi: `@mercato` deve corrispondere a una griglia o a un pezzo con `name=mercato`;
- i rientri: le righe di un'automazione devono stare più a destra della riga `automation`.

Il [capitolo 12](#12-trovare-gli-errori) spiega anche `stella check`, che controlla il file dal terminale e trova errori che il tavolo non vede, come un set scritto male.

## Parte 1 — Lezioni

### 1. Il primo tavolo

Scrivi questo nel file vuoto:

```table
// Il mio tavolo di Meraviglie
players 2-4
color #2E3B40

area common "Mostra"
card Tabellone/1 0,0
```

Salva e torna al tavolo. Vedi il tabellone su un piano blu scuro.

Riga per riga:

- `players 2-4`: si gioca da 2 a 4. Con un numero solo (`players 2`) il numero è fisso. Senza questa riga vale 1-4;
- `color #2E3B40`: il colore del piano, come codice o come nome di un colore del progetto;
- `area common "Mostra"`: inizia un'**area comune**, quella al centro, che si chiama Mostra. Tutto quello che scrivi sotto sta in quest'area, finché non ne inizi un'altra;
- `card Tabellone/1 0,0`: una carta singola, la riga 1 del set `Tabellone`, nell'angolo in alto a sinistra dell'area.

Le misure sono sempre **millimetri dall'angolo in alto a sinistra dell'area**, non del tavolo. Le aree le dispone Stella: le comuni una sotto l'altra, quelle dei giocatori sotto.

Un riferimento a una carta si scrive in vari modi:

| Scrittura | Che cosa indica |
| --- | --- |
| `Reperti/1` | la riga 1 del set Reperti |
| `Reperti/nome=Medusa dorata` | la prima carta con quel valore nella colonna `nome` (gli spazi, nel tavolo, si scrivono `%20`: `Reperti/nome=Medusa%20dorata`) |
| `Reperti/1?side=back` | la stessa carta vista dal retro |
| `Reperti/1-4` | le righe da 1 a 4 (dove ne serve più d'una, come `row` e `hand`) |

### 2. Un mazzo, una griglia, una zona

Il mercato di Meraviglie ha quattro reperti scoperti presi dal mazzo. Aggiungi sotto la riga del tabellone:

```table
deck Reperti/1?side=back 440,0 name=reperti "Reperti"
grid mercato 74.8,97.9 1x4 cell=Reperti gap=6 snap
fill mercato all from=@reperti face=up
zone 510,0 63x88 name=scarti "Scarti"
```

- `deck` crea un mazzo con **tutte le carte del set** che non stanno già sul tavolo, mescolate. La carta scritta serve solo a dire quale set e quale faccia mostrare. `name=reperti` gli dà un nome, per richiamarlo con `@reperti`;
- `grid mercato 74.8,97.9 1x4 cell=Reperti gap=6 snap` crea una **griglia** chiamata `mercato`: 1 riga per 4 colonne, caselle grandi come le carte di Reperti, 6 mm di spazio fra l'una e l'altra; `snap` centra nella casella la carta che ci lasci. Di base una casella accetta solo le carte del suo set. I decimali si scrivono con il punto;
- `fill mercato all from=@reperti face=up` riempie **all'inizio della partita** tutte le caselle (`all`) con carte di `@reperti`, scoperte;
- `zone 510,0 63x88 name=scarti "Scarti"` disegna un rettangolo di 63 × 88 mm, un posto dove lasciare le carte scartate.

Il simbolo `@` davanti a un nome vuol dire "il posto che si chiama così". Lo userai spesso: un **posto** è una griglia, una zona o un pezzo con un nome.

Prova a cambiare `1x4` in `2x4` o `gap=6` in `gap=20` e guarda che cosa succede. Imparare un comando cambiandone i numeri è il modo più veloce.

### 3. Le aree dei giocatori

Ogni giocatore ha la sua sala con una vetrina di 3 × 3 reperti. Aggiungi in fondo al file:

```table
area player "Sala"
card Sale/{seat} 0,0
grid vetrina 110,0 3x3 cell=Reperti gap=4 snap
counter 0,110 value=8 name=borsa "Fiorini"
hand "Mano" others=back
```

`area player` inizia l'**area del giocatore**: Stella la ripete per ogni posto, una accanto all'altra. Ogni copia ha la sua griglia `vetrina` e il suo contatore `borsa`: quando un'automazione scrive `@borsa`, intende la borsa del giocatore di cui si parla.

- `{seat}` diventa il numero del posto: il giocatore 1 prende `Sale/1`, il 2 `Sale/2` e così via. `{color}` diventa il suo colore;
- `counter 0,110 value=8 name=borsa "Fiorini"` è un **contatore**: un numero che parte da 8 e che i giocatori cambiano con + e −;
- `hand "Mano" others=back` è un'**area nascosta**: la mano. `others=back` dice che gli altri ne vedono i retri. Con `none` vedono solo quante carte ci sono, con `front` le vedono scoperte. Durante la partita chi la tiene la può mostrare a tutti con il pulsante **Mostra Mano agli altri**, sopra il tavolo.

Una mano non ha bisogno di un'area del giocatore: `hand "Mano"` scritto in un'area comune, o prima di ogni `area`, dà comunque una mano a ogni giocatore. Se il gioco usa solo le carte in mano basta quella riga, e sul tavolo non compare nessun riquadro vuoto.

Il mecenate segreto si distribuisce da un mazzo nascosto. Aggiungi **nell'area comune** (sotto la zona degli scarti):

```table
deck Mecenati/1?side=back 580,0 name=mecenati hidden "Mecenati"
```

e **nell'area del giocatore**, sotto la mano:

```table
hand "Mecenate" others=back from=@mecenati count=1
```

`hidden` toglie il mazzo dal tavolo: esiste, ma nessuno lo vede. `from=@mecenati count=1` dà a ogni giocatore una carta da quel mazzo all'inizio.

C'è anche `area private`: un'area che si ripete come quella del giocatore, ma che gli altri vedono coperta finché il proprietario non la mostra: con l'occhio nell'angolo in alto a destra dell'area (barrato la vedi solo tu, aperto la vedono tutti) o con il pulsante **Mostra … agli altri** sopra il tavolo. Con `area private "Banda" hide=owner` è il contrario: la vedono tutti tranne chi la possiede (in **Prepara il tavolo**: **Privata: la vedono tutti tranne il giocatore**). Le mosse fatte in un'area privata compaiono nel pannello **Mosse** solo a chi la vede; l'amministratore vede tutto.

### 4. Pezzi, dadi e riserve

Nell'area comune aggiungi il dado e i gettoni:

```table
die Dado 450,110 name=spedizione "Dado della spedizione"
supply Gettoni/1 510,110 name=fiorini "Fiorini"
supply Gettoni/2 550,110 name=fiorini3 "Fiorini da 3"
supply Gettoni/3 590,110 name=sigilli "Sigilli"
```

- `die Dado …` è un dado le cui facce sono le carte del set `Dado`. Per un dado normale si scrive il tipo: `die d6 0,0`, `die d20:red 0,0`;
- `supply` è una **riserva**: una pila di pezzi uguali da cui si prende un pezzo alla volta. Senza `count=` non finisce mai; con `count=20` ce ne sono 20.

Altri pezzi utili:

```table
piece pawn:{color} 60,110
bag 0,0 cube:red*10 cube:blue*5 "Sacchetto"
note 0,140 "Appunti"
```

- `piece` è un pezzo generico: `pawn` (pedina), `meeple`, `cube`, `disc`, con un colore dopo i due punti;
- `bag` è un sacchetto da cui si pesca a caso; `*10` vuol dire dieci pezzi così;
- `note` è una scheda su cui i giocatori scrivono con un doppio clic.

Per questi esempi le coordinate non contano molto: se due pezzi si sovrappongono, cambia i numeri.

### 5. I turni

Finora il tavolo è un tavolo libero: ognuno muove quando vuole. Per dare un ordine alla partita aggiungi, fuori dalle aree (in fondo al file va bene):

```table
turns first=1
round "Giro"
step "Spedizione"
step "Acquista o commercia"
```

- `turns first=1`: si gioca a turno e comincia il giocatore 1 (`first=random` lo sceglie a caso, `first=choose` lo fa scegliere);
- `round "Giro"`: i round si chiamano Giro. Con `max=10` la partita finisce dopo il decimo;
- `step`: i **passi** del turno di ogni giocatore, in ordine.

Sopra il tavolo compare la barra del turno: **Inizia la partita**, poi il giro, il giocatore di turno nel suo colore, il passo in corso, **Passo successivo** e **Fine turno**.

Un gioco più complesso divide il round in **fasi** con `phase "<nome>"`: una fase può essere a turno (`mode=turn`, quella di base), simultanea (`mode=simultaneous`, tutti giocano insieme e premono **Fatto**) o automatica (`mode=auto`, la fanno le automazioni e passa da sola). I passi scritti dopo una `phase` appartengono a quella fase.

```table
round "Anno" max=4
phase "Rendita" mode=auto
phase "Azioni"
step "Scegli"
step "Gioca"
phase "Mercato" mode=simultaneous
```

Una fase può anche fare più giri dei giocatori, con `laps=<n>`, e avere un ordine suo, con `order=reverse` (dall'ultimo giocatore al primo), `clockwise` o `counterclockwise`. Per esempio un gioco in cui ognuno piazza una pedina per tre giri, ne riprende una per tre giri al contrario, poi si giocano le carte tutti insieme:

```table
phase "Piazza" laps=3
phase "Riprendi" laps=3 order=reverse
phase "Mercato" mode=simultaneous
```

La barra del turno mostra il giro («Giro 2/3»), e ogni giro è un turno nuovo per `on turn.start` e `on turn.end`.

### 6. La prima automazione

Un'**automazione** è una regola che il tavolo applica da solo. Ha tre parti:

1. **quando** parte: una o più righe `on`;
2. **se** parte davvero: zero o più righe `if`;
3. **che cosa fa**: le azioni, in ordine.

In Meraviglie chi mette un reperto nella vetrina paga il suo costo. Scrivilo così:

```table
automation "Paga il reperto"
  on enter @vetrina
  counter @borsa -{card.costo}
  log "{player} compra {card.nome} per {card.costo} fiorini"
```

- `on enter @vetrina`: quando un pezzo **entra** nella vetrina;
- `counter @borsa -{card.costo}`: toglie dalla borsa il valore `costo` della carta appena entrata. `{card.costo}` legge il campo `costo` del template Reperto, un livello Valore. Puoi leggere così qualsiasi colonna del foglio o campo del template;
- `log "…"`: scrive una riga nel registro della partita. `{player}` è il nome del giocatore.

Mettilo alla prova: inizia la partita, trascina un reperto dal mercato alla tua vetrina e guarda la borsa scendere. Tutto quello che fa l'automazione va nel registro come una mossa sola, firmata ⚙ con il suo nome, e ⌘Z / Ctrl+Z lo annulla insieme alla tua mossa.

Ora la seconda regola: alla fine del passo di acquisto il mercato si riempie.

```table
automation "Riempi il mercato"
  on step.end "Acquista o commercia"
  refill @mercato from=@reperti face=up reshuffle=@scarti
```

`on step.end "<passo>"` parte alla fine di quel passo. `refill` mette una carta in ogni casella vuota; `reshuffle=@scarti` dice che, quando il mazzo finisce, le carte degli scarti diventano un mazzo nuovo.

I momenti più usati sono `game.start`, `round.start`, `turn.start`, `turn.end`, `step.start`, `step.end` e le loro varianti per la partita, il round e la fase (elenco completo nel [riferimento](#automazioni-quando-partono)).

### 7. Condizioni

Le righe `if` dicono quando un'automazione deve fare qualcosa. Devono valere **tutte**.

Un avviso quando un giocatore non può più comprare niente:

```table
automation "Borsa vuota"
  on turn.start
  if counter @borsa < 2
  message "{player} ha solo {@borsa} fiorini: conviene commerciare"
```

- `if counter @borsa < 2`: il contatore vale meno di 2. I confronti sono `<`, `<=`, `>`, `>=`, `=` e `!=` (diverso);
- `message` mostra il testo a tutti i giocatori; `{@borsa}` scrive il numero del contatore.

Con `else` scrivi che cosa fare quando le condizioni **non** valgono, e con `else if` aggiungi un altro caso. Si fa il primo ramo le cui condizioni valgono:

```table
automation "Com'è la borsa"
  on turn.start
  if counter @borsa < 2
  message "{player} ha la borsa quasi vuota"
  else if counter @borsa >= 10
  message "{player} è ricco: {@borsa} fiorini"
  else
  log "{player} ha {@borsa} fiorini"
```

Dopo il confronto si può scrivere un calcolo invece di un numero: `if count @vetrina >= 2 + {round}`, oppure una formula di Stella dopo un secondo `=`, come `if counter @borsa >= =MAX(2; {players})`.

Che cosa si può controllare:

| Condizione | Vera quando |
| --- | --- |
| `if count @vetrina > 3` | nel posto ci sono più di 3 pezzi |
| `if empty @mercato` | nella griglia c'è almeno una casella vuota (`empty @mercato >= 2`: almeno due) |
| `if placed @vetrina < 1` | nel passo in corso nessuna carta è entrata lì |
| `if counter @borsa >= 10` | il contatore vale almeno 10 |
| `if hand > 5` | il giocatore di turno ha più di 5 carte in mano |
| `if round = 9` | è il nono round |
| `if players = 2` | giocano in due |
| `if score >= 20` | il giocatore ha almeno 20 punti |
| `if calc rari >= 2` | un calcolo ([lezione 9](#9-punteggi-e-calcoli)) vale almeno 2 |
| `if variant "Spedizioni"` | quella variante è scelta ([lezione 10](#10-varianti)) |

### 8. Bloccare, chiedere, scegliere

**Bloccare un passo.** In Meraviglie si compra un solo reperto per turno. Con `block` il tavolo non lascia finire il passo finché la condizione vale:

```table
automation "Un reperto per turno"
  on step.end "Acquista o commercia"
  if placed @vetrina > 1
  block "Puoi mettere in vetrina un solo reperto per turno"
```

`block` funziona sui momenti che finiscono in `.end`: finché le condizioni valgono la partita resta lì e il messaggio compare. L'amministratore può sempre passare oltre con **Correggi…**.

**Un pulsante.** L'azione *Commercia* dà 2 fiorini. Invece di cambiare la borsa a mano, mettiamo un pulsante nella sala di ogni giocatore. L'automazione non ha righe `on`, perché la fa partire solo il pulsante:

```table
automation "Commercia"
  counter @borsa +2
  log "{player} commercia e prende 2 fiorini"
  next step
```

e, **nell'area del giocatore**:

```table
button 0,170 "Commercia" run "Commercia" who=active when "Acquista o commercia"
```

- `run "Commercia"` è l'automazione da eseguire;
- `who=active`: lo può premere solo il giocatore di turno (`who=admin` solo l'amministratore, `who=2` solo il giocatore 2);
- `when "Acquista o commercia"`: funziona solo durante quel passo;
- `next step` passa al passo successivo (`end turn` chiude il turno, `end game` la partita).

Con `key=C` il pulsante si preme anche con il tasto C.

**Chiedere conferma.** Una riga `ask` nell'automazione chiede «Sei sicuro?» prima di fare qualcosa.

**Scegliere un pezzo.** Con `pick` chi fa partire l'automazione sceglie un pezzo con un clic. Il pezzo scelto diventa `@this` per le righe dopo. Per esempio, un sigillo su un reperto della propria vetrina:

```table
automation "Metti un sigillo"
  pick @vetrina "Su quale reperto metti il sigillo?"
  take 1 from=@sigilli to=@this
```

`take 1 from=@sigilli to=@this` prende un gettone dalla riserva dei sigilli e lo posa sopra la carta scelta. Un'automazione può avere una sola riga `pick`; se c'è un solo pezzo possibile lo prende subito.

`pick` accetta dei filtri per restringere la scelta. Solo i reperti rari, con due stelle o più:

```table
  pick @vetrina if="{card.rarita} >= 2" "Quale reperto raro?"
```

`if=` fa una formula per ogni candidato: restano quelli per cui è vera. Le virgolette servono perché la formula contiene spazi. Altri filtri: `set=Reperti`, `face=up`, una colonna come `famiglia=Mare`, e `near=@<pezzo> dist=2` (solo i pezzi a non più di 2 caselle da quel pezzo, nella stessa griglia).

Attenzione a un dettaglio: `move @this to=…` sposta i pezzi che stanno **sopra** la carta, non la carta. `@this` si usa soprattutto come destinazione (`to=@this`) o come posto da contare (`if count @this > 0`).

### 9. Punteggi e calcoli

Il foglio dei punteggi si apre con il pulsante **Punteggi** sopra il tavolo, e da solo alla fine della partita. Ogni riga `score` è una riga del foglio, calcolata per ogni giocatore:

```table
score "Reperti" =SUM(vetrina.punti)
score "Reperti rari" =COUNT(vetrina, rarita=3) * 2
score "Mecenate" manual
```

- `SUM(vetrina.punti)` somma il campo `punti` delle carte nella vetrina del giocatore;
- `COUNT(vetrina, rarita=3)` conta le carte della vetrina con `rarita` uguale a 3;
- `manual`: la riga la scrive a mano il giocatore o l'amministratore.

Dopo l'`=` c'è una formula di Stella: puoi usare `IF`, `MAX`, `ROUND` e le altre, con il punto e virgola fra gli argomenti. Nei punteggi un posto si scrive **senza** `@` (`vetrina`, non `@vetrina`), mentre il numero di un contatore si scrive con `@`: `@borsa`. Posti speciali: `area` (le aree del giocatore), `hand` (la sua mano), `common`, `table`.

Un contatore con `score` mostra il totale del giocatore invece del suo numero:

```table
counter 0,140 score "Punti"
```

Un **calcolo** (`calc`) è come un punteggio, ma non va nel foglio: serve alle automazioni.

```table
calc rari = COUNT(vetrina, rarita=3)

automation "Collezione rara"
  on turn.end
  if calc rari >= 3
  message "{player} ha {calc.rari} reperti rari!"
```

Le righe `score` e `calc` stanno fuori dalle aree, come i turni.

### 10. Varianti

Lo stesso tavolo può servire per più varianti. Meraviglie ha un'espansione, la mappa delle spedizioni:

```table
variant "Spedizioni"
```

Questa riga crea un **interruttore**, spento di base, che si sceglie all'inizio della partita nel menu **Partita**. Le righe che valgono solo con l'interruttore acceso vanno in un blocco `when`:

```table
area common "Mostra"
// …le righe di sempre…
when "Spedizioni"
  card Mappa/1 0,310
```

Una variante può avere più voci: `variant "Durata" "Normale" "Breve"` (la prima è quella di base), e il blocco `when "Breve"` vale solo con quella voce. `when` controlla anche il numero di giocatori:

```table
when players = 2
  cell mercato 1,4 accepts=none
```

In due la quarta casella del mercato non accetta carte. Con `when not "Spedizioni"` il blocco vale quando l'interruttore è spento.

Nelle automazioni si usa `if variant "Spedizioni"`. Dove serve un numero si può scrivere un calcolo fra graffe, come `count={players * 3}`.

### 11. Il primo bot

Un **bot** gioca da solo un posto del tavolo. Si scrive in un file a parte, `tables/bot/<nome>.bot`, oppure in **Prepara il tavolo › Bot**. Ecco il bot *Collezionista* di Meraviglie:

```bot
bot "Collezionista" table="Meraviglie" wait=1

rule "Tira il dado" step "Spedizione"
  roll @spedizione

rule "Compra il reperto che vale di più" step "Acquista o commercia"
  if counter @borsa >= 2
  move 1 from=@mercato where=costo<=4 best=punti least=costo to=@vetrina cell=empty
```

- `bot "Collezionista" table="Meraviglie" wait=1`: il nome del bot, il tavolo per cui vale e un secondo di pausa fra una mossa e l'altra;
- `rule "…" step "Spedizione"`: una **regola**, valida solo in quel passo. Ha le stesse righe `if` delle automazioni;
- `move 1 from=@mercato … to=@vetrina cell=empty`: sposta una carta dal mercato in una casella vuota della vetrina.

Le parole fra `from=` e `to=` dicono **quale** carta: `where=costo<=4` tiene solo quelle che costano al massimo 4, `best=punti` sceglie quella con più punti e, a parità, `least=costo` la meno cara. Se restano più carte pari, decide il caso. Le parole dopo `to=` dicono **dove** va.

Il bot gioca la prima regola valida del file (con `pick=random` una a caso, con `pick=score` quella che alza di più il suo punteggio). Dopo la regola passa al passo successivo o chiude il turno.

Per farlo giocare: **Partita › Nomi e colori** (o **Giocatori e bot…** accanto a **Inizia la partita**) e scegli il bot per un posto. **Ferma i bot** e **Una mossa**, nella barra del turno, ti fanno seguire le sue mosse una alla volta.

### 12. Trovare gli errori

Quando una riga non funziona:

1. guarda se il tavolo la elenca fra le righe non capite (barra sopra il tavolo o pannello **Codice**): se sì, è un errore di scrittura. Confrontala con il [riferimento](#parte-2--riferimento);
2. se la riga è capita ma non fa niente, controlla i nomi: `@vetrina` esiste? Il passo `"Acquista o commercia"` è scritto proprio così?
3. per un'automazione, aggiungi una riga `log "arrivo qui"` in cima: se nel registro non compare, il problema è in `on` o in `if`;
4. riduci: commenta con `//` metà delle righe e vedi quale metà dà il problema.

Dal terminale, `stella check <cartella del progetto>` controlla tutto il progetto, tavoli e bot compresi: righe non capite (in ogni variante e numero di giocatori), set che il progetto non ha, carte che il set non ha o messe più volte delle sue copie, calcoli che mancano, formule sbagliate, posti che il tavolo non ha e, nei bot, passi e pulsanti che non esistono. Come lanciarlo è spiegato in [cli.md](../cli.md).

## Parte 2 — Riferimento

Nelle descrizioni: `<nome>` è un valore da scrivere al posto della parola fra parentesi angolari, `[…]` è una parte facoltativa, `a|b` vuol dire "a oppure b". Le misure sono in millimetri, le coordinate `x,y` partono dall'angolo in alto a sinistra dell'area.

### Righe generali

| Riga | Che cosa fa |
| --- | --- |
| `// testo` o `# testo` | commento, ignorato; anche in fondo a una riga, fuori dalle virgolette |
| `players <n>` o `players <min>-<max>` | quanti giocano, da 1 a 12; di base 1-4 |
| `color <colore>` | colore del piano del tavolo (codice o colore del progetto) |
| `rotation <gradi>` | di quanto ruotano Q, E e i comandi Ruota (1-180, di base 90; 60 per le tessere esagonali) |
| `question "<testo>" scale [<min>-<max>]` | domanda del modulo di fine partita, con una scala (di base 1-5, al massimo 21 valori) |
| `question "<testo>" choice "<a>" "<b>"…` | domanda con una scelta fra almeno due risposte |
| `question "<testo>" text` | domanda con una risposta libera |

### Aree

| Riga | Che cosa fa |
| --- | --- |
| `area common ["<etichetta>"]` | un'area comune; le comuni stanno una sotto l'altra, centrate |
| `area player ["<etichetta>"]` | l'area del giocatore, ripetuta per ogni posto |
| `area private ["<etichetta>"] [hide=owner]` | come `player`, ma gli altri la vedono coperta finché il proprietario non la mostra; con `hide=owner` la vedono tutti tranne il proprietario |

Opzioni di `area`: `size=<L>x<A>` (misura minima), `grow` (l'area si allarga quando si lascia un pezzo sul suo bordo, e le aree vicine si spostano). Le righe scritte prima della prima `area` vanno in un'area comune.

Dentro un'area del giocatore:

- `{seat}` diventa il numero del posto (da 1), `{color}` il suo colore;
- `{seat:<a>|<b>|<c>}` diventa la voce del posto: la prima per il giocatore 1, la seconda per il 2 e così via (`deck {seat:Rosso|Verde|Blu} 0,0` dà a ognuno il suo set).

### Elementi della preparazione

Sono le stesse righe dello schema ` ```setup ` dei documenti.

| Riga | Che cosa fa |
| --- | --- |
| `card <carta> <x>,<y>` | una carta singola |
| `deck <carta> <x>,<y>` | un mazzo con tutte le copie del set non ancora sul tavolo |
| `row <carte> <x>,<y> [gap=<mm>] [direction=right\|down]` | una fila di carte (elenco separato da virgole, intervalli come `1-3`) |
| `hand <carte> <x>,<y> [spread=<gradi>]` | carte aperte a ventaglio (in un'area comune) |
| `zone <x>,<y> <L>x<A> ["<etichetta>"]` | un rettangolo, un posto dove lasciare i pezzi |
| `shape rect\|ellipse\|polygon\|star <x>,<y> <L>x<A> [sides=<n>] [inner=<n>%]` | una forma disegnata |
| `text <x>,<y> [width=<mm>] "<testo>"` | un testo |
| `arrow <x>,<y> -> <x2>,<y2> ["<etichetta>"]` | una freccia (opzioni `bend=`, `shift=`, `heads=end\|start\|both\|none`, `size=`, `thickness=`) |
| `image <file> <x>,<y> [width=<mm>]` | un'immagine degli asset |

Opzioni comuni:

- `name=<nome>`: il nome per richiamarlo con `@<nome>` (lettere, cifre, `-` e `_`);
- `rotate=0|90|180|270`; `scale=<n>%` (carte); `label=top|bottom|left|right` (dove sta l'etichetta);
- `lock`: non si sposta a mano;
- zone e forme: `fill=`, `stroke=`, `thickness=`, `line=solid|dash|dot`, `radius=`, `opacity=`;
- zone: `hidden` la toglie dal tavolo, come un `counter … hidden`: durante la partita la zona e i pezzi che ci stanno sopra non si vedono e non allargano l'area, mentre si prepara il tavolo sì. Le automazioni ci portano i pezzi e li riprendono con `@<nome>` (per esempio gli scarti, con `name=scarti`);
- testi: `size=200%` (la grandezza rispetto a quella di base), `bold`, `italic`, `color=`, `stroke=`; `visible` lo lascia sul tavolo durante la partita, sotto i pezzi (senza, i testi compaiono solo con **Mostra testi**);
- `"<etichetta>"` fra virgolette in fondo.

Opzioni dei mazzi:

| Opzione | Che cosa fa |
| --- | --- |
| `count=<n>` | quante carte |
| `hidden` o `leftover=box` | il mazzo non si vede sul tavolo (dopo i `fill`) |
| `shuffle=no` | non mescolato: l'ordine del foglio, prima riga in cima |
| `where=<colonna><confronto><valore>` | solo le carte che passano il confronto (`=`, `!=`, `<`, `<=`, `>`, `>=`); un altro mazzo dello stesso set prende le altre |
| `with=<set>,<set>` | ci mescola le carte di altri set |
| `each` | ogni giocatore ha una copia intera del set (mazzi iniziali dei deck building) |
| `stack=yes` | una pila che prende ciò che ci si lascia sopra (anche su `card` e `supply`) |
| `split=<n>` | lo divide in n mazzetti quasi uguali, affiancati |

### Griglie, caselle, aggancio

| Riga | Che cosa fa |
| --- | --- |
| `grid <nome> <x>,<y> <R>x<C> cell=<set>\|<L>x<A> [gap=<mm>] [snap] [on=@<nome>]` | una griglia di R righe e C colonne; caselle grandi come le carte del set (che di base accettano solo quel set) o in mm; con `on=@<nome>` sta sopra quel componente (`x,y` dal suo angolo), che resta bloccato |
| `cell <griglia> all\|<r>,<c>\|<r>,<c>-<r>,<c> [opzioni]` | cambia le regole di alcune caselle (contate da 1) |
| `fill <griglia> <caselle> from=@<mazzo> [face=up\|down\|any]` | all'inizio, una carta per casella da quel mazzo |
| `snap <x>,<y> [rotate=<gradi>] [accepts=…] [face=…]` | un punto dove i pezzi si agganciano |
| `snapgrid <L>[x<A>] [hex] [flat] [offset=<x>,<y>] [snap=center\|lines\|both] [hide] [color=<colore>]` | la griglia di aggancio dell'area, quadrata o esagonale |

Opzioni di `cell`: `accepts=any|none|<set>,<set>` (che cosa accetta), `face=up|down|any` (gira la carta su quella faccia), `rotate=locked|free`, `tag=<tag>,<tag>`, `write` (i giocatori ci scrivono un appunto con un doppio clic).

`accepts=`, `face=`, `tag=` e `snap` valgono anche su `zone` e `card`.

### Pezzi

| Riga | Che cosa fa |
| --- | --- |
| `piece pawn\|meeple\|cube\|disc[:<colore>] <x>,<y> [scale=<n>%]` | un pezzo generico; `scale=150%` lo fa grande una volta e mezza (vale anche per `die` e `counter`) |
| `die d4\|d6\|d8\|d10\|d12\|d20[:<colore>] <x>,<y> [scale=<n>%] ["<etichetta>"]` | un dado con i numeri |
| `die <set>[/<n>] <x>,<y>` | un dado con le facce di un set |
| `counter <x>,<y> [scale=<n>%] [value=<n>] [color=<colore>] [score] [hidden] ["<etichetta>"]` | un contatore; `score` mostra il totale dei punti; `hidden` lo nasconde (lo usano solo le automazioni) |
| `supply <carta o pezzo> <x>,<y> [count=<n>] [name=<nome>] ["<etichetta>"]` | una riserva di pezzi uguali (senza fine senza `count`) |
| `supply <carta> on=@<griglia> each [count=<n>]` | una riserva in ogni casella della griglia |
| `bag <x>,<y> <pezzo>[*<n>] … [color=<colore>] [shuffle=no] ["<etichetta>"]` | un sacchetto da cui si pesca a caso |
| `note <x>,<y> [size=<L>x<A>] [color=<colore>] ["<testo>"] [label "<etichetta>"]` | una scheda su cui scrivere |
| `hand ["<nome>"] [others=none\|back\|front\|flip] [from=@<mazzo> count=<n>]` | un'area nascosta di ogni giocatore (mano, obiettivi) con le carte iniziali, in qualunque area |
| `button <x>,<y> ["<etichetta>"] run "<automazione>" [opzioni]` | un pulsante (vedi [Pulsanti](#pulsanti)) |

### Turni

| Riga | Che cosa fa |
| --- | --- |
| `turns [order=…] [first=…] [pass=yes] [rotatefirst=yes] [marker=@<nome>]` | si gioca a turno |
| `round ["<nome>"] [max=<n>]` | il nome dei round; dopo `max` round la partita finisce |
| `phase "<nome>" [mode=turn\|simultaneous\|auto] [laps=<n>] [order=reverse\|clockwise\|counterclockwise]` | una fase del round; `laps` = quanti giri dei giocatori fa, `order` = un ordine suo (solo nelle fasi a turno) |
| `step "<nome>"` | un passo del turno (dell'ultima fase a turni, o del turno intero) |

Opzioni di `turns`:

- `order=clockwise` (di base), `counterclockwise`, `choose` (a fine turno si sceglie a chi tocca fra chi non ha ancora giocato), `free` (si sceglie fra tutti quelli che non hanno passato, anche lo stesso giocatore; **Fine del round** chiude);
- `first=random|choose|<n>`: chi comincia;
- `pass=yes`: c'è il pulsante **Passo**, che salta il giocatore fino alla fine del round;
- `rotatefirst=yes`: a ogni round il primo giocatore è il successivo;
- `marker=@<nome>`: un pezzo con nome fa da segnalino del primo giocatore e il tavolo lo sposta da solo.

### Automazioni: struttura

```table
automation "<nome>"
  on <momento>               // quando (anche più righe)
  ask                        // facoltativa: chiede conferma
  pick @<posto> …            // facoltativa: fa scegliere un pezzo
  if <condizione>            // facoltative: devono valere tutte
  <azione>                   // in ordine
  else if <condizione>       // facoltativo: un altro caso
  <azione>
  else                       // facoltativo: quando niente vale
  <azione>
```

Un'automazione senza righe `on` parte solo da un pulsante. Le mosse di un'automazione vanno nel registro come una mossa sola e si annullano insieme alla mossa che l'ha fatta partire. Una catena di automazioni (una che ne fa partire un'altra) si ferma dopo 20.

### Automazioni: quando partono

| Riga | Parte quando |
| --- | --- |
| `on game.start` / `on game.end` | inizia / finisce la partita |
| `on round.start` / `on round.end` | inizia / finisce un round |
| `on phase.start ["<fase>"]` / `on phase.end ["<fase>"]` | inizia / finisce una fase (o quella fase) |
| `on turn.start ["<fase>"]` / `on turn.end ["<fase>"]` | inizia / finisce il turno di un giocatore (o un turno in quella fase) |
| `on step.start ["<passo>"]` / `on step.end ["<passo>"]` | inizia / finisce un passo (o quel passo) |
| `on enter @<posto>` | un pezzo entra in una griglia, una zona o un pezzo con nome; `@common` e `@area` sono le aree comuni e quelle del giocatore |
| `on leave @<posto>` | un pezzo esce da lì |
| `on flip @<posto>` | si volta una carta che sta già lì (una volta per carta) |
| `on counter @<nome>` | quel contatore cambia |
| `on deck.empty @<mazzo>` | si prende l'ultima carta di quel mazzo |

`on enter`, `on leave` e `on flip` accettano i filtri dei pezzi (`set=`, `face=`, `<colonna>=<valore>`) e `step "<passo>"` o `phase "<fase>"` per valere solo in quel passo o in quella fase: `on flip @griglia set=produzioni face=down step "Manda in scena"`, `on enter @common phase "Piazza"`. In queste automazioni `@this` è la carta entrata, uscita o voltata, e `{card.<campo>}` un suo campo, anche nei nomi dei posti: `@riserva-{card.tipo}`.

### Automazioni: condizioni

Forma: `if <cosa> [<confronto> <valore>]`. Senza confronto vale `> 0`. Confronti: `<`, `<=`, `>`, `>=`, `=`, `!=`.

| Cosa | Che cosa misura |
| --- | --- |
| `count @<posto> [filtri]` | i pezzi nel posto (ogni carta di un mazzo, i pezzi di una riserva; non contatori, dadi e schede) |
| `empty @<griglia> [filtri]` | le caselle della griglia senza un pezzo (con i filtri, senza un pezzo così) |
| `placed @<posto> [since=turn\|phase\|round\|game] [filtri]` | le carte entrate lì dall'inizio del passo (o del turno, della fase…) |
| `counter @<nome>` | il numero del contatore |
| `hand` | le carte in mano al giocatore di turno |
| `round` | il numero del round |
| `players` | quanti giocano |
| `score ["<riga>"]` | il totale del giocatore, o una riga del foglio dei punteggi |
| `calc <nome>` | un calcolo del tavolo, per il giocatore |
| `variant "<voce>"` | la voce o l'interruttore è scelto (`= 0` quando non lo è) |

Il posto può essere anche `@table` (tutto il tavolo), `@common` (le aree comuni), `@area` (le aree del giocatore) o `@hand` (la sua mano). Il valore dopo il confronto può essere un numero, un calcolo con i [campi](#campi-fra-graffe) (`< 6 + {round}`) o una formula di Stella dopo `=` (`>= =MAX(2; {players})`).

### Automazioni: azioni

| Azione | Che cosa fa |
| --- | --- |
| `move @<da> to=@<a> [count=<n>\|all] [face=up\|down] [filtri]` | sposta pezzi; da un mazzo o una riserva prende quelli in cima (da una riserva uno, se `count` non dice di più); `to=@<pezzo con nome>` o `to=@this` li posa sopra quel pezzo |
| `take <n> from=@<da> to=@<a>` | come `move @<da> to=@<a> count=<n>` |
| `deal <n> from=@<mazzo> ["<mano>"] [each] [reshuffle=@<zona>]` | dà carte alla mano del giocatore di turno (a tutti con `each`) |
| `refill @<griglia> from=@<mazzo> [face=up\|down] [reshuffle=@<zona>]` | riempie le caselle vuote; finito il mazzo, rimescola la zona |
| `flip @<posto> [face=up\|down]` | gira le carte |
| `rotate @<posto> [90\|-90\|180] [each]` | ruota (gradi in senso orario, 90 se mancano) |
| `lock @<posto> [each]` / `unlock @<posto> [each]` | blocca / sblocca i pezzi |
| `raise @<posto> [each]` / `lower @<posto> [each]` | porta sopra / sotto gli altri pezzi |
| `shuffle @<mazzo> [reshuffle=@<zona>]` | mescola; con `reshuffle`, se il mazzo è finito lo rifà con le carte della zona |
| `counter @<nome> +<n>\|-<n>\|=<n>` | cambia il contatore; il numero può essere un campo: `-{card.costo}`, `={calc.totale}` |
| `roll @<dado>` | tira il dado |
| `log "<testo>"` | una riga nel registro |
| `message "<testo>"` | un messaggio a tutti |
| `block "<testo>"` | su un momento `.end`: non si va avanti finché le condizioni valgono |
| `next step` / `end turn` / `end game` | passo successivo / fine turno / fine partita |

`each` vuol dire "il posto di ogni giocatore", non solo di quello di turno. I filtri tengono solo alcuni pezzi: `set="<nome>"`, `tag=`, `face=up|down`, `shape=`, `color=`, `<colonna>=<valore>`. Per esempio `lock @table set="Sponsor"`.

Per chi agisce un'automazione: per il giocatore di cui è il posto, se no per quello di turno o per chi ha mosso. Un pulsante in un'area del giocatore agisce per quel giocatore.

### Ask e pick

- `ask` chiede una conferma prima di fare l'automazione.
- `pick @<posto> [filtri] ["<domanda>"]` fa scegliere un pezzo del posto (anche `@table`, `@common`, `@area`); il pezzo scelto diventa `@this`. Una sola riga `pick` per automazione. Esc annulla. Un bot sceglie a caso. In rete sceglie chi ha fatto la mossa, sul suo schermo.

Filtri di `pick`, oltre a quelli di sempre:

| Filtro | Tiene i pezzi |
| --- | --- |
| `if=<formula>` | per cui la formula è vera (VERO o un numero diverso da 0); fra virgolette se ha spazi |
| `near=@<pezzo> [dist=<n>\|<da>..<a>] [diag=yes]` | nella stessa griglia di quel pezzo, a non più di n caselle (in orizzontale e verticale; anche in diagonale con `diag=yes`; 1 se manca `dist`) |

Nella formula di `if=`: `{card.<campo>}` della carta candidata, `{cell.grid}` (il nome della griglia), `{cell.num}` (il numero in fondo al nome della griglia: 7 per `p7`), `{cell.row}`, `{cell.col}`, `{@<contatore>}` e `{calc.<nome>}` (calcolato per quel pezzo). Se nessun pezzo passa i filtri, il tavolo lo dice e l'automazione non parte. Dopo la scelta, `{cell.num}` e gli altri campi sono quelli del pezzo scelto.

### Pulsanti

`button <x>,<y> ["<etichetta>"] run "<automazione>" [opzioni]`

| Opzione | Che cosa fa |
| --- | --- |
| `size=<L>x<A>` | la misura (di base 30 × 10 mm) |
| `who=active\|admin\|<n>` | chi può premerlo: il giocatore di turno, l'amministratore, il giocatore n |
| `key=<tasto>` | una lettera, una cifra o F1-F12 che lo preme |
| `when "<fase o passo>"` | funziona solo in quella fase o passo |
| `color=<colore>` | il colore (in un'area del giocatore, di base quello del giocatore) |

### Punteggi e calcoli

| Riga | Che cosa fa |
| --- | --- |
| `score "<etichetta>" =<formula>` | una riga del foglio dei punteggi, calcolata |
| `score "<etichetta>" manual` | una riga scritta a mano |
| `calc <nome> = <formula>` | un calcolo per giocatore, fuori dal foglio, per le automazioni (`{calc.<nome>}`, `if calc <nome>`) |
| `card score "<riga>" [set=…] [template=…] [in=<posto>,…] [line=row\|col] [self=yes] [filtri] =<formula>` | punti dati a ogni singolo componente, sommati in quella riga del foglio |

Termini nelle formule (calcolati per ogni giocatore):

| Termine | Che cosa vale |
| --- | --- |
| `COUNT(<posto>[, <filtro>…])` | quanti pezzi |
| `SUM(<posto>.<campo>[, <filtro>…])` | la somma di un campo delle carte (`value` per contatori e dadi); una cella con icone come `{pt:2}` vale il suo primo numero |
| `DISTINCT(<posto>.<campo>)` | quanti valori diversi (in `card score`) |
| `@<nome>` | il numero di un contatore o la faccia di un dado |
| `{<etichetta>}` | una riga del foglio scritta sopra; `{<nome>}` un calcolo scritto prima |
| `{round}`, `{players}`, `{seat}` | il round, quanti giocano, il numero del giocatore |

Il posto si scrive senza `@`: `area`, `hand`, `common`, `table` o il nome di una griglia, zona o pezzo. `<nome>[<da>..<a>]` vale tutti i posti numerati `<nome><n>` fra i due numeri, come `COUNT(p[@pos + 1..@meta], merce=acqua)` (scrivi `@pos - 1` con gli spazi: `@pos-1` sarebbe un nome).

In `card score`, `{card.<campo>}` è il componente stesso, e i termini accettano anche i gruppi intorno a lui nella sua griglia: `line` (la sua fila, se sta sul bordo), `row`, `col`, `adjacent` (le 4 caselle accanto), `around` (le 8 intorno), `on` (i pezzi sopra di lui), `grid`. Il componente stesso non conta, a meno di `self=yes` o `+self` (`row+self`). `<gruppo>[<n>].<campo>` è il campo dell'n-esimo componente del gruppo.

### Varianti

| Riga | Che cosa fa |
| --- | --- |
| `variant "<nome>"` | un interruttore sì/no, spento di base |
| `variant "<nome>" "<voce>" "<voce>"…` | una scelta fra più voci; la prima è quella di base |
| `… when players <confronto> <n>` | in fondo a `variant`: esiste solo con quei numeri di giocatori |
| `when <condizioni>` | apre un blocco di righe rientrate che valgono solo se le condizioni sono vere |

Condizioni di `when`: `players = 2` (anche `!=`, `<`, `<=`, `>`, `>=`), `"<voce>"` (scelta o interruttore acceso), `not "<nome>"`. In un blocco può andare qualsiasi riga, da un elemento a un'intera area.

Dove serve un numero: `count={players * 3}`, oppure una formula dopo `==`: `count==IF({players} = 2; 4; 3)`. `{variant "<nome>"}` dà la voce scelta (1 o 0 per un interruttore). Nelle automazioni: `if variant "<voce>"`.

### Campi fra graffe

| Campo | Dove | Che cosa vale |
| --- | --- | --- |
| `{seat}`, `{color}` | righe in un'area del giocatore | numero e colore del posto |
| `{player}` | testi di `message`, `log`, `block` | il giocatore di turno |
| `{round}`, `{players}` | testi, condizioni, formule | il round, quanti giocano |
| `{phase}`, `{step}` | testi | la fase e il passo in corso |
| `{score}` | testi, condizioni | il totale del giocatore |
| `{@<nome>}` | testi, condizioni | il numero di un contatore o la faccia di un dado |
| `{calc.<nome>}` | testi, `counter`, condizioni | un calcolo per il giocatore |
| `{card.<campo>}` | automazioni con `on enter`, `on leave`, `on flip`, dopo `pick` | un campo della carta (colonna o campo del template) |
| `{<variabile>}` | testi, condizioni | una variabile del progetto |

Un campo che non esiste resta scritto com'è: se in un messaggio vedi `{card.costo}` invece di un numero, il nome è sbagliato o la carta non ha quel campo.

### Posti speciali

| Posto | Che cosa indica |
| --- | --- |
| `@<nome>` | la griglia, la zona o il pezzo con quel nome (in un'area del giocatore, quello del suo posto) |
| `@table` | tutto il tavolo |
| `@common` | le aree comuni |
| `@area` | le aree del giocatore |
| `@hand` | la sua mano (le aree nascoste) |
| `@this` | la carta che ha fatto partire l'automazione, o quella scelta con `pick` |

### Bot

Un file `tables/bot/<nome>.bot`, un bot per file.

```bot
bot "<Nome>" [table="<tavolo>", "<tavolo>"] [pick=order|random|score|choose] [confirm] [wait=<secondi>]

calc <nome> = <formula>

rule ["<etichetta>"] [step "<passo>"] [weight=<n>] [again]
  if <condizione>
  <mossa>
```

| Intestazione | Che cosa fa |
| --- | --- |
| `table=` | i tavoli per cui vale (senza, tutti) |
| `pick=order` | gioca la prima regola valida (di base) |
| `pick=random` | una regola valida a caso, secondo `weight` |
| `pick=score` | quella che alza di più il suo punteggio |
| `pick=choose` | fa scegliere a chi sta al tavolo fra le mosse possibili |
| `confirm` | mostra la mossa scelta e aspetta **Conferma** |
| `wait=<secondi>` | pausa fra due mosse (di base 1) |

Una regola vale nel suo passo (senza `step`, in tutti) quando tutte le sue righe `if` valgono. `again` la ripete finché può. Le mosse si fanno in ordine; una mossa che non trova niente da fare ferma la regola.

| Mossa | Che cosa fa |
| --- | --- |
| `take <n\|all\|line> from=@<posto> to=…` | prende pezzi (`line`: una riga o colonna intera della griglia) |
| `play <n> from=hand to=…` | gioca carte dalla mano |
| `move <n\|all\|each> from=@<posto> to=…` | sposta pezzi |
| `flip <n> @<posto> face=up\|down` | gira carte |
| `discard <n\|all\|=formula> from=hand [keep=<n>] to=…` | scarta dalla mano |
| `press "<pulsante>"` | preme un pulsante del tavolo |
| `pass` / `done` | passa / ha finito |
| un'azione delle automazioni | per esempio `roll @dado`, `counter @borsa +2` |

Prima di `to=`: da dove, i filtri (`set=`, `face=`, `<colonna>=<valore>`) e i criteri. Dopo `to=`: la destinazione (`to=hand` per la mano). `else to=…` è il ripiego.

Criteri, applicati in ordine (i pari passano al criterio dopo, alla fine decide il caso): `best=<campo o formula>` (il più alto), `least=` (il più basso), `median=`, `first`, `random`, `where=<espressione><confronto><valore>` (tiene solo alcuni).

Destinazione in una griglia: `cell=first|random|empty|best=score|best=<formula>` (`best=score` prova tutte le caselle e tiene quella che alza di più il totale del bot). Dalla parte della destinazione `{card.<campo>}` è la carta che sta lì e `{piece.<campo>}` il pezzo che si sposta. `@this` è l'ultima carta giocata o girata dalla regola.

`either` e `cycle` aprono un gruppo rientrato di mosse alternative: `either` ne fa una a caso (`weight=` per le probabilità), `cycle` una dopo l'altra.

Un bot vede solo quello che vede il suo posto: le carte nascoste le sceglie a caso.

## Il tavolo completo delle lezioni

```table
// Il tavolo di Meraviglie, come costruito nelle lezioni
players 2-4
color #2E3B40

variant "Spedizioni"

area common "Mostra"
card Tabellone/1 0,0
grid mercato 74.8,97.9 1x4 cell=Reperti gap=6 snap
fill mercato all from=@reperti face=up
deck Reperti/1?side=back 440,0 name=reperti "Reperti"
zone 510,0 63x88 name=scarti "Scarti"
deck Mecenati/1?side=back 580,0 name=mecenati hidden "Mecenati"
die Dado 450,110 name=spedizione "Dado della spedizione"
supply Gettoni/1 510,110 name=fiorini "Fiorini"
supply Gettoni/2 550,110 name=fiorini3 "Fiorini da 3"
supply Gettoni/3 590,110 name=sigilli "Sigilli"
when "Spedizioni"
  card Mappa/1 0,310

area player "Sala"
card Sale/{seat} 0,0
grid vetrina 110,0 3x3 cell=Reperti gap=4 snap
counter 0,110 value=8 name=borsa "Fiorini"
counter 0,140 score "Punti"
hand "Mano" others=back
hand "Mecenate" others=back from=@mecenati count=1
button 0,170 "Commercia" run "Commercia" who=active when "Acquista o commercia"
button 40,170 "Sigillo" run "Metti un sigillo" who=active
when "Spedizioni"
  piece pawn:{color} 60,110

turns first=1
round "Giro"
step "Spedizione"
step "Acquista o commercia"

score "Reperti" =SUM(vetrina.punti)
score "Reperti rari" =COUNT(vetrina, rarita=3) * 2
score "Mecenate" manual
calc rari = COUNT(vetrina, rarita=3)

automation "Paga il reperto"
  on enter @vetrina
  counter @borsa -{card.costo}
  log "{player} compra {card.nome} per {card.costo} fiorini"

automation "Riempi il mercato"
  on step.end "Acquista o commercia"
  refill @mercato from=@reperti face=up reshuffle=@scarti

automation "Un reperto per turno"
  on step.end "Acquista o commercia"
  if placed @vetrina > 1
  block "Puoi mettere in vetrina un solo reperto per turno"

automation "Commercia"
  counter @borsa +2
  log "{player} commercia e prende 2 fiorini"
  next step

automation "Metti un sigillo"
  pick @vetrina if="{card.rarita} >= 2" "Su quale reperto raro metti il sigillo?"
  take 1 from=@sigilli to=@this

automation "Collezione rara"
  on turn.end
  if calc rari >= 3
  message "{player} ha {calc.rari} reperti rari!"
```
