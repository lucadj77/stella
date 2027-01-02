# Guida all'uso di Stella

Stella è un'app per creare i componenti di un gioco da tavolo a partire da un foglio di calcolo: carte, segnalini, tessere, plance, facce di dado e pedine. Si disegna una volta il modello del componente, il **template**, e ogni riga del foglio diventa un componente, per esempio una carta di un mazzo. I componenti si esportano come immagini, come PDF da stampare o come oggetti per Tabletop Simulator: mazzi, segnalini, pedine, tessere, plance e dadi, pronti da caricare nel gioco.

Questa guida segue l'ordine in cui di solito si lavora: creare un progetto, disegnare un template, inserire i componenti, rifinire testi e immagini, esportare. Gli esempi parlano spesso di carte, il componente più comune, ma quasi tutto vale allo stesso modo per gli altri. Gli esempi vengono da un piccolo progetto con tre set: personaggi, oggetti e carte mercato.

Video tutorial su YouTube, senza voce: costruiscono passo per passo Meraviglie, il gioco d'esempio ([progetto completo da scaricare](https://stella.lucadj.eu/progetti/meraviglie.zip), [tutta la playlist](https://www.youtube.com/playlist?list=PLd3mtbjgiPEo)):

**Inizia qui**

- 1 · [Stella in tre minuti](https://www.youtube.com/watch?v=mJ4Y82qX1gg) (3 minuti)
- 2 · [Installare e aggiornare](https://www.youtube.com/watch?v=6qwgoeyZu3U) (4 minuti)
- 3 · [La prima carta in dieci minuti](https://www.youtube.com/watch?v=OCKwNXL67-o) (3 minuti)

**Il gioco passo per passo**

- 4 · [Il lavoro preparatorio](https://www.youtube.com/watch?v=RxZRGuGuap8) (9 minuti)
- 5 · [I livelli del template](https://www.youtube.com/watch?v=ZE2Nfrbpjv0) (6 minuti)
- 6 · [Le decorazioni](https://www.youtube.com/watch?v=6leL9m6F9_s) (8 minuti)
- 7 · [Cosa cambia da una carta all’altra](https://www.youtube.com/watch?v=9nUHhVKTTnk) (4 minuti)
- 8 · [Valore e Formula](https://www.youtube.com/watch?v=fIpg_-NRIOA) (10 minuti)
- 9 · [Testo, icone e stili](https://www.youtube.com/watch?v=JbMrUWr6MzA) (7 minuti)
- 10 · [Variabili con parametri](https://www.youtube.com/watch?v=1BsUQj30sTk) (6 minuti)
- 11 · [Il set delle carte](https://www.youtube.com/watch?v=Yj_8oDWDEGg) (3 minuti)
- 12 · [Template derivati o varianti?](https://www.youtube.com/watch?v=1VMFbt4A6xU) (6 minuti)
- 13 · [Tessere, segnalini e dadi](https://www.youtube.com/watch?v=V9Tnht8q0aU) (12 minuti)
- 14 · [Generare i componenti](https://www.youtube.com/watch?v=8K-aELFg3Os) (3 minuti)
- 15 · [Il tabellone](https://www.youtube.com/watch?v=j0eXsEYM1fQ) (14 minuti)
- 16 · [Statistiche e bilanciamento](https://www.youtube.com/watch?v=kE4dht9xkGs) (2 minuti)
- 17 · [Il regolamento e gli altri documenti](https://www.youtube.com/watch?v=KEWsc4Q7FfU) (6 minuti)
- 18 · [Una seconda lingua](https://www.youtube.com/watch?v=PEV0v74eYCM) (3 minuti)
- 19 · [Stampare](https://www.youtube.com/watch?v=AA6vg4VT9ow) (2 minuti)

**Dal gioco al tavolo**

- 20 · [Tabletop Simulator](https://www.youtube.com/watch?v=5Vov2tCEBkA) (4 minuti)
- 21 · [Preparare il tavolo](https://www.youtube.com/watch?v=uVkNY5j579k) (6 minuti)
- 22 · [Giocare sul tavolo](https://www.youtube.com/watch?v=K-iIzle7S2s) (2 minuti)
- 23 · [Turni, automazioni e punteggi](https://www.youtube.com/watch?v=efwLX8Z9HTE) (3 minuti)
- 24 · [Varianti, salvare e rivedere](https://www.youtube.com/watch?v=-qIk3JJB02Y) (2 minuti)
- 25 · [Bot e partite fra bot](https://www.youtube.com/watch?v=sbB9SWdeeKg) (2 minuti)
- 26 · [Giocare in rete](https://www.youtube.com/watch?v=JVne9iHLW5k) (3 minuti)

**Strumenti**

- 27 · [Gestire il progetto](https://www.youtube.com/watch?v=4mbT1O0cLC4) (2 minuti)
- 28 · [Stella con un agente IA](https://www.youtube.com/watch?v=7rwsGeZXTeA) (5 minuti)
- 29 · [StellaSync: i progetti su Google Drive](https://www.youtube.com/watch?v=xITfiTfY-Ps) (5 minuti)

English version: [../guide/README.md](../guide/README.md).

Domande, aiuto e idee, in italiano e in inglese: il [server Discord di Stella Game Center](https://discord.gg/bkP3a3CwkP).

## Indice

- [Installare Stella](#installare-stella)

1. [Concetti di base](#1-concetti-di-base)
2. [Schermata di ingresso](#2-schermata-di-ingresso)
3. [La finestra del progetto](#3-la-finestra-del-progetto)
4. [Disegnare un template](#4-disegnare-un-template)
5. [Inserire e modificare i componenti](#5-inserire-e-modificare-i-componenti)
6. [Testo e markup](#6-testo-e-markup)
7. [Variabili e stili](#7-variabili-e-stili)
8. [Immagini, icone e font](#8-immagini-icone-e-font)
9. [Formule e campi calcolati](#9-formule-e-campi-calcolati)
10. [Generare i componenti](#10-generare-i-componenti)
11. [Esportare](#11-esportare)
12. [Documenti](#12-documenti)
13. [Il tavolo di gioco](#13-il-tavolo-di-gioco)
14. [Backup](#14-backup)
15. [Importare da Tabletop Creator](#15-importare-da-tabletop-creator)
16. [Lavorare con un agente IA](#16-lavorare-con-un-agente-ia)
17. [La versione web](#17-la-versione-web)
18. [I file del progetto](#18-i-file-del-progetto)
19. [Scorciatoie da tastiera](#19-scorciatoie-da-tastiera)
20. [Domande frequenti](#20-domande-frequenti)

## Installare Stella

Stella si scarica dalla sezione [Scarica del sito](https://stella.lucadj.eu/it/#download), che propone il file giusto per il tuo sistema, oppure dalla pagina delle [release su GitHub](https://github.com/lucadj77/stella/releases), dove ci sono tutte le versioni. È gratuita e non serve un account.

Stella non è firmata con un certificato di Apple o di Microsoft: i certificati costano centinaia di euro l'anno, e Stella è un progetto gratuito. Per questo, la prima volta che la apri, macOS e Windows mostrano un avviso e chiedono conferma. Il programma è lo stesso che trovi su GitHub, con il codice sorgente pubblico; la conferma serve una volta sola, poi Stella si apre normalmente, anche dopo gli aggiornamenti automatici.

### Mac

1. Scegli il file in base al processore: `Stella-<versione>-mac-arm64.dmg` per i Mac con chip Apple (M1 e successivi), `Stella-<versione>-mac-x64.dmg` per quelli con processore Intel. Se non sai quale hai: menu Apple → **Informazioni su questo Mac**, alla voce **Chip** o **Processore**.
2. Apri il .dmg e trascina l'icona di Stella sulla cartella **Applicazioni**. Poi espelli il disco di Stella dalla barra laterale del Finder. Tieni Stella in Applicazioni (o in un'altra cartella in cui puoi scrivere): aperta dal disco scaricato non si aggiorna da sola.
3. Apri Stella da Applicazioni o da Launchpad. macOS dice che non può verificare che l'app sia priva di malware: premi **Fine** (o **OK**), non **Sposta nel Cestino**.
4. Apri **Impostazioni di Sistema → Privacy e sicurezza** e scorri fino alla sezione **Sicurezza**: c'è la riga «L'apertura di "Stella" è stata bloccata». Premi **Apri comunque** e conferma con la password o con Touch ID.
5. Riapri Stella e, nell'ultimo avviso, premi **Apri**. Da qui in poi non viene più chiesto.

Sulle versioni di macOS precedenti a Sequoia (15) basta anche un clic destro (o Ctrl+clic) sull'app in Applicazioni → **Apri** → **Apri**.

Se macOS dice che Stella «è danneggiata e non può essere aperta», o se **Apri comunque** non compare, si toglie il blocco dal Terminale (Applicazioni → Utility → Terminale):

```bash
xattr -dr com.apple.quarantine /Applications/Stella.app
```

Se usi [Homebrew](https://brew.sh), puoi installare Stella dal Terminale invece che dal .dmg (la conferma al primo avvio descritta sopra serve comunque). Poi Stella si aggiorna da sola come sempre; `brew uninstall --cask stella-game-center` la rimuove.

```bash
brew install --cask lucadj77/stella/stella-game-center
```

### Windows

1. Scarica `Stella-<versione>-windows-setup.exe`. Edge o Chrome possono avvisare che il file non viene scaricato spesso: nel pannello dei download apri il menu **…** accanto al file e scegli **Mantieni** (in Edge poi **Mostra altro → Mantieni comunque**).
2. Apri il file. Compare la finestra blu «Windows ha protetto il PC» di SmartScreen: premi **Ulteriori informazioni** e poi **Esegui comunque**. Se Windows chiede se consentire all'app di apportare modifiche, rispondi **Sì**.
3. Segui l'installazione: puoi scegliere se installare Stella solo per te o per tutti gli utenti, e la cartella. Alla fine Stella è nel menu Start e sul desktop.

La versione **portatile**, `Stella-<versione>-windows-portable.exe`, non si installa: si avvia con un doppio clic, anche da una chiavetta USB, e tiene i suoi dati (progetti recenti, preferenze) nella cartella `Stella data` accanto al file. Anche lei passa da SmartScreen la prima volta. Non si aggiorna da sola: quando esce una versione nuova Stella lo segnala e apre la pagina da cui scaricarla.

Sui computer di lavoro l'amministratore può impedire del tutto i programmi non firmati. In quel caso c'è la [versione web](#17-la-versione-web), che non si installa.

### Linux

Ci sono due versioni: `x86_64` / `amd64` per i PC con processore Intel o AMD, `arm64` per quelli con processore ARM (per esempio molti Chromebook e il Raspberry Pi). I nomi qui sotto sono quelli Intel/AMD; per ARM si sceglie il file con `arm64` nel nome.

- **AppImage** (`Stella-<versione>-linux-x86_64.AppImage`), per qualsiasi distribuzione: rendilo eseguibile e avvialo. Dal file manager: tasto destro → Proprietà → Permessi → «Consenti l'esecuzione come programma»; oppure dal terminale:

  ```bash
  chmod +x Stella-*-linux-x86_64.AppImage
  ./Stella-*-linux-x86_64.AppImage
  ```

  L'AppImage richiede libfuse2: su Ubuntu 24.04 e successive `sudo apt install libfuse2t64`, sulle versioni precedenti `sudo apt install libfuse2`. Si aggiorna da sola.

- **Pacchetto .deb** (`Stella-<versione>-linux-amd64.deb`), per Debian, Ubuntu e derivate: `sudo apt install ./Stella-<versione>-linux-amd64.deb`. Stella compare tra le applicazioni e si avvia anche con il comando `stella-gc` (`stella` è il nome dell'emulatore Atari 2600 di Debian e Ubuntu, che può stare installato insieme a Stella). Chi ha installato il .deb fino alla 1.10.0-beta.3, che si chiamava `stella` come l'emulatore, prima lo toglie con `sudo apt remove stella`: altrimenti un aggiornamento del sistema lo sostituisce con l'emulatore. Non si aggiorna da sola: per una versione nuova si installa il .deb nuovo allo stesso modo.

### Chromebook

Su un Chromebook ci sono due strade, mai provate finora su un Chromebook vero:

- la [versione web](#17-la-versione-web), che funziona in Chrome come su qualsiasi computer, con i limiti della versione web;
- la versione per Linux, dopo aver attivato l'ambiente Linux del Chromebook: **Impostazioni → Informazioni su ChromeOS → Ambiente di sviluppo Linux → Configura** (sui Chromebook gestiti da una scuola o da un'azienda può essere disattivato). Per sapere quale file scaricare, in **Impostazioni → Informazioni su ChromeOS → Ulteriori dettagli** guarda il processore: Intel o AMD vuol dire `amd64`, ARM o MediaTek vuol dire `arm64`. Poi apri il .deb scaricato dall'app **File** con un doppio clic, oppure spostalo in **File Linux** e dal terminale: `sudo apt install ./Stella-<versione>-linux-amd64.deb` (o `-arm64.deb`). Stella compare tra le app del Chromebook. Le cartelle dei progetti devono stare in **File Linux**, oppure vanno condivise con Linux (tasto destro sulla cartella → **Condividi con Linux**), altrimenti Stella non le vede.

### Disinstallare

Sul Mac si trascina Stella dalla cartella Applicazioni nel Cestino; su Windows si usa **Impostazioni → App → App installate → Stella → Disinstalla**; su Linux si cancella l'AppImage, oppure `sudo apt remove stella`. I progetti restano dove li hai salvati: sono cartelle normali, che Stella non cancella mai.

## 1. Concetti di base

| Termine        | Cos'è                                                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **progetto**   | una cartella sul disco con il file `stella.json`, il file dei dati, i template e gli asset                                                     |
| **componente** | un elemento del gioco: una carta, un segnalino, una tessera, una plancia, una faccia di dado o una pedina. Ogni riga di un set è un componente |
| **template**   | il disegno di un componente: formato, abbondanza e una pila di **livelli** (testi, immagini, forme, gruppi), per il fronte e per il retro      |
| **set**        | un gruppo di componenti che usano lo stesso template; corrisponde a un foglio del file dati (`data/carte.xlsx`)                                |
| **livello**    | un elemento del template. Il nome del livello è anche il nome della colonna del foglio da cui prende il valore                                 |
| **asset**      | immagini, icone e font del progetto, nella cartella `assets/`                                                                                  |
| **variabile**  | un nome che si richiama nei testi con `{nome}`: un'icona, un testo formattato, un colore o un valore                                           |
| **stile**      | un insieme di attributi del testo con un nome, da applicare a un paragrafo o a una parola                                                      |

Il collegamento tra dati e disegno è sempre lo stesso: nel template il livello di testo `nome` mostra, su ogni componente, il contenuto della colonna `nome` della riga corrispondente.

Le misure sono in millimetri, le dimensioni del testo in punti. Le parole chiave del markup e delle formule sono in inglese e non cambiano con la lingua dell'interfaccia.

## 2. Schermata di ingresso

All'avvio Stella mostra la schermata di ingresso.

La prima volta, quando non ci sono ancora progetti recenti, la schermata dà il benvenuto con due scelte grandi: **Comincia da zero** crea un progetto vuoto, **Esplora l'esempio** fa scegliere fra Meraviglie semplice e Meraviglie completo (vedi sotto). Sotto ci sono i tre passi del lavoro (disegnare un template, compilare un set, esportare) e i collegamenti al video di panoramica, a tutti i video tutorial e a questa guida. Dal primo progetto in poi la schermata è quella descritta qui sotto, con una riga di collegamenti sotto i progetti recenti.

![La schermata di benvenuto del primo avvio](img/benvenuto.png)

![La schermata di ingresso con un progetto recente](img/ingresso.png)

- **Nuovo progetto…** crea una cartella vuota con la struttura di un progetto.
- **Apri progetto…** apre una cartella che contiene `stella.json`. Si aprono anche i progetti creati quando l'app si chiamava Naibi (`naibi.json`) o GameCreator (`gamecreator.json`). Si fa prima trascinando la cartella del progetto nella schermata: si apre subito. Trascinando la cartella di un progetto Tabletop Creator o Card Creator, Stella propone di importarlo.
- **Importa…** apre la scelta di cosa importare: un **progetto Stella** in ZIP ([capitolo 3.1](#31-gestire-il-progetto)), un progetto di **Tabletop Creator** o **Card Creator** ([capitolo 15](#15-importare-da-tabletop-creator)), un gioco **nanDECK** ([capitolo 15](#importare-da-nandeck)) o un progetto **Dextrous**, scaricato a pezzi dall'app web ([capitolo 15](#importare-da-dextrous)).
- **Apri il progetto di esempio** fa scegliere fra le due versioni di **Meraviglie**, il gioco dei video, un piccolo gioco sulle camere delle meraviglie. **Meraviglie semplice** è incluso in Stella: 10 reperti, 3 mecenati, il tabellone, i gettoni, un dado e il regolamento. **Meraviglie completo** è il gioco intero, con tutti i componenti, i tavoli e il regolamento: si scarica dal sito di Stella la prima volta (circa 12 MB) e serve la connessione. Tutti e due si copiano in Documenti/Stella (Meraviglie semplice, Meraviglie), dove si modificano liberamente; le volte dopo si apre quella copia. Nella versione web la copia sta nello spazio che il browser riserva al sito: si modifica e si salva senza scegliere una cartella, ma resta solo in quel browser. I progetti usati nelle immagini di questa guida sono più piccoli e servono solo a mostrare le funzioni.
- **Doppio clic sul file `.stella`**: aprendo un progetto, l'app desktop scrive nella sua cartella un file con il nome del progetto e l'estensione `.stella` (per esempio `Il_mio_gioco.stella`). Con un doppio clic su quel file si apre Stella con il progetto. Funziona con l'app installata su Windows (non con la versione portable), su Mac e con il pacchetto `.deb` su Linux (non con l'AppImage).
- **Progetti recenti** mostra fino a 24 progetti, con il primo componente come miniatura, o la copertina scelta in **Informazioni progetto…** ([capitolo 3](#3-la-finestra-del-progetto)). La × toglie un progetto dall'elenco senza cancellare la cartella.

Il pulsante ⚙ in alto a destra, in ogni schermata, apre le impostazioni: la dimensione dell'interfaccia, l'**unità di misura** (millimetri, centimetri o pollici) per posizioni, misure e margini in tutta l'app (il testo resta in punti, gli spessori delle linee in mm), il tema (chiaro, scuro o quello del sistema) e la **lingua dell'interfaccia** (inglese, italiano, francese, spagnolo o tedesco). In francese, spagnolo e tedesco l'app apre la guida in inglese.

Quando esce una versione nuova, all'avvio compare una striscia in cima alla finestra: **Novità** mostra cosa cambia, **Aggiorna e riavvia** scarica la versione nuova, la installa e riapre Stella. Questo vale per Stella installata con il setup su Windows, per l'AppImage su Linux e sul Mac per l'app in Applicazioni (o in un'altra cartella in cui puoi scrivere); se ci sono modifiche non salvate Stella lo chiede prima. La versione portatile di Windows, il pacchetto .deb e un'app aperta dal disco scaricato hanno invece **Scarica**, che apre la pagina da cui scaricarla; lo stesso succede se l'aggiornamento automatico non riesce. **Salta questa versione** non la segnala più, **Ricordamelo più tardi** la nasconde fino al prossimo avvio.

Nel menu ⚙, **Aggiornamenti** sceglie il canale. **Stabile** propone solo le versioni ufficiali; **Beta** anche quelle di prova, che portano le novità prima ma possono avere qualche difetto in più. Chi aveva già una beta si trova su Beta. Tornando da Beta a Stabile Stella non installa una versione più vecchia: aspetta la prossima ufficiale.

**Conteggio d'uso**: una volta al giorno, all'avvio, Stella manda a GoatCounter (un servizio di statistiche senza cookie) un conteggio anonimo con la versione, il sistema (Mac, Windows o Linux) e la lingua dell'interfaccia. Nient'altro: niente nomi, niente progetti, nulla che ti identifichi. Serve a sapere quante persone usano Stella e in quali lingue tradurla. Al primo avvio un messaggio lo spiega e permette di spegnerlo; si spegne o si riaccende in qualsiasi momento da ⚙ › **Conteggio d'uso**. La versione nel browser non conta.

**Giro guidato**: al primo avvio, in basso a destra, Stella propone un giro veloce. Una nuvoletta alla volta indica le parti della schermata di ingresso e, la prima volta che apri un progetto, quelle della schermata del progetto (nome del componente, set, anteprima, Salva, Esporta, Playtest, menu Progetto, Aiuto). **Avanti** o → passano alla successiva, **Indietro** o ← tornano, **Salta il giro** o Esc lo chiudono e non si ripresenta. Per rifarlo: **Aiuto** › **Rifai il giro guidato**. Anche le altre sezioni hanno un giro breve, la prima volta che ci entri: l'editor del template, i documenti, le note, il tavolo di gioco e **Prepara il tavolo**; ognuno si mostra una volta sola, anche se lo salti. In ⚙ › **Giro guidato** lo riattivi (si ripropone nella schermata di ingresso, alla prima apertura di un progetto e in ogni sezione) o lo spegni.

**Pannello laterale**: chi preferisce la disposizione di prima può mostrare di nuovo, in ⚙ › **Pannello laterale** › **Visibile**, il pannello a sinistra con tutte le voci del progetto: set, template, stili, variabili, documenti, note, tavoli di gioco e partite registrate. Il resto dell'interfaccia non cambia: il pannello si aggiunge alle aree in alto. Un clic su una voce la apre, **+** ne crea una nuova, **⋯** o il tasto destro aprono il suo menu. Il pulsante in alto a sinistra lo riduce a una colonna di icone, il bordo si trascina per allargarlo e l'ultimo pulsante lo sposta a destra. Compare solo quando la finestra è abbastanza ampia.

Nella schermata di ingresso, in basso a destra, **Novità** mostra le novità della versione in uso, anche senza rete, e **Controlla aggiornamenti** chiede subito a GitHub se c'è una versione più recente, e lo dice anche quando hai già l'ultima.

Per creare un progetto si scrivono il nome e la posizione. La cartella prende il nome del progetto, con `_` al posto degli spazi (`Il mio gioco` diventa `Il_mio_gioco`): il nome del progetto resta quello scritto, e si cambia quando vuoi in **Informazioni progetto…**. Di base la posizione è `Documenti/Stella` e il file dei dati è Excel (`.xlsx`). **Opzioni del file dei dati** mostra la scelta del formato: Excel, OpenDocument (`.ods`) o **Un file che hai già (.xlsx, .ods, .csv)…**. Con quest'ultimo il progetto parte da un file che hai già: Stella ne fa una copia nella cartella `data` del progetto e i suoi fogli si collegano con **Nuovo componente**, nel menu **Foglio** (vedi [Usare un file Excel che hai già](excel-esistente.md)).

![La finestra per creare un nuovo progetto](img/nuovo-progetto.png)

Un progetto nuovo è vuoto. In cima alla finestra compare la striscia **Primi passi**, con i quattro passi da fare: disegnare un template, creare un set, aggiungere il primo componente ed esportare. Ogni passo si spunta da solo quando è fatto, e il pulsante accanto apre quello successivo. La × nasconde la striscia, anche negli altri progetti. Nei progetti che hanno già dei componenti quando si aprono la striscia non compare.

![La striscia Primi passi e un set ancora vuoto](img/primi-passi.png)

Il «?» accanto al titolo di alcune finestre (nuovo template, nuovo set, esporta, genera, assistente formule) apre la sezione di questa guida che ne parla.

Le richieste di conferma, per esempio prima di eliminare un set o di chiudere un progetto con modifiche non salvate, compaiono in una finestra di Stella che dice cosa succede. Il pulsante che conferma dice cosa fa (**Elimina il set**, **Scarta le modifiche**); quando l'azione cancella qualcosa è rosso, e il tasto Invio sceglie **Annulla**.

Se chiudi la finestra o esci da Stella con modifiche non salvate, Stella chiede prima cosa fare: **Salva** le salva e chiude, **Non salvare** chiude senza salvarle, **Annulla** lascia la finestra aperta.

Mentre lavori, Stella tiene da parte le modifiche non salvate in un file di recupero, aggiornato pochi secondi dopo ogni modifica. Se l'app si chiude di colpo (un arresto, il computer che si spegne), riaprendo il progetto Stella propone di recuperarle: **Recupera le modifiche** le rimette com'erano, da salvare poi con ⌘S / Ctrl+S; **Scartale** apre il progetto come era sul disco. Il file di recupero si cancella da solo quando salvi o scegli **Non salvare**. Nell'app web non c'è.

Se una schermata va in errore, al suo posto compare un messaggio con **Riprova** e **Copia i dettagli** (da mandare insieme alla segnalazione), invece di una finestra vuota. Il resto dell'app continua a funzionare e le modifiche non salvate restano.

## 3. La finestra del progetto

![La finestra del progetto, con le parti numerate](img/progetto.png)

1. **Barra in alto.** Nome del progetto (passando col mouse si vede la cartella), annulla e ripristina, il tasto con l'orologio per la cronologia delle modifiche (vedi sotto), il menu della lingua dei componenti (solo nei progetti con più lingue), **Salva** (⌘S / Ctrl+S), **Esporta…**, il menu **Progetto**, **Aiuto** (F1, [capitolo 6](#6-testo-e-markup)) e ⚙ per le impostazioni. Annulla e ripristina valgono per tutto il progetto (componenti, set, stili, variabili e template): annullando si torna nella schermata in cui era stata fatta la modifica, anche se nel frattempo ne hai aperta un'altra.

   Il nome del progetto, a sinistra nella barra in alto, apre il menu del progetto con i comandi usati di rado, in cinque gruppi che si aprono uno alla volta. **Progetto**: **Informazioni progetto…** (vedi sotto), **Gestisci il progetto…**, **Cerca e sostituisci…**, **Localizzazione…** ([5.7](#57-componenti-in-più-lingue)) e **Strumenti IA…** ([capitolo 16](#16-lavorare-con-un-agente-ia)). **File**: **Salva una copia…** (copia la cartella del progetto in una cartella nuova o vuota; il progetto aperto resta quello di prima, e alla fine si può aprire la copia), **Sposta…** (sposta la cartella e riapre il progetto dal posto nuovo, con i suoi backup) e **Chiudi progetto**. **Dati**: **Google Sheets…**, **Ricarica dal disco** (rilegge il progetto, perdendo le modifiche non salvate), **Controlla file dati…**, **Apri la cartella del progetto** (la apre nel Finder, in Esplora file o nel gestore dei file) e il file dei dati **in sola lettura** ([5.5](#55-modificare-il-file-in-excel)). **Sicurezza**: **Backup…** e **Cestino…**. **Scambio**: pacchetti e progetto in ZIP. Il menu **File** dell'app per computer ha le stesse voci nello stesso ordine. Copia e spostamento chiedono prima di salvare le modifiche, e ci sono solo nell'app per computer.

2. **Nome del componente con ▾.** Apre l'elenco degli altri componenti per passare da uno all'altro, con **Tutti i componenti** (torna alla casa dell'area) e **+ Nuovo componente**.
3. **Schede Carte e Template** del componente aperto: la seconda apre il suo template nell'editor. Accanto al nome ci sono il tipo, il formato in millimetri e il numero di carte.
4. **Stili e variabili.** Apre a sinistra il pannello con gli stili di testo, le icone e i testi del progetto ([capitolo 7](#7-variabili-e-stili)); si chiude con × o Esc.
5. **⋯ del componente**: rinomina, duplica, elimina e le altre voci del componente.
6. **Componenti del set**, in tabella o in griglia.
7. **Anteprima** del componente selezionato, fronte o retro. **Modifica template** apre il template del componente, cioè quello del set o quello scelto per il componente, già caricato nell'anteprima dell'editor (il menu **Dati** in alto a destra mostra il set e il numero del componente); **Ingrandisci** apre il componente grande con il modulo accanto.
8. **Campi del componente** selezionato, modificabili come le celle della tabella.

**Informazioni progetto…**, in cima al menu del progetto, raccoglie i dati del progetto:

- **Nome**, **Autore** e **Versione** del gioco. Accanto a ognuno c'è la variabile che lo scrive su componenti e documenti: `{project.name}`, `{project.author}` e `{project.version}`. Per esempio un piè di pagina `{project.name} v{project.version}` dice da quale stampa viene un componente del prototipo. **Nomi tradotti…** apre le lingue ([5.7](#57-componenti-in-più-lingue)).
- **Copertina**, l'immagine del progetto tra i progetti recenti: **Prima carta del primo set** (come di base), **Scegli un componente…**, che apre la stessa finestra dell'anatomia (set, ricerca, miniature e faccia), o **Scegli un'immagine…**, che apre le miniature delle immagini del progetto, da cui si aggiungono anche immagini dal computer o icone dalle librerie: per esempio la scatola o il logo. L'anteprima accanto mostra cosa uscirà; la miniatura si aggiorna al salvataggio.
- **Cartella**, nell'app per computer: il percorso, **Apri** per vederla nel Finder o in Esplora file e **Rinomina** per cambiarle nome. Il nome della cartella è indipendente da quello del progetto (gli spazi diventano `_`); **Usa il nome del progetto** lo propone. Come per **Sposta…**, prima si salvano le modifiche; il progetto si riapre dalla cartella nuova, con i suoi backup e il suo posto tra i recenti.

![Informazioni progetto, con una carta scelta come copertina](img/informazioni-progetto.png)

**Le cinque aree.** In alto, accanto al nome del progetto, ci sono cinque aree. **Panoramica** è la casa del progetto e la schermata su cui si apre: in alto il riquadro **Percorsi guidati**, chiuso finché non lo apri con **Mostra** (resta come lo lasci), poi una riga di piccole schede per **Componenti**, **Documenti** e **Playtest**: un clic su una scheda la apre, **Altro (N)** o il titolo della riga portano all'area. **Componenti** contiene set e template; **Documenti** i documenti e le note; **Playtest** i tavoli di gioco e le partite registrate; **Materiali** le scatole e le immagini promozionali che hai fatto, tenute con le loro scelte. Ogni area si apre sulla sua casa, a schede, e un clic sull'area, anche su quella già scelta, riporta alla casa. Aprire una voce da qualsiasi punto (dalla ricerca, da **Gestisci il progetto**, da un collegamento) porta nella sua area.

**Percorsi guidati.** Nel riquadro **Percorsi guidati** della Panoramica, aperto con **Mostra**, ci sono otto percorsi: piccoli lavori veri, fatti un passo alla volta nel tuo progetto. **Cosa cambia da una carta all'altra**, **Il primo componente**, **Un'immagine diversa per ogni carta**, **Icone nel testo**, **Stampare un PDF di prova**, **Esportare per Tabletop Simulator**, **Il regolamento con una carta dentro** e **Una partita di prova**. Si trovano anche con la ricerca. Una nuvoletta indica il tasto da usare e il percorso porta da solo nella schermata giusta; quando fai quello che chiede (aprire una finestra, confermarla, creare una carta) passa da solo al passo dopo. Niente è bloccato: puoi cliccare e scrivere ovunque, **Avanti** e **Indietro** scorrono i passi, **Lascia il percorso** lo chiude. Quello che crei resta nel progetto, come se l'avessi fatto da te.

La barra in alto si adatta alla larghezza della finestra. Sotto i 1400 punti la ricerca diventa un'icona con la lente. Sotto i 1080 le aree passano su una riga loro. Sotto i 700 le aree stanno in una barra in basso, con icona e nome, e annulla, ripristina, esporta, **Playtest** e **Aiuto** si raccolgono sotto **⋯**. Con uno schermo tattile i pulsanti sono più alti e la pressione lunga apre i menu del tasto destro.

**Le case delle aree.** Componenti, Documenti, Playtest e Materiali mostrano le loro voci a schede, con il pulsante per aprirle e **⋯** (lo stesso menu si apre con il tasto destro sulla scheda). Sull'intestazione di ogni sezione **Ordine scelto** / **Per nome** sceglie l'ordine e **Filtra** cerca per nome. Nell'angolo in alto a sinistra di ogni scheda un bollino dice il tipo del componente (carta, segnalino, tessera, plancia, dado, pedina; per i dadi la forma della faccia); quando nel progetto ci sono almeno due tipi, la fila **Tutti · Carte · Segnalini…** con il numero di componenti per tipo mostra un tipo solo, e Stella ricorda la scelta per ogni progetto. Un filtro non fa sparire nulla: le voci escluse restano in fondo, piccole, sotto **Fuori dal filtro (N)**; un clic le apre e **Togli il filtro** rimette tutto. Con l'ordine scelto le schede si riordinano trascinandole e l'ordine si salva nel progetto (per i componenti vale anche nelle esportazioni); **Per nome** cambia solo la vista. Sulle schede con l'ordine scelto il puntatore diventa una mano. Il cursore a destra dell'intestazione cambia la dimensione delle schede, sezione per sezione, e Stella la ricorda. In fondo alla casa dei Componenti, **Template non usati (N)** si apre a richiesta: sono i template che non usa nessuno, né un componente, né una singola carta, né un template derivato (per esempio le prove o un template appena importato); **Mostra tutti i template** li elenca tutti. **Immagini del progetto** apre le immagini in Gestisci il progetto.

**Il nome con ▾.** In un componente aperto, il nome in alto con ▾ elenca gli altri componenti: un clic passa a quello scelto, **Tutti i componenti** torna alla casa. Allo stesso modo, nel documento aperto, ▾ accanto al nome elenca gli altri documenti e le note.

**Stili e variabili.** Il pulsante **Stili e variabili**, accanto al nome del componente, nella casa dei Componenti e nei documenti, apre un pannello sopra il lato sinistro con due schede, **Stili** e **Icone e testi**; in cima a ogni scheda ci sono + per aggiungere e il tasto che apre la sua scheda in Gestisci il progetto. Le immagini del progetto stanno nella casa dei Componenti. Resta aperto mentre lavori; si chiude con × o Esc e ricorda la scheda. Soffermando il mouse su una voce compare un'anteprima: una frase con lo stile, l'icona o il colore di una variabile.

Il pulsante ⋯ accanto al nome del set o del template aperto apre un menu per rinominarlo, duplicarlo, eliminarlo e, per un template, crearne un derivato (**Deriva**). Lo stesso menu si apre dal ⋯ della sua scheda nella casa dei Componenti, o con il tasto destro sulla scheda.

Rinominando un set cambia nome anche il suo foglio nel file dei dati. Se il foglio è già nel file, Stella prima chiede, perché le formule di altri fogli che lo citano si romperebbero. Rinominando un template cambia nome il suo file, e il nome nuovo va nei set, nei derivati e nella colonna `template` dei componenti che lo usano. I file cambiano nome quando si salva.

**Eliminare e ripristinare.** Un template eliminato, al salvataggio, va nella cartella `deleted` del progetto. Anche il foglio di un set eliminato, al salvataggio, esce dal file dei dati e va in `deleted` come file a sé, così il suo nome torna libero. **Cestino…**, nel menu del progetto, elenca quello che c'è in `deleted` (template, set, note, documenti e immagini, dal più recente). **Ripristina** rimette un elemento nel progetto: un set prende il template scelto (Stella propone quello con più colonne in comune) e, se il foglio non ha `amount`, la colonna delle copie che Stella riconosce, con un avviso che dice quale (o che vale 1 copia per carta), un nome già usato riceve un numero. Template e set ripristinati escono dal cestino quando si salva; le immagini tornano subito al loro posto in `assets`.

**Portare template e set in un altro progetto.** **Esporta pacchetto…**, nel menu di un template o di un set (tasto destro o ⋯), salva un file ZIP con tutto quello che serve: il template (e il suo base, se è un derivato), per un set anche le carte, le immagini e i font che usano, le variabili e gli stili che richiamano. Il nome proposto finisce in `.stella-template.zip` o `.stella-set.zip`. Nell'altro progetto **Importa pacchetto…** nel menu del progetto (il nome in alto a sinistra), o lo ZIP trascinato in un punto qualsiasi della finestra, mostra cosa contiene il pacchetto (va bene ogni ZIP creato da Stella, anche rinominato). Se qualcosa c'è già con lo stesso nome ma è diverso, scegli cosa fare: tenere entrambi (il nuovo prende un numero, "Eroe 2"), sostituire quello del progetto o tenere quello del progetto. Le cose uguali non vengono chieste. Prima di importare Stella fa un backup; il risultato si salva come le altre modifiche.

**Mandare o spostare tutto il progetto.** **Esporta il progetto in ZIP…**, nel gruppo **Scambio** del menu del progetto, salva un solo file `.stella-project.zip` con tutto il progetto: template, file dei dati, immagini, font, documenti e note (non le cartelle `export/` e `deleted/`). Se ci sono modifiche non salvate, Stella le salva prima. Per aprirlo, **Importa progetto da ZIP…** (nel menu Progetto; nella schermata di avvio è **Importa…** › **Progetto Stella (ZIP)**), oppure lo ZIP trascinato sulla finestra, anche senza un progetto aperto: Stella mostra cosa contiene (set, template, file dei dati, immagini, font, documenti, note), chiede il nome e il posto della cartella in cui estrarlo (il nome proposto è quello del file ZIP), poi lo apre. Uno ZIP trascinato che non contiene `stella.json` è trattato come un pacchetto.

**Stili e variabili.** Accanto ai loro titoli c'è il numero delle voci: con più di sei voci la sezione parte chiusa, e Stella ricorda per ogni progetto se l'hai aperta o chiusa. Si dividono in gruppi con il campo **Gruppo** della loro finestra: le voci di un gruppo stanno sotto il suo titolo, che si chiude e si apre con un clic, dopo quelle senza gruppo. Una voce trascinata sul titolo di un gruppo entra nel gruppo; trascinata su un'altra voce prende il gruppo di quella voce (anche nessuno). Con più di 12 voci compare sopra l'elenco un campo per filtrarle per nome. Nella finestra di uno stile o di una variabile, **Dove si usa** elenca i template (con i livelli), i set (con i numeri dei componenti) e le altre variabili e stili che lo richiamano; un clic su un template o su un set lo apre.

**Note.** Nella sezione **Note** si tengono appunti sul progetto. Finché non ci sono documenti o note, le loro sezioni mostrano un pulsante **+ Documento** e **+ Nota**. Il + crea una nota, un clic la apre in un pannello accanto a qualsiasi schermata, dove si scrive come testo formattato e si rinomina dal titolo. La barra sopra il testo ha **B** (grassetto), _I_ (corsivo), **H1** (titolo), **H2** (sottotitolo), **•** (elenco puntato) e **1.** (elenco numerato); ⌘B / Ctrl+B e ⌘I / Ctrl+I funzionano come in un programma di scrittura. Invio a fine titolo torna al testo normale, Invio su una voce vuota chiude l'elenco. Il file della nota resta in Markdown: **‹/› Codice** lo mostra per scriverlo a mano, e le tabelle, che nel testo formattato si vedono ma non si cambiano, si modificano da lì.

Il pannello delle note si allarga trascinandone il bordo sinistro. Il pulsante accanto al titolo lo stacca in una finestra mobile, che si sposta trascinando la maniglia puntinata in alto e si ridimensiona dall'angolo in basso a destra; lo stesso pulsante lo riaggancia. Stella ricorda la larghezza e la posizione. Le note si salvano da sole mentre si scrive, come file `notes/<nome>.md` del progetto; il cestino le sposta in `deleted`. Un'IA che lavora sul progetto le legge con `stella notes`.

**Cronologia delle modifiche.** Il tasto con l'orologio, accanto ad annulla e ripristina, apre l'elenco delle modifiche del progetto, le più recenti in alto: per ognuna dice cosa è cambiato (per esempio «personaggio: nome (X, Y)» o «Personaggi: riga 3, forza»), in quale set, template o documento e a che ora. Sopra **Adesso** ci sono le modifiche annullate, barrate, che si possono ripristinare; sotto quelle fatte. Un clic su una voce annulla, o ripristina, tutte le modifiche fino a quella in un colpo solo e porta nella schermata della modifica. La cronologia vale finché il progetto resta aperto e si azzera quando lo si ricarica dal disco; tiene le ultime 100 modifiche.

Le modifiche restano in memoria finché non si salva. Il pulsante **Salva** diventa **Salvato** quando non c'è nulla da scrivere (sul telefono compare solo quando c'è da salvare).

**Comandi che si aprono a richiesta.** Alcuni gruppi di comandi meno usati stanno chiusi in un tasto: **Guide** nella barra in basso dell'editor del template (abbondanza, area sicura, griglia, aggancio), **›** accanto agli strumenti dell'editor (Griglia, Valore e Snap), **Altre voci** in fondo al menu del progetto, **Template non usati** nella casa dei Componenti, **Regole e bot…** in Prepara il tavolo. Un clic li apre, e restano aperti, anche alle aperture successive di Stella, finché non li richiudi con lo stesso tasto. Ciò che il progetto usa già resta in vista anche a tasto chiuso (per esempio Griglia, se il template ha già una griglia), e **Cerca una funzione** trova tutto. Chi ha installato Stella prima della versione 1.18 li trova aperti, come prima.

**Cerca una funzione**, nella barra in alto (⌘K / Ctrl+K), trova una funzione scrivendo che cosa vuoi fare: «aggiungere immagine», «nuovo template», «stampare». Nell'elenco compaiono le funzioni dell'app (icona con il fulmine), i capitoli di questa guida (icona con il libro) e i video tutorial (icona rossa con il play); le frecce scelgono, Invio apre, Esc chiude. Un capitolo della guida si apre nella finestra **Aiuto**, nella guida completa. La ricerca non bada a maiuscole e accenti e tollera plurali e piccoli refusi. Una funzione che in quel momento non si può usare resta in elenco in grigio e dice quando torna disponibile (per esempio «Disponibile dopo una prima esportazione»); dove serve, Invio apre la finestra da cui partire.

Nell'app per computer gli stessi comandi stanno anche nel menu dell'app (sul Mac nella barra in cima allo schermo, su Windows e Linux con il tasto Alt): **File** (apri, salva, esporta, backup, cestino, Google Sheets, ricarica, chiudi), **Modifica**, **Vista** (le cinque aree, dimensione dell'interfaccia con ⌘+, ⌘− e ⌘0 / Ctrl+, Ctrl− e Ctrl+0, schermo intero) e **Aiuto**.

### 3.1 Gestire il progetto

**Gestisci il progetto**, il pulsante della Panoramica (anche nel menu del progetto), apre una finestra grande con una scheda per ogni tipo di elemento: **Set**, **Template**, **Stili**, **Variabili**, **Immagini**, **Documenti** e **Note**, più **Playtest** quando il progetto ne ha (per aprirli, rinominarli o eliminarli). La finestra serve quando gli elementi sono tanti e si vuole vedere dove sono usati.

Ogni scheda ha un elenco con ricerca e filtri. Un clic seleziona una voce e mostra a destra i dettagli e le azioni; ⌘/Ctrl+clic e ⇧+clic ne selezionano più di una, ⌘A / Ctrl+A tutte. Il doppio clic apre la voce, il tasto destro mostra il menu con le stesse azioni.

- **Variabili**: tipo, valore, gruppo e dove è usata ogni variabile (template, componenti dei set, documenti, note, altre variabili e stili). I filtri dividono per tipo e mostrano quelle **Non usate**. **Modifica…** apre la finestra della variabile, **Duplica** ne fa una copia, **Elimina** (anche su più variabili, o con Canc / ⌫) avvisa prima se qualcuna è ancora usata; ⌘Z / Ctrl+Z annulla.
- **Stili**: una frase di prova con lo stile, la definizione e dove è usato. Gli stili predefiniti non si eliminano; se il progetto ne ha una versione propria, **Torna allo stile predefinito** la toglie.
- **Template**: miniatura, tipo, misure, template da cui deriva e set che lo usano, con le variabili, gli stili e le immagini che richiama. **Apri nell'editor** e i comandi del menu del template (rinomina, duplica, deriva, esporta pacchetto, elimina). **Elimina** funziona anche su più template insieme, o con Canc / ⌫, con una sola conferma: quelli usati da un set restano e la conferma dice quali. Se da quelli scelti derivano altri template, una sola domanda chiede se eliminarli insieme o renderli indipendenti; quelli resi indipendenti si salvano subito.
- **Set**: miniatura della prima carta, template, righe e componenti; a destra le prime carte e cosa usano. **Apri la griglia** e i comandi del menu del set.
- **Immagini**: la stessa vista descritta in [8.1](#81-immagini-del-progetto).
- **Documenti** e **Note**: nome e inizio del testo; si aprono con un doppio clic.

I nomi in azzurro sono collegamenti: un clic porta all'elemento nella sua scheda. Per esempio, da un template si va a uno dei set che lo usano, da lì a una variabile usata dalle sue carte, e poi alle altre carte che la usano. Nelle schede con le anteprime (set, template, stili, variabili e immagini) lo sfondo si sceglie tra **Nessuno sfondo**, **Chiaro** e **Scuro**, come nella scelta delle immagini.

Gli usi contano anche quelli indiretti. Una variabile è usata anche quando ci arriva da un campo o da una formula: se il livello valore `campo` vale `{alfa}` su alcune carte e un colore richiama `{campo}`, `alfa` risulta usata su quelle carte; lo stesso per un nome tra virgolette in una formula, come `=IF({forza}>2;"alfa";"beta")`. Gli stili `heading1`, `heading2` e `note` sono usati dove si scrivono paragrafi con `#`, `##` e `>`, nei testi dei componenti, nelle variabili di testo e nelle note. Da `heading1` a `heading6`, se li definisci nel progetto, sono usati anche dai titoli dei documenti. La rinomina di una variabile non cambia i nomi scritti tra virgolette nelle formule: vanno corretti a mano.

## 4. Disegnare un template

### 4.1 Creare un template

Il + accanto a **Template** apre la finestra del nuovo template. In cima, **Cosa stai creando?** sceglie il tipo di componente: **Carta**, **Segnalino**, **Tessera**, **Plancia**, **Faccia di dado** o **Pedina**. Il tipo propone i formati adatti (per un segnalino i tondi da 20, 25 e 38 mm, per una tessera quadrati ed esagoni, per una plancia 30 cm, A3 e A4) e cambia le parole dell'app: nel set il pulsante diventa **+ Segnalino** o **+ Faccia**, e i conteggi dicono «6 facce». Poi si scrivono il nome, il formato e le misure; il lucchetto tra larghezza e altezza mantiene le proporzioni.

**Facce di dado.** Per un dado ogni riga del set è una faccia. Con **Faccia di dado** compare la scelta del dado: **d2** (una moneta, testa e croce), **d3** (un cubo con ogni faccia in due copie), **d4**, **d6**, **d8**, **d10**, **d12** e **d20**. Il template prende la forma della faccia: triangolo per d4, d8 e d20, aquilone per il d10, pentagono regolare per il d12, cerchio per la moneta e quadrato per d3 e d6. Triangoli e pentagoni hanno proporzioni fisse, quindi si sceglie solo la larghezza e l'altezza segue; l'aquilone del d10 può essere alto da una a due volte la larghezza (di base 1,25). Una faccia di dado ha solo il fronte: l'editor non mostra il retro e le esportazioni non lo stampano. Il template nasce con un livello `value` al centro, e un set nuovo con una riga per faccia, valori da 1 al numero di facce.

**Disposizione di partenza**, in fondo alla finestra, sceglie da cosa parte il template. Di base è **Vuoto**: solo lo sfondo. Le altre scelte mettono già al loro posto alcuni livelli da modificare, con una miniatura che mostra come saranno. Per una carta: **Titolo, immagine, testo**, **Titolo e testo** o **Immagine intera** (l'immagine fino al bordo di taglio e il titolo in basso). Per un segnalino **Icona** o **Numero** al centro, per una tessera e una plancia **Titolo e immagine**, per una pedina **Figura**. I livelli si chiamano `title`, `art`, `text` (o `number`) e leggono le colonne con lo stesso nome; il testo di prova («Titolo», «Testo delle regole») è il valore del template, che si vede finché la cella del componente è vuota. Le facce di dado non hanno questa scelta: nascono già con il numero.

**Template pronti.** In cima alla finestra, **Template pronti** mostra sedici template già finiti, ognuno in uno stile diverso: carta francese, carta a colori, personaggio (anche olografico), azione da deck-building (anche spaziale), carta collezionabile, missione, evento, segnalino risorsa (smaltato o piatto), segnalino numerico, tessera esagonale, plancia del giocatore, tabellone a percorso e dado a icone. Ognuno ha l'anteprima del fronte e del retro e, scelto, due righe su cosa mostra. **Aggiungi** (o un doppio clic) mette nel progetto il template con le sue varianti, le variabili (in un gruppo con il nome del template), le immagini e i font che usa, un set con alcune carte d'esempio e una nota che spiega come è fatto: cosa chiede la scheda, come funzionano le formule, cosa cambiare per adattarlo, con i rimandi alla guida e ai video. La nota si apre subito. La stessa scheda c'è in **+ Nuovo componente** nella Panoramica. I template e le note sono in italiano con l'interfaccia in italiano, in inglese con le altre lingue. Un template pronto entra come un pacchetto (vedi [Portare template e set in un altro progetto](#3-la-finestra-del-progetto)): se nel progetto c'è già qualcosa con lo stesso nome e un contenuto diverso, Stella chiede cosa fare. Le immagini sono di pubblico dominio o di game-icons.net (CC BY 3.0, autori in `assets/sources.json`), i font hanno la licenza OFL.

Un segnalino nuovo ha il retro uguale al fronte: **Retro** nelle proprietà del template mostra un lucchetto chiuso, e il retro usa gli stessi livelli del fronte, anche in stampa. Aprendo il lucchetto il retro si disegna a parte, per i segnalini con due facce diverse.

Il tipo si cambia anche dopo, con **Componente** nelle proprietà del template, e il dado con **Dado**, che rifà la forma e l'altezza.

Il d4 è diverso dagli altri: ogni faccia mostra tre vertici, e il risultato è quello in alto. Il template del d4 è lo spicchio del vertice in alto, l'aquilone che va dal vertice ai punti medi dei due lati e al centro del triangolo, segnato da un contorno tratteggiato. Si disegna come si vuole, con numeri, immagini e colori; larghezza e altezza restano quelle della faccia intera. Per ogni faccia Stella mette tre spicchi: il suo in alto e gli altri due girati di 120°, con i dati delle righe che condividono quei vertici, così a dado chiuso i vertici combaciano. Ogni spicchio legge tutte le colonne della sua riga, e ciò che esce dallo spicchio viene tagliato. Nell'editor gli spicchi in basso sono più chiari; le proprietà del template lo spiegano con un disegno.

Nell'esportazione per Tabletop Simulator ogni set parte dall'oggetto del suo tipo: segnalini, pedine, tessere, plance o dadi.

Una **pedina** è una figura che sta in piedi, per esempio un personaggio disegnato su fondo trasparente. Il template nasce senza sfondo e senza abbondanza, e nell'editor sotto la figura si vede una scacchiera. Il retro non si disegna: è il fronte specchiato, e Stella lo ricava da solo. Così nel PDF ci sono le due facce da ritagliare e incollare, e combaciano sempre. Si stampano con i normali segni di taglio rettangolari attorno al riquadro, e la sagoma si ritaglia a mano. In Tabletop Simulator la pedina diventa un segnalino in piedi, con lo spessore scelto (10 mm se non lo si cambia, perché la base deve tenerla dritta), ritagliato sulla parte non trasparente del fronte.

![La finestra del nuovo template](img/nuovo-template.png)

### 4.2 L'editor

![L'editor dei template, con le parti numerate](img/editor.png)

1. **Strumenti** per aggiungere un livello, ognuno con il suo nome: **Testo** (T), **Immagine**, **Forme** (un menu con rettangolo (R), ellisse (E), poligono, stella e linea), **Griglia**, **Valore** e **Snap** (lo snap point di Tabletop Simulator, P); questi tre stanno dietro il tasto **›** finché il template non li usa. **Immagine** apre subito la scelta dell'immagine; **Per ora nessuna immagine** crea il livello vuoto, per esempio quando l'immagine viene da una colonna. Un'immagine trascinata dal computer sulla tela diventa un livello immagine e si copia nella cartella delle immagini nuove (di base `assets/images`, vedi [8.1](#81-immagini-del-progetto)). **Fronte** e **Retro** passano da un lato all'altro del componente. Annulla e ripristina sono quelli della barra in alto, comuni a tutto il progetto.
2. **Livelli**, dall'alto in basso come si sovrappongono sul componente. Accanto a ogni livello c'è la fonte del valore (colonna del foglio o _fx_ per una formula), il lucchetto e l'occhio per nasconderlo. In fondo all'elenco le frecce ↑ e ↓ spostano il livello selezionato, e **Raggruppa**, **Separa**, **Duplica** ed **Elimina** fanno quel che dicono; quando il pannello è stretto restano solo le icone.
3. **Tela** con il componente. Il tratteggio rosso è il bordo di taglio, l'area esterna è l'abbondanza, il tratteggio azzurro l'area sicura.
4. **Proprietà** del livello selezionato, o del template se non è selezionato nulla. In una finestra stretta i pannelli dei livelli e delle proprietà si restringono da soli per lasciare spazio alla tela, e tornano alla loro larghezza quando la finestra si allarga; se trascini il loro bordo, vale la larghezza che scegli.
5. **Barra della tela**: mostra o nasconde abbondanza, area sicura, **Contorni** (il riquadro di ogni livello, grigio e tratteggiato, utile per vedere lo spazio di un testo vuoto; si vede solo nell'editor) e griglia, sceglie a cosa agganciarsi (griglia, oggetti) e regola lo zoom. Su un tablet si ingrandisce pizzicando con due dita, un dito sul vuoto sposta la vista e le maniglie dei livelli sono più grandi.
6. **Dati**: disegna la tela con i valori di un componente di un set, invece dei valori del template. **Apri set**, accanto, apre il set che usa il template per vedere la modifica su tutti i componenti; se il template è usato da più set, chiede quale. Il set scelto in **Dati** si apre sul componente mostrato. Stella ricorda la scelta di **Dati** per ogni template: riaprendolo si rivede lo stesso componente, o nessun dato se avevi scelto **nessuno**.

**La griglia della tela.** Il passo della griglia ha due campi, in orizzontale e in verticale: ciascuno è una misura (mm, o l'unità scelta nelle impostazioni) oppure, scegliendo **parti** nel menu accanto, il numero di colonne o di righe in cui dividere il componente. Per esempio 5 parti × 10 parti divide una carta in 5 colonne e 10 righe uguali. Quando la griglia è molto fitta si disegna una linea ogni tanto.

L'aggancio alla griglia funziona come quello agli oggetti: quando un lato o il centro di ciò che si sposta arriva vicino a una linea della griglia vi si aggancia, e il centro si aggancia anche al centro dei riquadri; lontano dalle linee l'oggetto si muove libero, a mezzo millimetro. La linea agganciata si illumina, e l'aggancio usa solo le linee che si vedono. Così una griglia della tela divide il componente in sezioni e centra gli oggetti in ciascuna.

Sulla tela i livelli si spostano trascinandoli, si ridimensionano con le maniglie e si ruotano con la maniglia rotonda in alto (Maiuscolo per scatti di 15°). Tenendo premuto Maiuscolo mentre si sposta, il livello si muove solo in orizzontale, in verticale o a 45°, secondo la direzione più vicina; vale anche se Maiuscolo è premuto prima di iniziare a trascinare un livello già selezionato. Maiuscolo + clic senza trascinare aggiunge un livello alla selezione o lo toglie.

Ridimensionando, Maiuscolo inverte il blocco delle proporzioni (le mantiene se sono libere, le libera se sono bloccate) e ⌘ / Ctrl ridimensiona dal centro; i due si possono combinare. Durante il trascinamento i bordi si agganciano alla griglia, agli altri livelli e alle guide; tenendo premuto Alt si trascina liberamente.

Alt+clic seleziona il livello che sta sotto quello selezionato, nello stesso punto: serve quando un livello più grande ne copre altri. Un livello già selezionato, anche scelto così o nell'elenco dei livelli, si trascina pure dove un altro lo copre; un clic senza trascinare seleziona invece quello in cima. Le frecce della tastiera spostano il livello di 0,5 mm, con Maiuscolo di 5 mm.

Nell'elenco dei livelli si trascina un livello per cambiarne l'ordine, o sul centro di un gruppo per metterlo dentro. Con Maiuscolo o ⌘ / Ctrl si selezionano più livelli; ⌘G / Ctrl+G li raggruppa. Con più livelli selezionati il pannello delle proprietà si apre sulla scheda **Livello**, che li tratta come un gruppo: X, Y, larghezza e altezza sono quelle del riquadro che li contiene tutti, e cambiandole i livelli si spostano o si ridimensionano insieme, in proporzione; la rotazione li gira intorno al centro della selezione e **Rifletti** li specchia intorno allo stesso centro. Gli effetti (opacità, ombre…) valgono invece per ogni livello per conto suo: per un effetto sull'insieme si raggruppano i livelli. Se sono tutti dello stesso tipo c'è anche la scheda del tipo, per esempio colore e dimensione del testo: una modifica vale per tutti, e i campi mostrano i valori del primo livello selezionato.

I livelli selezionati si copiano con ⌘C / Ctrl+C (⌘X / Ctrl+X per tagliarli) e si incollano con ⌘V / Ctrl+V in un altro template, anche di un altro progetto, o nello stesso. Arrivano con tutte le proprietà, sopra al livello selezionato. Se il template ha già un livello con lo stesso nome, quello incollato prende un nome nuovo (per esempio `nome_2`) e legge la colonna con il nome nuovo, anche se l'originale ne indicava un'altra: si copia un livello per riusarne l'aspetto con altri dati. Lo stesso vale per ⌘D / Ctrl+D, che duplica i livelli selezionati. Per leggere la stessa colonna dell'originale si scrive il suo nome nel campo della colonna, o si usa una formula. Nello stesso template la copia è spostata di 2 mm per non coprire l'originale.

### 4.3 Le proprietà del template

Senza livelli selezionati, il pannello mostra le proprietà del template: il tipo di componente, misure, abbondanza (di base 3 mm), margine dell'area sicura, forma del componente (rettangolo con angoli arrotondati, cerchio o ellisse, esagono, sagoma presa da un'immagine), orientamento della forma, guide manuali e **Nome dei componenti**, il campo che compare sotto ogni componente nella griglia (di base le lettere A, B, C… Z, AA, AB…, che non si confondono con il numero di copie).

**Orientamento della forma** gira o specchia solo il contorno, non il contenuto: ⟲ e ⟳ fanno un quarto di giro e scambiano larghezza e altezza (un esagono con un lato in alto diventa con la punta in alto), **180°** capovolge la forma (uno scudo preso da un'immagine diventa a punta in su), ⇆ e ⇅ la specchiano. Con il quarto di giro i livelli si sistemano come quando si cambiano le misure.

L'esagono è sempre regolare, il più grande che sta nel componente: per riempirla il lato corto deve essere il lato lungo × 0,866, e il pulsante **Adatta il componente all'esagono** cambia così il lato corto. Nelle forme poligono e stella, **Rendi regolare** porta il riquadro a un quadrato attorno allo stesso centro, così lati e angoli sono tutti uguali. **Blocca le guide**, sotto le guide manuali, impedisce di trascinarle sulla tela, così non si spostano per sbaglio; le misure si cambiano ancora nel pannello.

Quando si cambiano le misure di un template che ha già dei livelli, l'app chiede se scalare i livelli in proporzione o lasciarli dove sono. Nel secondo caso ogni livello segue i suoi **vincoli**: due menu nel pannello **Trasforma e vincoli** della scheda **Livello**, uno per l'orizzontale e uno per il verticale, che dicono a che cosa il livello resta attaccato quando il componente cambia misura.

| vincolo                                                | cosa fa quando il componente cambia misura                                                                                |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| **Resta a sinistra** / **Resta in alto**               | tiene la distanza dal bordo sinistro o da quello superiore                                                                |
| **Segue il lato destro** / **Segue il lato inferiore** | tiene la distanza dal bordo destro o da quello inferiore: un piè di pagina resta in fondo anche su un componente più alto |
| **Resta al centro**                                    | tiene la distanza dal centro del componente                                                                               |
| **Si allunga con il componente**                       | tiene la distanza da entrambi i bordi, quindi si allarga o si restringe: uno sfondo o una banda a tutta larghezza         |
| **Scala**                                              | posizione e misura cambiano in proporzione al componente                                                                  |

I vincoli servono quando lo stesso disegno deve stare su due formati, per esempio una carta poker e una tarocchi, o quando si cambia formato dopo aver disegnato: si impostano una volta e il cambio di misura sistema i livelli da solo.

### 4.4 Le proprietà dei livelli

Il pannello delle proprietà ha due schede. La prima, **Livello**, contiene le voci che hanno tutti i livelli; la seconda porta il nome del tipo di livello (**Testo**, **Immagine**, **Forma**, **Griglia**, **Gruppo**…) e contiene le voci proprie di quel tipo. Scegliendo un livello si apre la scheda del tipo; poi l'app ricorda, per ogni tipo, l'ultima scheda usata. Un livello valore ha solo la sua scheda.

La scheda del tipo segue l'ordine in cui si lavora: da dove prende il valore (campo, elenco, fisso o formula) e il valore, cioè il testo da scrivere, l'immagine o il riempimento. Con **Campo** il valore si chiama **di base**: è quello che usa una carta con il campo vuoto. Con **Formula** il valore non c'è, perché lo calcola la formula. Sotto ci sono le **essenziali**, le poche voci che si cambiano quasi sempre (per un testo font, dimensione, colore e contorno; per un'immagine ritaglio e cosa fare se manca; per una forma il tipo di forma e il contorno), poi i pannelli: per un testo **Allineamento**, **Paragrafo**, **Adattamento e margini**, **Carattere** e **Funzioni avanzate**; per un'immagine **Inquadratura**, **Colori** e **Bordi e angoli**; per una forma **Angoli, lati e punti**. Nel testo l'allineamento è una griglia di nove tasti, che sceglie insieme quello orizzontale (la colonna) e quello verticale (la riga); **Giustificato** allinea le righe ai due lati e tiene la riga scelta. Il tasto **⋯** accanto alla dimensione apre **Adattamento e margini**, con la dimensione minima e massima.

La scheda **Livello** comincia con il nome, che è anche il nome del campo dei componenti, i pulsanti di allineamento, posizione e dimensioni, **Visibile** e **Bloccato**. Sotto ci sono i pannelli **Trasforma e vincoli** (rotazione, riflessioni, ancoraggio, vincoli e testo che gira intorno), **Effetti** (opacità, fusione, dissolvenza, ombre e rilievo) e **Tabletop Simulator** (lo snap point del livello).

I pannelli sono chiusi e si aprono dal titolo, uno alla volta, quando servono; scegliendo un altro livello si richiudono. Il numero accanto al titolo dice quante voci contiene. Passando con il mouse su una voce di un pannello compare **↑**, che la porta fra le essenziali in cima alla sua scheda; **×** accanto a un'essenziale la rimanda nel suo pannello, e **Torna a quelle di base** rimette la scelta iniziale. Le essenziali si ricordano per ogni tipo di livello e valgono per tutti i progetti.

In cima al pannello c'è un campo di ricerca (⌘F / Ctrl+F nell'editor). La ricerca guarda in tutte e due le schede: scrivendo parte del nome di una voce restano solo le voci che la contengono, con il titolo del loro pannello e della loro scheda; per esempio «rot» mostra **Rotazione** in **Trasforma e vincoli**, nella scheda **Livello**. Se il testo è nel titolo di un pannello, il pannello si mostra intero: «effe» mostra tutto **Effetti**. I pannelli che contengono voci trovate si aprono; Esc cancella la ricerca e li richiude.

Nei campi numerici si può trascinare l'etichetta a destra o a sinistra per cambiare il valore come con un cursore (Maiuscolo per passi più grandi, Alt per passi più fini); rotazione e opacità hanno anche un cursore accanto alla casella. Un campo numerico accetta anche un conto semplice: scrivi `60*3` oppure `210/2 - 5` (le quattro operazioni e le parentesi, virgola o punto per i decimali) ed esci dal campo o premi Invio, e al suo posto resta il risultato. Vale nei campi dell'editor dei template e nelle finestre con le misure, come quella della scatola.

<table>
<tr>
<td width="25%"><img src="img/proprieta-testo.png" alt="Proprietà di un livello di testo"></td>
<td width="25%"><img src="img/proprieta-livello.png" alt="La scheda Livello di un testo"></td>
<td width="25%"><img src="img/proprieta-immagine.png" alt="Proprietà di un livello immagine"></td>
<td width="25%"><img src="img/proprieta-forma.png" alt="Proprietà di una forma"></td>
</tr>
<tr>
<td>Testo</td>
<td>Livello</td>
<td>Immagine</td>
<td>Forma</td>
</tr>
</table>

In cima a ogni livello ci sono il **nome**, che è anche il nome del campo dei componenti (la colonna del foglio), e **Prende il valore da**, con il tasto **fx** dell'assistente formule accanto al titolo e sotto quattro scelte su tutta la larghezza del pannello:

- **Campo**: un campo dei componenti, cioè una colonna del foglio, di base quello con lo stesso nome del livello. Un campo vuoto lascia il valore scritto nel template.
- **Elenco** (testi, immagini, forme e livelli valore): come Campo, ma ogni componente sceglie una delle **Voci** scritte nel template, e nel set non si scrive altro. Per un'immagine le voci sono immagini del progetto (**Aggiungi immagine…**, o **Da una cartella…** per prenderle tutte), per una forma sono colori, per testi e valori sono testi. Le voci si riordinano trascinandole o con le frecce ↑ e ↓, e ✕ ne toglie una. Il pallino accanto a una voce la rende il valore di base, quello delle celle vuote: nel modulo del componente porta la scritta «di base», e sceglierla lascia la cella vuota. Nel modulo del componente le immagini e i colori si scelgono con un clic sulle miniature, i testi da una tendina; con più di 8 voci il campo mostra solo la scelta attuale e un clic apre un menu con le miniature e la ricerca; nella tabella la cella apre una tendina. Una voce scritta nel foglio che non è nell'elenco (per esempio da Excel) si disegna lo stesso, ma è segnalata come problema del componente. Le immagini delle voci appartengono al template: vanno nel suo pacchetto anche se nessun componente le usa. Esempio: una cornice con le voci `oro`, `argento` e `rame` e una banda con i colori `#2F5DA8`, `rosso` e `#3E8E41` si scelgono separatamente su ogni carta, senza un template per ogni combinazione.

  **Aggiungi immagine…** propone anche le variabili immagine, che diventano voci tra graffe come `{cuore}`, e permette di sceglierne più d'una: ogni clic seleziona o deseleziona, **Seleziona tutte quelle mostrate** prende tutte quelle della cartella o della ricerca, e **Aggiungi** le mette in fondo all'elenco. Per testi e valori **+ Variabile…** aggiunge una variabile del progetto come voce, scritta `{nome}`. **+ Vuoto** aggiunge la voce **Vuoto**, che lascia il livello vuoto anche quando il template ha un valore (nel foglio è una cella con uno spazio; la cella davvero vuota resta il valore di base). Nel generatore (sezione 10) la voce Vuoto si scrive `""`.

- **Fisso**: lo stesso valore su tutti i componenti.
- **Formula**: il valore si calcola dagli altri campi del componente ([capitolo 9](#9-formule-e-campi-calcolati)).

Le proprietà principali per tipo di livello:

- **Testo**: contenuto, stile, font, peso, dimensione, colore (anche sfumato), allineamento orizzontale e verticale, interlinea, adattamento (riduci per stare nel riquadro, taglia al bordo, lascia uscire), spaziature, rientro, margini interni, maiuscole, sottolineato, barrato, a capo automatico, righe bilanciate e contorno delle lettere (anche sfumato).

  **Righe bilanciate** fa sì che, quando il testo va a capo, le righe abbiano più o meno la stessa lunghezza, invece di riempire la prima e lasciare il resto sotto. Con un riquadro largo tre icone, tre icone stanno su una riga, quattro vanno su due righe da due, cinque su tre sopra e due sotto. Vale anche per le parole: un titolo su due righe viene più equilibrato. Il bilanciamento arriva fino a sei righe. È attivo nei testi nuovi; in quelli creati prima di questa versione si accende nel pannello **Allineamento**.

  **Curva** mette il testo su un arco largo come il riquadro, come la scritta di un cartiglio o di un medaglione: 100 è mezzo cerchio a ponte, −100 mezzo cerchio a coppa, 0 il testo dritto. Il testo curvo sta su una riga sola e prende font, peso, colore, spaziatura, allineamento e contorno del livello. Valgono anche le icone e gli stili scritti dentro il testo: ogni lettera e ogni icona segue l'arco, girata come l'arco in quel punto, e grassetti, corsivi, colori e stili del progetto restano come sono. Con «Riduci per stare nel riquadro» o «Ingrandisci o riduci per riempire il riquadro» il corpo cambia finché la scritta sta sull'arco. Come le altre proprietà, la curva può venire da una colonna (`nome.curve`) o da una formula.

  **Caratteristiche OpenType** accende i glifi in più che molti caratteri hanno, scritti con il loro codice di quattro lettere separati da spazi: `lnum` cifre tutte alte uguali (utile con i caratteri che hanno le cifre in stile antico, che scendono sotto la riga), `tnum` cifre tutte larghe uguali, per le colonne di numeri, `onum` cifre in stile antico, `smcp` maiuscoletto, `swsh` lettere ornate, `-liga` toglie le legature. Un carattere che non ha quella caratteristica resta com'è; solo il maiuscoletto (`smcp`) viene simulato con maiuscole rimpicciolite. Per mettere in maiuscoletto tutto il livello basta anche **Maiuscole › Maiuscoletto**, che funziona con qualunque carattere. Dentro il testo vale solo per una parte con l'attributo `features`, per esempio `[1904]{features=lnum}` (più caratteristiche separate da virgole).

- **Immagine**: nome del file o della variabile, adattamento (riempi ritagliando, riempi lasciando uscire la parte fuori dal riquadro, adatta dentro, allunga, dimensione originale, ripeti), allineamento, zoom, rotazione dell'immagine dentro il riquadro, spostamento, colorazione e ritaglio.

  **Ritaglia…** mostra l'immagine intera con un rettangolo da spostare e ridimensionare: il livello usa solo quella parte, senza modificare il file. Il rettangolo può tenere le proporzioni del riquadro del livello; × toglie il ritaglio. Se il nome dell'immagine viene da una colonna, il ritaglio si prova sull'immagine del componente mostrato e vale per tutti i componenti.

  **Cornice a 9 sezioni** usa l'immagine come una cornice: gli angoli restano com'erano, i lati si allungano in una sola direzione e il centro in tutte e due. Così una cornice disegnata una volta va bene per riquadri di ogni misura, senza che gli angoli si deformino. **Bordi immagine** dice quanta parte dell'immagine è angolo e lato, in percentuale della sua misura; **Spessore** quanto sono spessi nel livello, in mm. Si scrive un valore per tutti i lati, oppure quattro (alto, destra, basso, sinistra). Con la cornice adattamento, zoom e rotazione dell'immagine non contano; ritaglio, colorazione e regolazioni sì. In una cella si scrive `bordi / spessore`, per esempio `30 / 6`. **Guide…**, accanto ai bordi, apre l'immagine con quattro linee rosse da trascinare intorno agli angoli, con due prove della cornice allungata, più alta e più larga, per vedere subito se gli angoli restano interi.

  **Adatta al testo** (pannello omonimo, per immagini e forme) fa seguire al riquadro l'altezza di un testo: un riquadro delle regole che si allunga quando il testo è lungo e si accorcia quando è di una riga, lasciando più spazio all'illustrazione. Si sceglie il livello di testo, che deve stare nello stesso gruppo; il testo prende il riquadro meno lo **Spazio intorno al testo** (alto, destra, basso, sinistra, in mm), proposto da come stanno ora i due livelli, e la sua posizione e misura salvate non contano più. **Cresce** dice quale lato resta fermo: **Verso l'alto** il lato basso, **Verso il basso** quello alto, **Da entrambi i lati** il centro. **Altezza minima** di base è lo spessore alto e basso della cornice a 9 sezioni, così gli angoli non si schiacciano; **Altezza massima** (0 = nessun limite) ferma il riquadro, e oltre il testo si adatta come nel suo riquadro, per esempio riducendosi con **Riduci per stare nel riquadro**. Nell'editor le maniglie restano sul riquadro salvato, che segna il lato fermo e la larghezza; un tratteggio mostra dove il riquadro è disegnato per il componente scelto in **Dati**.

  In **Inquadratura** ci sono adattamento, posizione, zoom, rotazione e spostamento dell'immagine nel riquadro, in **Colori** tinta e regolazioni (scala di grigi, luminosità, contrasto, saturazione), in **Bordi e angoli** raggio, contorno, cornice a 9 sezioni e **Adatta al testo**; le riflessioni sono nella scheda **Livello**. Il contorno segue la sagoma di ciò che si vede: attorno al disegno di una PNG o SVG con trasparenza, attorno all'immagine intera (un riquadro) se non ha trasparenza, come una foto JPG.

  **Un componente al posto dell'immagine.** Un livello immagine può mostrare un componente del progetto (una carta, un segnalino, una plancia) invece di un file: il pulsante con le carte accanto al nome dell'immagine, **Componente…** nella finestra di scelta delle immagini (anche quando aggiungi un livello con **Immagine**) o lo strumento **Componente** nella barra dell'editor apre la scelta del set, del componente e del lato. Nel livello si scrive `card:Set/3` per il componente della riga 3 o `card:Set/colonna=valore`, con `?side=back` per il retro, come nei documenti. Il componente è quello vero, con i dati della sua riga: se cambia la carta, cambia anche dove è mostrata, senza esportare immagini. Si adatta al riquadro come un'immagine (**Adatta dentro**, **Riempi (ritaglia)**, **Deforma**) e segue l'allineamento; ombre, opacità e rotazione del livello valgono anche per lui. Il riferimento può venire da una colonna: nel modulo del componente, accanto a un campo così, c'è lo stesso pulsante. Un componente che ne mostra un altro si disegna fino a tre livelli di profondità; uno che contiene se stesso è segnalato come problema, come un riferimento a un componente che non c'è.

- **Forma**: tipo, riempimento (nessuno, colore o sfumatura lineare o radiale), contorno (a tinta unita o sfumato come il riempimento; sotto, quando il contorno c'è, **Tipo di linea** continua, tratteggiata o a punti e **Tondo**, che arrotonda estremità e angoli, come nelle icone disegnate a tratto) e raggio degli angoli. Poligoni e stelle hanno il numero di lati o punte; la linea va da un punto A a un punto B, e la maniglia tonda al suo centro la curva (**Curva**, in mm; riportata sulla retta torna dritta); la forma "tracciato o sagoma da immagine" prende la sagoma di una PNG con trasparenza o di una SVG. Anche una forma può seguire l'altezza di un testo, con **Adatta al testo** come le immagini.

  **Modifica punti** (o un doppio clic sulla forma) mostra sulla tela i singoli punti del contorno: trascina un quadrato per spostare un punto, un cerchio per cambiare una curva; un doppio clic sul contorno aggiunge un punto, un clic su un punto e Canc lo toglie, Esc finisce. Un rettangolo, un'ellisse, un poligono o una stella diventano un tracciato la prima volta che sposti un punto. Con un punto scelto, **Posizione del punto** mostra la sua **X** e la sua **Y** in mm, misurate come X e Y del livello: scrivendo un numero il punto va esattamente lì. Sempre con un punto scelto, **Angolo di questo punto** lo arrotonda (solo un punto tra due lati dritti); **Raggio angoli** arrotonda tutti gli angoli di un tracciato, anche nelle parti curve.

**Colori e sfumature.** Nei campi colore del riempimento, del testo e del contorno un clic sul campione apre una finestrella con due schede: **Colore**, con il selettore dei colori, e **Sfumatura**, con tipo (lineare o radiale), angolo e i colori con la loro posizione (**+ Colore** ne aggiunge uno). I colori di una sfumatura si riordinano trascinandoli per la maniglia ⠿: le posizioni in % restano dove sono. La spunta accanto al campione toglie o rimette il riempimento o il contorno; lo spessore del contorno resta nella riga, accanto al campione. Anche il contorno dei testi e delle immagini e la **Colorazione** delle immagini possono essere sfumati. **Salva come colore del progetto…**, in fondo alla finestrella, salva anche una sfumatura: diventa un colore del progetto da usare per nome come gli altri, nei riempimenti, nei testi, nei contorni e nella colorazione. Su un testo curvo con immagini o icone nella riga la scritta prende il primo colore della sfumatura.

- **Griglia**: caselle uguali dentro il riquadro del livello, per plance, tracciati e mappe ([4.8](#48-la-griglia)).
- **Gruppo**: raccoglie altri livelli, che si spostano, si ruotano e si nascondono insieme. **Disponi i figli** li mette in riga, in colonna o in griglia con uno spazio fisso, senza allinearli a mano: tre icone in riga restano a distanza uguale anche se una viene nascosta. **Ripeti** disegna il gruppo un numero di volte fisso o preso da un campo: con `{forza}` una spada per ogni punto di forza. Con la maschera il livello più in basso del gruppo fa da sagoma per gli altri: un ritratto dentro un cerchio è un gruppo con un'ellisse in fondo e l'immagine sopra. Se in fondo c'è un'immagine con parti trasparenti (PNG o SVG) o un testo, la sagoma è quello che si vede del livello, non il suo riquadro: con la sagoma di un cane in PNG il resto del gruppo si vede solo dentro il cane, e con un testo dentro le lettere.

  **Combina forme** disegna le forme di un gruppo come una forma sola. Seleziona due o più forme e scegli **Unisci** (una forma che le copre tutte), **Interseca** (solo la parte che hanno in comune), **Sottrai** (la forma in fondo all'elenco meno le altre) o **Escludi** (solo le parti coperte da una forma sola: le sovrapposizioni diventano buchi). Le forme vanno in un gruppo e restano modificabili: se ne sposti o ridimensioni una il risultato la segue, anche quando posizione, misura o visibilità vengono dai dati. Il risultato prende riempimento, contorno, ombra e opacità della forma in fondo; testi, immagini e linee del gruppo si disegnano sopra così come sono. Su un gruppo i pulsanti cambiano l'operazione, e un clic su quello attivo disegna di nuovo le forme separate. **Raggio angoli**, sotto i pulsanti, arrotonda tutti gli angoli del risultato, anche quelli rientranti. **Converti in tracciato** congela il risultato in una forma tracciato sola, che non segue più i dati.

Per tutti i livelli la scheda **Livello** ha posizione, dimensioni, visibilità e blocco, il pannello **Trasforma e vincoli** con la rotazione e il pannello **Effetti** con opacità, fusione, dissolvenza, ombre e rilievo.

**Visibile se.** Accanto alla spunta **Visibile**, **Condizione…** apre l'assistente delle formule: il livello si vede solo sui componenti in cui la condizione è vera. Con `{punti} > 0` lo scudo dei punti compare solo sulle carte che ne hanno; vale come in un `IF`, quindi un risultato vuoto, `0` o `FALSE` nasconde il livello. Al posto della spunta compare «Visibile se:» con la condizione: un clic la cambia, la × la toglie. Una colonna `livello.visible` nel foglio vince sulla condizione. Su un gruppo con la fonte **Formula** decide già la formula del gruppo, quindi la condizione non c'è.

Per il testo, **Adattamento** decide cosa succede quando il testo non sta nel riquadro: **Riduci per stare nel riquadro** abbassa la dimensione fino alla **Dimensione minima**, **Ingrandisci o riduci per riempire il riquadro** dà al testo la dimensione più grande che sta nel riquadro, tra la **Dimensione minima** e la **Dimensione massima** (utile per titoli e numeri grandi: un nome corto diventa grande, uno lungo si riduce), **Taglia al bordo del riquadro** nasconde quello che esce, **Esce dal riquadro** lo disegna oltre il bordo. Per il testo delle regole conviene ridurre, con una dimensione minima ancora leggibile; **Controlla leggibilità…** ([5.3](#53-ordinare-e-filtrare)) trova i componenti in cui nemmeno la dimensione minima basta.

Nel pannello **Effetti** l'**opacità** rende il livello trasparente; la **fusione** dice come si combina con quello che sta sotto (**Moltiplica** scurisce uno sfondo con una texture, **Scolora** lo schiarisce, **Luce soffusa** e **Sovrapponi** danno contrasto, **Colore** colora un'immagine in grigio, e ci sono tutte le altre fusioni dei programmi di grafica); la **dissolvenza** sfuma l'opacità da un lato all'altro del livello, o dal centro ai bordi, per far svanire un'immagine di sfondo verso il testo; l'**ombra** ha colore, sfocatura, spostamento e **Intensità** (da 1 a 5, scurisce l'ombra senza allargarla), e un'ombra leggera sotto un titolo lo stacca da uno sfondo chiaro. In una colonna si scrive `colore/sfocatura/x/y/intensità`, per esempio `black/1/0.6/0.6/3`; l'intensità si può omettere. L'**ombra interna** è un'ombra dentro i bordi del livello, che lo fa sembrare incavato (una finestra, una targhetta incisa); il **rilievo** schiarisce i bordi dal lato della luce e scurisce quelli opposti, e fa sembrare in rilievo un medaglione o una fascia: **Spessore** in mm, **Angolo della luce** in gradi (120 = luce dall'alto a sinistra), **Intensità**. Tutte e due seguono la sagoma del livello, anche quella di un'immagine trasparente o di un testo, e si possono scrivere in una colonna: `nome.innerShadow` come l'ombra (`black/0.8/0/0`), `nome.bevel` come `spessore/angolo/intensità` (`0.6/120/0.6`). **Bloccato** impedisce di selezionare e spostare il livello sulla tela, utile per lo sfondo.

### 4.5 Allineare e distribuire

I pulsanti di allineamento sono in cima alla scheda **Livello**. Con due o più livelli selezionati li allineano tra loro, al componente o all'area sicura, e li distribuiscono con spaziatura uguale. **Disponi a griglia** li mette in righe e colonne.

In **Trasforma e vincoli**, sotto **Rotazione**, i due tasti di **Rifletti** (in orizzontale e in verticale, evidenziati quando sono attivi) specchiano qualsiasi livello attorno al centro del suo riquadro: una forma, un testo (che si legge al contrario), una griglia, un gruppo con tutto quello che contiene. Il riquadro resta dov'è; ombra e dissolvenza non si specchiano. In un'immagine si specchia l'immagine dentro il riquadro. Come le altre proprietà, si possono cambiare per ogni componente con una colonna `livello.flipH` o `livello.flipV` (sì/no).

![Allineamento di due livelli selezionati](img/allinea.png)

### 4.6 Il retro

**Retro** nella barra dell'editor mostra i livelli del retro, che funzionano come quelli del fronte: possono essere uguali per tutti i componenti o prendere valori dal foglio. Nelle pedine il retro è il fronte specchiato: si vede ma non si modifica. Nella griglia del set, **Retro** mostra il retro di tutti i componenti.

![Il retro delle carte nella griglia](img/griglia-retro.png)

### 4.7 Template derivati

Un template derivato parte da un altro, il base, e ne cambia solo alcune parti: per esempio `carta-fuoco` deriva da `carta` e cambia lo sfondo e il colore della banda. Tutto ciò che il derivato non cambia segue il base, anche quando il base cambia dopo.

**Deriva**, nel menu ⋯ di un template, crea un derivato, che si apre nell'editor uguale al base. In intestazione l'editor mostra da quale template deriva, con un link per aprirlo.

Si lavora come su un template normale, con alcune differenze:

- Nel pannello delle proprietà, accanto a ogni valore, la catena indica che viene dal base; la freccia indica che il derivato l'ha cambiato, e un clic sulla freccia torna al valore del base.
- Nel pannello dei livelli, la catena segna i livelli del base, la freccia quelli con modifiche (un clic li riporta come nel base), il + quelli che esistono solo nel derivato.
- I livelli del base non si eliminano (Canc li nasconde), non si spostano nell'elenco e non si rinominano: il loro nome è anche la colonna del foglio, uguale a quella del base. I livelli aggiunti si gestiscono come sempre.
- Le misure del componente sono quelle del base.

**Rendi indipendente**, nell'intestazione, trasforma il derivato in un template normale con i valori che ha in quel momento. Un template che fa da base a un altro non si può eliminare finché i suoi derivati non sono indipendenti o eliminati.

#### Varianti

Una variante è un derivato che resta dentro il suo template: serve quando le carte dello stesso tipo si presentano in poche versioni preimpostate, per esempio una cornice d'oro, d'argento o di rame con il colore della banda abbinato. **Varianti…**, nel menu ⋯ del template, apre la finestra delle varianti:

- una riga per variante, con la miniatura e, nella prima riga, il template di base;
- una colonna per ogni livello che le varianti cambiano: l'immagine si sceglie con un clic sulla miniatura, un colore con il campione, un testo o un valore si scrive; ↺ torna al valore del template. **+ Livello…** aggiunge la colonna di un altro livello (per un gruppo, la sua visibilità);
- **Aggiungi variante** ne crea una nuova uguale al template; **Apri** la apre nell'editor per cambiare qualunque altra cosa, come in un derivato; ✕ la elimina, come Canc sulla riga selezionata;
- **Rinomina**, o un doppio clic sul nome, cambia il nome della variante: Invio o un clic fuori lo confermano, Esc lo annulla. Il nome cambia anche nei set, nella colonna **template** dei componenti e nelle generazioni salvate; il file cambia nome al salvataggio;
- le varianti si riordinano trascinando la riga o con le frecce ↑ e ↓; l'ordine è quello delle miniature nella scheda della carta e dei nomi nell'editor. Il tasto destro su una riga apre un menu con Apri, Rinomina, Sposta su, Sposta giù ed Elimina.

Eliminando un template che ha varianti, o da cui derivano altri template, Stella chiede se eliminarli insieme o renderli indipendenti: diventano template normali, con l'aspetto che hanno ora. Se un set usa uno di quei template, si possono solo rendere indipendenti.

Fra i template compare solo il template, non le sue varianti; la finestra delle varianti si apre dal suo menu ⋯. Nell'editor, sopra la tela, i nomi del template e delle varianti passano dall'uno all'altro.

Nella scheda di una carta il campo **Variante** mostra la carta disegnata con il template e con ciascuna variante: un clic sceglie. Oltre 8 varianti il campo mostra la scelta attuale, e un clic apre un menu con le miniature e la ricerca. La scelta va nella colonna `template` del foglio (vuota: il template del set), come per un template qualsiasi; nella tabella la colonna si sceglie da una tendina. Le varianti viaggiano nel pacchetto del loro template. Un livello Valore chiamato `template` con una formula sceglie invece la variante di ogni carta da solo; la formula legge anche le variabili di sistema, così con un mazzo per giocatore con le stesse carte `=IF({set.name}="Rosso"; "rosso"; "blu")` dà a ogni set la sua variante.

Varianti o elenco (4.4)? L'elenco va bene quando ogni livello si sceglie per conto suo; le varianti quando più livelli cambiano insieme, perché la carta sceglie la combinazione con un clic.

### 4.8 La griglia

Il livello **griglia** (strumento con le caselle) disegna caselle uguali dentro il suo riquadro: serve per plance, tracciati del punteggio, mappe, tabelle da compilare a mano. Le caselle sono quadrate, tonde, esagonali, triangolari, a rombo o con la forma presa da un'immagine (il contorno della parte non trasparente, con le sue proporzioni), in righe e colonne con uno spazio tra l'una e l'altra. Lo spazio è uno solo per righe e colonne; con **Spaziatura diversa per righe e colonne** si scrivono a parte quello tra le colonne e quello tra le righe. Una spaziatura negativa sovrappone le caselle di quei millimetri.

**Rotazione della casella** gira la forma di ogni casella intorno al suo centro, per qualsiasi forma: le caselle restano al loro posto e il contenuto non gira. **A incastro** le dispone ad alveare per gli esagoni (con la punta o con il lato in alto), alternate in su e in giù per i triangoli, nei vuoti tra le altre per rombi e cerchi, a mattoncino per i quadrati.

Le caselle hanno riempimento, contorno e raggio degli angoli (non i cerchi); lo **sfondo della griglia** riempie lo spazio dietro e tra le caselle fino al **bordo della griglia**, che ha un suo contorno. Il contorno delle caselle e quello del bordo possono essere sfumati, come il riempimento: la sfumatura va sull'intera griglia.

Con **Dimensioni automatiche** (acceso di base) la misura delle caselle viene dal riquadro: accanto ci sono la proporzione delle caselle, lo zoom (100% è la griglia più grande che sta nel riquadro senza deformare le caselle) e la posizione nel riquadro. Spento, si scrive la misura della casella (larghezza e altezza; per esagoni e triangoli una sola misura) e la griglia prende la misura che ne risulta: larghezza e altezza del livello non si cambiano più a mano, e l'angolo in alto a sinistra resta fermo quando cambiano righe, colonne o caselle. Ci sono anche il margine tra caselle e bordo, il raggio dello sfondo e il taglio di ciò che esce. Il riempimento delle caselle è il valore del livello, quindi può cambiare da componente a componente; per le altre proprietà si usano colonne come `griglia.rows`.

![Un livello griglia con caselle esagonali a incastro](img/griglia-livello.png)

**Inserisci un contenuto in tutte le caselle** apre una finestra con tre scelte: **Valore** (un testo che cambia da casella a casella; si apre l'assistente formule), **Forma o immagine** (rettangolo, ellisse, poligono, stella, un'immagine da scegliere o una variabile immagine) o **Gruppo** (un gruppo che c'è già nella lista dei livelli). Il contenuto è un gruppo che sta dentro la griglia: nella lista dei livelli si vede sotto la griglia, rientrato, con la scritta «contenuto», e si muove insieme alla griglia.

Si disegna nella prima casella e le altre ne ricevono una copia spostata al loro posto; un livello nuovo aggiunto nel gruppo prende la misura della casella. Con **Centrato con le caselle** (acceso di base) il gruppo resta al centro della prima casella anche quando la griglia cambia; spento, si sposta liberamente. **Taglia al bordo della casella** non disegna quello che esce da ogni casella (anche per il contenuto delle regole); **Taglia ciò che esce dal riquadro** taglia invece al riquadro di tutta la griglia.

Nel riquadro del contenuto **Seleziona** seleziona il gruppo, **Cambia…** riapre la finestra e **Togli** riporta il gruppo nella lista dei livelli, sopra la griglia. I file fatti con versioni precedenti, dove il gruppo stava nella lista, si aprono con il gruppo già spostato dentro la griglia.

**I campi della casella.** Dentro il gruppo i campi `{cell.index}` (1, 2, 3… per righe), `{cell.row}`, `{cell.column}`, `{cell.count}` (numero di caselle), `{cell.rows}` e `{cell.columns}` (righe e colonne della griglia) e `{cell.random}` (un numero da 1 a 999999, fisso per componente e casella) cambiano da casella a casella: un testo con la formula `=IF(MOD({cell.index}; 10) = 0; "[" & {cell.index} & "]{color=red}"; {cell.index})` numera un tracciato del punteggio con i multipli di 10 in rosso, un'icona con `=PICK({cell.index}; {icone})` mette in sequenza le icone di una colonna `icone`.

**Numerare le caselle.** Per numerare le caselle in un altro ordine c'è la scheda **Numero continuo** dell'assistente (la prima con un contenuto delle caselle): si sceglie crescente o decrescente, per riga o per colonna, in sequenza, a serpentina (1 2 3 4 / 8 7 6 5: ogni riga riparte dal lato più vicino a dove è finita quella prima) o a percorso (il numero passa sempre alla casella accanto non ancora contata, dritto se può, altrimenti girando: fa il giro di un anello di caselle sul bordo, una spirale su una griglia piena o segue una strada disegnata nascondendo caselle), tutte le caselle o solo quelle visibili, e il numero da cui partire; scrive una formula con `CELLNUMBER` (sezione 9).

**Distribuire a caso.** Per mettere delle voci a caso ma con un numero di volte stabilito c'è la scheda **Distribuisci a caso, con le quantità**: per ogni voce si scrive quante volte compare, esatto (`4`), un intervallo (`3-5`), un minimo (`2-`), un massimo (`-3`) o niente (quante servono a riempire). Con un massimo il numero di volte è a caso tra minimo e massimo (`0-2`: 0, 1 o 2 volte); le voci senza massimo riempiono le caselle che restano, altrimenti restano vuote.

Con **+ Totale** si aggiunge alla fine quante voci deve avere tutta la griglia, con le stesse scritture: `=DEAL("{grano}"; "-2"; "{legno}"; "-2"; "{pietra}"; "-2"; "2-")` mette fino a 2 icone per tipo ma almeno 2 in tutto; senza totale non c'è nessun controllo, e la griglia può anche restare vuota. Una griglia 4×4 con quattro icone, ognuna 4 volte: `=DEAL("spada"; 4; "scudo"; 4; "mano"; 4; "elmo"; 4)`. Cambia solo la posizione, diversa da componente a componente e uguale a ogni esportazione; le caselle nascoste restano fuori. Nell'editor il gruppo resta selezionabile nella sua posizione; sui componenti si vede solo nelle caselle.

**Regole delle caselle**, sotto il contenuto, cambia l'aspetto di alcune caselle senza aggiungere livelli. Ogni regola ha una condizione (**Quando**) e quello che cambia dove la condizione è vera: **Cambia il riempimento**, **Cambia il contorno**, **Cambia il raggio degli angoli**, **Nascondi la casella** (toglie anche il contenuto e lo snap point di quella casella) e, se la griglia ha un contenuto, **Cambia «…»** per ogni livello del contenuto: il testo di un testo, l'immagine di un'immagine, il colore di una forma.

Così «nelle caselle 3, 8 e 11 metti l'icona della spada, nelle 5, 6 e 13 il testo xyz» sono due regole, senza formule nel contenuto; il valore può usare i `{campi}` e `{cell.index}`, o essere una formula con `=`. **Scegli le caselle…** apre la griglia disegnata in grande: si fa clic sulle caselle (o si trascina su più caselle) e la condizione diventa `=INLIST({cell.index}; "3, 8, 11")`. La regola ricorda i numeri delle caselle: cambiando righe o colonne della griglia va ricontrollata.

La condizione si può anche scrivere: è una formula con i campi `{cell.index}`, `{cell.row}`, `{cell.column}`, `{cell.count}` e i campi del componente. `=MOD({cell.index}; 5) = 0` colora una casella ogni cinque, `={cell.row} = {riga}` mette in evidenza la riga scritta nel foglio, `=INLIST({cell.index}; "1, 2, 9-11")` vale per le caselle 1, 2, 9, 10 e 11. La condizione legge anche i livelli del contenuto che hanno una formula, con il loro nome: se il testo `griglia_text` numera le caselle con `CELLNUMBER`, `=MOD({griglia_text}; 10) = 0` vale ogni dieci numeri scritti e non ogni dieci posizioni (il valore è quello prima delle regole).

Il pulsante **fx** apre l'assistente formule, con la scheda **Componente e casella**, le frasi **Le caselle che elenco**, **Ogni N caselle** (con **contando**, per scegliere tra la posizione nella griglia e un livello del contenuto) e **Scacchiera** e il risultato delle prime caselle; sotto la condizione si legge per quante caselle vale nel primo componente.

Le regole valgono in ordine e una regola dopo prevale; le frecce cambiano l'ordine. Ogni regola è un riquadro che si apre e si chiude con un clic sull'intestazione; chiusa, mostra il colore che mette, se nasconde le caselle, se ha un contenuto suo e per quante caselle vale.

**Personalizza contenuto** dà alla regola un contenuto suo, scelto con la stessa finestra: nelle caselle della regola prende il posto del contenuto di tutte le caselle (per esempio una stella al posto del numero nelle caselle speciali di un tracciato). Nella lista dei livelli il gruppo della regola sta sotto la griglia con la scritta «regola 1», «regola 2»…, e nell'editor si disegna nella prima casella dove vale la regola.

![Un tracciato del punteggio: il gruppo della prima casella ripetuto in tutte, con i multipli di 10 in rosso](img/griglia-caselle.png)

## 5. Inserire e modificare i componenti

### 5.1 Creare un set

Un componente è un set con il suo template. La scheda **Nuovo componente**, nella casa dei Componenti, o **+ Nuovo componente** nella Panoramica e nel menu ▾ del nome, apre una finestra sola: il nome e poi il template. Con **Template nuovo** si scelgono tipo, formato, misure e disposizione di partenza (già su quella classica; **Vuoto** è la prima): nascono insieme il set, con un foglio nuovo, e il template, con lo stesso nome (se il nome è già preso il template riceve un numero), e si apre la scheda **Template** per disegnarlo. Se il file dei dati ha già un foglio con le carte, sceglilo in **Foglio**: il template nasce con un livello per ogni colonna, con il nome della colonna e già collegato, al posto della disposizione di partenza, e il set usa le righe del foglio. Stella indovina il tipo del livello dai valori: un'immagine se le celle sono nomi di file o indirizzi (o nomi di immagini del progetto in una colonna come `immagine` o `icona`), una forma colorata se sono colori come `#AA3333`, un testo negli altri casi, con più spazio per i testi lunghi. Restano fuori `amount`, `template`, le proprietà come `nome.color` e le traduzioni come `nome@en`, che valgono per il livello della loro colonna. I livelli sono uno sotto l'altro, le immagini in alto: poi li sposti e ridimensioni sulla tela. Con **Template esistente** si sceglie uno dei template del progetto e il foglio: un foglio nuovo, con le colonne che il template legge, o uno già presente nel file dei dati e non ancora collegato; si aprono le carte.

![La finestra del nuovo set](img/nuovo-set.png)

Il foglio può essere anche uno già usato da un altro set: i due set condividono le righe e ognuno le disegna col suo template, per esempio "Truppe rosse" e "Truppe gialle" dallo stesso foglio "Truppe". Una modifica ai dati fatta in uno dei due vale per tutti i set del foglio. Il nuovo set deve avere un nome diverso dal foglio. Rinominare un set con il foglio condiviso non rinomina il foglio, ed eliminarlo lascia il foglio nel file finché lo usa un altro set.

Per collegare un set che c'è già a un altro foglio, dal menu ⋯ del set scegli **Cambia foglio dati…**: puoi scegliere un foglio non collegato o quello di un altro set (e allora i dati si condividono). Se il foglio nuovo non ha colonne che il template legge, la finestra le elenca: le aggiungi poi con **Aggiungi un campo**. Il foglio di prima non si cancella: se nessun altro set lo usa resta nel file dati, tra i fogli non collegati, e un altro set può riprenderlo. Il cambio si salva con il progetto.

### 5.2 Tabella e griglia

Un set si apre nella **griglia**, con i componenti disegnati; **Tabella** lo mostra come foglio di calcolo.

La **tabella** mostra il testo delle celle come appare sul componente: grassetto, colori, icone e variabili, con le icone ripetute (`{spada*forza}`) secondo il valore della riga. Il testo scritto, con il markup, si vede passando il mouse sulla cella e quando la si modifica. Per il resto funziona come un foglio di calcolo: doppio clic o digitazione per modificare una cella, Alt+Invio per andare a capo dentro la cella, trascinamento del numero di riga per spostare un componente.

**+ Carta** (o **+ Segnalino**, **+ Tessera**… secondo il tipo) aggiunge un componente dopo quelli selezionati. Nella griglia ogni carta ha un menu **⋯**, che compare passandoci sopra o sulla carta scelta (sempre, su un tablet), e lo stesso menu si apre con il tasto destro: **Duplica**, **Copia**, **Incolla dopo**, **Copie…** (porta al campo delle copie), **Usa un altro template…** (porta al campo del template della carta) ed **Elimina**. Il testo dice su quante carte agisce: «solo questa carta», oppure «3 carte» se la carta fa parte di una selezione (Maiuscolo o ⌘ / Ctrl per selezionarne più di una). Nella tabella **Duplica** ed **Elimina** sono nella riga in alto. Con più componenti selezionati il modulo a destra li modifica in blocco: ciò che si scrive in un campo va in tutte, mentre i campi con valori diversi restano vuoti e non cambiano finché non li si tocca.

Il campo **Copie** (la colonna `copies` del foglio, che nella tabella ha per titolo **Copie copies**; nei set creati con le versioni precedenti è `amount`) indica quante copie stampare di ogni componente; vuoto vale 1. Se nel tuo foglio le copie stanno in un'altra colonna, per esempio `Quantità`, scegli quella con **Colonna delle copie…** nel menu ⋯ del set: da allora quella colonna conta le copie in tabella, nell'esportazione, nelle statistiche, sul tavolo di gioco e in `{card.copies}`, e nella tabella ha per titolo **Copie Quantità**. Quando colleghi un foglio in **Nuovo componente** la finestra la propone già: `amount` o `copies` se c'è, se no una colonna che si chiama copie, quantità, qty o simili.

Un file immagine trascinato dal computer su una cella della tabella, o su un campo immagine del modulo, si copia nella cartella delle immagini nuove (di base `assets/images`) e il suo nome va nella cella.

Le spiegazioni brevi del set, dell'editor e delle proprietà del template stanno dietro un piccolo **?**: il puntatore del mouse sopra mostra il testo.

Un set senza componenti mostra al posto della tabella il pulsante **+ Aggiungi il primo componente**.

Tabella e modulo mostrano tutte le colonne che si possono modificare: quelle del foglio e quelle che il template legge ma il foglio non ha ancora (con l'intestazione in corsivo), che si creano scrivendoci un valore. Il pulsante **Campi** sceglie quali colonne nascondere; **Ripristina** torna alla vista di base, con le sole colonne lette dai livelli collegati a una colonna (le colonne rimaste nel foglio senza un livello, per esempio da un progetto TTC importato, si nascondono) e i dettagli dei campi chiusi. Le colonne dei livelli fissi o con formula non arrivano al componente e restano nascoste; **Mostra i livelli fissi e con formula** le aggiunge in sola lettura, con il simbolo ƒ e il valore che hanno su ogni componente.

**Le icone del modulo.** Nel modulo del componente l'occhio accanto al campo di un livello lo mostra o lo nasconde su quel componente. Le icone accanto ai campi compaiono sulla riga in cui si scrive o sotto il mouse; restano sempre in vista quando dicono qualcosa: un livello nascosto, delle proprietà cambiate per il componente, i dettagli aperti.

L'icona con i cursori apre le proprietà del livello per il componente (colore, corsivo, forma, posizione...), con menu per i valori prestabiliti, campi numerici e selettore del colore. Un valore scritto lì vale solo per quel componente e crea la colonna `livello.proprietà`, mentre un campo vuoto mostra in grigio il valore del template. Il numero sull'icona dice quante proprietà il componente cambia. La puntina accanto a una proprietà la fissa: resta sotto il suo campo anche con le proprietà chiuse e cambiando componente, finché non si toglie con la stessa puntina. Le proprietà fissate valgono per il set e si salvano nel progetto.

Le colonne vero/falso (le proprietà come `stemma.visible` o `nome.italic`, e le colonne in cui ogni cella vale `true` o `false`) hanno una casella: un clic, o la barra spaziatrice sulla cella, la spunta o la toglie. Una casella chiara vuol dire cella vuota: vale il valore del template.

La **griglia** mostra i componenti come verranno stampati. Il cursore in alto cambia la dimensione delle miniature (anche con ⌘ / Ctrl e la rotella del mouse); trascinando un componente se ne cambia la posizione.

![La griglia di un set di carte](img/griglia.png)

Per selezionare più componenti nella griglia si trascina sullo spazio vuoto intorno: il rettangolo seleziona quelli che tocca, e con Maiuscolo o ⌘ / Ctrl li aggiunge a quelli già selezionati. ⌘A / Ctrl+A seleziona tutti i componenti mostrati (con un filtro attivo, solo quelli che passano il filtro), Esc torna al solo componente in anteprima. Sopra la griglia una barra dice quanti componenti sono selezionati, con **Seleziona tutto** e **Tieni solo una**. Trascinando uno dei componenti selezionati si spostano tutti insieme.

⌘N / Ctrl+N aggiunge un componente nuovo subito dopo quello selezionato (in fondo al set se non ne è selezionato nessuno), come **+ Carta**, nella griglia e nella tabella, quando non stai scrivendo in un campo. Nella versione web ⌘N e Ctrl+N aprono una finestra del browser, quindi lì il tasto è ⌥N / Alt+N.

Nella griglia Canc / ⌫ elimina i componenti selezionati (con più di uno chiede conferma), ⌘D / Ctrl+D li duplica e ⌘X, ⌘C e ⌘V / Ctrl+X, Ctrl+C e Ctrl+V li tagliano, copiano e incollano subito dopo l'ultimo selezionato. Si incollano anche in un altro set: ogni valore va nella colonna con lo stesso nome, e se il set non ha qualche colonna una conferma dice quali valori restano fuori. Negli appunti i componenti sono anche testo a tabulazioni con le intestazioni, che si incolla in Excel o in Fogli Google.

![Più carte selezionate nella griglia](img/griglia-selezione.png)

In entrambe le viste, a destra, il modulo del componente selezionato ha un campo per ogni colonna. Un clic su un livello dell'anteprima porta al suo campo; Alt+clic nello stesso punto passa al livello sotto, utile quando un livello ne copre un altro. PagSu e PagGiù passano al componente precedente o successivo, anche mentre si scrive in un campo del modulo, che resta lo stesso.

Il doppio clic modifica il livello direttamente sul componente: per un testo si apre un riquadro sopra il livello, per un'immagine le miniature, per una forma il selettore del colore. Esc annulla la modifica, un clic fuori o Ctrl+Invio la chiude. Il doppio clic su un livello fisso o con formula dice da dove arriva il valore, con un pulsante per aprire il template. Il pulsante ⤢ in alto nell'anteprima apre il componente grande in una finestra, con il modulo accanto, gli stessi clic e le frecce per passare da un componente all'altro.

### 5.3 Ordinare e filtrare

Un clic sull'intestazione di una colonna ordina i componenti (crescente, poi decrescente, poi l'ordine del foglio); nella griglia la colonna si sceglie con il tastino con le due frecce dentro il campo di ricerca. Il campo **Cerca carte…** (o segnalini, tessere…) mostra solo le righe che contengono un testo; il tastino con l'imbuto, accanto, sceglie se cercare in tutte le colonne o in una sola. Un tastino acceso dice che un filtro o un ordine sono scelti.

Ordinamento e filtro cambiano solo la vista: il foglio e l'esportazione restano come sono. **Applica questo ordine** riordina il foglio come lo si vede; **Mostra tutto** toglie ordinamento e filtro.

![Carte ordinate per forza e filtrate](img/ordina-filtra.png)

Ciò che riguarda tutto il componente sta in **Altro ▾**, accanto alla ricerca: **+ Campo** e **Campi**, **Statistiche** e i controlli (**Confronta…**, **Controlla leggibilità…**, **Anteprima daltonismo**, nella tabella anche i colori) e il template del componente. **Genera…** e **Dividi immagine…** sono nel ▾ accanto a **+ Carta**. Il menu ⋯ accanto al nome del componente lo rinomina, lo duplica o lo elimina.

**Statistiche** (in **Altro ▾**) apre il pannello delle statistiche a destra della tabella o della griglia: i componenti restano visibili e si continua a lavorare. Il tasto accanto alla **×** stacca il pannello e ne fa una finestra mobile, da spostare con la maniglia puntinata e ridimensionare dall'angolo, come le note.

Le statistiche contano quello che il componente mostra davvero: una cella vuota vale il valore del template (nella tabella si vede in grigio corsivo), e contano anche i livelli con formula (segnati con ƒ). Le copie della colonna `amount` contano, a meno di togliere **Conta le copie**; con un filtro della ricerca attivo contano solo i componenti trovati. Le schede:

- **Valori**: quanti componenti hanno ogni valore di un campo, con la percentuale e, per i numeri, la colonna **≤ valore** (quanti hanno quel valore o meno). Per i numeri dà somma, media, mediana, moda (tutti i valori a pari merito), minimo, massimo, deviazione standard e i valori mancanti tra il minimo e il massimo; passando sopra ogni numero un suggerimento spiega che cosa vuol dire. Un clic su **Valore** o **Componenti** ordina la tabella.
- **Incrocio**: due campi uno contro l'altro (righe e colonne) e in ogni cella quanti componenti, oppure somma, media, mediana, moda, minimo, massimo o deviazione standard di un terzo campo numerico. Per esempio la media della forza per fazione e per costo.
- **Dispersione**: due campi numerici su un grafico, un punto per componente, con la linea di tendenza. I punti molto lontani dalla linea, in arancione, sono i componenti fuori linea rispetto agli altri; passando sopra un punto si vede il componente, un clic lo mostra nell'anteprima.
- **Pesca**: la probabilità di avere almeno N carte di ogni valore di un campo nella mano iniziale e nei turni dopo, scegliendo le carte della mano iniziale e quelle pescate a ogni turno (tutte quelle pescate, anche se poi si giocano o si scartano). Il mazzo non si rimescola; **Mescolato con** aggiunge al mazzo le carte di altri set. **Mano di prova** mostra una mano mescolata a caso: **Rimescola** ne fa un'altra, **Pesca un'altra carta** aggiunge la carta successiva.
- **Dadi** (al posto di **Pesca** nei set di dadi): ogni dado ha una riga per faccia (sei per il d6, venti per il d20, tre per il d3). Si sceglie quanti dadi di ogni tipo si lanciano e che cosa contare (la somma di un campo numerico, le icone o le facce con un certo valore); la tabella dà la probabilità esatta di ogni totale e di fare almeno quel totale.
- **Testi**: le icone (con le ripetizioni, `{spada*2}` vale 2), le variabili di testo e le parole in grassetto dei campi di testo scelti, anche dei testi con formula; **Cerca una parola** dice su quanti componenti compare.
- **Panoramica**: un piccolo grafico per ogni campo; un clic apre il campo in **Valori**. I campi con un valore diverso quasi per ogni componente, come il nome, sono solo elencati.

Un clic su un valore, una cella dell'incrocio o una voce dei testi mostra solo quei componenti nella tabella e nella griglia; la barra sopra la tabella dice quale filtro è attivo e **Mostra tutti** lo toglie. **Copia** copia la tabella della scheda, per un foglio di calcolo o come tabella Markdown per note e documenti.

**Colori**, che compare nella vista Tabella, colora le celle della tabella secondo il valore di uno o più campi, anche con formula: si spuntano i campi, e ognuno colora la sua colonna, un colore per valore o, per i numeri con molti valori, per fascia (bassi, medi, alti). Un clic su un colore lo cambia; con un campo solo si può colorare **tutta la riga**. Sopra la tabella una legenda ricorda i colori; un clic la riapre. I colori sono solo una vista: si salvano nel progetto ma non cambiano i componenti.

**Controlla leggibilità…** mostra quello che può essere difficile da leggere al tavolo. Sono solo avvisi: l'esportazione funziona sempre.

A sinistra c'è la miniatura di un componente: quello selezionato nel set, o un altro scelto in **Componente**, fronte o retro. In **Distanza** scegli da dove lo guardi: in mano (40 cm), sul tavolo davanti a sé (70 cm), al centro del tavolo (100 cm) o dall'altra parte del tavolo (150 cm); all'apertura vale quella solita del tipo di componente. Sulla miniatura i livelli che a quella distanza non si leggono bene hanno un riquadro: rosso se sono difficili da leggere, arancione se stancano, viola tratteggiato se il testo non sta nel riquadro. Sotto la miniatura c'è l'elenco di tutti i testi, le icone nel testo e le immagini controllati, dal peggiore; passandoci sopra il riquadro si evidenzia. **Capovolto** gira la miniatura come la vede chi sta dall'altra parte del tavolo e fa cercare i numeri che girati diventano altri numeri; **Grandezza reale** mostra la miniatura grande come si vede da quella distanza, se guardi lo schermo dalla distanza indicata: quello che lì non leggi non lo leggerai al tavolo. La prima volta usa **Calibra…**: appoggi una carta di credito allo schermo, allarghi il rettangolo finché è grande uguale e scrivi a che distanza tieni gli occhi dallo schermo (di base 50 cm); **Vista ridotta** rende tutte le misure minime più grandi della metà, per chi vede meno bene. **Selezionalo nel set** chiude la finestra e seleziona il componente.

La misura che conta è l'altezza delle minuscole (la «x») vista dalla distanza scelta. Sotto 0,2° di vista un testo stanca, sotto 0,1° è difficile da leggere del tutto. A 40 cm 0,2° sono 1,4 mm di x, circa 8 pt con un font comune; a 100 cm servono 3,5 mm. Si usa la dimensione con cui il testo è disegnato davvero, dopo la riduzione per stare nel riquadro. Le icone nel testo e le immagini, fisse, da colonna o da formula, devono essere alte almeno il doppio di una x comoda.

A destra, **In tutto il set**, ci sono i controlli su tutti i componenti, fronte e retro; un clic su una riga mostra il componente nella miniatura:

- **Testi che non stanno nel riquadro**: quelli che escono, quelli tagliati e quelli che anche ridotti alla dimensione minima non ci stanno. Nella griglia questi componenti hanno un segno arancione accanto al nome.
- **Testi piccoli** e **icone piccole** alla distanza scelta, raggruppati per livello.
- **Contrasto basso**: il colore del testo contro il colore pieno sotto (bianco se sotto non c'è niente), con le soglie WCAG: almeno 4,5, o 3 per i testi dai 18 pt (14 in grassetto). I testi sopra un'immagine e quelli con il contorno non si misurano.
- **Colori che si confondono**: i colori di uno stesso livello che cambiano da componente a componente, ben distinti nei colori originali, ma vicini per chi ha una protanopia, una deuteranopia o una tritanopia.
- **Il colore come unico segnale**: i componenti si dividono in gruppi per il colore di un livello e nessun testo o immagine dice la stessa cosa. Aggiungi un simbolo, una parola o un motivo.
- **Numeri che capovolti cambiano**, con **Capovolto** spuntato: i numeri come 6, 9, 16 o 68 che girati diventano un altro numero. Sottolineali o aggiungi un punto (6. e 9.).
- **Font difficili da leggere**: font decorativi o scritti a mano usati per testi lunghi, e pesi sottili su testi piccoli.

Nell'editor del template, accanto alla **Dimensione** di un testo, gli occhiali dicono passandoci sopra quanto è alta la x e come si legge da ciascuna distanza. Sono arancioni quando il testo stanca già alla distanza solita del tipo di componente.

Un livello con l'adattamento **Esce dal riquadro** ha accanto _corpo fisso_: il suo testo non viene ridotto, e il controllo misura l'intera riga, compreso lo spazio sotto la riga per lettere come «g» e il margine interno. Un numero grande può quindi sembrare intero e venire segnalato lo stesso: rimpicciolisci il testo, allarga il riquadro, togli margine interno o scegli **Riduci per stare nel riquadro**.

**Confronta…** segna i componenti nuovi o cambiati rispetto all'ultima esportazione o a un backup, per ristampare solo quelli. Si sceglie la versione, e nei set i componenti diversi hanno un punto blu; **Mostra solo queste** nasconde le altre. Con il confronto attivo, la finestra **Esporta…** propone **Componenti cambiati**. Il confronto guarda quello che i componenti mostrano (dati, template, variabili e stili che usano), non il contenuto dei file di immagini e font; un componente spostato non conta come cambiato, a meno che mostri il suo numero. Ogni esportazione fatta dall'app ricorda i componenti esportati nel file nascosto `.stella-printed.json` del progetto.

**Prima e dopo…**, il pulsante in evidenza nella stessa finestra, mostra che cosa è cambiato dal backup scelto. Si apre su **Prima e dopo**: ogni carta cambiata disegnata com'era nel backup e com'è adesso, una accanto all'altra, con i campi cambiati contornati sulla carta e i valori di prima e di adesso a fianco; ci sono anche le carte nuove, quelle tolte e i template cambiati (con la prima carta di ogni set che li usa). **Elenco** dice le stesse cose a parole: per ogni componente i campi con il valore di prima e di adesso, i componenti aggiunti e tolti, i template con i livelli nuovi, tolti e cambiati, e le variabili, gli stili, i documenti e i tavoli di gioco cambiati. **Copia come testo** mette l'elenco negli appunti, per esempio per dire a chi prova il gioco che cosa c'è di nuovo o per tenerlo in una nota. Un backup con un nome (sezione 13) fa da versione del gioco: dagliene uno prima di ogni playtest e l'elenco ti dice che cosa hai cambiato nel frattempo. L'elenco dice anche chi ha fatto il backup e su quale computer, utile quando il progetto sta in una cartella condivisa.

I **punti aperti** sono appunti brevi su ciò che resta da decidere o sistemare: «troppo forte in due giocatori?», «l'icona si legge male». Se ne aggiunge uno dal menu di un componente, **Aggiungi un punto aperto…**, o da **Punti aperti (N)** nella Panoramica, dove scegli se riguarda un componente, un set intero o tutto il progetto. Un componente con punti aperti mostra un pallino arancione con il loro numero. Nella finestra chiudi un punto con la sua spunta, rivedi i chiusi con **Mostra anche i chiusi**, vai al componente con un clic sul suo nome, e **Copia come testo** dà l'elenco da incollare altrove. I punti sono salvati in `notes/points.json` dentro il progetto, quindi viaggiano con lui: chi apre il progetto da una cartella condivisa li vede, con il nome di chi ha scritto ciascuno.

**Controlla il lessico…**, nel menu del progetto e nella ricerca delle funzioni, legge i testi di tutti i componenti e i documenti ed elenca ciò che non è scritto dappertutto nello stesso modo: una parola con e senza la maiuscola in mezzo a una frase («Quarzo» e «quarzo»), una parola rara a un errore di battitura da una comune («Vertina» e «vetrina»), e le parole che hai deciso di non usare. Per ogni riga scegli la parola da usare, oppure **Vanno bene tutte e due**; ogni uso dice dove si trova, e un clic ti porta lì. Le scelte finiscono in **Il lessico del progetto**, in fondo alla finestra, dove puoi anche scrivere a mano una parola e quelle da evitare al suo posto («scarta» invece di «butta via»). Il controllo elenca soltanto: non cambia mai un testo. Il lessico è salvato in `stella.json` con il progetto.

**Componente da immagini già pronte…**, nel menu del progetto, serve per le carte che hai già disegnato altrove. Scegli una cartella di immagini del progetto, oppure **Aggiungi immagini dal computer…** (PNG, JPG o WebP), e Stella crea un componente con una carta per immagine, in ordine di nome del file, con il nome preso dai file; con **L'ultima immagine è il retro di tutte le carte** l'ultima diventa il retro. Se ogni immagine è un foglio con più carte, scegli **Un foglio con più carte** e indica colonne e righe. Se il foglio ha un bordo vuoto, scrivi i **Margini** in millimetri, uno per lato (sopra, destra, sotto, sinistra), e lo **Spazio fra le carte** fra le colonne e fra le righe. I millimetri si leggono sulla **Larghezza del foglio**: lasciata vuota, è la larghezza dell'immagine a 300 punti per pollice, giusta per le pagine di un PDF; per una scansione o una foto scrivi la larghezza vera. L'anteprima mostra i tagli e si ingrandisce con **+** e **−**, o con ⌘ / Ctrl e la rotella, per vedere con precisione dove cadono; le caselle vuote si saltano e i pezzi vengono salvati in `assets/images/<nome>`. Scrivi la larghezza della carta e l'altezza segue le proporzioni delle immagini. Il template mostra solo l'immagine: il componente si stampa, va sul tavolo di gioco e in Tabletop Simulator come ogni altro, e più avanti puoi aggiungergli livelli sopra. **Aggiungi le pagine di un PDF…** legge invece un PDF: ogni pagina diventa un'immagine a 300 punti per pollice in `assets/images/<nome del PDF>`. Se le pagine sono piccole come una carta, ogni pagina è una carta e la larghezza è quella vera della pagina; se sono fogli, Stella propone di tagliarle in griglia. Si leggono fino a 300 pagine; un PDF protetto da password non viene aperto, e un testo il cui carattere non è dentro il PDF viene disegnato con un carattere simile.

**Anteprima daltonismo** mostra i componenti del set, nella griglia, nell'anteprima e nella vista grande, come li vede chi è daltonico: **Deuteranopia** (rossi e verdi si confondono, il caso più comune), **Protanopia** (i rossi sembrano scuri, vicini ai verdi), **Tritanopia** (blu e verdi si confondono, rara) e **Scala di grigi** (solo la luminosità, come in una stampa in bianco e nero). Serve a controllare che i colori che hanno un significato, come semi o fazioni, restino distinti; se non lo sono, aggiungi un simbolo o cambia la luminosità. La vista resta passando da un set all'altro, fino a **Chiudi l'anteprima**, e non cambia né i componenti né l'esportazione.

### 5.4 Colonne delle proprietà

Oltre al valore principale, ogni proprietà di un livello può cambiare da un componente all'altro con una colonna `livello.proprietà`: per esempio `nome.color` per il colore del titolo o `icona.tint` per la colorazione di un'icona. **+ Campo** propone le colonne che il template legge e che mancano nel foglio, le proprietà di un livello a scelta, o una colonna libera.

Quando una proprietà numerica deve seguire una colonna che c'è già, non serve copiarla: nei campi **X**, **Y**, larghezza, altezza, **Rotazione** e **Opacità** del template si può scrivere un campo tra graffe, come `{orientamento}`, o una formula che inizia con `=`. Ogni componente prende il valore dal suo campo, e scrivere di nuovo un numero toglie il campo.

![La finestra per aggiungere una colonna](img/aggiungi-colonna.png)

Nelle celle i colori si scrivono come nomi (`red`, o il nome di una variabile colore) o in esadecimale (`#A33A2A`); un contorno come `colore/spessore/tratteggio`, per esempio `red/0.3/dashed`; un ritaglio come `x y larghezza altezza` in percentuale dell'immagine, per esempio `10 0 50 50` (`none` per l'immagine intera). Nel modulo del componente il pulsante **Ritaglia…** accanto al campo del ritaglio scrive questi numeri al posto tuo.

Il campo **Template**, in cima al modulo del componente, sceglie il template di un singolo componente: è un menu con i template che hanno le stesse misure di quello del set. Vuoto vale quello del set, e la scelta va nella colonna `template` del foglio. Serve per esempio per dare a poche carte di un set un template derivato.

### 5.5 Modificare il file in Excel

Il file dei dati è un normale foglio di calcolo e si può modificare anche con Excel, LibreOffice o Numbers, anche con il progetto aperto: quando salvi il file, Stella lo rilegge da sola. Se in Stella ci sono modifiche ai dati non ancora salvate, invece, compare un avviso con **Ricarica** e **Ignora**.

Per modificare i dati solo fuori da Stella, scegli **Progetto › … in sola lettura** (con il nome del file dei dati) e salva. Stella non scrive più nel file dei dati, le modifiche ai dati nella griglia e nel modulo del componente vengono rifiutate e accanto al conteggio dei componenti compare _sola lettura_. Template, anteprime ed esportazioni funzionano come sempre.

**Controlla file dati…**, nello stesso gruppo **Dati** del menu del progetto, mostra come Stella legge ogni foglio: i set che lo usano, le colonne che i loro template leggono e il foglio non ha, e le anomalie (titoli sopra le intestazioni, celle unite, errori di Excel, formule senza risultato salvato, righe vuote); non modifica il file.

Dalla stessa finestra, **Importa un foglio da un altro file…** mette le righe di un foglio di un altro file (.xlsx, .ods, .csv) al posto di quelle di un set: prima mostra le righe nuove, tolte e cambiate (riconosciute da una colonna con valori tutti diversi, come il nome) e permette di tenere le colonne che il file non ha; poi fa un backup del progetto. La modifica si annulla con ⌘Z / Ctrl+Z.

Al salvataggio Stella riscrive solo le colonne con un'intestazione: formattazione delle celle, altri fogli e colonne senza intestazione restano come sono. Una cella con una formula di Excel resta una formula finché il risultato non cambia. Se parti da un file Excel che hai già, con formule e fogli di analisi, leggi [Usare un file Excel che hai già](excel-esistente.md).

### 5.6 Dati da Google Sheets

Se tieni i dati in un foglio Google, **Google Sheets…**, nel menu del progetto, li porta nel progetto. Nel foglio Google scegli **Condividi** → **Chiunque abbia il link** (lettore), copia il link e incollalo; **Scarica** legge tutte le schede. Ogni scheda va al set con lo stesso nome (senza badare a maiuscole); dal menu puoi sceglierne un altro o **non importare** la scheda. Se una scheda non ha alcune colonne del set, la finestra le elenca: dopo l'importazione quelle colonne non ci sono più. **Importa** sostituisce i dati dei set scelti (⌘Z / Ctrl+Z annulla) e **Salva** li scrive nel file dei dati del progetto, che resta la copia locale: Stella funziona anche senza rete.

Il link resta nel progetto: la volta dopo basta aprire la finestra e premere **Scarica**. Un foglio non condiviso con il link non si può scaricare, e Stella lo dice. Un'IA può fare lo stesso con `stella pull-sheets`.

### 5.7 Componenti in più lingue

Un progetto può stampare gli stessi componenti in più lingue. **Localizzazione…**, nel menu del progetto, apre la finestra delle lingue dei componenti: la prima è la principale, quella in cui sono scritte le colonne di sempre. Con **Aggiungi lingua** scrivi il codice della lingua (en per l'inglese, fr per il francese, de per il tedesco…). Sotto, **Nomi tradotti** dà il nome del progetto e dei set nelle altre lingue: lo usano `{project.name}` e `{set.name}`. Lasciando spuntata la casella in fondo, **Salva** aggiunge ai fogli le colonne da tradurre.

![La finestra delle lingue](img/lingue.png)

La traduzione di una colonna sta in una colonna con lo stesso nome seguito da @ e dal codice della lingua: `nome@en` accanto a `nome`, `testo@en` accanto a `testo`. Le colonne con soli numeri non servono. Una cella tradotta vuota usa il testo della lingua principale, così puoi tradurre poco alla volta.

Il menu accanto al nome del progetto, in alto, sceglie in che lingua mostrare i componenti: griglia, anteprima, editor e documenti cambiano subito. Il doppio clic sul componente modifica il testo tradotto, se la colonna c'è.

![Le carte mostrate in inglese, con la colonna nome@en nel modulo della carta](img/lingua-carte.png)

Si traduce solo ciò che si legge sul componente. Nomi delle immagini, colori e formule che cominciano con `=` usano sempre i valori della lingua principale: una formula come `=IF({tipo}="Attacco"; ...)` funziona in ogni lingua senza cambiarla. Per avere un'immagine diversa in una lingua aggiungi la sua colonna tradotta, per esempio `icona@en`.

Ogni lingua ha anche il suo modo di scrivere i numeri, che scegli nella finestra **Lingue** con il menu **Numeri** della sua riga: per l'inglese, di base, 1,234.5. I componenti in inglese scrivono così i numeri anche se la lingua principale usa la virgola (vedi il capitolo 9).

I testi che non vengono dal foglio si traducono dove si scrivono. Un livello di testo con **Prende il valore da** su **Fisso** ha, sotto il testo, un campo per ogni altra lingua; lo stesso vale per i livelli valore fissi e, nella loro finestra, per le variabili di testo e valore. Un campo lasciato vuoto usa il testo della lingua principale. Se una formula con `=` deve scrivere un testo tradotto, falle restituire una variabile: `=IF({tipo}="Attacco";"{attacco}";"{difesa}")` confronta il valore italiano e scrive la variabile `attacco` nella lingua del componente.

Un documento usa sempre la lingua principale, anche se in alto è scelta un'altra lingua. Per un regolamento in inglese scrivi `language: en` nella testa del documento, o sceglilo in **Impostazioni**, alla voce **Lingua dei componenti**: componenti e variabili del documento saranno in inglese. La finestra **Lingue** dice quanti testi restano da tradurre in ogni lingua, e `stella check` li elenca uno per uno.

In **Esporta…** scegli la lingua, o **Tutte le lingue**. La lingua principale va nella cartella di sempre, le altre in una sottocartella con il loro codice, per esempio `export/en`; i nomi dei file restano gli stessi. Un'IA fa lo stesso con `stella render --lang en` e `stella export --profile NOME --lang all`.

## 6. Testo e markup

Il testo dei componenti si scrive con un markup semplice, uguale nell'app e nelle celle del foglio. Non serve HTML.

### 6.1 Markdown

| Scrivi                                      | Ottieni                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| `**testo**`                                 | grassetto                                                                  |
| `*testo*`                                   | corsivo                                                                    |
| `++testo++`                                 | sottolineato                                                               |
| `~~testo~~`                                 | barrato                                                                    |
| `==testo==`                                 | evidenziato                                                                |
| `^testo^` / `~testo~`                       | apice / pedice                                                             |
| `# Titolo`, `## Sottotitolo`                | paragrafo con lo stile `heading1` o `heading2`                             |
| `> testo`                                   | paragrafo con lo stile `note`                                              |
| `{center} testo`, `## {center} Titolo`      | un paragrafo o un titolo centrato; anche `{right}`, `{left}` e `{justify}` |
| `{balance} testo`, `{center balance} testo` | un paragrafo con le righe di lunghezza simile quando va a capo             |
| `- voce` / `1. voce`                        | elenco puntato / numerato                                                  |
| `---`                                       | linea separatrice                                                          |
| `\` a fine riga                             | a capo senza nuovo paragrafo                                               |
| `<br>`                                      | a capo dove il testo sta su una riga sola                                  |
| `_4{moneta}_`                               | non va mai a capo                                                          |

Ogni a capo inizia un nuovo paragrafo, come quando si scrive in una cella di Excel con Alt+Invio. Per tenere un pezzo di testo sulla stessa riga, così che `4` e la sua icona non finiscano su righe diverse, lo si chiude tra due trattini bassi: `_4{moneta}_`. È lo stesso di `[4{moneta}]{nowrap}`. Un trattino basso dentro una parola (`nome_file`) resta com'è; per scriverne uno isolato si usa `\_`.

Dove il testo sta su una riga sola (le celle delle tabelle dei documenti, le etichette dell'anatomia, i testi e le didascalie dello schema del tavolo) si va a capo con `<br>`, che nei campi delle finestre si scrive con Maiusc+Invio o Alt+Invio. È l'unico pezzo di HTML che Stella legge; `\<br>` lo scrive com'è.

### 6.2 Attributi

Le parentesi quadre delimitano il testo e le graffe che seguono dicono come formattarlo: `[Attenzione]{color=red weight=800}`. Gli attributi si separano con spazi.

| Attributo                             | Esempio                                    | Effetto                                        |
| ------------------------------------- | ------------------------------------------ | ---------------------------------------------- |
| `.nome`                               | `[pino]{.keyword}`                         | applica uno stile                              |
| `color=`, `highlight=`                | `{color=#A33A2A}`                          | colore del testo o dell'evidenziazione         |
| `size=`                               | `{size=14}` · `{size=+2}` · `{size=80%}`   | dimensione in pt, relativa o in percentuale    |
| `font=`, `weight=`                    | `{font=Open_Sans weight=800}`              | famiglia (con `_` al posto degli spazi) e peso |
| `stroke=`                             | `{stroke=white/8%}`                        | contorno delle lettere                         |
| `upper`, `lower`, `smallcaps`         | `[Fase]{smallcaps}`                        | maiuscole, minuscole, maiuscoletto             |
| `nowrap`                              | `[4 monete]{nowrap}`                       | la porzione non va a capo                      |
| `left`, `center`, `right`, `justify`  | `{.flavor center}` a inizio paragrafo      | allineamento del paragrafo                     |
| `border=`, `fill=`, `radius=`, `pad=` | `[Rapida]{border=red/0.3 radius=round}`    | riquadro attorno al testo                      |
| `bg=`, `bg-color=`, `bg-size=`        | `[3]{bg=circle bg-color=blue color=white}` | forma o immagine dietro il testo               |

Le forme `circle`, `square`, `rounded`, `hexagon` e `diamond` sono sempre disponibili per `bg=`. Per alzare o abbassare il testo dentro il riquadro senza spostare il riquadro si usa `text-raise=` in pt, anche in uno stile: `.cuore = bg=cuore color=white text-raise=1` (`raise=` invece sposta tutto il riquadro).

### 6.3 Campi, variabili e icone

| Scrivi                                   | Ottieni                                                                             |
| ---------------------------------------- | ----------------------------------------------------------------------------------- |
| `{forza}`                                | il valore del campo `forza` del componente                                          |
| `{spada}`                                | la variabile `spada`: un'icona, un testo, un colore o un valore                     |
| `{spada*3}` · `{spada*forza}`            | l'icona ripetuta tre volte, o tante volte quanto vale il campo                      |
| `{legno}`                                | un'immagine di `assets/` con quel nome, alta quanto la riga                         |
| `{spada tint=red size=150%}`             | l'icona con attributi validi solo per questo uso                                    |
| `{spada stroke=white/0.3}`               | l'icona con un contorno bianco di 0,3 mm (`white/8%`: in % dell'altezza dell'icona) |
| `{pesca:2}` · `{scambia:dai=3:ricevi=1}` | una variabile di testo con parametri (sezione 7.1)                                  |
| `\{`, `\*`, `\[`                         | il carattere letterale                                                              |

Stella conosce da sé alcuni valori, le **variabili di sistema**, che si scrivono come i campi, anche nelle formule: `{project.name}` (il gioco), `{project.author}` e `{project.version}` (da **Informazioni progetto…**), `{set.name}`, `{template.name}`, `{card.number}` (la riga del componente nel set), `{set.rows}`, `{set.cards}` (i componenti con le copie), `{card.copies}`, `{card.copy}` (la copia stampata, per scrivere per esempio `{card.copy}/{card.copies}`), `{card.side}` (`front` o `back`) e `{date}`. Un piè di pagina come `{set.name} {card.number}/{set.rows}` numera i componenti da solo. I nomi cominciano con `card.` anche per segnalini, tessere e gli altri componenti.

Il pulsante **Aiuto** nella barra in alto e nella schermata di ingresso, o il tasto F1, apre un riepilogo del markup, dei campi e delle variabili, delle variabili di sistema, delle formule e delle scorciatoie. La prima scheda, **Primi passi**, riassume i quattro passi da un progetto vuoto ai componenti stampati, con un collegamento alla sezione della guida per ciascuno, i primi video e le parole da conoscere (componente, template, set, livello, abbondanza...). Si apre lì quando il progetto non ha ancora componenti; altrimenti sulla scheda usata l'ultima volta. Le scorciatoie compaiono nella forma del sistema in uso: ⌘ sul Mac, Ctrl su Windows e Linux.

Il pulsante con il simbolo play rosso, nella barra in alto e accanto al **?** delle finestre, apre il video tutorial che spiega la schermata o la finestra in uso, al minuto giusto. Quando i video sono più di uno si apre un elenco con il capitolo di ciascuno. Lo stesso elenco, **Video per questa schermata**, è in cima alla finestra **Aiuto** (F1). I video si aprono nel browser, su YouTube.

**Cercare nella guida.** Il campo **Cerca nella guida…**, sopra le schede, cerca in tutta questa guida. Le sezioni che contengono tutte le parole scritte compaiono in elenco, prima quelle che le hanno nel titolo, con un pezzo del testo e le parole evidenziate; maiuscole e accenti non contano. Un clic sul titolo apre la sezione intera nella finestra, con le immagini; un clic su un'immagine la apre a grandezza piena. **Leggi nella guida** apre la sezione nella guida completa.

**Leggere la guida completa.** **Leggi la guida completa**, in cima alla finestra, apre questa guida dentro l'app: a sinistra l'indice dei capitoli (quello aperto mostra le sue sezioni), a destra una sezione alla volta, con **‹ Precedente** e **Successiva ›** in fondo; **A−** e **A+** rimpiccioliscono e ingrandiscono il testo, e Stella ricorda la grandezza scelta. I link fra le sezioni restano nella finestra; **Apri in una finestra a parte** porta la guida in una finestra sua, che si ingrandisce, si sposta e si tiene accanto a Stella mentre si lavora; **Apri online** apre la stessa sezione nel browser, nella guida della versione di Stella che si usa, e **‹ Tutto l'aiuto** torna alle schede. Dopo la guida c'è il manuale **Programmare il tavolo di gioco**. Esc svuota la ricerca e torna alle schede. Il testo della guida è incluso nell'app, quindi si legge e si cerca anche senza rete; le immagini invece arrivano da GitHub: senza rete un avviso lo dice e al loro posto resta la descrizione.

![La finestra Aiuto, scheda Primi passi](img/aiuto-primi-passi.png)

<table><tr>
<td width="50%"><img src="img/aiuto.png" alt="La finestra Aiuto, scheda Testo"></td>
<td width="50%"><img src="img/aiuto-variabili.png" alt="Le variabili di sistema nella finestra Aiuto"></td>
</tr></table>

### 6.4 Aiuto alla scrittura

Nei campi di testo dell'editor, del modulo del componente e nelle celle della tabella, digitando `{` compaiono i campi e le variabili, con l'anteprima dell'icona, del testo o del colore. ↑ e ↓ scelgono, Invio o Tab inseriscono, Esc chiude. Dentro le graffe compaiono allo stesso modo gli attributi, gli stili e i colori.

Il markup è colorato mentre si scrive. Gli errori, come una variabile che non esiste, sono sottolineati in rosso e compaiono sotto l'anteprima nella sezione **Problemi su questo componente**.

<table>
<tr>
<td width="50%"><img src="img/suggerimenti.png" alt="Suggerimenti mentre si scrive una variabile"></td>
<td width="50%"><img src="img/errori-markup.png" alt="Una variabile inesistente segnalata sotto la carta"></td>
</tr>
</table>

### 6.5 Formattare senza scrivere il markup

Il pulsante **Aa Formatta…** sotto un campo di testo apre l'editor visuale: si seleziona una parte del testo, si scelgono gli attributi e l'app scrive `[testo]{...}`. In fondo si vede il markup risultante. **Salva come stile…** trasforma la formattazione in uno stile del progetto; **Togli la formattazione** rimuove le parentesi. Accanto a **Sfondo** un pulsante apre le miniature: forme predefinite, variabili immagine e immagini del progetto.

![L'editor della formattazione](img/formatta.png)

### 6.6 Il pannello di scrittura

I testi lunghi della carta (la descrizione, gli effetti) nel modulo accanto all'anteprima si vedono già formattati. Un clic sul campo, o su **✎ Scrivi**, apre il **pannello di scrittura** in fondo alla colonna centrale: sopra restano la griglia o la tabella, per passare da una carta all'altra, e l'anteprima resta a destra e cambia mentre scrivi. Il testo è grande e scritto come sulla carta. Per i testi corti (nome, numeri) il campo resta quello di sempre, con **✎** accanto per aprire il pannello.

La barra del pannello ha **B** e **I**, **Colore** (i colori del progetto o un altro colore), **Non spezzare** (il testo scelto non va a capo, come `_4{moneta}_`; una linea tratteggiata lo mostra nel pannello), **Paragrafo** (allineamento a sinistra, al centro, a destra o giustificato, e **Righe bilanciate**, per i paragrafi in cui sta il cursore: `{center}`, `{balance}`), **Stile** (gli stili del progetto), **Aa Formatta…** (un riquadro nel pannello con colore, peso, contorno, misura e sfondo, anche un'immagine; **Altro…** apre la finestra di formattazione completa), **+ Icona**, **+ Immagine** (un'immagine del progetto scelta fra le miniature, che entra nella riga come un'icona: `{albero}`), **+ Variabile** (le variabili di testo e di valore) e **+ Campo** (il valore di un altro campo della carta). Icone, variabili e campi entrano come **gettoni**: un gettone si sposta e si cancella intero, e un clic lo apre. Per una variabile con i parametri il riquadro mostra una casella per ogni parametro, con il suo nome: non serve ricordare i due punti. Per un'icona semplice il riquadro mostra anche i colori: il colore scelto vale solo lì (`{spada tint=rosso}`) e non cambia la variabile. Un segno grigio all'inizio di una riga indica lo stile del paragrafo (`¶ .flavor`) o il segno di un elenco o di un titolo: resta com'era.

Con ⚙ › **Codice mentre scrivi** › **Acceso** il codice scritto nel pannello diventa subito ciò che vuol dire: `**testo**` grassetto, `*testo*` corsivo, `_testo_` una porzione che non va a capo, e `- `, `1. `, `# `, `## ` o `> ` all'inizio di una riga un elenco, un titolo o una nota. Scrivendo `{` si apre l'elenco dei campi della carta, delle variabili e delle immagini; ↑↓ scelgono, Invio o Tab inseriscono il gettone, Esc chiude l'elenco. `{nome}` scritto per intero diventa un gettone appena chiudi la graffa, se il nome esiste; un nome sconosciuto resta testo, con le graffe. `[testo]{.stile}` diventa la porzione con quello stile (dopo `]{` l'elenco propone gli stili), e vale anche con gli altri attributi, come `[testo]{color=red}`: si applica quando dopo la graffa scrivi uno spazio o un segno di punteggiatura, o vai a capo. Di base è spento: chi non vuole usare il codice scrive solo testo e mette campi, variabili e formattazione con i pulsanti.

Il testo si salva da solo mentre scrivi e ⌘Z / Ctrl+Z annulla. **‹/› Codice** mostra il testo con il markup, come è scritto nel file, con i colori e i suggerimenti del [capitolo 6.4](#64-aiuto-alla-scrittura). **✕ Chiudi** (o Esc) chiude il pannello. Nel file non cambia nulla: il pannello scrive lo stesso markup che si scriverebbe a mano.

Nell'editor del template **✎ Scrivi** accanto al testo di un livello apre lo stesso pannello sotto la tela, che si restringe ma resta visibile.

Dal pannello si crea anche ciò che manca, senza uscire dal set e con l'anteprima sempre in vista; il riquadro si apre sopra il testo:

- **+ Icona → Nuova icona…**: prima si sceglie il tipo di icona. **Immagine semplice** è un'immagine con un colore e uno sfondo (sotto). **Numero o testo sopra** scrive un valore sopra un'immagine o una forma, diverso a ogni uso (monete, punti, costi): scegli l'immagine, il colore del testo e un valore di prova, e **Crea e inserisci** crea una variabile di testo come `[{n}]{bg=moneta color=white}` con il parametro `n`, inserita come `{moneta2:3}`. Si trova fra le **Icone** e si modifica come gli altri testi formattati; il valore si cambia con un clic sul gettone. **Immagine composta** mette insieme più immagini, forme e testi a livelli, come un piccolo template: parte da un cerchio con il valore `n`, e **Modifica i livelli…** apre l'editor dei template a tutto schermo, con **Annulla** e **Salva l'icona**. Un livello con il nome di un parametro mostra il valore del richiamo (`{costo:3}`), come una colonna; nei testi dell'icona il parametro si scrive `{n}`. I parametri si aggiungono e si rinominano nella finestra della variabile, come per i testi. L'icona ha sempre la sua misura, alta quanto la riga, e si usa anche come sorgente di un livello immagine. Nell'editor dei template, su un gruppo, **Salva come icona…** trasforma il gruppo in un'icona composta: al suo posto resta un livello immagine che la richiama, e i testi spuntati diventano parametri (un testo che leggeva una colonna passa il campo, `{valore:forza={forza}}`, così ogni carta mostra ancora il suo valore).
- **Immagine semplice**: scegli l'immagine (quelle del progetto, i tuoi file o la raccolta di icone), il colore, lo sfondo (una forma, un'immagine o un'altra icona) con il suo colore e la misura; **Altro** apre le impostazioni di dettaglio della finestra della variabile: dimensione esatta, spostamento in alto, rotazione, ribaltamento, opacità, contorno e spazio attorno allo sfondo. Il nome viene dall'immagine e si può cambiare. **Crea e inserisci** aggiunge la variabile icona al progetto e la mette nel testo.
- **Salva come variabile…**: nel riquadro di **Aa Formatta…**, sotto le scelte, o da **+ Variabile → Salva la selezione come variabile…**, che apre lo stesso riquadro. Il testo scelto, con la formattazione scelta lì, diventa una variabile di testo, e al suo posto resta il gettone. I campi della carta che il testo usa diventano parametri con lo stesso nome, e il richiamo passa loro il valore del campo (`{danni:forza={forza}}`): sulla carta non cambia nulla, e altrove la stessa variabile si usa con altri valori. Anche i numeri scritti nel testo possono diventare parametri: per un numero bianco con il contorno nero sopra una moneta scrivi 3, lo selezioni, in **Aa Formatta…** scegli colore, contorno, peso e sfondo `moneta`, poi **Salva come variabile…** con «3 diventa un parametro» e il nome `n`; nel testo resta `{soldi:n=3}`, e altrove **+ Variabile → soldi** chiede il numero.
- **Stile → Salva come stile…**: con il cursore in un testo colorato o formattato, salva colore e formattazione (grassetto e corsivo compresi) come stile del progetto e li sostituisce con lo stile. Cambiando lo stile cambiano tutti i testi che lo usano.

## 7. Variabili e stili

### 7.1 Variabili

Le variabili stanno nella scheda **Icone e testi** del pannello **Stili e variabili**: **Tutti**, **Icone**, **Testi**, **Colori** e **Valori** mostrano un tipo alla volta. Si creano con il + (una variabile nuova parte dal tipo scelto) e si modificano con un clic. La finestra della variabile si apre attaccata al lato sinistro e lascia visibile il resto dell'app: le carte nell'anteprima cambiano mentre si sceglie, e diventano definitive con **Salva variabile**. In alto c'è una frase di prova grande; sotto, le scelte di tutti i giorni (per un'icona l'immagine, il colore, lo sfondo e la misura, a pallini e pulsanti; per un testo il pannello di scrittura, con **+ Parametro** per inserire i parametri). **Altro** apre il resto (tipo, gruppo, regolazioni di dettaglio, traduzioni) e **‹/› Codice** mostra come richiamarla. Ce ne sono quattro tipi:

- **Icona**: un'immagine di `assets/` con tinta, dimensione rispetto alla riga, spostamento verticale, rotazione, ribaltamento, opacità e **Contorno** (colore e spessore, in mm o in % dell'altezza dell'immagine, che segue la sagoma dell'icona). Con **Colore del testo in cui è inserita** l'icona prende il colore del testo. **Sfondo** mette dietro l'immagine una forma (circle, square, rounded, hexagon, diamond), un'immagine o un'altra variabile immagine, con **Colore dello sfondo** e **Spazio attorno** (lo spazio tra l'immagine e il bordo dello sfondo). Sfondo e contorno valgono ovunque si usi la variabile: nei testi, nei livelli immagine, nei documenti e nello schema del tavolo (un livello immagine con un contorno suo tiene quello; l'export Word non ha il contorno). Per esempio una variabile `acqua` con l'icona di una goccia, tinta bianca e sfondo `circle` rosso mostra la goccia bianca in un cerchio rosso.
- **Testo**: un testo, anche formattato, che sostituisce `{nome}`. Può richiamare altre variabili. Può avere **parametri**, valori diversi a ogni uso: si aggiungono con **Aggiungi parametro** nella finestra della variabile, si chiamano con un nome e nel testo si scrivono tra graffe. Con `scambia` = `Dai {dai}, ricevi {ricevi}` e i parametri `dai` e `ricevi`, `{scambia:dai=3:ricevi=1}` scrive «Dai 3, ricevi 1». Accanto al nome, **base** è il valore che il parametro prende quando il richiamo non lo dà: con base 1 per `ricevi`, `{scambia:dai=3}` scrive «Dai 3, ricevi 1». Vale anche per i parametri delle immagini composte. Gli argomenti con il nome si scrivono nell'ordine che si vuole (`{scambia:ricevi=1:dai=3}` è lo stesso); senza nome si prendono nell'ordine dei parametri, quindi `{scambia:3:1}` scrive la stessa frase, e quelli senza nome riempiono i posti rimasti liberi. Gli argomenti si dividono con i due punti o con il punto e virgola, come in Excel (`{scambia:3;1}`), e prima di un argomento con il nome basta uno spazio (`{scambia:dai=3 ricevi=1}`). Un argomento tra virgolette resta intero anche se contiene `:`, `;` o spazi: `{effetto:"Pesca: 2 carte"}`, `{scambia:dai="3; o 4"}`. Un argomento può essere un campo (`{pesca:quante={forza}}`) e la stessa variabile si può usare più volte nello stesso testo. Per un'icona con un numero sopra basta una variabile di testo come `moneta` = `[{n}]{bg=oro color=white}`, con il parametro `n`, usata come `{moneta:3}`.

  Per il singolare e il plurale, `{quante|carta|carte}` scrive la prima parola se il parametro vale 1, altrimenti la seconda: con `pesca` = `prendi {quante} {quante|carta|carte}`, `{pesca:1}` scrive «prendi 1 carta» e `{pesca:quante=3}` «prendi 3 carte»; una terza parola, facoltativa, vale per lo zero (`{quante|carta|carte|nessuna carta}`), e un argomento che non è un numero prende il plurale. Un parametro che manca resta vuoto ed è segnalato tra i problemi del componente con il suo nome; un due punti o un punto e virgola dentro un argomento senza virgolette si scrive `\:` o `\;`. Nella finestra della variabile ogni parametro ha un valore di **prova** per la frase in alto; scrivendo `{` nel testo i parametri compaiono tra i suggerimenti, e scrivendo `{scambia:` in un testo del template o in una cella compaiono i nomi ancora da dare. Nel testo della variabile un parametro vince su un campo o una variabile con lo stesso nome. Rinominare un parametro cambia il testo e i richiami con il nome in tutto il progetto (template, celle, altre variabili, documenti).

  Le variabili create prima di questa versione usano i numeri: `{1}`, `{2}` nel testo prendono il primo e il secondo argomento, e continuano a funzionare. **Dai un nome a {1}, {2}…** li trasforma in parametri con nome (`param1`, `param2`) da rinominare; i richiami già scritti, come `{scambia:3:1}`, restano validi.

- **Colore**: un colore con un nome, utilizzabile in ogni proprietà colore e negli attributi del markup. Una variabile con il nome di un colore predefinito (per esempio `red`) lo ridefinisce in tutto il progetto.
- **Valore**: un testo o un numero, utilizzabile nei testi e nelle formule (per esempio il numero massimo di carte in mano).

<table>
<tr>
<td width="50%"><img src="img/variabile-icona.png" alt="Una variabile icona"></td>
<td width="50%"><img src="img/variabile-testo.png" alt="Una variabile di testo"></td>
</tr>
</table>

In cima alla finestra una frase di prova mostra il risultato. Rinominare una variabile aggiorna i richiami nei template, nelle celle, nelle altre variabili, negli stili e nei documenti. Una variabile non deve avere il nome di un livello o di una colonna: `{nome}` mostrerebbe il campo e non la variabile. La finestra lo segnala mentre si scrive il nome, e il componente lo segnala tra i suoi problemi.

### 7.2 Stili di testo

Uno stile raccoglie attributi del testo con un nome: si applica a un paragrafo (`{.nome}` a inizio riga) o a una porzione (`[testo]{.nome}`). Modificando lo stile cambiano tutti i componenti che lo usano. Uno stile può basarsi su un altro ed ereditarne gli attributi.

`heading1`, `heading2` e `note` esistono in ogni progetto e corrispondono a `#`, `##` e `>`; si possono ridefinire.

![L'editor di uno stile](img/stile.png)

### 7.3 Scegliere un colore

Il quadratino accanto a ogni campo colore apre il selettore: l'area grande sceglie saturazione e luminosità, le due barre sotto la tonalità e la trasparenza. Il codice esadecimale si scrive nel campo accanto all'anteprima; **RGB** e **HSL** cambiano i tre campi numerici (le frecce su e giù li cambiano di 1, con Maiuscolo di 10). Il contagocce prende un colore da qualunque punto dello schermo, anche da un'altra finestra.

Sotto ci sono i colori del progetto: prima le variabili colore, segnate da un punto nell'angolo, che si scrivono per nome e mostrano il nome della variabile passandoci sopra; poi i codici usati nel progetto (template, stili, variabili e fogli), dal più usato, senza quelli uguali a una variabile. In fondo gli ultimi colori scelti, comuni a tutti i progetti. Esc o un clic fuori chiudono il selettore. **Nessuno** scrive `none`, cioè nessun colore: un riempimento trasparente o un contorno assente.

![Il selettore colore](img/colore.png)

## 8. Immagini, icone e font

### 8.1 Immagini del progetto

Le immagini stanno in `assets/`, anche in sottocartelle, nei formati SVG, PNG, WebP e JPG. Ovunque si indichi un'immagine basta il nome del file, senza cartella né estensione. Se due file hanno lo stesso nome (per esempio `spada.png` e `spada.svg`) l'app lo segnala e chiede di aggiungere l'estensione o la cartella.

Il pulsante con l'immagine accanto ai campi apre le miniature degli asset, con ricerca e filtro per cartella. **Aggiungi immagini…** copia file dal computer nel progetto (un file con lo stesso nome non viene sovrascritto: la copia prende un numero); si possono anche trascinare dal computer sulla finestra delle miniature, e se è una sola viene scelta subito. Le immagini nuove, in qualunque modo arrivino (scelte, trascinate su tela, tabella o modulo, scaricate), vanno nella **Cartella** indicata accanto: di base `images`, cioè `assets/images`. Si sceglie una cartella che c'è già o se ne scrive una nuova, anche dentro un'altra (`images/Eroi`); la scelta vale per tutto il progetto e resta salvata con lui. Lo sfondo delle miniature si sceglie tra **Nessuno sfondo** (a scacchi, mostra la trasparenza), **Chiaro** e **Scuro** (per vedere le icone bianche); la scelta vale per tutte le finestre con le miniature e viene ricordata.

**Da internet…** prende un'immagine da un indirizzo (PNG, JPG, WebP o SVG) in due modi:

- **Scarica nel progetto** salva il file nella cartella delle immagini nuove (di base `assets/images`) con il nome scelto. L'immagine fa parte del progetto e funziona anche senza rete; l'indirizzo resta nei crediti, e con il file selezionato nella scelta delle immagini **Riscarica** lo aggiorna dal sito.
- **Usa il collegamento** scrive l'indirizzo `https://...` al posto del nome del file. Lo stesso si può scrivere a mano nel campo dell'immagine, in una colonna o in una variabile icona. Ogni computer scarica l'immagine la prima volta e ne tiene una copia, che usa anche senza rete; **Riscarica**, nella scelta delle immagini, la aggiorna. Un collegamento che non funziona si vede come un'immagine mancante ed è segnalato quando si esporta.

**Codice QR…** crea un codice QR da un testo o da un indirizzo, per esempio il link al regolamento o a un video: l'immagine diventa `qr:` seguito dal testo, e si disegna nera su bianco con un piccolo margine bianco, senza tinta né regolazioni, perché si possa leggere. Lo stesso si può scrivere in una colonna o in una formula, anche con un campo: `qr:{link}` fa un codice diverso per ogni componente. Conviene un riquadro di almeno 15 mm di lato.

Nell'app web si scaricano solo le immagini dei siti che lo permettono; per gli altri conviene salvare l'immagine sul computer e usare **Aggiungi immagini…**.

![La scelta di un'immagine](img/scegli-immagine.png)

La scheda **Immagini** di **Gestisci il progetto** ([3.1](#31-gestire-il-progetto)), che si apre anche con **Gestisci…** nella scelta delle immagini, mostra tutte le immagini con sotto dove sono usate. In alto si filtrano: **Nei template** (scritte in un template), **Solo nei set** (le sceglie una colonna o una formula delle carte), **Nei documenti** e **Non usate**. **Mostra raggruppate per** le divide per cartella o per template: cambia solo la vista, i file restano dove sono. Selezionando un'immagine si vede a destra in quali template, set, documenti e variabili compare.

- Per eliminare, seleziona una o più immagini (⌘/Ctrl+clic, ⇧+clic o un rettangolo trascinato da uno spazio vuoto) e premi **Elimina** o Canc / ⌫. Se un'immagine è ancora usata l'app lo dice prima. Le immagini eliminate vanno nel cestino del progetto (**Cestino…** nel menu del progetto), da cui si rimettono al loro posto.
- **Sposta in cartella…** mette le immagini in una cartella di `assets`, già esistente o nuova, anche dentro un'altra (`images/Eroi`). Le carte continuano a trovarle, perché basta il nome; i riferimenti scritti con la cartella si aggiornano da soli.
- **Aggiungi immagini…** e **Importa icone…** portano immagini nel progetto anche da qui, e le immagini trascinate dal computer sulla scheda vanno nella **Cartella** scelta; con il raggruppamento per cartella, un'immagine lasciata su un gruppo va in quella cartella. Le immagini nuove restano selezionate.
- **Crea cartelle per template…** propone di mettere in una cartella con il nome del template le immagini che usa solo quel template, e prima di spostarle dice quante sono e dove vanno.

Le icone a un colore (SVG nere su fondo trasparente) si ricolorano con la proprietà **Colorazione** del livello o con la tinta della variabile. La colorazione si stende sopra l'immagine: un colore pieno la ricolora del tutto, un colore semitrasparente la tinge solo in parte. Per esempio nero al 20% (`#00000033`) scurisce un bosco, e l'immagine resta opaca.

**Scomponi in forme…**, nelle proprietà di un livello immagine SVG (anche nell'editor delle icone composte), trasforma il disegno in un gruppo di livelli forma, uno per ogni forma del file, da cambiare uno per uno: riempimento, contorno, posizione, punti. Il gruppo prende il nome, l'opacità e gli effetti del livello e resta nello stesso punto della carta; adattamento, ritaglio, zoom, rotazione, ribaltamento, colorazione e regolazioni dell'immagine finiscono nelle forme. Quello che usciva dal riquadro resta nascosto da un ritaglio. Serve per ritoccare un'icona o un disegno semplice, non sostituisce un editor vettoriale: si accettano fino a 40 forme, e Stella rifiuta, spiegando il motivo, i disegni con testi, immagini raster, filtri, motivi o ritagli complicati. Le sfumature diventano il loro colore medio e l'app lo dice prima di procedere; **Annulla** riporta l'immagine com'era.

#### Cartelle condivise

Le immagini che usi in più giochi (cornici, icone, simboli) possono stare in una **cartella condivisa**: una cartella qualsiasi del computer, per esempio in Google Drive, che più progetti usano senza copiarla. Modifichi un'immagine lì e cambia in tutti i progetti che la usano.

- Nella scheda **Immagini** di **Gestisci il progetto**, in fondo a destra, **Aggiungi cartella condivisa…** sceglie la cartella. Il progetto la ricorda per nome (di base il nome della cartella, per esempio **Base**), il computer ricorda dove sta: così lo stesso progetto funziona anche su un altro computer, dove la cartella ha un altro percorso. La prima volta che apri il progetto su quel computer, un avviso in cima chiede **Scegli dov'è…**.
- Le immagini condivise si richiamano per nome come le altre. Se il progetto ha un'immagine con lo stesso nome vince quella del progetto: è il modo per avere una versione diversa solo in un gioco (**Copia nel progetto** ne fa una copia). Per usare proprio quella condivisa scrivi `@Base/spada`.
- Da qui le immagini condivise non si eliminano e non si spostano, perché le usano anche altri progetti: si fa dal Finder o da Esplora file (**Mostra nella cartella**). Tornando a Stella le carte si aggiornano da sole.
- La **Cartella** delle immagini nuove può essere la cartella condivisa (`@Base`): le immagini aggiunte vanno lì. Un'immagine trascinata dal Finder o da Esplora file che sta già nella cartella condivisa non si copia.
- Quando il progetto esce dal computer porta con sé le immagini condivise che usa, nella cartella `shared` del progetto: nello **ZIP del progetto**, nel progetto mandato agli ospiti di una **partita in rete**, nei **backup** e nei **pacchetti** di template e set. Chi lo riceve non deve collegare niente.
- Nell'app web si usano solo queste copie dentro il progetto.

#### Libreria di stili, variabili e template

Una cartella condivisa può tenere anche **stili, variabili e template** da riusare in più giochi: i tuoi colori, le icone che richiami sempre con lo stesso nome, gli stili di testo dei tuoi regolamenti, la cornice di carta da cui parti per ogni prototipo. Stili e variabili stanno in un solo file della cartella condivisa (`stella-library.json`), accanto alle immagini; ogni template è un pacchetto nella sua cartella `stella-templates`.

La libreria tiene anche i **pezzi**: gruppi di livelli che vuoi riusare, come un bollino del costo, una cornice o una barra del titolo. Per salvarne uno, seleziona un livello o un gruppo nell'editor del template (o più livelli), apri la scheda **Livello** delle proprietà e premi **Aggiungi alla libreria…** (lo stesso comando è nel menu del tasto destro dell'elenco dei livelli): dai un nome al pezzo e va nella libreria della cartella condivisa, con le immagini del progetto che usa. Per usarne uno, in un template qualsiasi di un progetto che usa quella cartella, apri gli strumenti in più con **›** e premi **Dalla libreria**, poi **Inserisci**: una copia entra nel template che stai modificando. La copia è tua: cambiarla non cambia la libreria, e un pezzo cambiato nella libreria non cambia i template che l'hanno già preso. Per aggiornare un pezzo, aggiungi i livelli nuovi con lo stesso nome.

- In **Gestisci il progetto**, schede **Template**, **Stili** e **Variabili**, **Libreria…** apre la libreria di una cartella condivisa del progetto.
- **Prendi dalla libreria** elenca che cosa c'è nella libreria e com'è rispetto al progetto: non c'è nel progetto, uguale, diverso, o cambiato nella libreria. Spunta quello che vuoi e premi **Prendi**: le voci si copiano nel progetto. Il progetto tiene la sua copia, quindi funziona anche su un computer che non ha la cartella, e un solo Annulla le toglie.
- **Manda alla libreria** fa il contrario con gli stili e le variabili del progetto. Le immagini del progetto usate dalle variabili scelte si copiano anche loro nella cartella condivisa, allo stesso percorso, così gli altri progetti le trovano.
- I **template** hanno il loro pulsante su ogni riga. **Manda** mette il template nella libreria con tutto quello che gli serve (i template da cui deriva, immagini, font, variabili e stili), come **Esporta pacchetto…** nel menu di un template. **Prendi…** apre la stessa finestra dell'importazione di un pacchetto, dove scegli che cosa fare di quello che il progetto ha già.
- Quando la libreria cambia una voce che questo progetto aveva preso da lì, un avviso in cima al progetto dice quali. **Rivedi…** apre la libreria con quelle voci già spuntate: decidi tu se aggiornare. Una voce che hai cambiato nel progetto e che la libreria non ha toccato non viene mai proposta.
- Uno stile o una variabile presi dalla libreria sono normali stili e variabili del progetto: li puoi cambiare, rinominare o eliminare. Mandarli di nuovo aggiorna la libreria per tutti.

### 8.2 Importare icone

**Importa icone…**, nella scelta delle immagini e nella finestra di una variabile icona, apre tre raccolte incluse nell'app, che funzionano senza rete, e una online:

- **game-icons.net**: circa 4200 icone, con categorie tradotte e ricerca anche in italiano. Licenza CC BY 3.0: gli autori vanno citati (vedi i crediti, [capitolo 11.8](#118-crediti)). **Aggiorna catalogo** scarica le icone pubblicate dopo questa versione dell'app (serve la rete, richiede circa un minuto).
- **Kenney: icone e motivi**: icone per giochi da tavolo e motivi ripetibili, in CC0.
- **Kenney: carte, dadi e pedine**: immagini PNG a colori, in CC0.
- **Iconify (online)**: oltre 200 altre collezioni (Material Design, Tabler, Phosphor, emoji...), cercate su internet. Si scrive nella ricerca per cercare in tutte, oppure si sceglie una collezione a sinistra per sfogliarla. I nomi delle icone sono in inglese.

Si possono scegliere più icone, anche da raccolte diverse, e rinominarle prima di importarle. Le icone finiscono in `assets/icons/` (quelle a colori in `assets/images/`) e la loro provenienza in `assets/sources.json`.

![L'importazione delle icone](img/importa-icone.png)

Ogni collezione di Iconify ha la sua licenza, indicata da un pallino: verde per le licenze libere, blu per quelle che chiedono di citare l'autore, arancione per quelle restrittive per un gioco pubblicato (condivisione allo stesso modo, uso non commerciale, GPL). **Nascondi le licenze restrittive** le toglie dall'elenco e dai risultati. La licenza e l'autore della collezione finiscono nei crediti come per le altre icone.

![Le collezioni di Iconify](img/iconify.png)

### 8.2.1 Cercare immagini

**Cerca immagini…**, nella scelta delle immagini e nella scheda **Immagini** di **Gestisci il progetto**, cerca immagini libere su internet in tre archivi:

- **Openverse**: foto e illustrazioni con licenza libera da Flickr, Wikimedia e altri siti. Senza chiave Openverse concede solo una decina di ricerche al giorno: **Crea una chiave gratuita…** spiega come averne una. Si scrive la propria email e si preme **Registra**; Openverse manda un'email con un collegamento da aprire; poi si torna in Stella e si preme **Controlla**. La chiave resta sul computer, non nel progetto.
- **Texture (Poly Haven)**: circa 900 texture CC0 (legno, pietra, metallo, tessuti) che si ripetono senza giunture. Nell'elenco le anteprime mostrano la texture su una sfera; a destra si vede il file vero, piatto, ripetuto 2×2 per controllare che non abbia giunture. Si sceglie la risoluzione: 1k, 2k (circa 17 cm a 300 dpi) o 4k.
- **Arte antica (Met)**: opere di pubblico dominio del Metropolitan Museum of Art. La ricerca guarda anche i nomi degli artisti.

I tre archivi capiscono solo l'inglese: si cerca _castle_, _dragon_, _wood_, non _castello_. Lo stesso vale per la scheda Iconify delle icone, mentre game-icons.net e Kenney si cercano anche in italiano.

Ogni risultato ha il pallino della licenza come in Iconify. Le immagini CC BY-SA (condivisione allo stesso modo) hanno il pallino arancione e **Nascondi le licenze restrittive** le toglie. A destra si vedono autore, licenza, dimensione di stampa e il collegamento alla pagina d'origine; **Scarica nel progetto** salva il file in `assets/images/` con il nome scelto. Autore, licenza e pagina d'origine finiscono nei crediti ([capitolo 11.8](#118-crediti)).

### 8.3 Font

Il pulsante **Aa** accanto al campo del font apre la scelta dei font, con tre schede:

- **Nel progetto**: i font in `assets/fonts/` e Nunito, il font incluso nell'app.
- **Google Fonts**: il catalogo di Google Fonts (circa 1900 famiglie). Oltre alla ricerca per nome e alle categorie ci sono altri modi di trovare un font.

  **Genere** mostra i font adatti a un tipo di gioco: Fantasy, Horror, Western, Fantascienza, Retrò e arcade, Militare, Bambini, Elegante. **Stile** sceglie uno degli stili che Google dà ai suoi font: temi (medievale, gotico, pennello, consumato, pixel…), feste, sensazioni (calmo, giocoso, vintage…) e classificazione (sans geometrico, serif classico, corsivo formale…). Con un genere o uno stile i font più adatti vengono per primi. Anche la ricerca trova gli stili, in italiano e in inglese: «pennello» o «horror» danno i font con quello stile, dopo quelli che hanno la parola nel nome.

  **Con grassetto e corsivo** lascia solo i font che hanno entrambi, utile per i testi con `**` e `*`; **Alfabeto** lascia quelli con le lettere greche, cirilliche, vietnamite o latine estese. La stella ☆ accanto a un font lo segna tra i **Preferiti**, che valgono per tutti i progetti; **Recenti** mostra gli ultimi font scaricati. Aprendo un font, **Font simili** elenca quelli che danno una sensazione simile, dal più vicino. **Elenco** e **Griglia**, accanto al testo di prova, cambiano la disposizione: la griglia mostra più font insieme.

  Si scelgono gli stili e **Scarica** salva i file in `assets/fonts/`, con la licenza. Le anteprime richiedono la rete; dopo il download il font funziona anche senza. **Aggiorna catalogo** scarica l'elenco più recente, con i font pubblicati dopo questa versione dell'app.

- **Sul computer**: i font installati. **Copia nel progetto** copia i file in `assets/fonts/`, se la licenza lo permette; altrimenti il progetto si vede uguale solo dove quel font è installato.

<table>
<tr>
<td width="50%"><img src="img/font-progetto.png" alt="I font del progetto"></td>
<td width="50%"><img src="img/font-computer.png" alt="I font installati sul computer"></td>
</tr>
</table>

Un font che non si trova viene segnalato sotto il componente e al termine dell'esportazione; il testo usa intanto un font predefinito. Al posto del nome del font si può scrivere una variabile di testo, per esempio `{titoli}`: cambiando la variabile cambia il font di tutti i livelli che la usano.

## 9. Formule e campi calcolati

Un livello con **Prende il valore da: Formula** calcola il proprio valore dagli altri campi del componente.

- **Composizione di testo**: `{nome}.png`, `Forza {forza}`.
- **Calcolo**: se la formula contiene `+ - * /` e il risultato è un numero, si calcola: `{forza}+2`.
- **Espressione**: con `=` iniziale funziona come in Excel. Testi tra virgolette, confronti `= <> < > <= >=`, `&` per unire testi, argomenti separati da `;` (o da `,` seguita da uno spazio). Funzioni: `IF`, `AND`, `OR`, `NOT`, `MIN`, `MAX`, `ABS`, `ROUND`, `FLOOR`, `CEILING`, `UPPER`, `LOWER`, `LEN`, `CONCAT`, `ISBLANK`, `COUNTIN`, `INLIST`, `MOD`, `PICK`, `CELLNUMBER`, `DEAL`, `RAND`, `RANDBETWEEN`.

Le funzioni, con un esempio sulle carte della guida (Drago, forza 4, costo `{oro}{oro}{legno}`):

| funzione                                               | cosa fa                                                                                                                                              | esempio                                                                |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `IF(condizione; se vera; se falsa)`                    | sceglie tra due valori                                                                                                                               | `=IF({forza}>3; "Forte"; "Debole")` → Forte                            |
| `SWITCH(valore; se vale; allora; …; altrimenti)`       | il risultato del primo caso uguale al valore; l'ultimo argomento, se resta da solo, vale per tutto il resto; al posto di tanti IF uno dentro l'altro | `=SWITCH({nome}; "Drago"; "rosso"; "Orco"; "verde"; "grigio")` → rosso |
| `AND`, `OR`, `NOT`                                     | combinano condizioni                                                                                                                                 | `=IF(AND({forza}>3; {costo}<>""); "sì"; "no")` → sì                    |
| `MIN`, `MAX`                                           | il numero più piccolo o più grande                                                                                                                   | `=MAX({forza}; 3)` → 4                                                 |
| `ABS`                                                  | il numero senza segno                                                                                                                                | `=ABS({forza}-6)` → 2                                                  |
| `ROUND(numero; decimali)`, `FLOOR`, `CEILING`          | arrotondano                                                                                                                                          | `=ROUND({forza}/3; 1)` → 1.3                                           |
| `UPPER`, `LOWER`                                       | maiuscole e minuscole                                                                                                                                | `=UPPER({nome})` → DRAGO                                               |
| `LEN`                                                  | quanti caratteri ha il testo                                                                                                                         | `=LEN({nome})` → 5                                                     |
| `CONCAT`                                               | unisce i testi (come `&`)                                                                                                                            | `=CONCAT({nome}; " "; {forza})` → Drago 4                              |
| `ISBLANK`                                              | vero se il valore è vuoto                                                                                                                            | `=IF(ISBLANK({nota}); "-"; {nota})` → -                                |
| `COUNTIN(testo; cercato)`                              | quante volte un testo ne contiene un altro                                                                                                           | `=COUNTIN({costo}; "oro")` → 2                                         |
| `COUNTICONS(testo)`                                    | quante icone ci sono nel testo: `{fuoco}` conta 1, `{fuoco*3}` conta 3                                                                               | `=COUNTICONS({costo})` → 3                                             |
| `INLIST(valore; elenco)`                               | vero se il valore è nell'elenco; `1-5` vale per i numeri da 1 a 5                                                                                    | `=INLIST({tipo}; "drago, orco")` → vero per un orco                    |
| `MOD(numero; divisore)`                                | il resto della divisione                                                                                                                             | `=MOD({cell.index}; 10)` → 0 ogni dieci caselle                        |
| `PICK(n; valore1; valore2; …)`                         | l'n-esimo valore, ricominciando dopo l'ultimo                                                                                                        | `=PICK({forza}; "spada"; "scudo"; "mano")` → spada                     |
| `CELLNUMBER(verso; ordine; percorso; caselle; inizio)` | il numero continuo della casella: `"up"`/`"down"`, `"rows"`/`"columns"`, `"straight"`/`"snake"`/`"path"`, `"all"`/`"visible"`                        | `=CELLNUMBER("up"; "rows"; "snake"; "all"; 1)` → 1 2 3 4 / 8 7 6 5     |
| `DEAL(voce; quante; voce; quante; …)`                  | distribuisce a caso le voci nelle caselle visibili, ognuna quante volte dici: `4`, `3-5`, `2-`, `-3` o vuoto                                         | `=DEAL("spada"; 4; "scudo"; "")` → 4 spade, il resto scudi             |
| `RAND()`                                               | un numero a caso da 0 a 1                                                                                                                            | `=IF(RAND()<1/4; "rara"; "comune")` → rara su circa una carta su 4     |
| `RANDBETWEEN(da; a)`                                   | un numero intero a caso tra i due, compresi                                                                                                          | `=RANDBETWEEN(1; 6)` → 4                                               |

La finestra **Aiuto** (F1), scheda **Formule**, ha la stessa tabella con il risultato calcolato sui componenti del progetto aperto.

**Numeri a caso e seed.** `RAND`, `RANDBETWEEN`, `DEAL` e `{cell.random}` danno numeri a caso che però restano uguali a ogni disegno dello stesso componente: l'anteprima, la stampa e l'esportazione mostrano le stesse carte. Due chiamate nella stessa formula danno numeri diversi; la stessa formula scritta in due livelli dà lo stesso numero, quindi per riusarlo conviene metterla in un livello **Valore** e richiamarlo con `{nome}`. I numeri dipendono dal **seed** del set: un set che usa il caso (nelle formule o con **Genera** a caso, sezione 10) ha nella barra il tasto **🎲 Rigenera**, che sceglie un nuovo seed e quindi un'altra estrazione, e il campo **Seed**, dove si può riscrivere il numero di un'estrazione che piaceva. Lo stesso seed dà sempre le stesse carte; ⌘Z / Ctrl+Z torna a quelle di prima. Il seed si salva nel progetto e si mostra sulle carte con `{set.seed}`. Un set senza seed usa i numeri di base, gli stessi delle versioni precedenti.

![Rigenera e il seed nella barra del set](img/rigenera.png)

**Numeri con la virgola.** Di base Stella scrive i numeri con il punto: `=ROUND(7/3; 2)` dà 2.33. Per la virgola apri **Progetto › Localizzazione…** e, nella riga della lingua principale, scegli **Numeri: 1.234,5**. Da quel momento i numeri sui componenti si scrivono con la virgola, sia quelli del foglio sia i risultati delle formule, e nelle formule si scrive `2,5`: per questo gli argomenti vanno separati con `;`.

Il punto delle migliaia compare solo dove la cella del foglio ha un formato con le migliaia (in Excel, _Usa separatore delle migliaia_); i risultati delle formule non lo hanno, così un anno resta 2026. I nomi dei file, i colori e le misure calcolati non cambiano. Senza la virgola, `=MIN(2,5; 3)` dà l'errore _write 2.5 with a dot_: si scrive `2.5`.

Nell'esempio il livello `rango` mostra "Eroe" o "Gregario" secondo la forza. Sotto la formula compare il risultato per il primo componente del set.

![Una formula su un livello di testo](img/formula.png)

Il livello **Valore** (strumento #) non si disegna: contiene un valore del componente da usare nelle formule e nei testi degli altri livelli come `{nome}`. Nell'esempio, il livello `punti` delle carte mercato conta le risorse con `COUNTIN` e il livello `punti_testo` lo mostra. Un livello Valore può usare nella formula altri livelli Valore, in qualunque punto dell'elenco dei livelli si trovino: Stella calcola prima quelli che la formula richiama.

![Un livello valore con una formula](img/livello-valore.png)

Un livello valore può dare anche un colore: nei campi colore (riempimento, colore del testo, contorno, ombra, tinta) si scrive `{nome}` del livello, che il menu del campo propone. Il valore calcolato può essere un codice come `#A33A2A`, un nome di colore o una variabile colore, per esempio `=IF({forza}>3; "rosso"; "blu")`. Se il valore è vuoto il colore è trasparente.

Anche un livello di testo si richiama con `{nome}`: un altro testo dello stesso componente lo ripete com'è su quella carta, con le sue variabili, anche con parametri, e i suoi campi. Per esempio il fronte di un regolamento da piegare può ripetere un testo del retro con `{pagina2}`. Il testo richiamato può a sua volta richiamarne altri, fino a cinque livelli.

Un campo vale, in ordine di precedenza: il livello valore calcolato, la cella non vuota della riga, il valore scritto nel template. Gli errori delle formule compaiono sotto il componente e nel pannello delle proprietà.

### 9.1 L'assistente formule

Il tasto **fx**, accanto al titolo **Prende il valore da**, apre l'assistente. Su un livello con **Campo** o **Fisso**, confermando la formula il livello passa a **Formula**. C'è anche accanto al **Filtro** del generatore (sezione 10), dove la formula deve dare vero o falso.

Con una formula vuota l'assistente chiede **Cosa vuoi fare?** e propone i casi frequenti come schede: un valore diverso secondo una condizione, cambia qualcosa ogni N caselle (o componenti), alterna due valori, scacchiera, scorri un elenco, scegli a caso, mostra solo se un campo non è vuoto, basso/medio/alto, calcola un numero, unisci testi e campi e, sui livelli di testo, **Ripeti un'icona** («Mostra l'icona spada tante volte quanto forza», come `{spada*forza}` nel testo). Accanto al filtro del generatore le schede sono condizioni (confronta un campo con un valore, un campo non è vuoto). **La scrivo io** passa alla modalità avanzata.

![La schermata iniziale dell'assistente](img/assistente-formule-inizio.png)

Scelta una scheda, la formula compare come una frase da completare, già riempita con valori sensati: per esempio **Ogni 10 caselle, mostra "Sì" altrimenti "No"**. Ogni spazio è un pulsante: quello selezionato ha sotto il selettore.

Per uno spazio di testo (**Cosa mostrare**, **Altrimenti**…) il selettore mostra prima l'elenco da cui scegliere; se lo spazio contiene un solo campo o un testo semplice, il testo è riassunto in una riga **Testo: {forza} · modifica**. **modifica** apre il campo del testo, che si apre da solo quando lo spazio contiene già un testo misto (come «Forza {forza}») o formattato. Nel campo si scrive e le schede **Campo**, **Componente e casella** e **Variabile** inseriscono il valore scelto dove c'è il cursore, come `{forza}` o `{cell.index}`; **Formatta…** dà colore, peso e gli altri attributi a tutto il testo, per esempio il numero della casella in rosso ogni sei caselle. **Altro…** mostra le schede restanti (**Numero**, **Colore**, **Formula** per annidare una funzione…), che sostituiscono il contenuto dello spazio.

Sotto la frase il risultato sul primo componente e, dentro una griglia, quello delle prime caselle; **Mostra formula** apre il testo della formula, che si può anche scrivere a mano. Aprendo una formula esistente che corrisponde a una delle frasi, l'assistente la mostra già come frase.

![L'assistente formule sul numero del tracciato del punteggio](img/assistente-formule.png)

![Lo spazio «mostra»: il campo del testo e le schede che ci inseriscono campi e variabili](img/assistente-formule-testo.png)

**Funzioni annidate.** In uno spazio si può mettere un'altra funzione: la scheda **Formula** del selettore propone in alto **Cosa vuoi metterci?**, con gli stessi casi della schermata iniziale (le condizioni in uno spazio di condizione, i calcoli in uno spazio di numero), e sotto **Tutte le funzioni**. Il caso scelto compare come una frase più piccola dentro la frase, in un riquadro tratteggiato con il nome dello spazio in alto: per esempio «Se forza è maggiore di 3 mostra [Ogni 10 caselle, mostra… altrimenti…] altrimenti…». Un clic sul nome del riquadro lo sceglie per cambiarlo o svuotarlo.

Una condizione con **Se** ha **+ e anche** e **+ oppure**, che aggiungono un confronto (`AND`, `OR`): «Se forza è almeno 3 e costo è minore di 2»; la **×** accanto a un confronto lo toglie. Se dentro uno spazio c'è una funzione che non ha una frase (per esempio `UPPER`), la formula si apre in **Avanzato**.

![Una formula annidata: due confronti con «e anche» e una frase dentro lo spazio «mostra»](img/assistente-formule-annidata.png)

**Avanzato** mostra la formula come blocchi annidati: ogni funzione ha le sue caselle con un nome (per `IF`: **Condizione**, **Se vero**, **Se falso**) e sotto ogni casella il valore che dà sul primo componente. **Formula** nel selettore raccoglie le funzioni per categoria (**Condizione**, **Selezione**, **Calcolo**, **Testo**, **Ricette**) e **Più casi** mostra una catena di `IF` come elenco di righe **Quando… Allora…** con **Altrimenti** in fondo.

Le funzioni annidate già complete si chiudono in una riga con la loro formula e il risultato sotto; un clic le riapre. **⤢** accanto al nome di una funzione annidata la apre da sola, con il percorso in alto (per esempio **Formula › Se vero**) per tornare indietro. **Guidato** torna alla frase quando la formula ha ancora quella forma; **Ricomincia** riporta a **Cosa vuoi fare?**. **Usa la formula** scrive la formula nel campo; una formula aperta e non cambiata resta com'era.

![Avanzato: la funzione annidata aperta da sola, con il percorso in alto](img/assistente-formule-avanzato.png)

Su un livello **griglia** la formula vale per tutta la griglia (per esempio il colore delle caselle di una plancia): per cambiare colore, contorno o visibilità di alcune caselle si usano le **regole delle caselle**, per cambiare testi e disegni casella per casella la formula va su un livello del **contenuto delle caselle** (sezione 4.8). Per questo, su una griglia senza contenuto, la sezione **Contenuto delle caselle** ha **Inserisci un contenuto in tutte le caselle**: con **Valore** crea un testo nella prima casella, dentro un gruppo della griglia, e apre subito l'assistente. La stessa finestra si apre dalla schermata iniziale dell'assistente con **Varia casella per casella**.

![I pulsanti che creano il contenuto delle caselle](img/griglia-contenuto-crea.png)

## 10. Generare i componenti

**Genera…**, nel ▾ accanto a **+ Carta**, crea le righe combinando insiemi di valori. Ogni insieme ha una colonna di destinazione, un elenco di valori (uno per riga o separati da virgole; `1-5` diventa 1, 2, 3, 4, 5) e quanti valori mettere su ogni componente. La colonna si sceglie da un elenco con le colonne del template e del foglio; **Altra colonna…** permette di scriverne una nuova.

- Più insiemi si combinano in tutti i modi possibili: 6 semi e i numeri 1-5 danno 30 carte.
- Con più valori per componente si sceglie se ammettere le ripetizioni e se conta l'ordine. In **Limiti per valore** si fissano minimo e massimo per ciascun valore.
- **Come icona** scrive ogni valore come `{valore}`, così il testo mostra l'icona con quel nome.
- **Filtro** tiene solo i componenti per cui un'espressione è vera, per esempio `COUNTIN({costo}; "oro") <= 1`.
- **Quanti** ripete le combinazioni: con **Giri** 2 si fanno due giri uguali, uno dopo l'altro; con **Tutti i componenti del set** si ricomincia dalla prima combinazione finché tutte le righe del set sono riempite (12 combinazioni in un set di 24 righe danno due giri).

L'anteprima mostra quanti componenti nasceranno e le prime righe. **Aggiungi in fondo** li accoda, **Sostituisci i componenti** prende il posto di quelli esistenti. **Aggiorna i componenti** scrive solo le colonne generate nei componenti già presenti, una per riga, lasciando le altre colonne come sono: per esempio si generano prima 30 carte da 6 semi e i numeri 1-5, poi con **Da una cartella…** si assegnano 30 ritratti alla colonna del ritratto. Se i componenti generati sono di più, quelli in più si aggiungono in fondo. ⌘Z / Ctrl+Z annulla.

**Generazioni salvate.** Per riusare le stesse impostazioni più avanti, scrivi un nome in **Salva come** prima di generare: le impostazioni (insiemi di valori, filtro, copie, come, quanti, seed e aggiungi/aggiorna/sostituisci) si salvano nel set con quel nome. Senza nome non si salva niente. La volta dopo, **Generazioni salvate** in cima alla finestra compila tutti i campi con le impostazioni di quella che scegli: puoi generare di nuovo così come sono o cambiarle prima. Generando con lo stesso nome la generazione salvata si aggiorna; **Elimina** la toglie dal set, e i componenti che aveva creato restano come sono.

![Il generatore: tre risorse, due per componente, con ripetizioni](img/genera.png)

**A caso.** In cima alla finestra, **Come** passa da **Tutte le combinazioni** ad **A caso**: invece di tutte le combinazioni si generano quanti componenti si vuole (**Quanti**), estraendo i valori a caso. Un insieme può riempire più colonne con **+ Colonna**, e in ognuna si estrae un valore (o più, con **Valori per colonna**): per esempio i numeri `1-4` su text1, text2, text3 e text4 danno a ogni componente quattro numeri a caso tra 1 e 4.

- **Con ripetizioni** acceso è come tirare un dado per ogni colonna; spento è come distribuire carte da un mazzo: lo stesso valore non torna in nessuna colonna dell'insieme.
- **Limiti per valore** conta le presenze in tutte le colonne dell'insieme: con il 4 da 1 a 3 ogni componente ha almeno un 4 e al massimo tre.
- **Filtro** funziona come prima: i componenti che scarta si estraggono di nuovo. **Tutte diverse** scarta i componenti già usciti. Se il filtro o **Tutte diverse** lasciano meno componenti di quelli chiesti, l'anteprima lo dice.
- **Seed** è il numero da cui parte l'estrazione: lo stesso seed dà gli stessi componenti, **Rimescola** ne sceglie un altro. La finestra parte dal seed del set e, generando, lo diventa.
- Il set ricorda le impostazioni dell'ultima generazione a caso: **🎲 Rigenera** nella barra del set (sezione 9) riscrive le stesse righe con un altro seed, senza riaprire la finestra, e **Genera…** si riapre con quelle impostazioni. Le altre colonne e `amount` restano come sono. Una generazione non a caso che sostituisce o aggiorna i componenti toglie le impostazioni ricordate.

![Il generatore a caso: i numeri 1-4 su quattro colonne, il 4 da una a tre volte](img/genera-caso.png)

Nell'elenco dei valori `oro*3` vale oro tre volte: a caso oro esce tre volte più spesso di un valore senza numero. Con **Tutte le combinazioni** il numero non conta.

**In sequenza.** La terza scelta di **Come** scrive i valori di ogni insieme nell'ordine in cui sono scritti, un componente dopo l'altro, e ricomincia quando finiscono: `a, b, c` dà a b c a b c… Qui i valori doppi contano (`a, a, b` sono due a e una b per giro) e `legno*3` vale legno tre volte di seguito. Più insiemi girano ognuno per conto suo: `a, b, c` con `1, 2` dà a1, b2, c1, a2, b1, c2. Con più **Valori per componente**, ogni componente prende i valori successivi della sequenza, uniti con il separatore.

- **Quanti** sceglie tra **Tutti i componenti del set**, che scrive la colonna nelle righe già presenti (**Aggiorna i componenti**), e un numero di **Giri**, cioè quante volte si ripete la sequenza. Se i componenti non sono un multiplo del giro, l'ultimo giro resta a metà.
- **Ordine**: **Come scritto** ripete sempre lo stesso ordine; **Mescola ogni giro** cambia a caso l'ordine dentro ogni giro (ogni giro ha comunque tutti i valori una volta); **Ogni giro un ordine diverso** usa a ogni giro un ordine non ancora usato (con a, b, c ce ne sono sei) e, finiti tutti, ricomincia; **Mescola tutto** mescola insieme i valori di tutti i giri come un mazzo, per esempio `rosso*4, blu*4, verde*4` su 12 carte dà 4 carte per colore in ordine casuale.
- Il **Seed** e **Rimescola** funzionano come a caso. Il filtro non c'è, perché scartare componenti romperebbe la sequenza.

Una sequenza spostata di un posto rispetto a un'altra (a/b, b/c, c/a) si ottiene anche con un campo calcolato: `PICK({card.number}+1; "a"; "b"; "c")`. Vale solo per l'ordine come scritto.

**Varianti e voci di un elenco.** Se il template del set ha delle varianti, o ci sono altri template con le sue misure, tra le colonne c'è anche **template**: sceglie il template di ogni componente. Al posto della casella di testo la finestra mostra i template da spuntare, prima il base e le sue varianti e poi gli altri; lo stesso vale per le colonne dei livelli con la fonte **Elenco**, con le miniature delle immagini e i campioni dei colori. **Tutti** e **Nessuno** spuntano o tolgono tutte le voci. In sequenza e a caso accanto a ogni voce c'è la quantità, che vale come `valore*N`: in sequenza la voce si ripete nel giro, a caso esce più spesso. Per esempio, con tutte le combinazioni, la colonna template con tre varianti e una colonna con i numeri `1-10` danno 30 carte, ogni variante con i numeri da 1 a 10; in sequenza `normale` ×5 e `boss` ×1 danno cinque carte normali e poi una boss, a ogni giro. **Scrivi i valori a mano** apre il testo, per un ordine diverso da quello dell'elenco. I nomi che non corrispondono a nessuna voce si segnalano sotto le voci e in giallo nell'anteprima: un componente con un template che non esiste usa quello del set. Rinominando un template, il nome cambia anche nelle generazioni salvate.

![Il generatore in sequenza: tre colori su tutti i componenti del set, mescolati a ogni giro](img/genera-sequenza.png)

### 10.1 Dividere un'immagine tra i componenti

**Dividi immagine…** distribuisce un'immagine grande tra i componenti del set: messi in griglia uno accanto all'altro, la ricompongono (una mappa divisa in tessere, un'illustrazione su più carte). Si scelgono il livello immagine del template, l'immagine, quante colonne e righe, da quale componente cominciare e l'ordine: per righe (da sinistra a destra, poi la riga sotto) o per colonne. Se mancano componenti se ne aggiungono.

Ogni componente mostra la parte dell'immagine che sta sotto il suo livello, come se l'immagine coprisse tutta la griglia dei componenti rifilati. Stella scrive nelle sue colonne l'immagine (`livello.src`), il ritaglio (`livello.crop`) e l'adattamento **Allunga**; toglie la tinta, così un'icona del template non diventa una sagoma.

L'abbondanza dei componenti interni prende l'immagine di quelli vicini. Per i componenti sul bordo ci sono due possibilità: se l'immagine comprende anche l'abbondanza intorno a tutta la griglia (casella apposita), la usa; altrimenti il livello si ferma al bordo dell'immagine e nell'abbondanza esterna si vede quello che c'è sotto. Le proporzioni giuste dell'immagine sono colonne × larghezza del componente per righe × altezza (più l'abbondanza, se compresa): se l'immagine è diversa la finestra lo dice, perché i pezzi risulterebbero un po' deformati. Si possono dividere i livelli immagine non ruotati e fuori dai gruppi.

## 11. Esportare

**Esporta…** (⌘E / Ctrl+E) apre una finestra che comincia da cosa vuoi fare: **Stampare a casa** (un PDF con i componenti affiancati, fronte e retro), **Tipografia** (un PDF con l'abbondanza e i segni di taglio), **Plotter da taglio** (Cricut, Silhouette e simili, vedi [11.5](#115-plotter-da-taglio)), **Tabletop Simulator** o **Immagini**. Sotto si scelgono i set (il numero accanto al nome dice quante righe hanno) e se ripetere i componenti secondo la colonna `amount`. I componenti si disegnano con lo stesso motore dell'anteprima, comprese le modifiche non ancora salvate.

La finestra ha le opzioni a sinistra e l'anteprima a destra. Le opzioni sono in tre livelli:

- **Le scelte che contano**: le poche che cambiano davvero il risultato, a pulsanti con un disegno (per esempio fronte-retro, segni di taglio, dove salvare per Tabletop Simulator).
- **Sezioni chiuse**: il resto delle opzioni. Il titolo di ogni sezione riassume i valori che contiene, così si controllano senza aprirla; una sezione aperta resta aperta la volta dopo.
- **La frase sopra Esporta**: dice cosa succederà, per esempio «22 componenti in 3 set → 6 pagine A4, un PDF in export», con sotto i dettagli (fogli da stampare, segni di taglio, file .json).

Un'opzione che con le altre scelte non si applica resta visibile ma spenta, con il motivo scritto accanto (per esempio la spaziatura con l'abbondanza, o lo spostamento dei retri senza fronte-retro).

L'anteprima a destra è quella vera: mostra la prima pagina, immagine o foglio che l'esportazione scriverà, e si scorre con ‹ ›. Si disegna solo la pagina mostrata, quindi anche un progetto grande resta veloce; mentre la pagina si prepara c'è **Attendere…** e intanto si possono cambiare le opzioni. **Ingrandisci** apre l'anteprima grande (vedi [11.3](#113-anteprima)).

A esportazione finita, sotto la frase compaiono il numero dei file scritti, gli avvisi e i collegamenti per aprire il file (se sono pochi) o la cartella.

**Ripetere l'ultima esportazione.** Il pulsante **Esporta…** in alto ha accanto un ▾ con **Ripeti l'ultima esportazione** (⇧⌘E / Ctrl+Maiusc+E): esporta di nuovo con le ultime opzioni usate, senza aprire la finestra. L'avanzamento, con **Interrompi**, e poi il risultato compaiono in un avviso in basso a destra, con il collegamento alla cartella. Nello stesso menu ci sono i profili del progetto, che aprono la finestra già impostata, e in fondo le altre esportazioni con il loro oggetto: **Questo documento…** (con un documento aperto), **Pacchetto di …** (il set o il template aperto) e **Progetto in ZIP…**.

### 11.1 Immagini

Formato PNG, JPG, WebP o SVG, risoluzione (150, 300, 600 DPI o personalizzata), abbondanza inclusa o no, fronte, retro o entrambi, sfondo trasparente (dove nessun livello disegna e fuori dagli angoli arrotondati; il JPG è sempre su bianco). I nomi dei file seguono un modello con `%set`, `%n` (numero del componente), `%copy`, `%side` e `{campo}`; una `/` crea sottocartelle.

L'SVG è vettoriale e non ha una risoluzione: si ingrandisce senza perdere qualità e si apre nei programmi di grafica (Inkscape, Illustrator, Affinity). Immagini e font del progetto sono dentro il file; i font installati sul computer no, e chi apre il file deve averli. I testi diventano testi SVG, una riga per elemento, quindi si modificano ma non vanno più a capo da soli.

![Esportazione come immagini](img/esporta-immagini.png)

### 11.2 PDF di stampa

Il PDF è vettoriale, con i font incorporati. Tra le scelte che contano ci sono la carta (pagina e orientamento), l'abbondanza (solo per la tipografia), il fronte-retro e i segni di taglio; con **Retri in pagine a parte** si sceglie anche quali lati stampare. Le sezioni **Disposizione**, **Taglio e angoli** e **Pagine e file** hanno il resto: margini, spaziatura e disposizione (quanti componenti ci stanno, o righe × colonne), e le opzioni qui sotto.

- **Abbondanza**: con l'abbondanza i componenti si toccano e i segni di taglio sono all'esterno.
- **Rotazione**: ruota i componenti se altrimenti non entrano o ne entrano di più.
- **Poster**: divide su più pagine i componenti più grandi della pagina (per esempio una plancia), con una sovrapposizione.
- **Piegatura**: fronte e retro affiancati, da piegare. Di solito il retro sta a destra del fronte e la piega è sul lato destro. Con la **Rotazione** Stella prova anche le altre disposizioni e tiene quella in cui entrano più componenti: il retro sopra il fronte, capovolto, con la piega sul lato in alto, e le coppie girate di 90°. Il riassunto sotto **Disposizione** dice quanti ne entrano e, se serve, «piega in alto».
- **Dadi**: compare quando si esporta un set di facce di dado. **Facce** le mette una accanto all'altra come le carte; **Da piegare** stampa ogni dado aperto, da ritagliare, piegare e incollare (vedi sotto). Con **Facce** ogni riga di un d3 si stampa due volte, una per ognuna delle sue facce, e le facce triangolari (d4, d8, d20) si incastrano una in su e una in giù, così occupano metà spazio: senza abbondanza due facce vicine hanno lo stesso taglio, con l'abbondanza tra i lati resta lo spazio per entrambe.
- **Segni di taglio**: agli angoli o a linee intere, con lunghezza, spessore e colore. **Segni esterni: Fino al bordo del foglio** prolunga le linee di taglio del contorno del blocco di componenti fino al bordo del foglio, per allineare il foglio alla taglierina; i segni tra un componente e l'altro restano come sono, anche nessuno.
- **Fronte-retro**: retri su pagine alternate, girando il foglio sul lato lungo o corto. Scegli lo stesso lato nelle impostazioni della stampante. Se i retri escono spostati rispetto ai fronti, **Spostamento retri** in **Pagine e file** li sposta: vedi _Allineare fronti e retri_ qui sotto.
- **Pagine**: con **Uno dopo l'altro sulla stessa pagina** un set comincia subito dopo il precedente invece che su una pagina nuova (10 + 8 carte con 9 per pagina stanno in 2 pagine invece di 3). Un set con componenti di un'altra misura comincia su una riga nuova, se nella pagina c'è posto. I componenti partono dall'alto della pagina, anche quando non la riempiono, così il taglio comincia sempre dallo stesso bordo.
- **Inchiostro**: solo in **Stampare a casa**. **Bianco e nero** stampa i componenti in grigi; **Bozza** li stampa in grigi più chiari, anche il nero, per consumare meno inchiostro nelle prime prove. In queste due scelte le pagine del PDF sono immagini a 300 DPI, mentre i segni di taglio restano neri.
- **Foglio di prova**: un PDF a parte con tutti i componenti in piccolo.
- **Converti in CMYK**: richiede Ghostscript installato sul computer.

**Allineare fronti e retri.** Molte stampanti stampano il retro di un foglio spostato di un millimetro o due rispetto al fronte. **Spostamento retri** sposta tutti i retri per compensare, e il tasto **Pagina di prova** accanto misura di quanto. I passi sono anche nell'app: sotto **Spostamento retri** apri _Come misurare lo spostamento, passo per passo_.

1. In **Fronte-retro** scegli il lato (lungo o corto) che userai anche nella stampante.
2. Premi **Pagina di prova**: Stella salva `duplex-test.pdf` nella cartella dell'esportazione. Ha due pagine: cinque croci numerate sul fronte e, sul retro, due piccoli righelli accanto a dove ogni croce dovrebbe cadere.
3. Stampalo fronte-retro al 100%, con **Adatta alla pagina** spento.
4. Guarda il foglio controluce con i righelli verso di te: le croci del fronte si vedono attraverso la carta. Prima controlla che accanto al righello 2 ci sia la croce 2. Se c'è la croce 5, nell'angolo opposto, il foglio è stato girato sull'altro lato: cambia il lato nella stampante o in Stella e stampa di nuovo. La croce al centro sembra uguale in entrambi i casi, ma la correzione andrebbe nel verso sbagliato.
5. Guarda solo la croce 1, al centro. Sul righello sotto di lei leggi il numero dove passa la linea verticale della croce: è **x**. Sul righello alla sua destra leggi il numero dove passa la linea orizzontale: è **y**. Tieni il segno meno se c'è: −1 vuol dire che la croce è 1 mm più a sinistra (per x) o più in alto (per y).
6. Nell'app questo passo ha due campi, **Letto sulla croce 1**: scrivi lì i due numeri, con il segno meno se c'è, e premi **Correggi**. Stella sposta i retri di quella misura, partendo da quello che c'è già in **Spostamento retri**, quindi non serve fare somme. Sotto i campi vedi il nuovo **Spostamento retri**.
7. Stampa di nuovo la pagina di prova per controllare. Esce con la correzione che hai appena inserito, quindi ora le croci dovrebbero cadere sullo 0. Se non è così, quello che leggi è la piccola correzione che manca ancora: scrivila in **Letto sulla croce 1** e premi di nuovo **Correggi**, senza rimettere a 0. Stella ricorda lo spostamento per le prossime esportazioni del progetto.

Se qualcosa non torna:

- La croce 1 è sullo 0 ma quelle negli angoli no: la stampante rimpicciolisce o ingrandisce la pagina. Stampa al 100%; nessuno spostamento può correggerlo.
- Dopo la correzione la lettura aumenta invece di andare a 0 (per esempio da −1 a −2): il foglio è girato sull'altro lato. Controlla il passo 4.
- Le letture cambiano da una stampa all'altra: la stampante trascina la carta in modo irregolare e lo spostamento corregge solo la media. Lascia qualche millimetro di abbondanza, o un bordo bianco, intorno ai retri.

**Dadi da piegare.** Con **Da piegare** ogni N righe del set fanno un dado, nell'ordine del foglio: 4 righe per il d4, 6 per il d6, 8 per il d8 e così via, con la riga 1 sulla faccia 1. Il dado è grande quanto il template (una faccia di 20 mm fa un dado di 20 mm); per il d6 e il d3 la faccia deve essere quadrata. Si piegano tutti i dadi tranne il d2, la moneta, che esce come facce da ritagliare e incollare schiena contro schiena.

Il d6 si apre a croce: la faccia 1 al centro, la 6 in fondo alla fila, la 2 e la 5 ai lati, la 3 sopra e la 4 sotto, così le facce opposte fanno 7. Le linguette stanno sui sette lati da incollare, ognuna del colore della faccia da cui parte: è la faccia vista allo specchio, quindi il colore continua oltre la piega. Le facce 3 e 4 non hanno linguette e chiudono il dado.

Il d4, il d8, il d10, il d12 e il d20 escono aperti su un piano, faccia attaccata a faccia, con una linguetta su ogni lato da incollare. Stella sceglie lo sviluppo più compatto, sempre lo stesso per lo stesso dado, e la linguetta è la faccia vicina vista allo specchio, come nel cubo; dove non c'è posto per una linguetta intera, è più stretta o più bassa. Le facce triangolari, pentagonali e ad aquilone hanno il loro contorno come linea di taglio, insieme ai segni di taglio.

Le linguette sono profonde un quarto del lato, tra 5 e 10 mm, così anche un dado piccolo si incolla con le dita; **Linguette** ne sceglie un'altra misura, fino a 20 mm (0 torna a quella automatica). Le linee di taglio e le pieghe tratteggiate ci sono solo con i segni di taglio, nel loro colore e spessore; senza, la piega tra una faccia e la sua linguetta non si vede e si piega lungo il lato della faccia. Con l'abbondanza ogni faccia la tiene sui lati esterni.

Con **Uno dopo l'altro sulla stessa pagina** gli sviluppi dei set che seguono continuano sulla stessa pagina, ogni set su una fila nuova. Gli sviluppi non si ruotano: con dadi grandi una pagina orizzontale ne contiene di più.

![Esportazione in PDF](img/esporta-pdf.png)

![Un dado da piegare, con abbondanza e segni di taglio](img/dadi-da-piegare.png)

### 11.3 Anteprima

L'anteprima accanto alle opzioni mostra in piccolo i file che l'esportazione scriverà, senza scrivere nulla: le immagini con il nome del file, le pagine del PDF, i fogli di Tabletop Simulator. **Ingrandisci** la apre grande, dalla stessa pagina; si scorre con ‹ › o con le frecce.

![Anteprima delle pagine del PDF](img/esporta-anteprima.png)

### 11.4 Tabletop Simulator

Crea per ogni set i fogli di immagini (fino a 10 × 7, con la griglia scelta in automatico per ridurre gli spazi vuoti) e il file del mazzo da caricare in Tabletop Simulator. **Salva in** sceglie se i file vanno nella cartella del progetto, in quella degli oggetti salvati di Tabletop Simulator o in entrambe (la scelta predefinita). Negli oggetti salvati i file vanno di base in **Stella › nome del progetto**, così restano separati dagli altri oggetti e ogni progetto ha la sua cartella; con **Saved Objects** si sceglie un'altra cartella, e dentro Stella crea quella del progetto. Nella sezione **Nome e descrizione** il nickname e la descrizione dei componenti possono venire da un campo; di base sono vuoti.

Con **Copie** attivo, **Copie nel foglio** decide dove finiscono le copie di un componente: una volta sola nel foglio, e il file del mazzo la moltiplica (è la scelta predefinita e tiene i fogli piccoli), oppure ripetute nel foglio quante volte dice `amount`. La seconda serve quando si caricano i fogli a mano in Tabletop Simulator, senza il file del mazzo: ogni posizione del foglio è un componente.

La tabella dei set sceglie per ogni set cosa creare in Tabletop Simulator, nella colonna **Oggetto in TTS** (il menu mostra l'icona di ogni tipo):

- **Carte**: il mazzo dai fogli, come sopra.
- **Segnalini**: un'immagine per componente, ritagliata sulla sua forma (rettangolo, angoli arrotondati, cerchio, esagono o sagoma). Tabletop Simulator ne fa un pezzo spesso con il bordo del colore dell'immagine; sotto mostra il fronte specchiato, quindi il retro del template non si usa.
- **Pedine**: come i segnalini, ma in piedi sul tavolo. Si carica solo il fronte; la parte trasparente resta fuori dalla sagoma.
- **Tessere**: fronte e retro del componente. La forma (quadrata, arrotondata, esagonale o rotonda) viene dalla forma del template; una sagoma diventa un quadrato. **Bordo** è il colore dello spessore.
- **Plance**: come le tessere (fronte, retro, bordo e spessore), ma non si impilano e non vanno in un sacchetto: ogni plancia, copie comprese, arriva sul tavolo accanto alle altre. Hanno sempre gli angoli arrotondati.
- **Dadi**: ogni dado diventa un dado vero, con gli spigoli arrotondati, che si tira e mostra il valore della faccia in alto. Ogni dado ha una riga per faccia, nell'ordine del foglio: la prima riga va sulla faccia 1, la seconda sulla 2 e così via, e le facce opposte fanno N + 1 come nei dadi veri (7 sul d6, 21 sul d20).

  Il d3 è un cubo con le facce 1-2-3-3-2-1; sul d4 il valore è quello del vertice in alto; il d2 è una moneta, che si lancia e mostra testa o croce. Se le righe non bastano per l'ultimo dado, l'ultimo dado ripete le sue prime facce e l'esportazione lo segnala. Le copie del dado sono quelle (`amount`) della sua prima riga. Il valore che Tabletop Simulator mostra quando lo tiri è il campo scelto in **Nome**, oppure il numero della faccia. Il dado è grande quanto il template (la larghezza della faccia), e la moneta è spessa 2 mm. Stella scrive anche il modello del dado (`models/<set>_<dado>.obj`) accanto all'immagine delle facce.

Per segnalini, pedine e tessere c'è lo **Spessore**. I pezzi di un set vanno in un sacchetto, copie comprese; un set con un pezzo solo diventa quel pezzo. Carte, segnalini, pedine e tessere arrivano in Tabletop Simulator nelle proporzioni vere: una carta da 63 mm ha la misura predefinita di Tabletop Simulator, e tutto il resto è più grande o più piccolo in proporzione. I componenti orizzontali, come una plancia larga quanto due carte, restano orizzontali, anche nello zoom con Alt e in mano.

**Tag e snap point.** Nelle proprietà del template, sotto **Componente**, **Tag TTS** dà a ogni componente i suoi tag di Tabletop Simulator, separati da virgole. Ammette i `{campi}`, per esempio `{tipo}, carta`, e un mazzo prende i tag di tutte le sue carte. Due set con lo stesso template possono avere tag diversi: nella tabella dei set, accanto a ogni set, il campo **Tag TTS** parte dai tag del template e, se lo cambi, dà al set i tag scritti lì al posto di quelli del template.

Uno **snap point** è un punto della plancia (o di una tessera, di un segnalino, di una carta) a cui gli oggetti si agganciano quando li si lascia vicino. Ce ne sono due modi:

- lo strumento **Snap** (P) aggiunge un livello che è solo uno snap point: nell'editor è un mirino blu, nelle stampe e nelle immagini non si vede, e il punto è il centro del suo riquadro;
- ogni altro livello ha in fondo alla scheda **Livello** la sezione **Tavolo da gioco**, che nella parte **Tabletop Simulator** ha **Snap point**: il punto va al centro del livello. Per una griglia l'opzione è **Snap point in ogni casella**, comoda per le caselle di una plancia. Uno snap point su un livello del **contenuto delle caselle** si ripete in ogni casella, spostato come il contenuto.
- gli snap point messi nei livelli di un'**immagine composta** valgono su ogni carta che la usa in un livello immagine: si spostano, si ingrandiscono e girano con l'icona nel riquadro del livello, e i loro tag possono leggere i parametri del richiamo, come `{tipo}` in un'icona richiamata con `medaglione:tipo=legno`.

In entrambi i casi **Tag dello snap** fa attirare al punto solo gli oggetti con uno di quei tag (vuoto: tutti), e **Ruotato** fa prendere all'oggetto anche una rotazione: di base quella del livello, oppure un **Angolo dello snap** a scelta.

Sulla tela il mirino ha una freccetta che indica dove va il lato alto dell'oggetto. Gli snap point vengono dal fronte. Il pulsante **Snap** in basso nella tela nasconde i mirini senza togliere gli snap point dall'esportazione; l'occhio nel pannello livelli invece spegne il livello e quindi anche il suo snap point.

**Caricare online (Steam Cloud).** Di base i fogli si richiamano con indirizzi locali, quindi gli oggetti funzionano solo sul computer che li ha esportati. Con **Carica su Steam Cloud** (riga **Online**, solo nell'app per computer) Stella carica immagini e modelli sul tuo Steam Cloud attraverso Tabletop Simulator 2, e gli oggetti in Saved Objects puntano agli indirizzi online: funzionano in multigiocatore e su altri computer, senza passare dal Cloud Manager. Il gioco deve essere aperto (basta il menu principale) con **Settings › Other › Tools › AI Assistant Access** acceso, come è di base: Stella usa lo stesso accesso. I file vanno nella cartella `Stella/<nome del progetto>` del cloud, e alla riesportazione si caricano solo quelli cambiati (Stella li ricorda in `export/tts-cloud.json`). La cartella in Saved Objects c'è sempre.

**Sostituisci i file cambiati**, acceso di base, cancella dal cloud la versione vecchia di un'immagine cambiata, per non riempire lo spazio. Una partita salvata prima della riesportazione perde quelle immagini finché non riprendi l'oggetto aggiornato da Saved Objects; spegnendolo i vecchi file restano. **Pulisci file non più usati…** elenca i file della cartella del progetto sul cloud che nessun oggetto usa più e li cancella solo se lo confermi. Chi conosce l'indirizzo di un file può vederlo.

**Tavolo aperto**, sotto le stesse opzioni, decide cosa succede alla partita aperta in Tabletop Simulator dopo il caricamento. **Non toccarlo** lascia gli oggetti in Saved Objects, da prendere a mano. **Aggiungi gli oggetti** li dispone in righe al centro del tavolo, distanziati secondo la loro misura, accanto a ciò che c'è già. **Aggiorna gli oggetti di Stella** serve per un tavolo già preparato: ogni oggetto esportato da Stella (lo riconosce da un'etichetta nascosta con set e numero) prende tutto dall'esportazione nuova: immagini, nome, descrizione, tag, snap point, misure, scala e spessore. Posizione, rotazione, ordine dei mazzi e carte in mano restano quelli del tavolo. Le carte e i pezzi nuovi vanno accanto al tavolo, a destra, le carte in un mazzetto; quelli che il progetto non ha più restano sul tavolo e Stella li elenca; un pezzo che ha cambiato tipo (una carta diventata segnalino) si ricrea nello stesso posto. Alla fine Stella mostra un riepilogo, e si salva la partita. Le ultime due richiedono che la partita sia ospitata sul tuo computer.

**Registrare un playtest.** **Registra una partita su Tabletop Simulator…**, nella pagina dell'area **Playtest**, registra una partita giocata su Tabletop Simulator: le mosse e le note, con un riassunto alla fine. Apri in Tabletop Simulator la partita con il tavolo del gioco, poi premi quel pulsante in Stella con il progetto del gioco aperto. La finestra controlla che Tabletop Simulator risponda, che il progetto sia stato esportato per Tabletop Simulator e che il tavolo aperto contenga i suoi componenti, e mostra quanti ne riconosce per set. **Avvia registrazione** aggiunge il registratore alla partita aperta, senza ricaricarla e senza cambiare il tavolo salvato.

Durante la registrazione in alto c'è una barra rossa con le mosse registrate e il tempo. Le note si scrivono nella chat di Tabletop Simulator: `note:` seguito dal testo per una nota privata, che gli altri non vedono, e `note+:` per una che vedono tutti. Anche il testo scritto durante la partita nel notebook di Tabletop Simulator diventa una nota. Quando hai finito, premi **Fine test**: la registrazione si ferma solo così, non quando finisce la partita, quindi le note scritte dopo la fine contano ancora.

Stella scrive nella cartella `playtest` del progetto due file con la data e l'ora: il riassunto (`.md`), con una tabella per giocatore, le note con il collegamento alla mossa, tutte le mosse numerate (le note compaiono anche lì, nel momento in cui sono state scritte) e le carte rimaste in mano; e il log completo (`.jsonl`), una mossa per riga, per le statistiche e per un agente IA (comando `stella playtests`). Dopo la prima registrazione compare nella casa dell'area **Playtest** la sezione **Partite registrate**, con i riassunti; **Apri il log** apre il file completo; **Rigenera riassunto** lo riscrive dagli eventi registrati (in un file nascosto accanto), con i nomi attuali dei componenti.

Le carte e i pezzi si riconoscono dalle immagini esportate, e il nome è il campo **Nome dei componenti** del template o la colonna `titolo`/`nome`. Le esportazioni fatte con questa versione o con le successive mettono su ogni componente anche un'etichetta nascosta con il set e la riga. Gli oggetti presi da Tabletop Simulator, come dadi standard e pedine, si registrano con il nome che hanno in Tabletop Simulator, o con il tipo e un codice corto (`d6 3fa1c2`, `meeple 14e45c`); i dadi con il valore uscito. Il registratore usa la porta 39998 del computer: se è occupata (per esempio da Atom o VS Code con l'estensione di Tabletop Simulator) Stella lo dice.

![Esportazione per Tabletop Simulator](img/esporta-tts.png)

### 11.5 Plotter da taglio

**Plotter da taglio** prepara i componenti per una macchina che stampa e taglia: Cricut (Design Space, funzione **Stampa e taglia**), Silhouette, Brother ScanNCut e simili. La stampante stampa il foglio, la macchina legge i segni di registro e taglia lungo il contorno di ogni componente, angoli arrotondati, esagoni, sagome e fori compresi.

Conviene per i pezzi che una taglierina non taglia: segnalini tondi o sagomati, esagoni, pezzi con fori, dadi da piegare. Per le carte rettangolari di solito si fa prima con il PDF con i segni di taglio e una taglierina, perché con Cricut su A4 entrano solo 6 carte poker per foglio.

I programmi di queste macchine accettano un'immagine non più grande di un'area fissa, che dipende dalla carta: **Macchina** e **Carta** la scelgono e i due campi accanto la cambiano a mano. L'area di Cricut è a gradini, perché negli angoli ci sono i segni di registro: su A4 una fascia larga 18,2 × 20,5 cm, una media 16,6 × 25,2 cm e una stretta 12 × 26,8 cm, e ogni immagine deve stare tutta in una. Stella le prova tutte e usa quella che dà meno fogli (con le carte poker la fascia larga, con 6 carte girate). Stella mette nell'area quanti più componenti possibile, girandoli se così ne entrano di più, con la **Spaziatura** tra l'uno e l'altro (di base 4 mm). Poi ritaglia ogni foglio sui componenti che contiene, così il programma della macchina non deve indovinare dove cominciano.

![Esportazione per plotter da taglio](img/esporta-plotter.png)

Per ogni foglio nella cartella `<progetto>_plotter` ci sono:

- `sheet-01 (18 x 26.4 cm).png`: il foglio da stampare, a 300 DPI, trasparente fuori dai componenti. Il nome dice la misura vera del foglio.
- Con **Altro plotter**: `… cut.svg` e `… cut.dxf`, il contorno di taglio della stessa misura del PNG (Silhouette Studio Basic apre solo il DXF).
- Con le pieghe: `… folds.svg`, le linee da piegare.
- `instructions.txt`: i passi da seguire e la misura di ogni foglio.

**Con Cricut Design Space**, un foglio alla volta:

1. Carica il PNG, scegli il tipo **Complessa** lasciando la trasparenza (senza togliere lo sfondo) e salvalo come immagine **Stampa e taglia**. Design Space taglia lungo il bordo del disegno, quindi anche i fori trasparenti.
2. Design Space ignora la risoluzione del PNG e lo apre più grande: selezionalo e scrivi la larghezza in cm che trovi nel nome del file, con le proporzioni bloccate.
3. Se il foglio ha le pieghe, carica il file `folds.svg` e scrivi la stessa larghezza. Il file contiene anche il contorno dei pezzi, che serve solo ad allinearlo: mettilo in alto a sinistra sul PNG e poi cancella il livello del contorno (quello con le forme intere).
4. Imposta le pieghe su **Cordonatura**, seleziona il PNG e le pieghe e usa **Aggrega**.
5. Premi **Crea**: Design Space stampa il foglio con i suoi segni di registro e poi lo taglia.

Se Design Space dice che l'immagine è troppo grande, riduci l'area di qualche millimetro ed esporta di nuovo.

**Fronte e retro.** Con **Fronte e retro affiancati, da piegare** ogni componente diventa un pezzo solo, largo il doppio, con il fronte e il retro uno accanto all'altro e la piega nel mezzo; se così ne entrano di più il retro va sopra il fronte (piega in alto), la coppia si gira di 90° o si gira il foglio. Senza questa opzione si esporta solo il fronte. I set di facce di dado escono come sviluppi da piegare, con le linguette.

Ogni nuova esportazione toglie dalla cartella i fogli di quella precedente, che avevano altri nomi.

### 11.6 Profili e preset

Le tipografie e la stampa in casa sono già nelle scelte: **Tipografia** e **Stampare a casa** partono dalle loro opzioni (A4, o Letter con l'app in inglese), e per le immagini **Per chi** sceglie tra uso generico, MakePlayingCards e The Game Crafter. Prima di ordinare conviene controllare le specifiche sul sito della tipografia, che possono cambiare.

Il menu **Profilo ▾** in basso salva le opzioni attuali come profilo del progetto, con un nome, da riprendere in seguito: **Salva come nuovo profilo…**, **Salva in** per aggiornare il profilo scelto, **Elimina**. Scegliere un profilo dal menu rimette il suo tipo di esportazione e le sue opzioni.

### 11.7 Scegliere i componenti

Per ristampare solo alcuni componenti, sotto i set c'è **Scegli i componenti…**. Apre le miniature dei componenti dei set scelti, con una casella ciascuno: un clic sceglie o toglie un componente, la casella accanto al nome del set li prende o li toglie tutti, **Tutti** e **Nessuno** valgono per tutti i set, **Fronte** e **Retro** cambiano il lato mostrato.

**Nuovi o cambiati rispetto a** sceglie una versione del progetto: l'ultima esportazione, un backup (sezione 13) o, se è attivo, il confronto in corso (**Confronta…**, sezione 5.3). **Scegli questi** sceglie solo i componenti nuovi o diversi da quella versione, segnati con un punto blu; poi se ne possono aggiungere o togliere altri a mano. Con un backup, **Mostra prima e dopo** mette accanto a ogni componente cambiato com'era e com'è; un componente che prima non c'era ha la scritta **Nuovo**. L'ultima esportazione conserva solo le impronte dei componenti, non le immagini, quindi per il prima e dopo serve un backup: prima di una sessione di modifiche conviene farne uno con un nome («prima della revisione»).

**Usa questi** torna alla finestra di esportazione, che sotto i set dice quanti componenti sono scelti («6 componenti su 17»); **Tutti** torna a tutti i componenti. L'anteprima e la frase sopra **Esporta** contano solo i componenti scelti. La scelta vale per la finestra aperta e non si salva nei profili.

![Solo le carte del mercato cambiate dal backup, con il prima e il dopo](img/scegli-componenti.png)

### 11.8 Crediti

**Crediti…** compone il testo da mettere nel regolamento o sulla scatola, con le icone e i font importati dall'app raggruppati per fonte, licenza e autore. Di base elenca solo ciò che i componenti usano. Il testo si copia o si salva in `export/credits.txt`. Le immagini copiate a mano in `assets/` non sono elencate.

![I crediti delle icone usate](img/crediti.png)

### 11.9 Immagine promozionale

**Resta nel progetto.** Ogni immagine promozionale su cui lavori resta nell'area **Materiali**, con i pezzi dove li hai messi, piano, luce e inquadratura: **Nome**, in cima alla finestra, è il nome della sua scheda. **Apri** sulla scheda la riporta come l'hai lasciata, per cambiarla e salvare di nuovo l'immagine; **Nuova immagine promozionale** ne comincia un'altra; ⋯ la duplica o la elimina. Una finestra chiusa senza toccare niente non lascia nulla. **Esporta ▾ › Immagine promozionale…** riapre l'ultima su cui hai lavorato. Si salvano con il progetto (⌘S / Ctrl+S).

**Esporta ▾ › Immagine promozionale…** compone un'immagine del gioco da far vedere in giro: i componenti posati su un piano, visti dall'alto, nelle loro proporzioni vere (un segnalino resta piccolo accanto a una carta, una carta accanto a un tabellone), ognuno con la sua ombra. Di Stella non compare nulla.

**Mostra** sceglie la disposizione di partenza. **I soli componenti, in posa** mette sul piano alcuni pezzi di ogni set: le carte a ventaglio, i pezzi piccoli sparsi, un tabellone da solo dietro; **Pezzi per set** dice quanti. **I componenti stesi, allineati** mette un pezzo per ogni riga del foglio in file dritte, un set sotto l'altro: è la vista per mostrare un set intero. In tutti e due, **Set** sceglie quali set partecipano. **Un tavolo di gioco, come una partita in corso** prende la disposizione di uno dei tavoli di gioco del progetto (sezione 13) com'è all'inizio di una partita: restano solo i pezzi, senza aree, pulsanti, contatori, nomi e carte in mano. Per partire da una partita già avviata apri il tavolo, gioca fino al momento che vuoi e scegli lì **Partita ▾ › Immagine promozionale…**. **Un'altra disposizione** ne prova una diversa.

Poi si sistema a mano: trascina un pezzo per spostarlo; fai clic e usa i pulsanti sotto l'immagine (o **Q** ed **E** per girarlo, **F** per voltarlo, **Canc** per toglierlo), portalo in primo piano o sullo sfondo, duplicalo. Per lavorare su più pezzi insieme, Maiusc+clic su ognuno, oppure un riquadro tirato sul piano vuoto, oppure ⌘A / Ctrl+A per tutti: si spostano insieme, anche con le frecce (Maiusc per passi più grandi), e i pulsanti valgono per tutti. **Allinea in file**, con più pezzi scelti, li mette dritti uno accanto all'altro dove sono; un doppio clic su un pezzo sceglie tutti i pezzi del suo set. **Nell'inquadratura** dice come si vedono i pezzi scelti nell'inquadratura inclinata: come sono, in piedi, o come una pedina, un meeple, un cubetto o un dischetto spesso del loro colore, per un segnalino che fa da pedina. **Aggiungi** mette sul piano un altro pezzo del set scelto. **Inquadra di nuovo** adatta l'immagine ai pezzi come stanno adesso.

**Forma** è larga (16:9), quadrata o verticale (4:5); **Piano** è legno, feltro, ardesia, marmo, cemento, una tovaglia di lino, sughero, carta o un colore pieno, e **Colore** gli dà la tinta. **Luce** sceglie l'atmosfera (diurna morbida, una lampada calda, fredda, un faretto che lascia i bordi al buio, o nessuna) e **Luce da** il lato da cui arriva: le ombre cadono dall'altra parte, e **Ombre** le fa più corte e leggere o più lunghe e scure.

**Inquadratura**, sopra l'immagine, mostra il risultato come lo vede una macchina fotografica. **Inclinazione** va da sopra, dritta (0), a una vista dal lato del tavolo, **Giro** gira attorno al tavolo e **Vicinanza** avvicina la macchina; si può anche trascinare sull'immagine. Il piano continua oltre la scena e sfuma in lontananza. Nell'inquadratura inclinata i pezzi hanno il loro volume: un mazzo è spesso quanto le sue carte, segnalini, tessere e plance sono di cartone, un dado del progetto è il suo solido vero, dal d4 al d20, con ogni faccia al suo posto e quella uscita in alto (un dado generico del tavolo è un cubo del suo colore), le pedine del progetto stanno in piedi e sono spesse un centimetro, con i fianchi del loro colore, le pedine generiche del tavolo sono solidi tondi e i meeple sagome di legno spesse, e un pezzo posato su una plancia le sta sopra. **Trascinando** sceglie che cosa fa il trascinamento sull'immagine: **gira** fa girare attorno al tavolo e inclina, **sposta** fa scorrere l'inquadratura sul tavolo (con Maiusc il trascinamento fa l'altra cosa); la rotella avvicina. **Dall'alto** torna alla vista piatta, e **Sistema i pezzi** riporta alla vista in cui i pezzi si spostano. **Salva l'immagine** scrive un PNG nella cartella `export` del progetto (`promo.png`, poi `promo-2.png`… quelle di prima restano) nella misura scelta; **Copia l'immagine** la mette negli appunti. La disposizione resta in memoria su questo computer per la volta dopo.

**Le proprietà, a destra, sono in tre gruppi.** **Pezzi** tiene che cosa si mostra (la disposizione di partenza, il tavolo, i set, quanti pezzi) e i pulsanti per rimescolare e aggiungere; **Immagine** la forma e l'inquadratura; **Piano e luce** il piano con il suo colore, la luce e le ombre. La scheda di un'immagine salvata in **Materiali** ne mostra una piccola figura, com'era l'ultima volta che l'hai chiusa.

### 11.10 Scatole e fascette

**Resta nel progetto.** Ogni scatola o fascetta resta nell'area **Materiali** con tutte le sue scelte: **Nome**, in cima alla finestra, è il nome della sua scheda (vuoto = il titolo della scatola). **Apri** sulla scheda la riporta per cambiarla e salvare di nuovo il PDF; **Nuova scatola o fascetta** ne comincia un'altra, e così **Esporta ▾ › Scatola o fascetta…**; ⋯ la duplica o la elimina. Una finestra chiusa senza toccare niente non lascia nulla.

**Esporta ▾ › Scatola o fascetta…** disegna una scatola a misura delle carte di uno o più set e la salva in un PDF a misura vera nella cartella `export`. Stella prende la misura della carta dal template e la profondità dal numero di carte (tutte le carte dei set che spunti con le loro copie, se non scrivi un altro numero) per lo **spessore di una carta**: circa 0,3 mm il cartoncino, circa 0,6 con le bustine; per essere preciso, misura una pila di dieci carte e dividi per dieci. Il **gioco in più** si aggiunge perché le carte entrino ed escano bene, con un valore suo per larghezza, altezza e profondità. Con più set di misure diverse la scatola è fatta per la carta più grande.

**La grafica è un template.** La finestra decide la scatola (tipo, contenuto, misure, foglio); quello che ci va stampato sopra si disegna nell'editor dei template. **Disegna la scatola…**, nel gruppo **Grafica**, crea un template grande quanto la scatola stesa e lo apre: la linea continua è il contorno da tagliare, le linee tratteggiate sono le pieghe, e quello che sta fuori dal contorno è velato perché verrà tagliato via. Sono una guida fissa: non sono livelli e il template non le stampa. Sopra aggiungi scritte, immagini, forme e componenti come in ogni template, dove vuoi, anche a cavallo di più lati e sulle linguette; i livelli si agganciano ai lati. Un lato che si legge girato (i due fianchi della scatola a incastro, le pareti di un vassoio) vuole i livelli ruotati: **Aggiungi su un lato**, nella barra sopra l'editor, aggiunge una **Scritta** o un'**Immagine…** già al posto e nel verso in cui il lato scelto si legge. Il template parte con la prima carta del set sul davanti, il suo retro dietro e il titolo sui fianchi; una scatola salvata prima di questa versione ritrova figure e scritte come livelli. **Torna alla scatola**, nella stessa barra, riapre la scatola con la grafica sopra. La scatola con coperchio ha i due pezzi affiancati nello stesso template. Se cambi il contenuto o il gioco in più, il template prende la misura nuova e ogni livello segue il lato su cui sta; controlla a mano i livelli che coprono più lati. Il template sta nel progetto con gli altri, con il nome della scatola.

Il **foglio** è A4, Letter, A3 o grande quanto la scatola. Se la scatola a incastro non entra in un foglio, Stella la stampa in due pezzi: il primo (linguetta con la colla, dietro, un fianco) finisce con una linguetta tratteggiata segnata **A**, da incollare dietro il bordo sinistro del secondo (davanti, altro fianco), dove una nota lo dice; la piega della scatola cade sulla giunta. Se non basta nemmeno così, e per ogni altro tipo, il pezzo viene tagliato su quanti fogli servono, quindi nessuna scatola è troppo grande: ogni foglio ha sul bordo destro e su quello in basso una striscia tratteggiata con una lettera (**A · colla**), e il foglio accanto dice dove va (**qui sopra va A**). Taglia ogni foglio lungo il contorno e lungo i bordi dritti, incolla ogni striscia sotto il bordo con la stessa lettera fino alla linea a puntini, poi piega come per una scatola in un pezzo solo. L'anteprima mostra i fogli in righe e colonne, come vanno rimontati. Questi tagli possono attraversare una figura: un foglio più grande lo evita.

Stampa al 100%, senza «adatta alla pagina», su cartoncino. Taglia lungo la linea continua, piega lungo quelle tratteggiate, incolla la linguetta lunga, tratteggiata e segnata «colla», dietro il fianco opposto, dove lo dice la nota accanto. Senza **Disegna le pieghe** le linee tratteggiate non vengono stampate.

**Tipo** sceglie che cosa fare. La **scatola a incastro** è quella descritta fin qui. La **scatola con coperchio** è fatta di due vassoi, stampati sullo stesso foglio quando ci stanno e segnati COPERCHIO e FONDO: il coperchio, due millimetri più largo, porta quello che scegli per il davanti e il titolo sulle quattro pareti; il fondo porta sotto quello che scegli per il dietro, e la scritta breve su una parete. Piega in su le quattro pareti e incolla le quattro linguette tratteggiate dentro le pareti accanto. La **fascetta intorno al mazzo** è una striscia alta quanto scrivi (vuoto = circa un terzo della carta) che gira intorno al mazzo e si chiude con una linguetta tratteggiata: parte con il titolo sul davanti. La **scatola automontante** è un pezzo solo senza colla, con il coperchio unito alla parete di dietro lungo il lato lungo (per questo coperchio e fondo partono girati di un quarto, così una carta in piedi li riempie): le pareti davanti e dietro hanno quattro orecchie che si piegano lungo i fianchi, ogni fianco è doppio e si ribalta sopra le orecchie, e le sue due linguette entrano nelle fessure tagliate nel fondo; le tre alette del coperchio si infilano dentro le pareti, e quella davanti ha due linguette che entrano in altre due fessure, così il coperchio resta chiuso. Nella scatola con coperchio e in quella automontante le carte stanno distese.

**Come Stella decide le misure.** L'interno è largo quanto la carta più il gioco in larghezza, alto quanto la carta più il gioco in altezza, e profondo quanto il numero di carte per lo spessore di una carta, più il gioco in profondità (mai meno di 6 mm). La misura della carta viene dal template, il numero dalle righe dei set con le loro copie. **Come stanno le carte** cambia il conto: **Tutte in una pila** prende la carta più grande e tutte le carte in profondità; **Una pila per set, affiancate** somma le larghezze dei set e prende la profondità della pila più alta; **In pile uguali, affiancate** moltiplica la larghezza per il numero di pile e divide le carte fra loro. La riga sopra l'anteprima dice sempre le misure interne e quelle di ogni pezzo steso. Nella scatola con coperchio il coperchio è 2 mm più grande del fondo, così ci scorre sopra. **Regolamenti nella scatola** elenca i documenti avanzati del progetto: uno spuntato prende la misura della sua pagina, **Disteso**, **Piegato a metà** o **Piegato in quattro** (ogni piega dimezza il lato più lungo e raddoppia lo spessore), e la metà di fogli rispetto alle pagine, con lo **Spessore di un foglio** (di partenza 0,1 mm). La scatola diventa larga e alta quanto la cosa più grande che contiene e profonda quanto carte e regolamenti insieme.

**Componenti piegati e regolamenti.** Accanto a ogni set che spunti, un menu dice come i suoi componenti entrano nella scatola: **Disteso**, **Piegato a metà** o **Piegato in quattro**. Una plancia piegata conta per la misura da piegata e per due o quattro strati di spessore, così una plancia grande entra in una scatola piccola. Sotto **Regolamenti** trovi i documenti avanzati e quelli semplici: per un documento semplice Stella stima le pagine dalla lunghezza del testo, e accanto puoi scrivere il numero vero.

**Un PDF per scatola, e la grafica la segue.** Il PDF è sempre `export/NOME box.pdf`: salvando di nuovo viene riscritto, così non resta mai una copia vecchia da stampare per errore. Cancellando una scatola da **Materiali** si cancella anche il template della sua grafica, se non lo usa un'altra scatola o un set; come ogni cancellazione di un template, avviene quando salvi il progetto e **Annulla** li riporta entrambi. La scheda di una scatola mostra la sua grafica. Scatole e immagini promozionali fanno parte del progetto: vengono scritte su disco quando lo salvi, come tutto il resto.

## 12. Documenti

Nell'area **Documenti** si scrivono i testi che accompagnano il gioco: il regolamento, una sell sheet, un'appendice, le domande frequenti. I documenti sono di due tipi. Un **documento semplice** è un testo che scorre da una pagina all'altra, con titoli, componenti, tabelle e riquadri: è quello di questo capitolo, e la scheda **Nuovo documento semplice** ne crea uno. Un **documento avanzato** è fatto di pagine disegnate con l'editor dei template, una per riga del foglio: la scheda **Nuovo documento avanzato** ne crea uno ([12.9](#129-documenti-avanzati)). **Apri** apre un documento di tutti e due i tipi.

**Importa da Word…**, accanto a **Nuovo documento** (e nel menu ▾ accanto al nome di un documento aperto, o cercando la funzione), trasforma un file di Word (.docx) in un documento del progetto con lo stesso nome: titoli, paragrafi allineati al centro o a destra, grassetto, corsivo, sottolineato, barrato, elenchi puntati e numerati, citazioni, tabelle e immagini, con la larghezza che avevano in Word. Le immagini vanno negli asset, in `documents/<nome del documento>/`. Ciò che il documento non ha si perde o si semplifica, e alla fine una finestra dice cosa: caselle di testo (il loro testo diventa paragrafi normali), colonne, note a piè di pagina, intestazioni e piè di pagina, grafici, equazioni, collegamenti (resta il testo), commenti e immagini in formati che Stella non legge. Un documento di **Google Documenti** si importa scaricandolo con **File › Scarica › Microsoft Word (.docx)**.

Il documento si scrive direttamente sulla pagina, come in un programma di videoscrittura:

- **un clic su un testo** (titolo, paragrafo, voce di elenco, nota) mette lì il cursore e si scrive; ⌘B / Ctrl+B, ⌘I / Ctrl+I e ⌘U / Ctrl+U mettono grassetto, corsivo e sottolineato. Invio comincia un paragrafo nuovo (in un elenco una voce nuova; Invio su una voce vuota chiude l'elenco), ⇧Invio / Maiusc+Invio va a capo nello stesso paragrafo, Esc o un clic fuori finisce. Le icone e le variabili restano dei gettoni che non si spezzano;
- **un clic su un componente, un'immagine, una tabella, un riquadro, un'anatomia o uno schema** lo sceglie: compare un contorno e la barra sopra la pagina mostra cosa si può fare. **Modifica…**, o un doppio clic, apre la sua finestra; per le immagini e i componenti ◧ ▣ ◨ li allineano e gli angoli in basso si trascinano per cambiarne la larghezza in millimetri; riquadri, tabelle, anatomie e schemi hanno una maniglia su ciascun bordo laterale che ne cambia la larghezza in percentuale della riga;
- passando con il mouse su un blocco compaiono a sinistra **+**, che aggiunge un blocco subito sotto, e **⠿**, che si trascina per spostare il blocco: una linea mostra dove andrà;
- **Icona ▾** mostra ogni icona e variabile con la sua miniatura;
- la barra sopra la pagina ha **+ Aggiungi** (titolo, paragrafo, elenco, nota, linea, componente, immagine, tabella, riquadro, anatomia, schema del tavolo), il tipo del blocco scelto (per esempio da paragrafo a titolo), ↑ ↓ per spostarlo (anche Alt+↑ / Alt+↓), **Duplica** (⌘D / Ctrl+D) ed **Elimina** (Canc). Mentre si scrive mostra invece **B** _I_ U S, **Stile ▾** con gli stili del progetto e **Formatta…**, e **Icona ▾** con le icone e le variabili.

⌘Z / Ctrl+Z annulla anche le modifiche fatte sulla pagina. Il file resta lo stesso: Stella riscrive solo il blocco toccato, e un documento aperto e salvato senza modifiche non cambia.

Il codice del documento, il testo con il markup del [capitolo 6](#6-testo-e-markup), di base è nascosto. **Mostra il codice**, accanto al titolo, lo apre a sinistra della pagina (e **Nascondi il codice** lo richiude); con il codice aperto l'anteprima segue il cursore e un clic su un punto dell'anteprima porta il cursore a quel punto del testo. Nel testo una fascia colorata segna la riga in cui sta il cursore (tutto il paragrafo, anche quando va a capo da solo). Il bordo tra codice e pagina si trascina per dare più spazio all'uno o all'altra; in alto a destra nell'anteprima − e + cambiano lo zoom (anche ⌘ / Ctrl con la rotella) e la percentuale torna alla pagina intera.

L'anteprima è una pagina continua, ma una linea tratteggiata segna dove comincia ogni pagina del PDF (**Pagina 2**, **Pagina 3**…). Le interruzioni seguono le regole del PDF: un paragrafo si divide tra due pagine senza lasciare una riga da sola in fondo o in cima, carte, immagini, tabelle, citazioni e voci di elenco non si dividono e passano intere alla pagina dopo, e un titolo non resta mai da solo in fondo alla pagina, ma passa alla pagina dopo con il testo che segue. Il PDF si divide in pagine nello stesso modo, quindi le linee sono esattamente le pagine del file esportato. **Pagine**, accanto ai tasti dello zoom, nasconde o mostra le linee. Per vedere il PDF esatto, pagina per pagina, **Anteprima PDF** lo prepara e lo apre in una finestra a parte, da cui si può anche salvare o stampare; nella versione per browser apre la finestra di stampa, che ha la sua anteprima.

Il nome si cambia dal titolo; il ⋯ accanto al titolo, e il ⋯ o il clic destro sulla sua scheda nella casa dei Documenti, hanno **Rinomina**, **Duplica** (una copia con il nome seguito da un numero) ed **Elimina**, che sposta il documento in `deleted`. I documenti si salvano da soli mentre si scrive, come file `docs/<nome>.md` del progetto, e si possono scrivere anche con un altro editor o da un agente IA.

![Un documento con l'anteprima della pagina accanto](img/documento.png)

### 12.1 Scrivere e formattare

Con il codice aperto, sopra il testo c'è la barra di formattazione: il menu **Testo** fa della riga un titolo di primo, secondo o terzo livello o la riporta a paragrafo; **B**, _I_, U e S mettono o tolgono grassetto, corsivo, sottolineato e barrato al testo selezionato (senza selezione lasciano il cursore tra i due segni); i tre tasti successivi fanno delle righe scelte un elenco puntato, un elenco numerato o una citazione, e un secondo clic li toglie; **%%** (o ⌘/ / Ctrl+/) fa del testo selezionato un commento.

**Stile** applica al testo selezionato uno stile del progetto e ha in fondo **Aa Formatta…**, la formattazione avanzata del [capitolo 6](#6-testo-e-markup). Gli ultimi tasti inseriscono un'immagine degli asset, una tabella, un componente, un'anatomia o uno schema del tavolo. La barra scrive nel testo il markup che si scriverebbe a mano, e ⌘Z / Ctrl+Z lo annulla.

Il testo è Markdown, con il markup di Stella del [capitolo 6](#6-testo-e-markup) dentro le righe:

| Scrivi                                      | Ottieni                                                             |
| ------------------------------------------- | ------------------------------------------------------------------- |
| `# Titolo`, `## Titolo`, `### Titolo`       | titoli di tre livelli                                               |
| una riga vuota                              | un paragrafo nuovo; un a capo semplice resta nello stesso paragrafo |
| `- voce`, `1. voce`                         | elenchi; una voce con due spazi davanti scende di un livello        |
| `> testo`                                   | un riquadro per una nota                                            |
| `\| a \| b \|` e sotto `\|---\|---\|`       | una tabella; `:--`, `:-:` e `--:` allineano la colonna              |
| `---`                                       | una linea                                                           |
| `%%nota%%`                                  | un commento: resta nel file ma non si vede e non si esporta         |
| `{spada}`, `[testo]{.keyword}`              | icone, variabili e stili, come sui componenti                       |
| `{project.name}`, `{date}`                  | il nome del progetto e la data di oggi                              |
| `{project.author}`, `{project.version}`     | autore e versione, da **Informazioni progetto…**                    |
| `![Il mago](card:Personaggi/nome=Mago)`     | un componente del gioco, con la didascalia "Il mago"                |
| `![](icone/mappa.png)`                      | un'immagine degli asset                                             |
| `![](icone/mappa.png?width=40&align=right)` | un'immagine larga 40 mm, a destra                                   |

Per centrare un paragrafo si scrive `{center}` all'inizio, come nei testi dei componenti: `{center} *Il castello non cadrà stanotte.*`. Vale anche per i titoli (`## {center} Preparazione`) e per le note (`> {center} testo`); `{right}` lo allinea a destra, e `{left}` o `{justify}` cambiano l'allineamento scelto in **Impostazioni** solo per quel paragrafo. Nelle stesse graffe si possono mettere uno stile e altri attributi, che valgono per tutto il paragrafo: `{.flavor center} Testo`. Le esportazioni PDF, HTML e Word mantengono l'allineamento, quella in Markdown no.

I titoli, le etichette dell'anatomia e i testi dello schema del tavolo vanno a capo con righe di lunghezza simile: un titolo su due righe non lascia una parola sola sotto. Per un paragrafo o una nota si scrive `{balance}` all'inizio, da solo o con l'allineamento (`{center balance} testo`). Le esportazioni PDF e HTML mantengono il bilanciamento, quelle in Word e Markdown no. `{balance}` funziona anche nei testi dei componenti, e uno stile può contenerlo.

### 12.2 Componenti e immagini

I componenti non si copiano nel documento: Stella li disegna dal progetto, quindi una modifica ai dati o al template si vede subito anche nel documento. **Inserisci componente** apre una finestra in cui si sceglie il set e il componente (si cerca per nome), il lato, la larghezza in millimetri (vuota per la misura vera) e la didascalia, e scrive il riferimento al posto del cursore.

A mano si scrive `card:Set/3` per il componente della riga 3 oppure `card:Set/colonna=valore` per quello che ha quel valore in una colonna (`card:` vale per tutti i tipi di componente); dopo un `?` si aggiungono `side=back` per il retro e `width=40` per la larghezza, unite da `&`, come in `card:Personaggi/nome=Mago?side=back&width=40`. Il valore di una colonna, come il nome, è più sicuro del numero, che cambia se le righe si riordinano. Più immagini sulla stessa riga del testo stanno affiancate.

**In linea con il testo**, nelle finestre **Inserisci componente** e **Immagine**, mette il componente o l'immagine dentro la riga, al posto del cursore, come un'icona: `Paga ![](card:Risorse/nome=Oro) per costruire`. Di base è alto quanto un'icona del testo; **Altezza** lo cambia, in millimetri (`8`) o in percentuale di un'icona (`150%`), e nel testo diventa `height=8` o `height=150%` dopo il `?`. Senza altezza vale anche `width=` in millimetri. Un'immagine o un componente scritti in mezzo a un paragrafo, a un titolo, a una nota o a una voce di elenco stanno sempre in linea; da soli sulla loro riga restano un blocco con la didascalia. In linea non valgono didascalia, allineamento e testo accanto. Le esportazioni in PDF e HTML li mantengono come nell'anteprima, Word li mette come immagini nella riga e Markdown come file PNG.

I riferimenti seguono le rinomine. Se cambi il nome di un set, di una colonna o il valore che identifica un componente (per esempio il nome `CASERMA` diventa `CASERMA2`), Stella aggiorna da sola i componenti richiamati nei documenti: nelle immagini, nelle tabelle, negli schemi del tavolo e nelle anatomie. Una barra in alto dice quanti riferimenti sono cambiati. Il valore di un componente si segue solo se nessun altro componente del set ha ancora quello vecchio. Allo stesso modo un livello rinominato nel template cambia nelle etichette delle anatomie, e una variabile o uno stile rinominati cambiano nel testo dei documenti. Le note seguono le stesse rinomine.

![La finestra Inserisci componente](img/inserisci-carta.png)

**Immagine** apre una finestra in cui si sceglie il file degli asset (con l'anteprima), la larghezza in millimetri (vuota per la misura dell'immagine, ridotta se non ci sta nella pagina), l'allineamento (a sinistra, al centro, a destra) e la didascalia. Con il cursore su un'immagine già scritta, lo stesso tasto la apre per modificarla. Nel testo le opzioni vanno dopo un `?`, come per i componenti: `![Mappa](icone/mappa.png?width=40&align=right)`. Anche i componenti accettano `align=left` o `align=right`. L'allineamento vale per tutta la riga: con più immagini affiancate conta quello della prima che lo indica.

La didascalia di base sta sotto il disegno. **Posizione della didascalia** (**Sotto** o **Sopra**), nelle finestre di immagine, componente, anatomia e schema del tavolo, la porta sopra. Nel testo è `caption=top` dopo il `?` di un'immagine o di un componente (`![Mappa](icone/mappa.png?caption=top)`) e, nell'anatomia e nello schema del tavolo, la riga `caption: testo` con `caption-position: top`.

**Contenuto della scatola.** **+ Aggiungi › Contenuto della scatola** mette nel documento l'elenco dei componenti, contato dai set del progetto: una riga per set con la somma delle sue copie (un set di facce di dado conta i dadi). L'elenco si aggiorna da solo quando aggiungi righe o cambi le copie, così il regolamento non resta indietro rispetto al prototipo. Nel codice è un blocco:

````
```components
Esemplari = carte Esemplare
hide: Sale
sizes: yes
```
````

Ogni riga è facoltativa: `Set = testo` cambia le parole dopo il numero (di base il nome del set), `hide: Set` lascia fuori un set e `sizes: yes` aggiunge le misure in millimetri. Nelle esportazioni in Word e Markdown diventa un elenco normale.

**+ Aggiungi › Contenuto della scatola, con figure** scrive lo stesso blocco con `pictures: yes`: ogni set diventa una tessera con uno dei suoi componenti disegnato sopra il conteggio, come nella pagina dei componenti di un regolamento. Le figure rispettano le proporzioni dei componenti veri: un segnalino resta più piccolo di una carta, e una carta più piccola di un tabellone. `pictures: 90` dà il lato lungo del componente più grande in millimetri (70 di base) e gli altri seguono alla stessa scala; un pezzo molto piccolo non viene mai disegnato con un lato sotto i 5 mm, perché si riconosca ancora. `scale: same` dà invece a tutte le figure la stessa altezza (allora il numero di `pictures` è quell'altezza, 28 di base). `picture: Set = 3` mostra il componente della riga 3 al posto del primo. In Word e in Markdown il blocco resta un elenco.

**Modifica…**, con il blocco selezionato, apre la sua finestra, così non serve scrivere il codice. Ogni set ha una riga: le frecce cambiano l'ordine (altrimenti i set seguono l'ordine del progetto), la spunta nasconde un set e il testo sostituisce il nome del set dopo il numero. **Aggiungi il tipo ai nomi** scrive il tipo davanti al nome nelle righe ancora vuote, come in «25 carte Personaggi, 4 tabelloni Plancia, 2 segnalini Monete», e poi puoi cambiare le parole; scritta come `{carta|carte}`, una parola segue il conteggio. Sotto scegli elenco o figure, la misura delle figure, la **Larghezza** del blocco in percentuale della riga e **Testo accanto**, che mette il blocco a sinistra o a destra con il testo che segue a scorrergli di fianco. Le figure non escono mai dal blocco: se serve rimpiccioliscono tutte insieme. Nel codice sono le righe `order: Set` (una per set, nell'ordine voluto), `width: 60%` e `wrap: left`.

**Materiali che non sono set.** Cubetti, meeple, dadi, matite, paraventi e simili non si stampano, ma il regolamento li elenca lo stesso. In **Modifica…** il pulsante **+ Aggiungi un materiale** apre le voci pronte: cubetto, meeple, pedina e dischetto (le stesse forme dei pezzi del tavolo di gioco), i dadi dal d4 al d20, sacchetto, matita, pennarello e paravento, più **Altro**. Ogni materiale ha la sua riga con la figura, il numero dei pezzi, il nome (già scritto come `{matita|matite}`, così segue il numero) e il colore della figura; con **Altro** scrivi il nome che vuoi e con **Immagine…** scegli un'immagine del progetto. ✕ toglie il materiale, e le frecce lo spostano fra i set come le altre righe. Nel codice ogni materiale è una riga `item:` con il numero, il tipo (`cube`, `meeple`, `pawn`, `disc`, `d4`…`d20`, `bag`, `pencil`, `marker`, `screen`, `other`), il colore e l'immagine facoltativi e il testo:

````
```components
pictures: yes
item: 20 cube #d64541 = {cubetto rosso|cubetti rossi}
item: 4 screen = {paravento|paraventi}
item: 1 other image=clessidra = clessidra
```
````

I materiali vengono dopo i set, se non li sposti; nell'ordine si chiamano con il loro numero, `order: #2` per il secondo. Con le figure rispettano anche loro le misure vere: un cubetto è più piccolo di un segnalino, un paravento più grande di una carta.

**Facce, figure e zoom.** Con **Con figure**, sotto ogni riga della finestra ci sono altre scelte. Per un set che ha un retro, **Facce** mostra il fronte, il retro, o entrambi affiancati o un po' sovrapposti; con entrambi scegli quale faccia sta **Davanti** (se sovrapposte) o viene **Per prima** (se affiancate). Per un materiale, **Figure** dice quante figure disegnare, ognuna con il suo colore: 4 pedine rossa, gialla, verde e blu. **Zoom (%)** rende una voce più grande o più piccola delle proporzioni vere senza toccare le altre: 50 dimezza un tabellone che occupa troppo, 200 raddoppia i segnalini piccoli. Nel codice sono le righe `faces: Set = both overlap back` (oppure `back`, `both side front`…), `zoom: Set = 50%` e, nelle righe dei materiali, i colori separati da virgole e `zoom=150%`: `item: 4 pawn #d64541,#f2c230,#2e9e5b,#2f6fde = {pedina|pedine}`. Con le facce sovrapposte, **Quanto sporge (%)** dice quanto si vede della faccia dietro, in percentuale della larghezza (32 di base; nel codice un numero in fondo alla riga, `faces: Set = both overlap front 50%`). In fondo alla finestra **Dimensione del testo (%)** ingrandisce o rimpicciolisce il testo di tutte le voci rispetto al documento (`text: 80%`), e con le figure **Testo entro la figura** manda a capo il testo sotto una figura quando è più largo di lei (`captions: wrap`).

### 12.3 Tabelle e riquadri

**Tabella** apre una griglia da compilare: la prima riga è l'intestazione, ogni colonna ha il suo allineamento, **+ Riga** e **+ Colonna** la allargano e × toglie una riga o una colonna. Si possono incollare celle copiate da Excel o da un altro foglio di calcolo. Con il cursore dentro una tabella già scritta, lo stesso tasto la apre per modificarla. Nel testo la tabella diventa Markdown con le colonne allineate.

Nelle celle vale lo stesso markup del testo (stili, icone, variabili) e si possono mettere immagini e componenti: si fa clic in una cella e si usa la barra sopra la griglia per grassetto, corsivo, stili e **Formatta…**, **Immagine** per un'immagine degli asset e **Inserisci componente** per un componente del progetto; nel testo si scrivono come `![](icons/spada.svg?width=8)` e `![](card:Personaggi/1?width=20)`.

Sotto la griglia, **Aspetto** sceglie la larghezza della tabella (in % del testo, 0 per quanto il contenuto), la **Posizione** nella riga di una tabella più stretta del testo (a sinistra, al centro o a destra; `align=center`), quella di ogni colonna (il campo % sopra la colonna), quali linee disegnare (tutte, solo tra le righe, solo il contorno, nessuna) con colore e spessore, e gli sfondi dell'intestazione, delle righe e di una riga sì e una no. L'aspetto si scrive in un commento sotto la tabella, `<!-- table width=90% columns=25,55,20 lines=rows header=#dde6f5 -->`, che gli altri programmi per il Markdown non mostrano. Le esportazioni HTML, PDF e Word lo mantengono; quella in Markdown tiene solo testo e immagini.

![La finestra della tabella, con l'aspetto in basso](img/doc-tabella.png)

**Riquadro** mette uno sfondo colorato dietro una parte del documento: serve a dare risalto a un pezzo di testo o a staccare dal foglio immagini bianche senza bordo. Con delle righe selezionate le mette nel riquadro; senza selezione ne inserisce uno nuovo con un testo di prova. Si scelgono lo sfondo, un bordo (colore e spessore), lo spazio interno e gli angoli arrotondati; con il cursore dentro un riquadro lo stesso tasto lo modifica o lo toglie (**Togli il riquadro** lascia il contenuto). Nel testo il riquadro è fatto da due righe, `<!-- box fill=#fff3c4 border=#e0b000 -->` all'inizio e `<!-- /box -->` alla fine: tutto quello che c'è in mezzo (titoli, elenchi, tabelle, componenti) prende lo sfondo. Le esportazioni HTML, PDF e Word lo mantengono, quella in Markdown no.

Un riquadro più stretto della riga sta di base a sinistra: **Posizione** lo mette al centro o a destra (`<!-- box width=60% align=center -->`). La posizione vale solo senza testo accanto; il testo dentro il riquadro si allinea a parte, con `{center}` a inizio paragrafo.

**Testo accanto** fa scorrere il testo che segue accanto a un'immagine, a un componente, a un'anatomia, a uno schema del tavolo o a un riquadro, invece di lasciare loro tutta la riga: si sceglie **A sinistra** o **A destra** in **Testo accanto**, nella loro finestra. Tutto quello che viene dopo, titoli compresi, scorre accanto finché c'è spazio; il tasto **Riparti sotto** della barra scrive una riga `<!-- clear -->` che fa ripartire il testo sotto il blocco. Anche la fine di un riquadro e la fine del documento ripartono sotto.

Nel testo è `wrap=left` o `wrap=right` dopo il `?` di un'immagine o di un componente (`![Mappa](icone/mappa.png?width=40&wrap=right)`), la riga `wrap: left` nell'anatomia e nello schema del tavolo, e `wrap=left` nella riga che apre il riquadro. Un'anatomia, uno schema o un riquadro senza una larghezza prendono metà riga; il riquadro ha una sua **Larghezza** in percentuale della riga (`<!-- box width=40% wrap=right -->`), che vale anche senza testo accanto. L'esportazione in PDF e HTML mantiene la disposizione, quelle in Word e Markdown mettono il blocco sulla sua riga.

### 12.4 Anatomia di un componente

**Anatomia** disegna un componente con le etichette che ne spiegano le parti, collegate da una linea ai livelli del template. La finestra ha due colonne: a sinistra si sceglie il componente come in **Inserisci componente**, a destra si vede l'anatomia come uscirà nel documento e sotto si spuntano i livelli da spiegare e si scrive l'etichetta di ciascuno. Si può anche fare clic sull'elemento da spiegare direttamente sul disegno: l'elemento sotto il mouse si vede contornato e il clic aggiunge la sua etichetta, come la spunta. Fra elementi sovrapposti vale il più piccolo; dentro una griglia, quello della casella cliccata.

Sopra le etichette una piccola barra mette grassetto, corsivo, sottolineato, barrato o uno stile del progetto sul testo selezionato dell'etichetta in cui si sta scrivendo. Ogni etichetta va dal lato del componente più vicino al suo livello; i pulsanti **←**, **Auto** e **→** accanto al campo dell'etichetta la mettono a sinistra, dal lato più vicino o a destra. Componente ed etichette si riducono per stare nella pagina. Con il cursore dentro un'anatomia, lo stesso tasto la apre per modificarla. Nel testo l'anatomia è un blocco come questo, che si può anche scrivere a mano:

![La finestra dell'anatomia, con una carta](img/anatomia.png)

````
```anatomy
card: Personaggi/nome=Mago?width=50
- nome: Nome del personaggio
- forza: Forza, si somma al tiro del dado {spada}
- testo (left): **Abilità**: si usa una volta per turno
```
````

`card:` è il componente, scritto come nei riferimenti ai componenti (anche con `side=back` e `width`). Ogni riga `- livello: etichetta` spiega un livello; `(left)` o `(right)` dopo il nome sceglie il lato. Con **Fronte e retro** nella finestra (nel testo la riga `sides: both`) le due facce stanno affiancate, con le etichette del fronte a sinistra e quelle del retro a destra; i livelli del retro si scrivono con `(back)`, per esempio `- logo (back): Il logo del gioco`. Nelle etichette si può usare il markup. Un livello che il template non ha viene segnalato sotto il testo e da `stella check`.

**Larghezza (% riga)** e **Didascalie (%)**, sotto la scelta del componente (nel testo le righe `width: 60%` e `font: 90%`), fanno occupare all'anatomia al massimo quella parte della larghezza della riga e cambiano il corpo delle etichette rispetto a quello di base. Restringendo l'anatomia si riducono prima le etichette e poi il componente, se non ha una larghezza scritta con `width=`. **Larghezza etichette (mm)** (riga `labels: 60`) allarga o stringe tutte le etichette insieme; vuota vale 42 mm. Su una pagina stretta le etichette si riducono comunque per starci.

Anche gli elementi dentro una griglia si possono spiegare: nell'elenco dei livelli compaiono sotto la griglia, con il gruppo che si ripete nelle caselle. Accanto all'etichetta **Casella** sceglie la casella a cui punta la freccia (da 1, contando riga per riga), e **+ Un'altra casella** aggiunge un'etichetta per un'altra casella dello stesso elemento. Nel testo è `(cell 7)` dopo il nome, come in `- gettone (cell 7): il tesoro`; senza, la prima casella. **Didascalia**, sotto le misure, dà all'anatomia un titolo sotto o sopra il disegno (righe `caption:` e `caption-position: top`).

**Spostare il punto.** Di base la linea arriva dentro il livello, vicino al bordo dalla parte dell'etichetta e a metà altezza. Se quel punto non è chiaro, trascinalo sul disegno nella finestra: il cursore diventa una mano sopra i punti. Un doppio clic lo rimette dov'era. Nel testo la posizione è `at` con due percentuali dell'area del livello, prima in orizzontale e poi in verticale (`0% 0%` in alto a sinistra, `100% 100%` in basso a destra), per esempio `- testo (left, at 30% 80%): …`. Il punto segue il livello se nel template lo sposti o lo ridimensioni; può uscire dal livello fino a metà della sua misura.

![Il punto dell'abilità spostato più a destra trascinandolo](img/anatomia-punto.png)

**Spostare l'etichetta.** Di base ogni etichetta sta all'altezza del suo punto, e le etichette che si toccherebbero si allontanano un po'. Per alzarla o abbassarla, trascinala in su o in giù sul disegno: segue il mouse e resta all'altezza scelta, senza spostare le altre (se ne copre una, spostala ancora). Nel testo è `label` con una percentuale dell'altezza del componente (`0%` in alto, `100%` in basso), per esempio `- forza (label 30%): …`; togliendolo dal codice l'etichetta torna automatica.

**Modificare sul disegno.** Un doppio clic su un'etichetta del disegno apre sopra di essa un campo con il suo testo: Invio conferma, Esc annulla. **⤢ Ingrandisci**, in alto a destra dell'anteprima, mostra l'anatomia in grande in una finestra a parte, dove si trascinano i punti e si cambiano le etichette allo stesso modo; **Chiudi** torna alla finestra dell'anatomia con le modifiche.

![L'anatomia ingrandita, con il testo di un'etichetta in modifica](img/anatomia-grande.png)

**Modificare il codice.** Sotto le due colonne c'è il blocco come verrà scritto nel documento, e si può modificare anche lì: la modifica vale quando esci dal campo o premi ⌘↵ / Ctrl+Invio, ed Esc la annulla. Se il codice non si capisce la finestra lo segnala e tiene l'anatomia com'era.

![L'etichetta della forza alzata e il codice modificato nella finestra](img/anatomia-codice.png)

### 12.5 Schema del tavolo

**Schema tavolo** disegna come preparare il tavolo, con i componenti veri del progetto. Nella finestra i tasti **Zona**, **Forma**, **Componente**, **Mazzo**, **Fila**, **Mano**, **Testo**, **Freccia** e **Immagine** aggiungono un elemento; componenti e mazzi si scelgono come in **Inserisci componente**, le immagini dagli asset. Una **Forma** è un rettangolo, un'ellisse, un poligono o una stella, per esempio per segnare uno spazio o un punto del tavolo; una **Fila** mette più carte una accanto all'altra (o una sotto l'altra), una **Mano** le apre a ventaglio, e le carte possono venire da set diversi.

Il disegno occupa quasi tutta la finestra; **Schermo intero** gli dà tutta la finestra dell'app. Lo zoom si cambia con − e +, con ⌘/Ctrl + rotella del mouse, pizzicando il trackpad o con ⌘+ e ⌘− / Ctrl++ e Ctrl+−; **Adatta** (⌘0 / Ctrl+0) torna a mostrare tutto il disegno. Ingrandito, il disegno si sposta con le barre di scorrimento, con la rotella o trascinando con la barra spaziatrice premuta.

Un elemento si sceglie con un clic e si sposta trascinandolo, o con le frecce della tastiera (1 mm, 5 con Maiusc); Maiuscolo o ⌘/Ctrl + clic aggiunge o toglie un elemento dalla scelta, un riquadro trascinato su uno spazio vuoto sceglie gli elementi che tocca e ⌘A / Ctrl+A li sceglie tutti. ⌘C, ⌘X e ⌘V / Ctrl+C, Ctrl+X e Ctrl+V copiano, tagliano e incollano gli elementi scelti, anche in un altro schema (gli elementi incollati compaiono 5 mm più in basso a destra), e ⌘D / Ctrl+D li duplica. Mentre si trascina, l'elemento si aggancia ai lati e ai centri degli altri e del tavolo, e una linea rosa mostra a cosa; con ⌥ / Alt premuto l'aggancio non c'è.

Con più elementi scelti, trascinandone uno si spostano tutti, e il pannello a destra li allinea (lati, centri) e li distribuisce con spazi uguali in orizzontale o in verticale; la maniglia in basso a destra cambia la misura di zone, forme, testi e immagini (con Maiuscolo resta la proporzione), quelle alle due estremità spostano gli estremi di una freccia, e quella tonda al suo centro la curva: si muove in ogni direzione, lontano dalla retta per curvare la freccia e lungo la freccia per spostare il centro della curva (**Curva (mm)** e **Spostamento curva (mm)** a destra; nel testo `bend=8 shift=3`, negativi per andare dall'altra parte). **Punte** mette le punte alla fine, all'inizio, a entrambe le estremità o da nessuna parte (`heads=both`), e **Misura (%)** rende linea e punte più grosse o più sottili (`size=150%`); **Spessore (mm)** cambia solo la linea (`thickness=1`). Una freccia si sceglie con un clic vicino alla linea, un testo in qualsiasi punto delle sue righe. Componenti, mazzi, file, mani, immagini, zone, forme e testi hanno sopra una maniglia tonda che li ruota attorno al centro (una fila o una mano gira tutta insieme) (con Maiuscolo a scatti di 15°); nel pannello a destra **Rotazione** scrive i gradi esatti e **+90°** gira di un quarto.

**Frecce agganciate.** Se si lascia un estremo di una freccia sopra un elemento, la freccia si aggancia nel punto in cui la si lascia e segue l'elemento quando si sposta; per cambiare il punto si trascina di nuovo l'estremo. Tenendo premuto Alt mentre si lascia l'estremo, la freccia resta libera anche sopra un elemento. Agganciata dal menu, la freccia parte dal bordo dell'elemento, verso l'altro estremo. Nel pannello a destra **Parte da** e **Arriva a** scelgono l'elemento o lo tolgono. Un elemento agganciato riceve un **Nome**, che si può cambiare: le frecce che lo usano si aggiornano. A uno stesso elemento si agganciano quante frecce servono, e una freccia agganciata a un testo parte dal bordo delle sue righe scritte.

**Elementi sulle caselle.** Un elemento (componente, mazzo, immagine, forma, zona, testo, fila o mano) si può mettere su una casella di una plancia dello schema: trascinalo sopra la casella, che si evidenzia, e lascialo (con ⌥ / Alt premuto non si aggancia). Oppure, a destra, in **Su una casella di** si sceglie la plancia, poi **Riga della casella** e **Colonna della casella**, contando da 1. L'elemento va con il suo centro al centro della casella e segue la plancia quando si sposta o ruota; spostato a mano, lascia la casella. Una fila o una mano mette la prima carta sulla casella e le altre sulle caselle che seguono, una per casella con il passo della griglia (in una colonna verso il basso, la riga sotto). Serve una plancia il cui template ha un livello griglia; se ne ha più d'una (per esempio un percorso e un mercato), trascinando l'elemento si aggancia alla casella più vicina di qualsiasi griglia.

A destra si cambiano posizione e misure in millimetri, l'etichetta (o il testo, con la stessa barra di formattazione dell'anatomia; i testi sono centrati nel loro riquadro, e sotto si possono allineare a sinistra o a destra), il numero di carte di un mazzo e la rotazione di 90° in 90°. Zone e forme hanno **Riempimento**, **Bordo**, **Spessore (mm)**, **Linea** (continua, tratteggiata o a puntini), **Angoli (mm)** e **Opacità (%)**; testi e frecce un **Colore**, i testi anche un **Contorno** attorno alle lettere, con il suo **Spessore contorno (mm)**, che li fa leggere sopra carte e plance; i colori accettano anche le variabili colore. Le frecce nuove sono spesse 1 mm. Componenti, mazzi, file e mani hanno **Zoom (%)**, per ingrandire un elemento e dargli risalto, ed **Etichetta**, che mette la didascalia sotto, sopra, a sinistra o a destra; nelle file e nelle mani **Carte** elenca le carte, con × per toglierne una e **Aggiungi carta…**, che ne sceglie anche più di una dello stesso set (Maiuscolo + clic per un intervallo, ⌘/Ctrl + clic per aggiungerne o toglierne una, **Tutte** per tutte quelle elencate), e **Spazio (mm)**, **Direzione** e **Apertura (°)** le dispongono. **Bloccato** impedisce di scegliere l'elemento con un clic sul disegno, così non si sposta per sbaglio: si sceglie dal pannello dei livelli o con ⌥ / Alt + clic.

**Livelli.** Il pannello **Livelli** elenca gli elementi dal più in alto al più in basso: un clic sceglie un elemento (Maiuscolo o ⌘/Ctrl + clic lo aggiunge alla scelta), trascinarlo cambia l'ordine, 🔒 lo blocca e 👁 lo nasconde mentre lavori (nel documento resta). **Ordine** porta l'elemento in primo piano, avanti, indietro o sullo sfondo. Di base le zone e le forme stanno sotto i componenti, e testi e frecce sopra; se cambi l'ordine in un altro modo, per esempio per mettere una forma sopra una carta, lo schema scrive `order: free` e da lì vale l'ordine delle righe, le ultime sopra. **Duplica** ed **Elimina** fanno quel che dicono. **Immagine** e **Cambia immagine…** propongono anche le variabili immagine, che nello schema mantengono tinta, rotazione, ribaltamento, opacità, contorno e sfondo.

Senza elemento scelto, **Misura del tavolo fissa** dà allo schema una misura in millimetri; senza, lo schema si adatta agli elementi e ai loro testi (didascalie, testi, etichette delle frecce), con un margine intorno che **Margine (mm)** cambia (di base 3 mm; nel testo `margin 10`). Nel documento lo schema si riduce per stare nella pagina, e le didascalie restano leggibili; **Larghezza (% riga)** lo restringe ancora, fino a quella parte della larghezza della riga, e **Didascalie (%)** cambia il corpo delle didascalie. Con il cursore dentro uno schema, lo stesso tasto lo apre per modificarlo. Nel testo è un blocco come questo, che si può anche scrivere a mano, anche nel campo sotto il disegno della finestra (vale quando esci dal campo o premi ⌘↵ / Ctrl+Invio, Esc annulla):

![La finestra dello schema del tavolo](img/schema-tavolo.png)

````
```setup
size 300x230
zone 0,0 300x112 "Giocatore 1"
deck Personaggi/1?side=back 10,10 count=6 "Personaggi"
card Personaggi/nome=Mago 165,10 rotate=90 "Il mago"
text 165,85 width=80 "Al centro: **{mano}** carte scoperte"
arrow 260,40 -> 290,40 "pesca"
image icone/moneta.png 270,75 width=12
```
````

Ogni riga è un elemento, con le misure in millimetri dall'angolo in alto a sinistra: `zone x,y LxA "etichetta"`, `shape rect|ellipse|polygon|star x,y LxA`, `card <componente> x,y`, `deck <componente> x,y count=N`, `row <carte> x,y`, `hand <carte> x,y`, `text x,y width=L "testo"` (centrato; `align=left` o `align=right` lo allinea a un lato), `arrow x,y -> x2,y2 "etichetta"`, `image <file> x,y width=L`. Tutti gli elementi tranne le frecce accettano `rotate=` con i gradi, in senso orario (per esempio `rotate=90` o `rotate=30`), e componenti, mazzi, file e mani un'etichetta tra virgolette; il componente si scrive come nei riferimenti ai componenti, con `%20` al posto degli spazi.

Le carte di una fila o di una mano sono separate da virgole: `Mercato/1-3,7,Eroi/nome=Mago` prende le carte da 1 a 3 e la 7 del set Mercato e il Mago del set Eroi. Le altre opzioni:

- zone e forme: `fill=` e `stroke=` (un colore, una variabile come `{oro}` o `none`), `thickness=`, `line=solid|dash|dot`, `radius=`, `opacity=60%`; i poligoni e le stelle `sides=` e le stelle `inner=40%`, la misura delle punte;
- testi e frecce: `color=`; le frecce anche `line=dash`; i testi `stroke=` (il contorno delle lettere) e `thickness=` (il suo spessore, di base 0,4 mm);
- componenti, mazzi, file e mani: `scale=150%` (lo zoom) e `label=top|bottom|left|right`;
- file: `gap=` in mm e `direction=down`; mani: `spread=` in gradi;
- tutti: `name=` (lettere, cifre, `-` e `_`) e `lock`;
- frecce agganciate: `arrow @mazzo -> @plancia`, o un estremo agganciato e l'altro con le coordinate; `@mazzo:30%,70%` aggancia a quel punto dell'elemento (da sinistra e dall'alto);
- elementi sulle caselle: `on=@plancia cell=2,3` al posto delle coordinate, per esempio `card Segnalini/1 on=@plancia cell=2,3` o `image icone/cubo.png on=@plancia cell=1,1 width=8`. Con più griglie sulla plancia il nome della griglia va davanti: `cell=percorso:1,4` (senza nome vale la prima). Una `row` o una `hand` su una casella mette una carta per casella, dalla casella data in avanti.

Per esempio:

````
```setup
card Plance/1 0,0 name=plancia "Plancia"
card Segnalini/1 on=@plancia cell=2,3
shape star 120,10 20x20 sides=5 inner=45% fill=#f5c542 stroke=none
row Mercato/1-4 10,140 gap=4 scale=80% label=top "Mercato"
hand Eroi/1,Eroi/2,Eroi/3 200,150 spread=40 "Mano iniziale"
arrow @plancia -> 120,20 color=#e5484d line=dash "premio"
```
````

`size LxA` fissa la misura del tavolo, `width 60%` fa occupare allo schema al massimo il 60% della riga e `font 90%` dà alle didascalie il 90% del corpo di base. `labelwidth=60` su un componente, un mazzo, una fila, una mano o una freccia dà alla sua didascalia una larghezza di 60 mm (nel pannello dell'elemento **Larghezza didascalia**; 0 torna a quella automatica). Al posto del file di un'immagine si può scrivere una variabile immagine, come `image {moneta} 270,75 width=12`. Nei testi e nelle etichette si può usare il markup. Le righe che non si capiscono e i componenti che non si trovano vengono segnalati sotto il testo e da `stella check`.

### 12.6 Proprietà e pagina

**Proprietà**, sopra la barra, raccoglie le note sul documento, come le proprietà di Obsidian: titolo, autore, versione, tag o altro. Ogni proprietà ha un nome (lettere, cifre, `-` e `_`) e un valore; un elenco, segnato con ≡, ha le voci separate da virgole. **+ Aggiungi proprietà** ne aggiunge una, × la toglie. Le proprietà sono scritte in testa al file tra due righe `---`, in YAML, insieme alle impostazioni della pagina, e un documento scritto con Obsidian o con un altro editor Markdown le conserva. Non si stampano: con **Mostra nel documento** compaiono in una tabella in testa alla pagina, anche nelle esportazioni.

**Indice**, accanto a **Impostazioni**, apre a sinistra del testo l'elenco dei titoli del documento (da `#` a `######`, rientrati per livello). Un clic su un titolo porta lì il cursore nel testo e l'anteprima; il titolo del capitolo in cui si sta scrivendo è evidenziato. Serve per muoversi in un regolamento lungo; non è un indice da stampare.

**Impostazioni** apre a destra le impostazioni del documento: formato (A4, A5, Letter), margini, carattere del testo e dei titoli, dimensione del testo, interlinea, spazio dopo i paragrafi, allineamento (a sinistra o giustificato) e colore del testo e dei titoli. L'anteprima mostra la pagina alla sua larghezza vera, ridotta se non ci sta. Le impostazioni sono scritte in testa al file, tra due righe `---`, come `size: 12` o `lineHeight: 1.6`: si possono cambiare anche lì, e **Torna ai valori di base** le toglie.

I titoli si possono anche definire con gli stili del progetto. Crea uno stile chiamato `heading1` per i titoli `#`, `heading2` per `##`, `heading3` per `###` e così via fino a `heading6`: per esempio `heading3` con `color=#8a2a1a size=130% italic`. Lo stile decide solo quello che scrive (font, dimensione, colore, peso, corsivo, maiuscole, allineamento…); il resto viene dalle impostazioni del documento. Una dimensione in percentuale è del corpo del testo. Un `{center}` scritto sul titolo vale più dello stile. `heading1` e `heading2` predefiniti, quelli pensati per le carte, non cambiano i titoli dei documenti finché non li ridefinisci; ridefiniti valgono sia per le carte sia per i documenti. Gli stili dei titoli si vedono nell'anteprima e negli export PDF, HTML e Word; l'export Markdown scrive solo i titoli.

### 12.7 Esportare un documento

**Esporta documento…** salva il documento in `export/docs/` del progetto in quattro forme: **PDF**, da stampare o inviare, con il formato e i margini del documento; **HTML**, una pagina web in un solo file, con componenti, immagini e font dentro; **Word**, un file `.docx` da modificare in Word o LibreOffice, con titoli, elenchi, tabelle e citazioni come stili di Word, formato pagina, margini e caratteri del documento, e componenti, schemi e immagini come PNG; **Markdown**, testo semplice per altri programmi, con i componenti in PNG a 300 dpi e le immagini in una cartella accanto (`<nome> images`).

Il pulsante **PDF a libretto**, accanto a **PDF standard**, fa un PDF da stampare fronte-retro e piegare per avere un libretto sfogliabile. Prima chiede il **foglio** su cui stampi (A5, A4, A3, Letter, Legal, Tabloid; Stella ricorda l'ultimo scelto), poi **Esporta il libretto** dispone le pagine:

- **due pagine per facciata** quando il foglio tiene una coppia di pagine affiancate (A5 su A4, A4 su A3): si stampa con **rilegatura sul lato corto**, si piega ogni foglio a metà e si infilano i fogli uno nell'altro, il primo all'esterno;
- **quattro pagine per facciata** quando il foglio tiene due coppie una sopra l'altra (A6 su A4, A5 su A3): le due in alto sono capovolte. Si stampa con **rilegatura sul lato lungo**; ogni foglio si piega portando indietro la metà di sopra, poi a metà con la prima pagina fuori, e si taglia la piega in testa. Con molti fogli è più comodo tagliare prima ogni foglio a metà, girare dritta la metà di sopra, metterla dentro quella di sotto e piegare una volta: il risultato è lo stesso;
- le pagine più piccole (A7 su A4) stanno al centro del foglio con i **segni di taglio**, da rifilare; più di quattro pagine per facciata no, perché tre pieghe vengono imprecise;
- se le pagine non ci stanno nemmeno a due a due, l'esportazione si ferma e dice il foglio più piccolo che va bene.

In stampa scegli sempre **dimensioni reali (100%)**. Sul Mac, se le pagine hanno delle dissolvenze, apri il PDF con un browser o con Adobe Acrobat e stampa da lì: Anteprima non le disegna, nemmeno nel PDF standard, e Stella lo ricorda dopo l'esportazione. Le pagine bianche che servono per riempire i fogli vanno **al centro del libretto**, non in fondo: l'ultima pagina resta la quarta di copertina, i fogli piegati tutti bianchi si sfilano e la carta bianca rimasta si ritaglia vicino alla piega, lasciando una linguetta per i punti. Per esempio 10 pagine A6 danno, dopo il taglio, un libretto di 5 carte e 10 facciate. Con un numero dispari di pagine resta bianco l'interno della quarta di copertina. Dopo l'esportazione la finestra elenca i passi per stampare, piegare e rifilare quel libretto. Il file si chiama `<nome>-booklet.pdf` e vale per i documenti semplici e per quelli avanzati.

Nel Markdown restano grassetto, corsivo e barrato; gli altri stili si perdono. I componenti e le immagini che non si trovano restano fuori, e la finestra lo ricorda se il documento ha dei problemi. Finita l'esportazione, **Apri il file** apre il file con il programma predefinito e **Apri la cartella** la cartella che lo contiene.

Nella versione web il PDF passa dalla finestra di stampa del browser: si sceglie **Salva come PDF**, si lascia la scala su **Predefinita** (100%) e si tolgono **Intestazioni e piè di pagina**; le misure restano in millimetri, come nell'app per computer, ma il file lo salvi tu dove vuoi. Sempre nella versione web **Apri il file** mostra HTML e Markdown in una nuova scheda del browser; per il Word non compare, perché il file è già nella cartella del progetto.

Sotto il codice, o sopra la pagina quando il codice è nascosto, compaiono i problemi: componenti che non si trovano, immagini che non sono negli asset, nomi tra graffe sconosciuti; un clic porta al punto del testo. `stella check` li segnala insieme a quelli dei componenti, `stella docs` mostra i documenti a un agente IA e `stella export-doc` li esporta senza aprire l'app (vedi [cli.md](../cli.md)).

### 12.8 Cerca e sostituisci

⌘F / Ctrl+F, in un documento, apre il codice se è nascosto e sopra il testo la barra di ricerca. Invio va all'occorrenza successiva, ⇧Invio / Maiusc+Invio alla precedente, e accanto si legge quale si sta guardando (per esempio «3 di 12»). **Maiuscole** distingue maiuscole e minuscole; **Parola intera** trova solo parole intere, così «re» non trova «regola». ⌥⌘F / Ctrl+H, o la freccia a sinistra della barra, mostra anche il campo per sostituire: **Sostituisci** cambia l'occorrenza selezionata e passa alla successiva, **Sostituisci tutto** le cambia tutte. ⌘Z / Ctrl+Z annulla la sostituzione in un passo; Esc chiude la barra.

**Cerca e sostituisci…**, nel menu del progetto (⇧⌘F / Ctrl+Maiusc+F), cerca in tutto il progetto: documenti, note, celle dei fogli, testi, valori e formule dei template, i colori dei livelli (colore, riempimento e sfumature, contorno, tinta, sfondo, ombra) e variabili di testo e valore. I risultati sono divisi per tipo, con il punto in cui si trovano (per esempio «Edifici, componente 3, nome» o «edificio › titolo (testo)») e il testo attorno; un clic sul punto lo apre.

Ogni risultato ha una casella: **Sostituisci in N punti** cambia solo quelli spuntati, e **Tutti** e **Nessuno** li spuntano o li tolgono tutti. Prima di sostituire Stella fa un backup con il nome «Prima di sostituire …», che si trova in **Progetto › Backup**. Documenti e note si salvano subito; le modifiche a dati, template e variabili si salvano con ⌘S / Ctrl+S e ⌘Z / Ctrl+Z le annulla. I nomi di set, template, livelli, colonne e variabili non cambiano: per quelli c'è **Rinomina**, che aggiorna anche i riferimenti.

Quando nel selettore dei colori usi **Salva come colore del progetto…**, Stella cerca lo stesso codice (per esempio `#aa6c39`, maiuscole o minuscole) anche negli altri punti del progetto. Se lo trova, apre questa finestra già pronta per sostituirlo con il nome del colore, così tutte le copie scritte a mano diventano la variabile: togli la spunta dove vuoi lasciare il codice com'è.

### 12.9 Documenti avanzati

Un documento avanzato è un set di pagine: ogni riga del foglio è una pagina, disegnata con un template di tipo **Pagina** e con tutto quello che l'editor sa fare (testi con stili e variabili, forme, immagini, griglie, formule). Serve quando la grafica conta più del testo: una sell sheet, una scheda di aiuto al giocatore, un regolamento breve e illustrato. Per un regolamento lungo, che cambia spesso, resta più comodo il documento semplice, perché lì il testo passa da solo alla pagina dopo; in un documento avanzato ogni pagina ha i suoi riquadri, e il testo che non ci sta va spostato a mano nella pagina dopo.

**Nuovo documento avanzato** chiede il nome e il formato della pagina: A4, A5, Letter, A4 orizzontale o una misura scelta. Il documento nasce con:

- un template di pagina («<nome> pagina») con un titolo, il testo e un'immagine in basso, che resta nascosta finché non le dai un valore;
- la sua variante copertina («<nome> copertina»), con il titolo grande al centro, il sottotitolo sotto e l'immagine sopra;
- altre tre varianti pronte: «<nome> testo e immagine», con il testo a sinistra e un'illustrazione alta a destra; «<nome> illustrazione», con un'illustrazione grande sotto il titolo e un testo breve sotto; «<nome> retro», con titolo e testo al centro, per l'ultima pagina;
- il foglio con due pagine: la copertina e una pagina interna. La colonna `template` sceglie la variante di ogni pagina, le colonne `title`, `text` e `image` riempiono i livelli.

Il documento si apre come un componente, con le schede **Pagine** e **Template**, ma nell'area Documenti: nella casa dei Documenti ha la sua scheda accanto ai documenti semplici, e tra i componenti non compare. Una pagina nuova è una riga nuova; una disposizione diversa (una pagina con due colonne, una con una grande illustrazione) è una variante nuova del template di pagina ([4.7](#47-template-derivati)).

Nelle pagine si mettono i componenti veri, non immagini esportate: con lo strumento **Componente** dell'editor, o con **Componente…** nella finestra di scelta delle immagini ([4.4](#44-le-proprietà-dei-livelli)), un livello mostra una carta, un segnalino o una plancia del progetto, con i dati della sua riga, e si aggiorna quando il componente cambia. Anche una colonna del foglio può contenere `card:Set/3`, così ogni pagina mostra il suo componente.

Il testo della pagina usa le **funzioni avanzate del testo**: nelle proprietà del livello testo c'è l'interruttore **Funzioni avanzate del testo**, già acceso nel livello `text` del template di pagina. Con l'interruttore acceso, il riquadro accetta tutto quello che si scrive in un documento semplice, uno sotto l'altro: paragrafi, titoli, elenchi, note, riquadri, tabelle, immagini, componenti, anatomie e schemi del tavolo ([12.2](#122-componenti-e-immagini)-[12.5](#125-schema-del-tavolo)). Così, in mezzo al testo di una colonna, si mette un riquadro o un'anatomia e poi si riprende a scrivere, senza creare un template apposta. Font, corpo, colore, allineamento, interlinea, spazio fra i paragrafi e margini interni sono quelli del livello.

Il pulsante ✎ del campo, nella scheda **Pagine** o nelle proprietà del template, apre l'editor dei documenti sopra tutta la finestra: la pagina è larga come il riquadro del livello, con **+ Aggiungi**, la barra del testo, **Mostra il codice** e **Indice**, come nel documento semplice. Una riga rossa segna dove finisce il riquadro: quello che va oltre non si vede nella pagina, e la pagina nella griglia ha il pallino arancione del testo che non sta. **Fine** torna alla pagina.

**Testo che continua.** Con l'interruttore **Continua nelle pagine dopo**, sotto **Funzioni avanzate del testo** e già acceso nel livello `text` del template di pagina, quello che non entra nel riquadro prosegue nello stesso livello delle pagine che seguono, finché la loro cella è vuota. Il testo intero si scrive nella prima pagina; le pagine dopo hanno la cella `text` vuota e possono avere il loro titolo e la loro immagine. Una pagina con un testo suo nella cella comincia un testo nuovo. Nel modulo, una pagina che continua lo dice («Questa pagina continua il testo della pagina 3») con **Vai alla pagina 3**; se il testo non entra nelle pagine che ci sono, la nota «Il testo non entra» ha **Aggiungi le pagine**, che mette dopo l'ultima le pagine che mancano, con la stessa variante. Nell'editor del testo una riga segna dove comincia ogni pagina. Le pagine del testo possono usare varianti diverse: con riquadri della stessa misura il testo si taglia ovunque, anche a metà paragrafo; quando la misura cambia (per esempio una pagina «testo e immagine» con il riquadro più stretto) i paragrafi passano interi alla pagina dopo, e un titolo non resta mai solo in fondo. Una pagina la cui variante non ha un livello `text` che continua, come un'illustrazione a tutta pagina, viene saltata e il testo prosegue in quella dopo.

**Testo intorno a un livello.** Un livello sopra un testo con le funzioni avanzate può lasciargli spazio: nelle sue proprietà, **Il testo gira intorno** sceglie **Al riquadro** o **Alla forma**, e **Spazio dal testo** il margine (di base 2 mm). Il testo passa dal lato del livello con più spazio, non da tutti e due. «Alla forma» segue la parte non trasparente di un'immagine (una PNG scontornata), un'ellisse, un poligono o una stella; gli altri livelli usano il riquadro. Un livello ruotato si segue come lo vedi: un quadrato girato di 45° lascia spazio a un rombo. Vale solo per i livelli testo sotto quel livello con le funzioni avanzate, anche nelle pagine di un testo che continua; i testi normali ci passano sotto come prima. Un'immagine vuota non toglie spazio.

Un normale livello testo resta com'è: l'interruttore serve solo dove si vogliono i blocchi. Titoli, didascalie e numeri di pagina restano livelli testo normali.

Le pagine restano fuori dall'esportazione dei componenti, da Tabletop Simulator e dal tavolo di gioco. **Esporta documento…**, accanto al nome, le esporta per conto loro in `export/docs/`:

- **PDF**: una pagina per riga, della misura del template di pagina e senza margini aggiunti;
- **Immagini PNG**: una per pagina, a 300 dpi, nella cartella `export/docs/<nome>/`;
- **HTML**: una pagina web con le pagine una sotto l'altra, con immagini e font dentro il file.

**Indice e rimandi.** Nel testo di una pagina, **+ Aggiungi › Indice delle pagine** mette l'indice: elenca il titolo di ogni pagina che segue (il campo `title`) e, rientrati, i titoli scritti nel suo testo, ciascuno con il suo numero di pagina e la linea di puntini. L'indice si vede anche nell'editor del testo e si aggiorna da solo quando aggiungi, togli o sposti pagine e titoli. Per cambiarlo sceglilo e premi **Modifica…**: **Titoli delle pagine** li mette o li toglie, **Titoli nel testo** dice fino a quale livello arrivare, da **Fino a #** a **Fino a ######** (di base `###`) o **Nessuno**, e togliendo **Dalla pagina dopo l'indice** o **Fino all'ultima pagina** scegli la prima e l'ultima pagina elencate. Il rientro segue i livelli che compaiono: con soli `##` e `####` i gradini sono due. Nel codice è un blocco con le stesse opzioni:

````
```index
from: 3
to: 12
pages: no
headings: 2
```
````

Per un rimando, mentre scrivi premi **Rimando ▾** nella barra e scegli il titolo dall'elenco: nel testo compare il numero della sua pagina, che cambia se la pagina si sposta. Vale per i titoli delle pagine e per i titoli di ogni livello nel testo. Nel codice è `{page:Titolo}`, per esempio `vedi pagina {page:Il turno}`; maiuscole e spazi in più non contano, e un titolo che non c'è diventa `?` ed è segnalato fra i problemi.

**Spazio.** Una riga vuota fra due paragrafi non resta nel testo: per staccare due blocchi usa **+ Aggiungi › Spazio**. Nell'editor lo spazio si vede con un contorno tratteggiato, nella pagina e nell'esportazione è vuoto. Sceglilo e premi **Modifica…** per l'altezza, in **Righe** del testo (di base 1) o in **Millimetri**. Vale in tutti i documenti, semplici e avanzati. Nel codice:

````
```space
8mm
```
````

**Codice mentre scrivi.** Chi conosce il codice può accenderlo in ⚙ › **Codice mentre scrivi** › **Acceso** (di base è spento) e usarlo scrivendo sulla pagina, senza aprire il codice: da `# ` a `###### ` all'inizio di un paragrafo lo fanno diventare un titolo del livello corrispondente, `- ` un elenco puntato, `1. ` un elenco numerato e `> ` una nota; `**testo**` diventa grassetto, `*testo*` corsivo, `~~testo~~` barrato, `++testo++` sottolineato e `_testo_` una porzione che non va a capo. La formattazione si applica quando, dopo il segno di chiusura, scrivi uno spazio o un segno di punteggiatura, o vai a capo. Scrivendo `{` si apre l'elenco delle variabili e delle immagini, come nel codice: ↑↓ scelgono, Invio o Tab inseriscono il gettone, Esc chiude l'elenco. Anche `{nome}` scritto per intero diventa un gettone appena chiudi la graffa, se il nome esiste; un nome sconosciuto resta testo. `[testo]{.stile}` diventa la porzione con quello stile, come con **Stile ▾** (dopo `]{` l'elenco propone gli stili), e vale anche con gli altri attributi, come `[testo]{color=red}`; nel testo di un documento avanzato `{page:Titolo}` diventa il rimando alla pagina. Vale in tutti i documenti, semplici e avanzati, e nel [pannello di scrittura](#66-il-pannello-di-scrittura). Spento, scrivi solo testo e usi i pulsanti.

Per i numeri di pagina basta un livello di testo nel template di pagina con `{card.number}`, il numero della riga, o `{card.number}/{set.rows}`: se la copertina non deve mostrarlo, nella variante copertina lo si nasconde.

## 13. Il tavolo di gioco

Il tavolo di gioco serve a giocare il prototipo senza uscire da Stella: da soli per provare una regola, con amici seduti allo stesso computer o con giocatori collegati dal loro browser. I componenti sono quelli del progetto, disegnati come nell'export, e ogni modifica al foglio o a un template si vede la volta dopo che si apre il tavolo. Il tavolo tiene il log di ogni mossa, le note e i punteggi, e alla fine del test scrive lo stesso riassunto di una registrazione su Tabletop Simulator.

Un tavolo è un file `tables/<nome>.table` del progetto, con una riga per elemento: cosa sta sul tavolo e dove, i mazzi, le mani, i turni, le regole automatiche e il foglio dei punteggi. Non serve scriverlo a mano: **Prepara il tavolo** lo costruisce con i menu, e un agente IA può scriverlo dal regolamento ([capitolo 16](#16-lavorare-con-un-agente-ia)). Il formato è descritto in [docs/formato.md](../formato.md); per imparare a scriverlo a mano, riga per riga, c'è il manuale [Programmare il tavolo di gioco](tavolo-comandi.md).

### 13.1 Aprire un tavolo

La casa dell'area **Playtest** elenca i tavoli del progetto a schede: **Nuovo tavolo di gioco** ne crea uno, **Apri** lo apre, il menu ⋯ lo rinomina, lo duplica o lo elimina (in `deleted`). In alto c'è anche **Gioca su un tavolo di Stella**.

In alto nel tavolo, il menu accanto al titolo sceglie cosa giocare: un tavolo del progetto, il setup di un documento ([capitolo 12.5](#125-schema-del-tavolo)) o il **tavolo libero**, vuoto, dove i componenti li metti tu da **Prepara il tavolo** ([13.3](#133-preparare-il-tavolo)). Su un tavolo libero o su un setup, **Salva come nuovo tavolo** nel menu **Partita** scrive ciò che sta sul tavolo come un tavolo nuovo da completare. Il campo del nome rinomina il tavolo.

**Percorso guidato.** Un tavolo nuovo è vuoto, e al centro propone **Percorso guidato**, accanto a **Prepara il tavolo**. Il percorso chiede in quanti si può giocare, poi mostra le miniature di tutti i set del progetto, divise per tipo: un clic lascia un set fuori dal gioco. Poi fa qualche domanda su ogni componente in gioco: se va nell'area comune o in quella di ogni giocatore; per un mazzo nell'area del giocatore, se ognuno riceve una copia intera, solo le carte con il suo numero indicato in un campo dei dati, o una parte del mazzo distribuita nelle mani; quante carte ha in mano ogni giocatore; se alcune carte stanno sul tavolo in una griglia (righe, colonne, scoperte o coperte, sul tavolo o su un tabellone); se le carte che avanzano fanno un mazzo di pesca, tornano nella scatola o si dividono in mazzetti; se c'è una pila degli scarti e che cosa succede quando il mazzo finisce (niente, gli scarti si mescolano in un nuovo mazzo, la partita finisce). Segnalini e tessere vanno in una riserva (con le copie del foglio, senza fine o un numero), in un sacchetto o in un mazzo coperto; una plancia può essere diversa per ogni giocatore. Un passo aggiunge i pezzi generici, come una pedina nel colore di ogni giocatore. Poi vengono le regole. **Turni**: se la partita ha i turni, chi inizia (il giocatore 1, a caso o lo si sceglie), se il segnalino del primo giocatore passa al successivo, l'ordine, se si può passare e dopo quanti round finisce la partita (0 = senza limite: le partite fra bot allora non finiscono). **Fasi e passi**: il round è un turno per giocatore o più fasi in fila, ognuna a turno, tutti insieme o da sola, e un turno può avere dei passi, come Pesca e Gioca; una fase può fare più giri dei giocatori (**Giri**) e avere un ordine suo, come **Al contrario (dall'ultimo al primo)**. Il passo dei pezzi generici aggiunge anche i **contatori**, come i punti o i soldi di ogni giocatore. **Che cosa succede da solo**: per ogni passo (o fase) si sceglie se all'inizio chi gioca pesca delle carte da un mazzo, se all'inizio della fase ogni giocatore riceve delle carte, se si tirano i dadi, se le carte della griglia si scoprono, se il turno finisce (o si passa al passo dopo) quando si mette un pezzo nell'area comune o nella propria, se alla fine la griglia sul tavolo si riempie, se la partita finisce quando un contatore arriva a un valore e se non si va avanti finché non si è messa una carta nella propria area; ogni scelta diventa un'automazione. **Punteggi**: ogni riga conta le carte nell'area del giocatore, somma una colonna di numeri di quelle carte (anche solo di un set) o si scrive a mano. **Crea il tavolo** scrive il tavolo con tutto già disposto e lo apre in **Prepara il tavolo**, dove sposti i pezzi e cambi turni, automazioni e punteggi. Il percorso costruisce un tavolo semplice: per regole più avanzate si lavora a mano o con un agente IA ([capitolo 16](#16-lavorare-con-un-agente-ia)).

![Il tavolo di gioco con la barra del turno, la mano e i pulsanti della vista](img/tavolo.png)

### 13.2 Muovere i pezzi

Si gioca come su un tavolo vero, col mouse:

- **trascina** un pezzo per spostarlo; trascina sul tavolo vuoto per sceglierne più d'uno, ⌘ / Ctrl+clic ne aggiunge o ne toglie uno;
- **trascina un mazzo**, una riserva o un sacchetto per prendere il pezzo in cima; una pressione lunga, o Alt+trascina, prende tutta la pila;
- una carta lasciata su un mazzo ci resta appoggiata sopra; tenendo premuto **G** mentre la lasci entra nella pila, tenendo **B** va in fondo;
- **F** gira, **Q** ed **E** ruotano (di 90° o dei gradi scelti in **Prepara il tavolo › Giocatori e varianti**, come 60° per le tessere esagonali; durante la partita ognuno cambia il proprio passo da **Passo di rotazione** nel menu del pezzo, e quello del tavolo resta il valore di partenza), **R** mescola un mazzo o tira un dado, **+** e **−** cambiano un contatore (oppure si cliccano i piccoli tasti − e + nei suoi angoli in alto), **L** blocca un pezzo al suo posto, **Canc** lo toglie; i tasti agiscono sul pezzo sotto il puntatore o su quelli scelti;
- le cifre **1-9** pescano altrettante carte da un mazzo nella mano, oppure dispongono i pezzi scelti in altrettante file;
- **I** (o **Cerca…** nel menu di un mazzo, un sacchetto o una riserva) apre una griglia che scorre con tutti i pezzi che contiene: scegli quelli che ti servono (per una riserva, quanti), se escono a faccia in su o in giù, poi **Metti nella mia mano** o **Posa sul tavolo** e fai clic dove vanno. Su una griglia che li accetta riempiono le caselle libere, da quella cliccata in avanti; in un punto libero si dispongono in un blocco quasi quadrato (tante righe quante colonne); su una mano, anche di un altro giocatore, ci entrano. Il log dice cosa è stato preso, senza nominare i pezzi coperti; per ⌘Z / Ctrl+Z è una mossa sola. Gli ospiti di una partita in rete non possono cercare, perché i pezzi nascosti non arrivano mai al loro browser;
- **Maiusc** mostra l'altra faccia di un pezzo (per una carta coperta tutti vedono un segno di chi sta sbirciando), **Z** tenuto premuto è una lente;
- pedine, cubetti, segnalini, contatori e dadi scelti hanno in basso a destra una maniglia quadrata: trascinandola cambiano misura, in proporzione (una scheda testo invece si allarga e si allunga liberamente); le carte e i componenti del progetto restano della loro misura;
- un **doppio clic** su una scheda testo o su una casella scrivibile di una carta apre la scrittura lì dentro, con il testo della misura che avrà; se a quell'ingrandimento sarebbe troppo piccolo per leggerlo, si scrive in un riquadro più grande, sotto la casella (che resta visibile) o sopra la scheda. Nelle caselle **Invio** conferma e Maiusc+Invio va a capo; nelle schede testo **Invio** va a capo e ⌘/Ctrl+Invio conferma. Esc o un clic fuori confermano sempre; ⌘Z / Ctrl+Z torna al testo di prima. Una scheda testo tiene fino a 1000 caratteri, una casella 200. Sopra schede e caselle il puntatore diventa quello del testo. Le caselle scrivibili funzionano sulla faccia che si vede, fronte o retro, e quello che ci scrivi lo vedono tutti i giocatori in rete. Oltre alle caselle delle griglie si può scrivere in una **forma** o in un **testo** della carta: nell'editor del template, scheda **Livello**, sezione **Tavolo da gioco**, parte **Tavolo Stella**, attiva **Scrivibile sul tavolo** (per le griglie la voce è nello stesso posto). Una forma si comporta come una casella sola. In un testo si parte dal testo della carta e ciò che scrivi ne prende il posto, con lo stesso carattere, colore e adattamento; se cancelli tutto torna il testo di partenza. È utile per campi come un nome o dei punti che cambiano durante la partita;
- **⌘Z / Ctrl+Z** (↶ nella barra) annulla l'ultima mossa, ⇧⌘Z / Ctrl+Y (↷) la rifà.

Un clic destro su un pezzo, o il pulsante **⋯** che compare accanto al pezzo scelto, apre il suo menu con tutti i comandi, così non serve ricordare i tasti. La scheda **Tasti** del pannello laterale li elenca tutti, divisi per gruppi.

La vista si sposta con Spazio+trascina (o col tasto destro), la rotella ingrandisce, W A S D o le frecce scorrono. Il riquadro in basso a destra ha la telecamera, che elenca le aree da **Inquadra**re (anche Maiusc+1-9, Maiusc+0 per tutto il tavolo), lo zoom, **Dividi** (due viste del tavolo affiancate o una sopra l'altra, per esempio l'area comune e la tua; zoom, **Adatta** e i tasti valgono per l'ultima vista su cui hai cliccato, la rotella per quella sotto il puntatore) e **Guarda come**, che mostra il tavolo come lo vede un giocatore. **Pannello**, nella barra in alto, apre e chiude il pannello a destra con l'anteprima, le mosse e le note (anche la ✕ accanto alle sue schede lo chiude): con la finestra ampia è aperto all'inizio, con quella più stretta è chiuso.

La **mano** è la striscia sotto il tavolo, nel tuo colore: ci trascini le carte dal tavolo e viceversa, le riordini, le giri. − e + cambiano la grandezza delle carte. Il resto si sceglie con **Preferenze**, in alto: le carte su una fila o su più file, quanto si sovrappongono, e la mano **Sotto**, **A sinistra** o **A destra** del tavolo, comodo con gli schermi larghi (a lato le carte vanno a capo e il bordo verso il tavolo si trascina per allargarla). Nelle **Preferenze** ognuno sceglie anche il proprio nome e colore, pure a partita avviata e in rete, e dove e come compaiono i messaggi del tavolo: una delle nove posizioni (in alto al centro di base), la trasparenza dello sfondo e la grandezza del testo; mentre sono aperte si vede un messaggio d'esempio. **Dimensione minima delle etichette** (Nessuna, Piccola, Media, Grande) tiene leggibili le etichette di aree, mazzi e riserve: quando allontani la vista non diventano più piccole di così sul tuo schermo. Lì c'è anche la **vista divisa** (Unica, una sopra l'altra, affiancate), la stessa che trovi nel pannello. Valgono per il tuo schermo e restano per la volta dopo. Un giocatore può avere più aree nascoste (mano, obiettivi…): ognuna ha la sua linguetta.

### 13.3 Preparare il tavolo

**Prepara il tavolo** (la matita nella barra in alto) passa alla modalità che cambia il tavolo stesso invece di giocarci. Gli elementi diventano riquadri da trascinare; con più set, scegli prima in **Da:** il set da cui mazzi, carte e pezzi nuovi prendono le carte, poi il menu **+ Aggiungi ▾**, accanto, ne aggiunge uno al centro della vista (una griglia, un mazzo, un singolo componente, una zona, una riserva, un sacchetto, un pezzo come una pedina o un cubetto, un dado, un contatore, un punto di aggancio, una scheda testo, un pulsante, un'area nascosta). **Componenti**, accanto, apre a sinistra i set del progetto e i pezzi generici (pedine, cubetti, contatori, sacchetti, schede testo, dadi): trascinane uno su un'area e diventa un elemento di quell'area, dove l'hai lasciato; nell'area di un giocatore pedine, cubetti e contatori prendono il suo colore; con Alt+trascina un pezzo generico diventa una riserva senza fine. Su un tavolo ancora vuoto si apre da solo. Per pedine, dadi e contatori **Misura (%)** nel pannello a destra li ingrandisce o li rimpicciolisce (`scale=150%`). **Pannello** e **Preferenze**, nella barra in alto, valgono anche qui: **Pannello** chiude il pannello a destra per lasciare più spazio al tavolo. Passando col puntatore su un riquadro se ne vedono il tipo e il nome. Il pannello a destra ha tre gruppi: **Tavolo** (le schede Elemento, Aree e Giocatori e varianti), **Regole** (Riepilogo, Turni, Automazioni e Punteggi) e **Bot**. Le schede sono:

- **Elemento**: posizione, carta, nome, etichetta e opzioni dell'elemento; quelle che servono meno sono sotto **Altre opzioni**;
- **Aree**: le aree comuni, una sotto l'altra, e l'area del giocatore, ripetuta per ogni posto, con le sue aree nascoste (**Gli altri vedono** i retri, niente, i fronti…) e la **Dotazione iniziale** distribuita da uno o più mazzi; un'area può avere una griglia a cui agganciare i pezzi e può allargarsi quando si lasciano pezzi sul suo bordo;
- **Turni**, **Automazioni** e **Punteggi**: vedi le sezioni seguenti;
- **Giocatori e varianti**: in quanti si può giocare, le varianti ([13.5](#135-varianti)) e il colore del piano del tavolo;
- **Riepilogo**: tutta la partita in una pagina, dalla preparazione (mazzi, mani iniziali) al round, alla fase, al turno e al passo, con le automazioni di ogni momento, quelle legate ai posti e i pulsanti; un'automazione si cambia anche da qui.

Una **griglia** di caselle grandi come le carte di un set tiene una carta per casella: scegli quali carte accetta ogni casella, quale faccia è in alto e con **Riempi** quale mazzo la riempie all'inizio. Una griglia può stare sopra un tabellone o una plancia con un nome: in **Sopra un componente** scegli quale, e **Usa la griglia disegnata sopra** prende righe, colonne e misure dalla griglia del suo template; la griglia si sposta con il tabellone, che resta bloccato. Anche i punti di aggancio dei template fatti per Tabletop Simulator funzionano sul tavolo.

**Carte per ogni giocatore.** Un mazzo messo nell'area del giocatore si ripete per ogni posto. Sceglilo e, nella scheda **Elemento**, la voce **Carte per ogni giocatore** dice cosa riceve ognuno:

- **Una copia intera del set a testa**: tutti partono con lo stesso mazzo completo, come i mazzi iniziali dei deck building;
- **Un set diverso per ogni giocatore**: scegli il set del giocatore 1, quello del giocatore 2 e così via, per esempio le carte rosse al primo e le verdi al secondo;
- **Solo le carte con il numero del giocatore**: un solo set, con una colonna o un campo calcolato che vale 1 sulle carte del giocatore 1, 2 su quelle del giocatore 2 e così via;
- **Tutte al giocatore 1**: il primo posto prende tutto il set e gli altri restano vuoti.

Il mazzo segue il numero del posto, non il colore scelto: con i colori di base il giocatore 1 è rosso, il 2 blu, il 3 verde e il 4 giallo. Se il mazzo ha un nome, le **Carte iniziali** di un'area nascosta pescano la mano dal mazzo di ogni giocatore.

Lo schema si salva da solo mentre lo cambi, come documenti, note e bot; accanto a **Torna a giocare** si legge dove è stato salvato. Se stai cambiando un solo caso (un numero di giocatori o una variante, con **Modifiche per**) si salva quando esci da quel caso. ↶ e ↷ (⌘Z / Ctrl+Z, ⇧⌘Z / Ctrl+Y) annullano e rifanno le modifiche, anche dopo il salvataggio. **Codice** mostra il testo del file, per leggerlo o cambiarlo direttamente, e **Torna a giocare** inizia una partita col tavolo nuovo.

### 13.4 Turni e automazioni

Nella scheda **Turni** descrivi come va la partita: l'ordine dei giocatori e chi inizia, i round (con un nome, come "Anno", e un massimo), le fasi (a turno, simultanee o automatiche) e i passi di un turno. La barra del turno in alto nel tavolo mostra allora il round, la fase, il giocatore nel suo colore e il passo, con **Inizia la partita**, **Passo successivo**, **Fine turno**, **Passo** e, nelle fasi simultanee, **Fatto** per ogni giocatore. L'amministratore può **Correggi…** round, giocatore o passo in ogni momento.

L'ordine dei giocatori può essere in senso orario o antiorario, **Scelto a ogni turno** (alla fine di ogni turno chi ha giocato dice a chi tocca, tra chi non ha ancora giocato) o **Scelto liberamente**, anche lo stesso giocatore di nuovo, come nei giochi in cui gioca chi è più indietro su un tracciato, finché qualcuno sceglie **Fine del round**. Con **Il segnalino del primo giocatore passa al successivo a ogni round** ogni round inizia dal giocatore dopo. Il **Segnalino del primo giocatore** può essere un pezzo del tavolo con un nome, che Stella sposta da solo nell'area di chi diventa primo; senza, l'area del primo giocatore mostra «1°» in un angolo.

Un'**automazione** è una regola che il tavolo applica da solo: quando succede qualcosa (l'inizio di un round, la fine di un passo, una carta che entra in una zona, un mazzo che finisce), se valgono certe condizioni, fa certe azioni (riempie il mercato, distribuisce carte, gira, mescola, cambia un contatore, mostra un messaggio). Per esempio "alla fine del passo _Prendi dal mercato_, riempi il mercato dal mazzo". Un **blocco** ferma la partita finché una regola non è rispettata, come "non più di 5 carte in mano a fine turno" o "non si lascia il passo _Gioca_ senza aver messo una carta nella propria griglia" (la condizione **carte messe in questo passo in**). Se in una partita di prova serve andare avanti lo stesso, il menu **Partita** ha **Disattiva i blocchi delle automazioni** (e poi **Riattiva**): vale solo per quella partita, e le altre automazioni continuano a funzionare. Le condizioni contano i pezzi in un posto (anche solo quelli di un set, di una faccia o con un valore in una colonna, in tutta la tua area o su tutto il tavolo), le caselle vuote, le carte messe da poco, le carte in mano, un contatore, il punteggio. Le azioni possono anche ruotare, bloccare e sbloccare i pezzi, o portarli sopra o sotto gli altri. Quando una carta entra in un posto, un'automazione può leggerne i campi: «paga il costo» toglie da un contatore il costo della carta appena messa. I testi dei messaggi possono contenere il nome del giocatore, il round, i campi della carta e le variabili del progetto. Le automazioni si compongono con i menu della scheda **Automazioni**. Un **pulsante** sul tavolo lancia un'automazione quando lo si preme, da chiunque o solo da alcuni giocatori.

### 13.5 Varianti

Un tavolo può contenere più versioni della stessa partita: per numero di giocatori (una griglia del mercato più corta in due) o per regole facoltative (una modalità breve, un modulo di espansione). Nella scheda **Giocatori e varianti** aggiungi una variante: un interruttore (attiva o no) o un elenco di voci (per esempio Normale, Breve). Le varianti si scelgono all'inizio della partita, nel menu **Partita** o nel pannello della partita in rete, e restano nella partita salvata e nel riassunto del test.

Ogni elemento, automazione o riga dei punteggi può valere **Solo se…** una condizione: il numero dei giocatori, una variante attiva o non attiva, una voce scelta. In **Prepara il tavolo**, **Vedi come:** mostra il tavolo con una combinazione di giocatori e varianti, e **Modifiche per:** fa sì che i cambiamenti fatti valgano solo per quella combinazione: Stella divide da sola l'elemento in una versione di base e una per la variante. Anche le quantità possono dipendere dai giocatori, come un mazzo di `{players*3}` carte.

### 13.6 Punteggi

La scheda **Punteggi** elenca le righe del foglio dei punteggi. Una riga si calcola con una formula, che conta i pezzi in un posto o somma una colonna del foglio delle carte che ci stanno (per esempio i punti delle carte coperte nella tua griglia), oppure è **manuale**, scritta durante la partita dal giocatore o dall'amministratore. Il pulsante **Punteggi** sopra il tavolo apre il foglio, con una colonna per giocatore e i totali; si apre da solo alla fine della partita.

**Punti per componente** dà i punti a ogni singola carta o tessera, secondo ciò che ha intorno: per esempio una carta che vale 2 punti per ogni carta dello stesso colore nella sua fila, o un bonus se le carte vicine sono tutte diverse. **+ Punti per componente** apre un assistente in quattro passi: quale componente, dove deve stare e con quale faccia, come si contano i punti (il valore della carta, tanti punti per ogni vicina che…, un bonus per tutte uguali o tutte diverse, o una formula libera) e un riassunto in parole con i punti che darebbe adesso sul tavolo. I punti di ogni giocatore si sommano nella riga del foglio con quel nome. Sul tavolo l'anteprima di un componente mostra i suoi punti, e **Punti sui componenti** nel riquadro della vista li scrive su ognuno.

**Calcoli senza punteggi.** Quando un'automazione ha bisogno di un conteggio (le merci sul percorso, le carte di un tipo nell'area) ma il gioco non ha punti, nel **Codice** del tavolo si scrive una riga `calc <nome> = <formula>`, con le stesse formule dei punteggi: `calc merci = @acqua + @oro`, `calc macchinari = COUNT(area, set=macchinari)`. Non compare nel foglio dei punteggi e non fa comparire il pulsante **Punteggi**. Le automazioni lo leggono con `{calc.merci}` nei messaggi e nei contatori (`counter @costo ={calc.costo}`) e con **Calcolo** fra le condizioni (`if calc merci >= 3`), sempre sullo stato di quel momento. Per un percorso su un tracciato, `COUNT(p[@pos + 1..@meta], merce=acqua)` conta tutte le caselle `p1`, `p2`… fra la pedina e la destinazione.

### 13.7 Salvare, note e fine del test

Il menu **Partita** ha **Nuova partita**, **Apri partita…**, **Salva partita** (⌘S / Ctrl+S), **Replay**, **Fine partita…** e **Nomi e colori**:

- **Salva partita** scrive la partita in `games/<nome>.json`; dopo il primo salvataggio la partita si salva da sola dopo ogni mossa. Una partita riaperta dopo che il foglio è cambiato ritrova ogni carta dove sta adesso;
- **Giocare a turni, ognuno quando può.** Se il progetto sta in una cartella condivisa (Drive, Dropbox, un disco di rete) una partita salvata è anche una partita a turni senza essere collegati insieme: giochi il tuo turno e chiudi, l'altro giocatore apre il progetto sul suo computer, **Apri partita…** (l'elenco dice a chi tocca e quante mosse sono state giocate), gioca e chiude. Se tenete entrambi la partita aperta, le mosse giocate sull'altro computer arrivano sul tuo tavolo pochi secondi dopo che la cartella si è sincronizzata, con un avviso. Vale per un giocatore alla volta: se giocate in due nello stesso momento Stella se ne accorge, la tua partita prosegue in un file con un altro nome e l'altra resta com'era. Le mani nascoste non sono protette come in una partita in rete: chi apre il file vede tutto.
- la scheda **Note** del pannello laterale aggiunge una nota, privata o condivisa col tavolo, al log in quel momento; in una partita in rete la nota condivisa compare per qualche secondo anche sullo schermo degli altri;
- **Replay** ripercorre la partita con un cursore, e **Riprendi da qui** riparte da qualsiasi momento;
- **Fine partita** (il pulsante rosso accanto al turno, o nella barra in alto se il tavolo non ha turni: si vede appena la partita ha delle mosse e diventa rosso pieno a partita finita; c'è anche nel menu) scrive il riassunto e il log completo in `playtest/`, come descritto nel [capitolo 11.4](#114-tabletop-simulator); aprendo una partita registrata dalla casa dell'area **Playtest**, **Raccogli le note** riunisce le note di un test in una nota del progetto; Se chiudi il tavolo con mosse che non sono in un riassunto, Stella chiede se scriverlo.
- **Gestisci il progetto**, nel menu del progetto, ha anche le schede **Tavoli di gioco** e **Playtest**, con l'elenco dei file, da aprire, rinominare o eliminare;
- **Nomi e colori** dà a ogni giocatore un nome e un colore, usati nel log, nelle note e nelle etichette delle aree; sceglie anche i colori tra cui possono scegliere i giocatori in rete.

**Domande di fine partita.** Nella scheda **Domande** di **Prepara il tavolo** (gruppo **Regole**) scrivi poche domande per chi prova il gioco: una scala (di base da 1 a 5), una scelta fra due o più risposte o un testo libero. Con delle domande, **Fine partita…** apre prima il modulo: ogni giocatore risponde dal suo posto (in rete ognuno sul suo schermo, e chi manca si vede nella finestra), poi **Scrivi il riassunto** chiude il test. Il pulsante **Domande** sopra il tavolo apre il modulo in qualsiasi momento, e una risposta data di nuovo sostituisce la precedente. Nel riassunto le risposte sono una tabella, con una colonna per giocatore e la media delle scale. Rispondere è facoltativo: **Più tardi** chiude il modulo, e **Fine partita** scrive comunque subito il riassunto: da lì si aggiorna da solo ogni volta che qualcuno risponde o si fa una mossa. Per rispondere con calma, apri la partita dalla casa dell'area **Playtest** e premi **Rispondi alle domande…**: le risposte vanno nel log e il riassunto si riscrive (se il tavolo non aveva domande durante la partita, valgono quelle che ha adesso). Su una scheda **Domande** vuota, **Aggiungi domande di base** ne mette tre da cui partire; un tavolo senza domande lo ricorda a chi preme **Fine partita…**. Senza domande **Fine partita** apre comunque il modulo con una sola nota libera, **Note sulla partita**: quello che ogni giocatore scrive finisce fra le note del riassunto, a suo nome; **Salta** chiude il modulo senza scrivere.

**Questionario con un link.** Nella scheda **Domande**, accendi **Ricevi le risposte anche per email** e scrivi la tua email (resta nel tavolo): da allora il modulo delle domande, anche quello degli ospiti in rete, mostra il link da copiare e un campo facoltativo dove ogni giocatore lascia email o telefono per farsi mandare il link più tardi. I contatti finiscono nel riassunto della partita. Il link si può anche mandare dopo: apri il playtest e premi **Invia il questionario…**: scrivi la tua email (Stella la ricorda), poi copia il link e mandalo come vuoi, oppure **Scrivi la mail…** apre il tuo programma di posta con il link già nel testo. Il link apre una pagina del sito di Stella con le domande di quella partita. Le domande e il tuo indirizzo stanno nel link, dopo il #, una parte che i browser non mandano al sito: il sito non legge e non conserva niente. Chi risponde preme **Invia**, che apre il suo programma di posta con le risposte indirizzate a te; se non si apre, la pagina mostra indirizzo, oggetto e testo da copiare. In fondo alla mail c'è un codice che comincia con `STELLA-FEEDBACK`: quando arriva, copia la mail e scegli **Incolla le risposte da una mail…** nella pagina dell'area **Playtest** (o **Incolla le risposte…** nella finestra del playtest). Il codice dice a Stella di quale partita sono le risposte, che finiscono nel suo log e nel suo riassunto, con il nome di chi ha risposto; puoi incollare anche più mail insieme.

**Cambi ai dati.** Ogni playtest del tavolo salva nel suo log le righe dei set usati, com'erano durante la partita. Il riassunto ha la sezione **Cambi ai dati dalla partita precedente**: confronta con l'ultimo playtest dello stesso tavolo ed elenca le carte cambiate (colonna per colonna, con il valore di prima e quello nuovo), aggiunte o tolte, anche se nel foglio hai spostato le righe. Così si vede quale modifica ha preceduto quale partita.

**Una partita al tavolo vero.** **Annota una partita al tavolo vero…**, nella pagina dell'area **Playtest**, serve per le partite giocate col prototipo stampato. Scrivi la data, quanto è durata, i giocatori nell'ordine dei posti con i loro punti, chi ha cominciato e soprattutto l'**obiettivo della sessione** (che cosa volevi capire) e quello che hai visto: che cosa ha funzionato, che cosa no, le modifiche da provare. È obbligatorio solo il nome di un giocatore. La partita diventa un playtest come gli altri: il suo riassunto ha la stessa sezione **Cambi ai dati dalla partita precedente** e, se scegli il tavolo di Stella del gioco, entra in **Confronta le partite** insieme a quelle giocate lì. Anche le partite giocate sul tavolo di Stella hanno un obiettivo: scrivilo nella scheda **Note** del pannello laterale del tavolo, sopra le note. Va in cima al riassunto del playtest scritto da **Fine partita…**, e resta per le prossime partite a quel tavolo finché non lo cambi.

**Confronta le partite.** Da **Confronta le partite…**, nella pagina dell'area **Playtest** quando ci sono almeno due partite, si apre una finestra con tutte le partite di un tavolo, sia quelle giocate sia quelle fra soli bot, dalla più vecchia. Per ognuna vedi data, giocatori, minuti, round, punti per posto (in grassetto chi ha vinto) e i cambi ai dati rispetto alla partita prima. I minuti sono quelli di gioco: una partita salvata e ripresa più tardi non conta la pausa. Togli la spunta a una partita per lasciarla fuori dai conti; la data apre il suo riassunto. Sotto, **In sintesi** riporta vittorie e punti medi per posto (un pareggio vale mezza vittoria a testa), quante volte ha vinto chi ha cominciato, le medie delle risposte alle domande di fine partita e, per ogni set, le carte mai mosse dai giocatori o dai bot e quelle mosse in ogni partita.

### 13.8 Giocare in rete

**Gioca in rete** nella barra in alto apre il tavolo a giocatori su altri computer, tablet o telefoni: non serve Stella né un account, basta un browser e un link. Solo l'app desktop può aprire un tavolo in rete; il tuo computer fa girare la partita e deve restare acceso, con Stella aperta, fino alla fine.

Il pannello prepara la partita: quanti giocano, se giochi anche tu (con nome e colore), i posti tenuti per un bot, il codice per entrare (facoltativo) e, con una partita già sul tavolo, **Continua questa partita** o **Inizia una partita nuova**. Poi scegli dove sono gli altri:

- **Sulla mia rete Wi-Fi**: il link funziona per chi è collegato alla stessa rete;
- **Altrove, via Internet**: Stella apre un link pubblico attraverso il ripetitore di Stella, un piccolo servizio che passa le mosse fra te e gli ospiti senza salvarle: il link è pronto in pochi secondi e gli ospiti aprono la versione web di Stella uguale alla tua. Se il ripetitore non risponde, Stella usa un link rapido di Cloudflare (la prima volta scarica il programma che serve). Prima una finestra spiega i rischi: chi ha il link può entrare, quindi condividilo solo con chi gioca e usa un codice.

Chi apre il link scrive il suo nome, sceglie un posto libero tra i colori ancora disponibili o entra come osservatore. La scheda **Persone** del pannello laterale elenca chi è collegato, posto per posto, e gli osservatori, e avvisa quando qualcuno entra o esce; l'host cambia il loro ruolo (giocatore di un posto, **Osservatore**, che guarda soltanto, **Osservatore completo**, che vede anche le carte coperte, o **Amministratore**). Ogni giocatore vede solo ciò che il suo posto può vedere: le mani e le aree coperte degli altri restano nascoste. Tenendo premuto **Tab** mostri a tutti una freccia nel tuo colore dove sta il puntatore. **Chiudi la partita in rete** chiude la partita per tutti.

### 13.9 Tablet e telefoni

Il tavolo si adatta alla grandezza della finestra. Su una finestra stretta i pulsanti meno usati mostrano solo l'icona e il pannello laterale si apre con **Pannello**; su un telefono in verticale la barra in basso passa tra tavolo, mosse, note, punteggi e aree, e in orizzontale la mano è una colonna di lato.

Col dito, trascinare sposta i pezzi, un dito sul tavolo vuoto sposta la vista e due dita ingrandiscono. Tenere premuto un pezzo e lasciarlo senza muoverlo apre il suo menu.

Per spostare senza trascinare, scegli una carta della mano o uno o più pezzi del tavolo, poi fai doppio clic (col dito, doppio tocco) su un punto vuoto del tavolo: vanno lì. Da un mazzo arriva solo la carta in cima. Un doppio clic sulla mano, invece, ci porta le carte scelte sul tavolo. Quando hai qualcosa di scelto, la barra della mano lo ricorda con un suggerimento.

Nelle **Preferenze**, **Scegli più carte con un clic** fa aggiungere o togliere una carta alla scelta con un clic, senza tenere premuto ⌘ o Ctrl. La casella si ricorda.

### 13.10 I bot

Un bot gioca da solo un posto, seguendo un profilo scritto per il gioco: un file di testo nella cartella `tables/bot` del progetto, con le regole che il bot segue in ordine (quale fila prendere, quale carta giocare, quando passare). Di solito i profili li scrive un agente IA con la skill di Stella, a partire da una descrizione di come deve giocare il bot; il formato è nel [formato del progetto](../formato.md).

Per giocare contro un bot premi **Giocatori e bot…** accanto a **Inizia la partita** (o apri **Partita › Nomi e colori**) e, nella riga di un posto, scegli il profilo al posto di **Una persona**; in rete scegli **Bot** per quel posto nel pannello, poi il suo profilo. Quando tocca a lui il bot muove da solo, una mossa al secondo, e le mosse compaiono nel registro come quelle di ogni giocatore. Il bot conosce solo quello che vede il suo posto. **Ferma i bot** nella barra del turno lo ferma, **Una mossa** lo fa avanzare una mossa alla volta e **Annulla** toglie anche le sue mosse. Un profilo con `confirm` mostra prima la mossa, con frecce sul tavolo, e aspetta **Conferma**; con `pick=choose` scegli tu fra le mosse che può fare: utile per controllare un profilo regola per regola.

Un profilo si può anche scrivere o cambiare a mano in **Prepara il tavolo**, scheda **Bot**. Si comincia decidendo cosa deve fare il bot in ogni passo del turno: un profilo nuovo (**Nuovo profilo**) ha già una regola per ogni passo, senza mosse, e ogni regola dice in una frase cosa fa. Scegli il profilo; in **Profilo** ne imposti il nome, se gioca solo su questo tavolo, quale regola gioca quando ne valgono più d'una (**Quando possono giocare più regole**), **Mostra la mossa e aspetta Conferma** e i secondi fra due mosse. In **Regole** ogni regola è un riquadro con il nome, il passo del turno e **Ripeti finché può**; dentro, **+ Mossa pronta…** propone le mosse più comuni (prendere la carta con il valore più alto o più basso di un campo, prenderne una a caso, giocare dalla mano la più alta o la più bassa, scartare fino a un numero di carte, girare, premere un pulsante, passare) e chiede solo quello che serve a ognuna; **+ Condizione** aggiunge una riga `if`, **+ Mossa** una mossa (cosa fare, quanti pezzi, da dove con filtri e criteri come il più alto o il più basso di un campo, dove, e dove andare altrimenti), **+ Alternative** un gruppo di mosse di cui il bot ne fa una a caso o una dopo l'altra. **Codice** mostra il profilo come testo, con i numeri di riga e in rosso le righe non capite. Ogni modifica si salva subito nel file. Per controllare il bilanciamento, **Partita › Partite fra bot…** gioca in pochi secondi tante partite fra bot, in memoria, con il profilo scelto per ogni posto; chi comincia cambia da una partita all'altra. Alla fine mostra le vittorie di ogni posto (a pari merito si dividono), il punteggio medio, minimo e massimo, le vittorie per ordine di turno, i giri, le partite che si sono fermate (con il motivo, per esempio un blocco che il bot non sa superare) e quante volte è stata usata ogni regola; **Salva il resoconto nei Playtest** lo tiene insieme agli altri playtest. I profili con `pick=choose` o `confirm` qui giocano da soli. **Gestisci il progetto › Bot** elenca i profili del progetto: il doppio clic ne apre uno sul primo tavolo che lo usa; da lì si creano anche, si duplicano e si eliminano.

**Prova dei valori.** Nella stessa finestra, **Prova dei valori** mette alla prova una modifica prima di farla nel foglio. Scegli il set, la colonna, una carta o tutte le carte del set, e scrivi fino a 8 valori separati da virgole: un valore sostituisce la cella (`5`), `+1` o `-1` cambia il suo primo numero, `x1.5` lo moltiplica. I bot giocano il numero di partite scelto una volta con il foglio com'è ora, poi una volta per ogni valore, con gli stessi profili; la tabella **Confronto** mette le serie una sotto l'altra con vittorie e punti medi di ogni posto, giri e partite fermate. Il foglio non cambia. Il resoconto salvato ha il confronto e i dettagli di ogni serie. Cambia anche le colonne che decidono quante copie ci sono di una carta, ma non quelle usate da `where=` per dividere i mazzi, che si leggono quando il tavolo si prepara.

**Seme.** Tutto il caso di una serie (mescolate, dadi, scelte a caso dei bot) viene dal **Seme**. Lascialo vuoto e ogni serie ne prende uno nuovo, che poi compare nel campo; **tieni questo seme** lo scrive lì, e la serie successiva gioca esattamente le stesse partite, finché dati e profili restano gli stessi. Le serie di **Prova dei valori** giocano sempre le stesse partite, così la differenza fra l'una e l'altra viene dal valore che hai cambiato e non dalla fortuna.

**Le singole partite.** Sotto i risultati, **Le singole partite** elenca ogni partita con il suo seme, chi ha cominciato, i giri, i punti e chi ha vinto, o perché si è fermata. **Storia** rigioca quella partita ed elenca che cosa ha fatto ogni bot, mossa per mossa: il giro e la fase, la regola del profilo che ha usato, i componenti che ha toccato e i punti dopo la mossa. **Copia come testo** porta la storia altrove. Una partita che si ferma dice perché: un blocco del tavolo dà il suo testo; senza un limite di giri o un'automazione che chiude la partita i bot vanno avanti fino a 5.000 mosse; senza un bot al posto che deve muovere, o con bot che passano soltanto, la partita resta ferma.

## 14. Backup

**Backup…**, nel menu del progetto, apre i backup del progetto. Di base l'app crea un backup automatico all'apertura del progetto (al massimo uno all'ora) e ne tiene gli ultimi 10; quelli fatti con **Crea un backup ora** non si cancellano da soli. Nel campo accanto al pulsante si può dare un nome al backup, per ricordare cosa contiene (per esempio «prima delle nuove regole»); un clic sul nome nell'elenco lo cambia, anche per i backup automatici, che con un nome non si cancellano più.

I backup stanno fuori dal progetto, di base in `Documenti/Stella/Backup`. Le immagini si salvano una sola volta per tutti i backup del progetto, quindi un backup in più occupa poco spazio. **Ripristina…** estrae il backup in una cartella nuova accanto al progetto e la apre: il progetto attuale non viene toccato.

![La finestra dei backup](img/backup.png)

**Un progetto che non si apre più.** Se il file del progetto è rovinato, per esempio perché il computer si è spento mentre Stella salvava, l'avviso nella schermata iniziale ha il pulsante **Ripristina da backup…**. La finestra propone, se c'è, la copia del file del progetto com'era prima dell'ultimo salvataggio (**Usa questa copia**: il file rovinato resta accanto, con `.damaged` in fondo al nome), e l'elenco dei backup del progetto, trovati anche senza leggere il file rovinato: **Ripristina…** estrae il backup in una cartella nuova accanto al progetto e la apre. **Scegli un altro file di backup…** prende uno zip da un'altra cartella.

Lo stesso si fa da **Importa… › Backup di Stella** nella schermata iniziale, anche con un backup portato da un altro computer: si sceglie lo zip, poi la cartella in cui estrarlo. Le immagini di un backup non sono nello zip ma nella cartella `assets` accanto, che va copiata insieme.

### 14.1 StellaSync: progetti su Google Drive

StellaSync tiene una copia dei progetti nel tuo Google Drive, per lavorarci da un altro computer. Sul computer il progetto resta dov'è: la copia su Drive sta in una cartella **StellaSync** che Stella crea e usa solo per sincronizzare. Google Drive per computer non serve.

**Collegare l'account.** **⚙ › StellaSync…** (o il pulsante nella Panoramica) › **Collega Google Drive** apre il browser per l'accesso a Google. Stella chiede solo il permesso sui file che crea lei (`drive.file`): non vede né cambia il resto del tuo Drive. **Scollega** toglie il permesso da quel computer.

**Sul Mac: dove sta l'accesso a Google.** Su Windows e Linux Stella tiene l'accesso a Google cifrato con il sistema (DPAPI, portachiavi del desktop). Sul Mac lo tiene in un file nella sua cartella dati, leggibile solo dal tuo utente: il Portachiavi, senza una firma Apple, chiedeva la password del Mac a ogni aggiornamento di Stella. L'accesso vale solo per i file e le cartelle che Stella ha creato su Drive, e puoi revocarlo in qualsiasi momento dalle impostazioni del tuo account Google. Chi aveva già collegato Google Drive con una versione precedente vede la richiesta del Portachiavi un'ultima volta, al primo avvio: inserisci la password del Mac e premi **Consenti**. Se premi **Rifiuta**, basta collegare di nuovo Google Drive.

**Sincronizzare un progetto.** Con il progetto aperto, **Sincronizza questo progetto** crea la sua cartella in StellaSync e la riempie. Su un altro computer, **Progetti su Drive** nella schermata iniziale elenca i progetti sincronizzati: **Scarica** ne mette una copia nella cartella indicata (di base `Documenti/Stella`, **Cambia cartella…** per sceglierne un'altra) e la apre. Da lì i due computer si tengono allineati. Un progetto che è già su quel dispositivo (fra i recenti) non si riscarica: l'elenco lo segnala e dice se è sincronizzato, se su Drive c'è una versione più recente, se ci sono modifiche non ancora su Drive o se è cambiato da tutte e due le parti; **Apri** lo apre, e con «All'apertura del progetto» attivo si sincronizza subito. **Smetti di sincronizzare** scollega il progetto su quel computer; la copia su Drive resta.

**Quando.** Di base Stella sincronizza all'apertura del progetto, una decina di secondi dopo ogni salvataggio e alla chiusura dell'app; si può aggiungere un intervallo fisso (ogni 5, 15, 30 o 60 minuti). Ogni momento si spegne nella finestra di StellaSync e vale per quel computer; con tutti spenti si sincronizza solo con **Sincronizza ora**. Le sincronizzazioni automatiche aspettano che tutto sia salvato; quello che arriva da Drive aggiorna il progetto aperto. La riga **StellaSync** nella Panoramica dice quando è stata l'ultima.

**Cosa si sincronizza.** I file alla radice del progetto e le cartelle che Stella usa: `data`, `templates`, `assets`, `docs`, `notes`, `tables`, `games`, `playtest`, `deleted`, `shared` e `tts` (la struttura è nel capitolo 18). Restano sul computer `export/`, che si rigenera, e ogni altra cartella messa nel progetto, per esempio copie fatte a mano o materiale di lavoro: se ti servono anche su Drive, attiva **Anche le altre cartelle del progetto** nella finestra di StellaSync (vale per quel computer): arrivano sugli altri computer ed entrano nelle copie, ma sincronizzazioni e copie durano di più e occupano più spazio. Le copie di sicurezza qui sotto contengono gli stessi file della sincronizzazione.

**Da un'IA o dal terminale.** Un'IA che lavora sul progetto con il comando `stella` (capitolo 16) può mandare le modifiche su Drive con `stella sync <progetto>`, anche quando sei lontano dal computer. Il comando non collega l'account né i progetti: quello si fa qui. Mentre un'IA lavora (`begin` … `end`) Stella non sincronizza da sola; quando finisce, se è attivo «Poco dopo il salvataggio», sincronizza come dopo un salvataggio. I dettagli sono in `docs/cli.md`.

**Conflitti.** Se lo stesso file è cambiato su due computer fra una sincronizzazione e l'altra, resta la versione del computer che sincronizza e quella di Drive viene salvata accanto, con «Drive» e la data nel nome (per esempio `carta (Drive 2026-12-15 18.05).json`). Per evitarli conviene sincronizzare prima di cambiare computer, o lasciare attiva la sincronizzazione alla chiusura.

**Copie di sicurezza.** Alla prima sincronizzazione del giorno (o della settimana, o mai) Stella copia il progetto dentro Drive, in `StellaSync/Backups`, senza ricaricare i file; di base tiene le ultime 5. Una copia interrotta (rete caduta, app chiusa) non conta e si toglie alla copia successiva. Nella finestra di StellaSync, **Scarica come nuovo progetto** riporta una copia in una cartella nuova e la apre: il progetto attuale non viene toccato. Sono in più rispetto ai backup sul computer del capitolo precedente, non al loro posto.

**La cartella StellaSync non si apre con Stella.** Se usi anche Google Drive per computer, la cartella StellaSync compare fra i tuoi file: Stella rifiuta di aprire i progetti che stanno lì, perché i file creati o cambiati in quel modo non arriverebbero agli altri dispositivi. Apri il progetto originale, o scaricalo con **Progetti su Drive**.

**Nella versione web.** StellaSync funziona anche in Stella aperta nel browser, per lavorare da un computer che non è il tuo. L'accesso a Google vale un'ora e resta solo in quella scheda: sul computer non si salva nessuna chiave per rientrare. I progetti scaricati con **Progetti su Drive** vanno nello spazio privato del sito, che non compare fra i file del computer. Alla fine, **⚙ › StellaSync… › Esci e cancella tutto** sincronizza il progetto aperto, scollega Google e cancella da quel browser progetti, impostazioni e recenti; prima avvisa se qualche progetto non è su Drive. Il browser resta comunque collegato al tuo account Google: usa una finestra in incognito, che lo dimentica alla chiusura, o esci da Google a fine lavoro.

**Safari e Firefox.** Questi browser non lasciano aprire le cartelle del computer: Stella vi tiene i progetti nello spazio privato del sito (nuovi, importati o scaricati da Drive) e gli export si scaricano come file. Il browser può svuotare quello spazio, e Safari lo fa se non usi il sito per qualche giorno: tieni i progetti su Drive con StellaSync.

## 15. Importare da Tabletop Creator

**Importa da Tabletop Creator…** converte un progetto di Tabletop Creator in un progetto Stella nuovo: template, set, variabili e immagini. La cartella originale viene solo letta.

Si indicano la cartella del progetto Tabletop Creator (quella con il file `.tcp` e la cartella `data`), la cartella del nuovo progetto, che deve essere nuova o vuota, e facoltativamente una cartella in cui cercare le icone della libreria. Le icone di game-icons.net e Kenney si prendono dai cataloghi dell'app.

![L'importazione da Tabletop Creator](img/importa-ttc.png)

Al termine l'app elenca ciò che non ha potuto convertire, per esempio le maschere delle immagini e le immagini a 9 sezioni, e i font usati che non sono installati. I font usati che sono su Google Fonts si scaricano da soli nel progetto, se c'è la rete.

### Importare da Card Creator

Card Creator, il programma di Pixelatto da cui è nato Tabletop Creator, si importa dalla stessa finestra: si sceglie la cartella del progetto, quella con il file `.cc` e la cartella `data`. Stella riconosce da sola di quale dei due programmi è il progetto.

- Ogni blueprint diventa un template e ogni set un foglio. Ogni livello del blueprint diventa un gruppo.
- I pannelli diventano livelli con posizioni fisse, come appaiono nella carta. Se poi si allarga un livello, gli altri non si spostano da soli come in Card Creator.
- Le immagini di `assets/images` si copiano nel progetto. Le icone della libreria si prendono dai cataloghi dell'app, come per Tabletop Creator.
- Ciò che una carta cambia rispetto al blueprint (testo, immagine, tinta, zoom, spostamento, visibilità) va in una colonna del foglio. I pannelli senza nome si chiamano `text`, `image`, `icon`, con un numero se ce n'è più d'uno.
- Il materiale **Border** diventa angoli arrotondati con un sottile contorno.
- La dimensione del testo è convertita in modo approssimato e il testo si riduce per entrare nel livello, come in Card Creator. Conviene confrontare qualche carta con quelle esportate da Card Creator.

### Importare da nanDECK

**Importa da nanDECK…** converte gli script di un gioco nanDECK (i file `.nde`) in un progetto Stella nuovo. La cartella del gioco viene solo letta.

Si sceglie la cartella del gioco, quella con gli script, le immagini e i file di dati. L'app elenca gli script e spunta quelli che disegnano carte: le copie e le versioni vecchie, gli script di stampa e i file usati solo con `INCLUDE` restano senza spunta, ma si possono aggiungere. Poi si indica la cartella del nuovo progetto, che deve essere nuova o vuota.

Ogni script diventa un template e un set:

- le etichette con più valori e le colonne collegate con `LINK` vanno nel foglio dei dati, e il template ha un livello valore per ciascuna;
- i comandi di disegno (`TEXT`, `HTMLTEXT`, `IMAGE`, `ICONS`, rettangoli, ellissi, poligoni, stelle, linee, triangoli, curve, griglie) diventano livelli, con i frame e le percentuali convertiti in millimetri;
- gli intervalli di carte diventano la visibilità dei livelli: una formula quando vengono da `LABELRANGE` o da un `IF` su una colonna, altrimenti una colonna `livello.visible`;
- ciò che cambia da carta a carta va in una colonna del foglio; le immagini di `HTMLIMAGE` e `ICON` diventano variabili immagine;
- le immagini usate si copiano in `assets`, con le stesse sottocartelle;
- le righe di stampa (pagina, bordi, `DISPLAY`, `SAVE`) si ignorano: in Stella valgono le impostazioni di esportazione.

L'importazione è parziale: alcuni comandi non hanno un equivalente diretto. L'app scrive nel progetto la nota **Import nanDECK**, con le righe non convertite di ogni script (file, riga, testo e motivo) e ciò che è stato convertito in modo approssimato, e la apre quando si apre il progetto. Per finire il lavoro c'è la **skill nanDECK**, separata da quella di Stella: la finestra di fine importazione la copia o la salva come file (la scarica da GitHub). Un agente IA con la skill di Stella e la skill nanDECK ([capitolo 16](#16-lavorare-con-un-agente-ia)) legge la nota e gli script originali e converte a mano le righe che mancano.

### Importare da Dextrous

**Importa da Dextrous…** converte un progetto di [Dextrous](https://www.dextrous.com.au), l'app web per carte e componenti, in un progetto Stella nuovo. Dextrous non ha un file che contenga tutto: il progetto, i layout e le immagini si scaricano a parte. La finestra guida il lavoro:

1. in Dextrous si scarica il file JSON del progetto e lo si mette in una cartella vuota;
2. nella finestra si sceglie quella cartella: Stella legge il progetto ed elenca i componenti con il loro layout del fronte (e del retro, se ne hanno uno loro) e le cartelle di immagini che usano, segnando ciò che c'è già;
3. si scaricano da Dextrous nella stessa cartella i layout che mancano (un file JSON ciascuno, si riconoscono dal nome o dall'id) e le cartelle di immagini (file ZIP, non serve estrarli), poi si preme **Controlla di nuovo**;
4. **Importa** crea il progetto anche se manca qualcosa: un componente senza layout ha un template vuoto, con i dati nel foglio; un'immagine che manca si vede come segnaposto.

Prima di importare la finestra dice anche cosa non si converte del tutto con i file trovati. La cartella viene solo letta.

Ogni componente diventa un template e un set con lo stesso nome:

- le zone del layout diventano livelli: immagini, testi e, sotto, una forma per lo sfondo (colore o sfumatura), il bordo e la forma di ritaglio (cerchi e poligoni); le misure, in pixel a 96 DPI, diventano millimetri;
- il fondo della carta diventa la forma `background`, con la sfumatura e gli angoli arrotondati; una carta ritagliata a cerchio diventa un template rotondo, i token diventano segnalini;
- i contenitori flex diventano gruppi con la disposizione in riga o in colonna, con la spaziatura e l'allineamento; gli elementi che non ci stanno si stringono come in Dextrous;
- le colonne dei dati prendono il nome della zona; le copie vanno nella colonna `copies`, il nome della carta in un livello valore `name`, che dà il nome alle carte;
- il testo HTML diventa il markup di Stella, gli stili di testo di Dextrous diventano stili del progetto e le icone nel testo (`{albero.png}`) variabili immagine;
- un retro uguale al fronte resta tale; i retri diversi per ogni carta hanno i loro livelli (con `_back` nel nome) e i loro valori nella stessa riga del fronte;
- le zone fisse tengono il contenuto del layout; nelle altre il contenuto del layout è solo un'anteprima dell'editor di Dextrous e non si importa.

Al termine l'app elenca ciò che non ha potuto convertire, per esempio il testo curvo, le colonne di stile con valori diversi da mostra e nascondi, i dati e gli script per Tabletop Simulator, e i font usati.

## 16. Lavorare con un agente IA

Un agente IA che esegue comandi sul computer (per esempio Claude Code, Codex o Cursor) può leggere e modificare i progetti Stella, cercare i problemi e disegnare i componenti per controllarli. Gli serve la **skill** di Stella, un testo di istruzioni.

**Strumenti IA…**, nel menu del progetto, in fondo alla finestra **Aiuto** (anche dalla schermata d'ingresso) e nei menu **File** e **Aiuto** dell'app per computer,, prepara la skill con il comando `stella` di questo computer già inserito. La skill non è dentro l'app: **Copia la skill** e **Salva come file…** la scaricano da GitHub, nella versione adatta a quella installata, e solo allora serve la rete. Senza rete la finestra lo dice e dà il link per scaricarla a mano.

1. **Copia la skill**.
2. Incollala nell'agente e chiedigli di installarla come skill (o come istruzioni del progetto, se non gestisce le skill). In alternativa **Salva come file…** la scrive in una cartella di skill; Claude Code le legge da `.claude/skills` nella cartella utente o in un progetto.
3. Chiedi all'agente quello che ti serve, indicando la cartella del progetto.

![Gli strumenti per gli agenti IA](img/strumenti-ia.png)

Il progetto può restare aperto in Stella mentre l'agente lavora. Prima di modificarlo l'agente lo chiede all'app con `stella begin`: se ci sono modifiche non salvate si ferma e ti chiede di salvare; altrimenti Stella mostra che un'IA sta lavorando e non si usa finché l'agente non ha finito (`stella end`), poi ricarica il progetto da sola. Se l'agente si interrompe senza sbloccare l'app, **Sblocca ora** la libera. Con una skill copiata prima della versione 1.2.0-beta.3 l'agente non lo sa fare: copiala di nuovo.

Il comando `stella` si può usare anche direttamente, per esempio in uno script. I comandi principali:

| comando                                                                             | cosa fa                                                                                                                             |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `info <progetto>`                                                                   | set, template e livelli, variabili, stili, asset, profili di esportazione                                                           |
| `check <progetto> [--set S] [--lang L]`                                             | i problemi dei componenti e dei documenti (immagini o font mancanti, variabili sconosciute, errori di formule, traduzioni mancanti) |
| `check-data <progetto>`                                                             | come viene letto il file dei dati, come **Controlla file dati…**                                                                    |
| `rows <progetto> <set>`, `set-rows <progetto> <set> <file>`                         | leggono e scrivono le righe di un set (con un backup prima)                                                                         |
| `stats <progetto> <set>`                                                            | quanti componenti hanno ogni valore, come **Statistiche**; `--pivot` incrocia due campi, `--draw` dà le probabilità di pesca        |
| `render <progetto> [--set S] [--card 1,3,5-7] [--lang L]`                           | disegna i componenti in PNG                                                                                                         |
| `export <progetto> --profile NOME [--lang L\|all]`                                  | esegue un profilo di esportazione salvato                                                                                           |
| `export-doc <progetto> [<nome>] [--format pdf\|html\|docx\|md]`                     | esporta i documenti                                                                                                                 |
| `new-doc <progetto> <nome> [--advanced] [--size A4\|A5\|Letter\|A4-landscape\|LxA]` | crea un documento semplice con le sezioni di un regolamento, o con `--advanced` un documento avanzato con le sue varianti           |
| `notes`, `docs`                                                                     | leggono le note e i documenti del progetto                                                                                          |
| `rename-set`, `rename-template`, `pull-sheets`, `new`                               | rinominano, scaricano da Google Sheets, creano un progetto                                                                          |
| `begin`, `end`                                                                      | aprono e chiudono il lavoro di un agente sul progetto                                                                               |

Tutti i dettagli, le opzioni e come lanciare il comando su ogni sistema sono in [docs/cli.md](../cli.md).

## 17. La versione web

Stella funziona anche nel browser, senza installare nulla, all'indirizzo <https://stella.lucadj.eu/app/> (la versione beta in `/beta/`). Serve dove un programma non si può installare, per esempio sui computer di lavoro che bloccano i programmi non firmati. Lavora sulle cartelle dei progetti del tuo computer: i progetti sono gli stessi file dell'app, e si possono aprire ora con l'una ora con l'altra.

Con Chrome, Edge o Opera (Brave solo dopo aver attivato `brave://flags/#file-system-access-api`) Stella apre le cartelle del computer, e a ogni sessione il browser chiede il permesso sulla cartella del progetto, quando lo apri. Nella finestra **Nuovo progetto**, alla voce **Posizione**, scegli **Una cartella del computer…** oppure **Spazio di Stella in questo browser**: la seconda non chiede cartelle ed è comoda se lavori solo con StellaSync, ma il browser può svuotare quello spazio, quindi collega il progetto a Drive. Firefox e Safari non aprono le cartelle: lì i progetti stanno nello spazio privato del sito, e conviene tenerli su Drive con StellaSync (capitolo 14.1).

Cosa cambia rispetto all'app per computer (l'elenco è anche in fondo alla schermata di ingresso, in **Cosa ha in più la versione desktop**):

- il PDF passa dalla finestra di stampa del browser, da cui si sceglie **Salva come PDF** (margini nessuno, grafica di sfondo attiva); non c'è la conversione in CMYK;
- per Tabletop Simulator si sceglie la cartella di destinazione con **Scegli…** e la prima volta si incolla il suo percorso completo nel campo sotto, perché il browser non lo dice e il file del mazzo ne ha bisogno;
- i backup senza una cartella scelta restano nel browser, e si perdono cancellando i dati del sito: conviene scegliere una cartella;
- i font di Google arrivano solo con l'alfabeto latino; i font del computer si copiano solo in Chrome ed Edge, dopo il permesso;
- i cataloghi di icone e font sono quelli della versione pubblicata e non si aggiornano;
- non ci sono il comando `stella` e il controllo degli aggiornamenti (il sito è sempre all'ultima versione), e la dimensione dell'interfaccia si regola con lo zoom del browser.

### 17.1 Su tablet e telefono

La versione web funziona anche su iPad, iPhone e sui tablet e telefoni Android. Conviene aggiungerla alla schermata Home: si apre a tutto schermo, come un'app.

- **iPhone e iPad**: apri <https://stella.lucadj.eu/app/> in Safari, tocca **Condividi** e poi **Aggiungi alla schermata Home**.
- **Android**: apri lo stesso indirizzo in Chrome, apri il menu **⋮** e scegli **Installa app** (o **Aggiungi a schermata Home**).

Lì i progetti stanno nello spazio privato del sito: per lavorarci anche dal computer collega StellaSync (capitolo 14.1) da **⚙ › StellaSync…** e scarica i progetti con **Progetti su Drive**.

Sul **tablet** c'è quasi tutto: carte, dati, template e documenti, con le dita (pressione lunga per il menu dei livelli, due dita per lo zoom). Sul **telefono** si guardano le carte, si correggono i dati e si gioca sul tavolo; l'editor dei template, l'anatomia, lo schema del tavolo e **Prepara il tavolo** si usano su tablet e computer.

## 18. I file del progetto

```
Esempio/
  stella.json            nome, file dei dati, set, stili, variabili, profili di esportazione
  data/carte.xlsx       un foglio per set (o .ods, o .csv per un solo set)
  templates/<nome>.json un file per template
  docs/<nome>.md        documenti: regolamento, sell sheet, appendici
  notes/<nome>.md       note del progetto
  assets/               immagini e icone, anche in sottocartelle
  assets/fonts/         font del progetto
  assets/sources.json   provenienza e licenza di icone e font importati
  tables/<nome>.table   tavoli di gioco: pezzi, mazzi, mani, turni, automazioni, punteggi
  games/<nome>.json     partite salvate del tavolo di gioco
  playtest/             riassunti dei playtest (.md) e log delle mosse (.jsonl)
  export/               file esportati, si possono rigenerare
  deleted/              template e fogli dei set eliminati, da cui si possono recuperare
```

Il progetto è autonomo: copiando la cartella su un altro computer si vede uguale, a parte i font installati solo sul primo. I dettagli del formato sono in [docs/formato.md](../formato.md).

### 18.1 Lavorare in più persone su una cartella condivisa

Un progetto è una cartella: tenuto in una cartella condivisa (Google Drive, Dropbox, un disco di rete) lo possono aprire più persone. Stella non unisce il lavoro di due persone sullo stesso file, quindi lavorate a turno, o mettetevi d'accordo su chi lavora a che cosa. Due avvisi aiutano:

- **Il progetto è aperto altrove.** Quando un'altra Stella ha lo stesso progetto aperto, su un altro computer o in un'altra finestra, un avviso dice su quale computer e se ha modifiche non salvate. Sparisce un minuto o due dopo che l'altra ha chiuso il progetto.
- **File cambiati fuori da Stella.** Quando un template, un documento, una nota, un tavolo di gioco o il file del progetto cambiano sul disco mentre hai il progetto aperto (l'altra persona ha salvato, e la cartella condivisa ti ha portato il file), un avviso elenca i file e propone **Ricarica**. Finché non ricarichi, salvare qui copre quelle modifiche. Il file dati ha il suo avviso, descritto nel [capitolo 5](#5-dati-e-set).

Tutti e due gli avvisi dipendono da quanto in fretta la cartella condivisa copia i file fra i computer: con una connessione lenta arrivano in ritardo.

## 19. Scorciatoie da tastiera

Ogni scorciatoia è scritta prima con il tasto ⌘ del Mac e poi, dopo la barra, con Ctrl per Windows e Linux.

| Dove              | Tasti                                            | Azione                                                                                                       |
| ----------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| ovunque           | ⌘S / Ctrl+S                                      | salva template, dati e impostazioni                                                                          |
| ovunque           | ⌘O / Ctrl+O, ⌘W / Ctrl+W                         | apre e chiude il progetto (app per computer)                                                                 |
| set               | ⌘Z / Ctrl+Z, ⇧⌘Z / Ctrl+Maiusc+Z                 | annulla e ripristina le modifiche del progetto, anche quelle fatte in un'altra schermata                     |
| ovunque           | ⌘+, ⌘−, ⌘0 / Ctrl+, Ctrl−, Ctrl+0                | ingrandisce, riduce e riporta normale l'interfaccia (app per computer)                                       |
| set               | ⌘A / Ctrl+A, Esc                                 | seleziona tutti i componenti, torna a uno solo                                                               |
| set               | ⌘N / Ctrl+N                                      | aggiunge un componente dopo quello selezionato (nella versione web ⌥N / Alt+N)                               |
| griglia           | ⌘D / Ctrl+D                                      | duplica i componenti selezionati                                                                             |
| tabella           | Alt+Invio                                        | a capo dentro una cella                                                                                      |
| documenti         | Maiusc+Invio / Alt+Invio                         | `<br>`: a capo in una cella di tabella, un'etichetta dell'anatomia o un testo dello schema del tavolo        |
| testo             | `{`, poi ↑ ↓, Invio                              | suggerimenti di campi e variabili                                                                            |
| editor            | ⌘Z / Ctrl+Z, ⇧⌘Z / Ctrl+Maiusc+Z (o ⌘Y / Ctrl+Y) | annulla e ripete                                                                                             |
| editor            | T, R, E, I, G, V                                 | nuovo testo, rettangolo, ellisse, immagine, griglia, valore                                                  |
| editor            | ⌘F / Ctrl+F                                      | cerca nel pannello delle proprietà                                                                           |
| editor            | ⌘D / Ctrl+D                                      | duplica i livelli selezionati                                                                                |
| editor            | ⌘C / Ctrl+C, ⌘X / Ctrl+X, ⌘V / Ctrl+V            | copia, taglia e incolla livelli tra template                                                                 |
| editor            | ⌘G / Ctrl+G, ⇧⌘G / Ctrl+Maiusc+G                 | raggruppa e separa                                                                                           |
| editor            | ⌘A / Ctrl+A                                      | seleziona tutti i livelli                                                                                    |
| editor            | Canc                                             | elimina i livelli selezionati                                                                                |
| editor            | frecce, ⇧ + frecce                               | sposta di 0,5 mm o di 5 mm                                                                                   |
| editor            | Esc                                              | toglie la selezione o esce dal gruppo                                                                        |
| tela              | Maiuscolo trascinando                            | sposta solo in orizzontale, in verticale o a 45°; inverte il blocco delle proporzioni; ruota a scatti di 15° |
| tela              | ⌘ / Ctrl ridimensionando                         | ridimensiona dal centro                                                                                      |
| tela              | Alt trascinando                                  | sposta senza agganciarsi                                                                                     |
| tela, griglia     | ⌘ / Ctrl + rotella                               | zoom                                                                                                         |
| set               | PagSu, PagGiù                                    | componente precedente o successivo, anche mentre si scrive nel modulo                                        |
| anteprima         | doppio clic, Ctrl+Invio, Esc                     | modifica un livello sul componente, chiude la modifica, la annulla                                           |
| anteprima, editor | Alt+clic                                         | seleziona il livello che sta sotto                                                                           |
| tavolo di gioco   | scheda Tasti                                     | tutti i tasti del tavolo, elencati nella scheda Tasti del pannello laterale                                  |

## 20. Domande frequenti

Le domande che arrivano più spesso, con una risposta breve e il capitolo in cui approfondire. Le risposte valgono per la versione 1.20.0 e successive; dove la 1.19 si comporta in un altro modo, è detto. Per tutto il resto c'è il [server Discord](https://discord.gg/bkP3a3CwkP).

### Ho già un file Excel con le carte: come lo uso?

In **Nuovo progetto** apri **Opzioni del file dei dati**, in **File dei dati** scegli **Un file che hai già (.xlsx, .ods, .csv)…** e indica il file con **Scegli…**: Stella ne fa una copia nella cartella `data` del progetto. Poi premi **+ Nuovo componente**, lascia **Template nuovo** e nel menu **Foglio** scegli il tuo foglio. Il template nasce con un livello per ogni colonna, già collegato, e le carte ci sono subito: resta da sistemare i livelli sulla tela.

Per un template che hai già, scegli invece **Template esistente**, poi il template e il foglio. Formule, grafici e lavoro in sola lettura sono spiegati in [Usare un file Excel che hai già](excel-esistente.md).

Nella 1.19 il menu **Foglio** elenca i fogli del file solo con **Template esistente**: prima crei il template (sotto **Nuovo componente**, **Nuovo template**), poi il componente con **Template esistente**.

### Le copie di ogni carta sono in una colonna che non si chiama amount

Quando colleghi un foglio in **Nuovo componente**, il menu **Colonna delle copie** propone già la colonna giusta: `amount` o `copies` se c'è, se no una colonna che si chiama copie, quantità, qty o simili. Per un set che esiste già, la scegli con **Colonna delle copie…** nel menu **⋯** del set. Tabella, esportazione, statistiche e tavolo di gioco contano con quella ([5.2](#52-tabella-e-griglia)).

Nella 1.19 le copie si leggono solo dalla colonna `amount`: rinomina l'intestazione della colonna nel foglio.

### Che cosa vuol dire «Nessun componente ha ancora un campo «…»»?

Il livello, con **Campo** in **Prende il valore da**, legge la colonna che ha il suo stesso nome, ma nessun componente che usa questo template ha quella colonna. Di solito il template non è ancora usato da nessun componente: crea il componente con **Nuovo componente** › **Template esistente**, scegliendo il template e il foglio. Dopo, nel pannello del livello compare «Dal campo «nome» (Truppe)», con il nome della colonna e del set.

Se l'avviso resta, nel foglio non c'è una colonna con quel nome: rinomina il livello come l'intestazione della colonna, oppure scrivi l'intestazione nel riquadro **Campo** ([4.4](#44-le-proprietà-dei-livelli)).

### «Visibile se» mostra il livello anche dove la cella è vuota

Una cella vuota prende il valore di base del livello con lo stesso nome: l'**Immagine di base** di un livello immagine, il **Testo di base** di un livello testo. Per la condizione quindi la cella non è vuota. Se vuoi che resti vuota, cancella il valore di base di quel livello.

Dalla 1.20.0 la finestra **Visibile se…** lo dice da sola, sotto il risultato della condizione: «Con la cella vuota … vale comunque «…», il valore di base del livello …».

### L'occhio non nasconde un livello che ha una condizione

Dalla 1.20.0 sì: chiudendo l'occhio nel pannello **Livelli** il livello sparisce nell'editor e sulle carte, anche dove la condizione è vera; riaprendolo la condizione torna a valere com'era. Una colonna `livello.visible` nel foglio decide ancora carta per carta. Nella 1.19 l'occhio non nasconde i livelli con **Visibile se**.

### Sulle carte compare «manca: fante.png»

Nella colonna c'è il nome di un'immagine che non è tra le immagini del progetto. Aggiungila con **Aggiungi immagini…** nella scelta delle immagini (il pulsante con l'immagine accanto al campo): il nome del file deve essere lo stesso scritto nella cella ([8.1](#81-immagini-del-progetto)).

### Dopo un aggiornamento, sul Mac l'icona di Stella è quella vecchia o ha dei pixel a caso

macOS tiene da parte le icone delle app e a volte non le aggiorna. Per svuotare quella memoria, nel Terminale (Applicazioni → Utility → Terminale):

```bash
sudo rm -rf /Library/Caches/com.apple.iconservices.store
killall Dock Finder
```

Il primo comando chiede la password del Mac e cancella solo la memoria delle icone, che macOS ricrea da solo; il secondo chiude Dock e Finder, che si riaprono subito. Se l'icona non cambia, riavvia il Mac.

### Non trovo più il pannello a sinistra con tutto il progetto

Dalla 1.20.0 si rimette in ⚙ › **Pannello laterale** › **Visibile**; compare solo con la finestra abbastanza ampia ([3](#3-la-finestra-del-progetto)). Nella 1.19 le stesse voci stanno nelle aree in alto (**Componenti**, **Documenti**, **Playtest**) e in **Gestisci il progetto**.

### macOS o Windows non vogliono aprire Stella

Stella non è firmata con un certificato di Apple o di Microsoft, quindi la prima volta il sistema chiede conferma: sul Mac con **Apri comunque** in **Impostazioni di Sistema → Privacy e sicurezza**, su Windows con **Ulteriori informazioni** e **Esegui comunque**. Se macOS dice che Stella «è danneggiata», c'è un comando da dare nel Terminale. Tutti i passi sono in [Installare Stella](#installare-stella).

### Dove chiedo aiuto o segnalo un errore?

Sul [server Discord di Stella Game Center](https://discord.gg/bkP3a3CwkP), in italiano o in inglese, oppure con una segnalazione nelle [issue su GitHub](https://github.com/lucadj77/stella/issues). Aiuta molto scrivere la versione di Stella (è sotto il nome nella schermata di ingresso), il sistema e i passi che portano al problema, con uno screenshot.
