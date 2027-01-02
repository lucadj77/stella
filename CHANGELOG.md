# Novità

Ogni versione ha una parte in inglese e una in italiano, in quest'ordine: Stella mostra quella
nella lingua dell'interfaccia quando segnala un aggiornamento. Le versioni con un suffisso, come
`1.2.0-beta.1`, sono beta.

## 1.23.0-beta.5

### English

- **Contents of the box: materials that are not sets.** In **Edit…**, **+ Add a material** offers cube, meeple, pawn and disc (the pieces of the game table), dice from d4 to d20, bag, pencil, marker and player screen, plus **Other** with a name of your choice and an image of the project. Each material has its count, name, colour and a picture in the page, at its real size; the arrows place it among the sets. In the code: `item: 20 cube #d64541 = {cube|cubes}`.
- **Contents of the box: faces, colours and zoom.** With pictures, a set with a back can show the front, the back or both, side by side or overlapping, choosing the face in front. A material can show several pictures, one per colour: 4 pawns red, yellow, green and blue. **Zoom (%)** makes one line bigger or smaller than the others, for a board that takes too much room or tokens too small to see.
- **Fixed:** in advanced documents, plurals such as `{marker|markers}` in the contents of the box were reported as unknown fields.
- **Fixed:** the Statistics window, the colours of the set table and `stella stats` gave one value for every card to formulas with `RAND` or `RANDBETWEEN`; now they get the same values as the drawn cards.

### Italiano

- **Contenuto della scatola: materiali che non sono set.** In **Modifica…**, **+ Aggiungi un materiale** propone cubetto, meeple, pedina e dischetto (i pezzi del tavolo di gioco), i dadi dal d4 al d20, sacchetto, matita, pennarello e paravento, più **Altro** con il nome che vuoi e un'immagine del progetto. Ogni materiale ha numero, nome, colore e una figura nella pagina, nelle sue misure vere; le frecce lo mettono fra i set. Nel codice: `item: 20 cube #d64541 = {cubetto|cubetti}`.
- **Contenuto della scatola: facce, colori e zoom.** Con le figure, un set con il retro può mostrare il fronte, il retro o entrambi, affiancati o sovrapposti, scegliendo quale sta davanti. Un materiale può mostrare più figure, una per colore: 4 pedine rossa, gialla, verde e blu. **Zoom (%)** rende una voce più grande o più piccola delle altre, per un tabellone che occupa troppo o segnalini troppo piccoli.
- **Corretto:** nei documenti avanzati i plurali come `{pennarello|pennarelli}` nel contenuto della scatola erano segnalati come campi sconosciuti.
- **Corretto:** la finestra Statistiche, i colori della tabella del set e `stella stats` davano un solo valore per tutte le carte alle formule con `RAND` o `RANDBETWEEN`; ora hanno gli stessi valori delle carte disegnate.

## 1.23.0-beta.4

### English

- **Sums in number fields.** Write `60*3` or `210/2 - 5` in a number field and leave it or press Enter: the result takes its place. Four operations and brackets, comma or point for decimals. In the template editor and in the windows with sizes (box, component from images, box contents and others).
- **Boxes: folded components and simple rulebooks.** Every set that goes in a box has a menu to fold it (flat, in half, in four), for boards and other large pieces. Rulebooks can be simple documents too: the pages are estimated from the text and you can write the real number. From the command line: `--fold SET=half` and `--books DOC=half:8`.
- **Boxes: one PDF, and the artwork goes with the box.** The window now writes over `export/NAME box.pdf` instead of numbering copies, like the command. Deleting a box also deletes the template of its artwork, unless something else uses it.
- **Materials: pictures on the cards.** A box shows its artwork, a promotional image a small picture of itself.
- **Promotional image: properties in groups.** Pieces, Picture, Surface and light.
- **`stella promo` reads the saved images.** `--list` lists them; with a name it redraws one with the pieces where you put them, and only surface, light and shot may change.
- **Fixed:** while drawing a box, the bar at the top marked Components instead of Materials.

### Italiano

- **Conti nei campi numerici.** Scrivi `60*3` oppure `210/2 - 5` in un campo numerico ed esci o premi Invio: al suo posto resta il risultato. Quattro operazioni e parentesi, virgola o punto per i decimali. Nell'editor dei template e nelle finestre con le misure (scatola, componente da immagini, contenuto della scatola e altre).
- **Scatole: componenti piegati e regolamenti semplici.** Ogni set che entra in una scatola ha un menu per piegarlo (disteso, a metà, in quattro), per plance e altri pezzi grandi. I regolamenti possono essere anche documenti semplici: le pagine sono stimate dal testo e puoi scrivere il numero vero. Da riga di comando: `--fold SET=half` e `--books DOC=half:8`.
- **Scatole: un solo PDF, e la grafica segue la scatola.** La finestra ora riscrive `export/NOME box.pdf` invece di numerare le copie, come il comando. Cancellando una scatola si cancella anche il template della sua grafica, se non lo usa altro.
- **Materiali: figure sulle schede.** Una scatola mostra la sua grafica, un'immagine promozionale una piccola figura di sé.
- **Immagine promozionale: proprietà in gruppi.** Pezzi, Immagine, Piano e luce.
- **`stella promo` legge le immagini salvate.** `--list` le elenca; con un nome ne ridisegna una con i pezzi dove li hai messi, e si possono cambiare solo piano, luce e inquadratura.
- **Corretto:** mentre si disegna una scatola, la barra in alto evidenziava Componenti invece di Materiali.

## 1.23.0-beta.3

### English

#### Fixed

- **Box texts missing from the PDF.** In the artwork of a box, texts written with `{project.name}`, `{project.author}` or `{project.version}` showed in the template editor but came out empty in the preview and in the PDF made by the app. The `stella box` command was not affected.
- **`stella box` writes over its PDF.** Running the command again on the same box left the old `export/NAME box.pdf` and saved a new `NAME box 2.pdf` beside it; now the file is always the same one, up to date. The window in the app still numbers its files.

### Italiano

#### Corretto

- **Scritte della scatola assenti dal PDF.** Nella grafica di una scatola, le scritte con `{project.name}`, `{project.author}` o `{project.version}` si vedevano nell'editor del template ma uscivano vuote nell'anteprima e nel PDF fatto dall'app. Il comando `stella box` non aveva il difetto.
- **`stella box` riscrive il suo PDF.** Rilanciando il comando sulla stessa scatola restava il vecchio `export/NOME box.pdf` e ne nasceva uno nuovo, `NOME box 2.pdf`; ora il file è sempre lo stesso, aggiornato. La finestra nell'app continua a numerare i file.

## 1.23.0-beta.2

### English

#### New

- **Pieces in the shared library.** Select a layer or a group in the template editor and press **Add to the library…** in its **Layer** tab: a cost badge, a frame or a title bar goes into the library of a shared folder. **From library**, among the extra tools, inserts a copy in a template of this project or of any other that uses that folder.
- **Games by turns from a shared folder.** A saved game of the table follows its file: with the project in a shared folder, the moves played on another computer arrive on the open table by themselves, and **Open game…** says whose turn it is and how many moves were played. If two play at the same moment, your game goes on under another name and nothing is lost.
- **Component from ready images.** In the menu of the project, **Component from ready images…** turns cards drawn elsewhere into a component: one card per image of a folder (the last one can be the back of all), or sheets with several cards cut on a grid of columns and rows, with margins in millimetres for each edge, the space between columns and rows, and a preview you can zoom. **Add the pages of a PDF…** reads a PDF too, one image per page at 300 dpi, with the real size of the page. The component prints and plays like any other, and its template can get layers later.
- **Materials area.** A fifth area, after Playtest, keeps the boxes and the promotional images you make: each with a name and all its choices, to reopen, change and export again, duplicate or delete. They are saved with the project (`boxes` and `promos` in `stella.json`).
- **Boxes and bands.** **Export ▾ › Box or band…** draws a tuck box, a box with a lid (two trays), a **mailer box** (one piece that closes without glue, with the lid joined to the bottom) or a band around the deck, sized on the cards of one or more sets (card size from the template, depth from the number of cards and their thickness, with or without sleeves, plus an extra room of its own for width, height and depth) and saves a PDF at real size to print, cut, fold and glue. The cards can sit in piles side by side (**How the cards sit**) and the rulebooks (advanced documents) can go in the box, flat or folded. The artwork is a template as large as the flat box, drawn in the template editor with the outline and the folds as a fixed guide (**Draw the box…**): texts, images and components go on it as layers, anywhere, also across several sides and over the flaps; **Add on a side** adds a text or an image already turned the way a side is read. It starts with the first card on the front, its back on the back and the title on the sides. A piece too large for the sheet is cut in as many sheets as it takes, with lettered strips to glue them back together. The box and the promotional image are edited in the body of the app, with their properties on the right. In the editor the layers snap to the folds and to the straight cuts of the net, when moved and when resized. In every template, a layer turned by quarter turns now snaps while it is resized, and resizing a rotated layer keeps its opposite side still. From the command line, `stella box` lists, creates and updates the boxes, writes the artwork template and saves the PDF, so an AI agent with the skill can make and draw a box.
- **Check the wording.** In the menu of the project, **Check the wording…** reads the texts of components and documents and lists the same word with and without its capital letter, words one typing mistake away from a common one and the words you chose not to use. You pick the word to use and the choice stays in the wording of the project, saved with it; a click on a use takes you to the component or the document.
- **Open points.** Short notes on what is still to decide or fix, on a component, a set or the whole project: **Add an open point…** in the menu of a component, or **Open points (N)** in the Overview. A component with open points shows an orange dot; in the window you close them with a checkbox, see the closed ones again and copy the list as text. They are saved in `notes/points.json` with the name of who wrote them, so they travel with the project on a shared folder, and an agent can read and write them.

#### Improved

- **Goal of the session, also on Stella's table.** In the **Notes** tab of the table you write what you want to find out with the game: it goes at the top of the summary of the playtest, as for the games at a real table.
- **Changes since a backup, card by card.** **Compare… › Before and after…** (it was **List the changes…**, and is now the highlighted button) opens on **Before and after**: every changed card is drawn as it was in the backup and as it is now, side by side, with the changed fields outlined on the card and their old and new values beside it. New and removed cards and the templates that changed (with the first card of each set that uses them) are there too. **List** keeps the list in words, to copy as text.
- **Promotional image, smoother.** Moving the shot no longer rebuilds the whole scene at every step: while you drag or move a slider a quick draft follows the movement, and the fine picture is drawn when you stop, in slices, without freezing the window. Dragging pieces redraws once per frame. On a large or Retina window a third pass then draws the picture at the full size of the screen, so it is as sharp as the saved file; the shadows of the pieces you drag wait until you let go, which keeps dragging smooth; and the line that says where the picture was saved stays in the row of the buttons, always in view.
- **Long rulebooks, quicker to write.** In an advanced document with a lot of text that continues over many pages, every letter typed in the code and every paragraph changed made Stella read the whole text again several times for each page. Now it reads it once, and the paragraphs you did not touch are not redrawn. On a 52,000-character rulebook of 17 pages a letter in the code went from about 0.38 to 0.14 seconds, a changed paragraph from 0.5 to 0.15. While you write the text of a page, the pages behind the window, which you cannot see, are no longer laid out again at every letter: the text reaches the project when you pause for a second, when you close the window and before a save, and the pages are drawn again when the window closes: on a rulebook with table diagrams and card anatomies each letter used to stop the window for about half a second. Choosing a page is quicker too: the small pictures of the variants draw only the first paragraphs of a long text, not the whole rulebook each, and the components drawn inside a text skip the check for text that does not fit. In the editor of a page template, moving a layer no longer binds again every card shown in the figures of the text.

### Italiano

#### Nuovo

- **Pezzi nella libreria condivisa.** Seleziona un livello o un gruppo nell'editor del template e premi **Aggiungi alla libreria…** nella sua scheda **Livello**: un bollino del costo, una cornice o una barra del titolo va nella libreria di una cartella condivisa. **Dalla libreria**, fra gli strumenti in più, ne inserisce una copia in un template di questo progetto o di ogni altro che usa quella cartella.
- **Partite a turni da una cartella condivisa.** Una partita salvata del tavolo segue il suo file: con il progetto in una cartella condivisa, le mosse giocate su un altro computer arrivano da sole sul tavolo aperto, e **Apri partita…** dice a chi tocca e quante mosse sono state giocate. Se giocate in due nello stesso momento, la tua partita prosegue con un altro nome e non si perde niente.
- **Componente da immagini già pronte.** Nel menu del progetto, **Componente da immagini già pronte…** trasforma in un componente le carte disegnate altrove: una carta per immagine di una cartella (l'ultima può essere il retro di tutte), oppure fogli con più carte tagliati su una griglia di colonne e righe, con margini in millimetri per ogni lato, spazio fra colonne e righe e un'anteprima che si ingrandisce. **Aggiungi le pagine di un PDF…** legge anche un PDF, un'immagine per pagina a 300 punti per pollice, con la misura vera della pagina. Il componente si stampa e si gioca come ogni altro, e al suo template si possono aggiungere livelli in seguito.
- **Area Materiali.** Una quinta area, dopo Playtest, tiene le scatole e le immagini promozionali che fai: ognuna con un nome e tutte le sue scelte, da riaprire, cambiare ed esportare di nuovo, duplicare o eliminare. Si salvano con il progetto (`boxes` e `promos` in `stella.json`).
- **Scatole e fascette.** **Esporta ▾ › Scatola o fascetta…** disegna una scatola a incastro, una scatola con coperchio (due vassoi), una **scatola automontante** (un pezzo solo che si chiude senza colla, con il coperchio unito al fondo) o una fascetta intorno al mazzo, a misura delle carte di uno o più set (misura della carta dal template, profondità dal numero di carte e dal loro spessore, con o senza bustine, più un gioco separato per larghezza, altezza e profondità) e salva un PDF a misura vera da stampare, tagliare, piegare e incollare. Le carte possono stare in pile affiancate (**Come stanno le carte**) e nella scatola possono andare i regolamenti (documenti avanzati), distesi o piegati. La grafica è un template grande quanto la scatola stesa, disegnato nell'editor dei template con contorno e pieghe come guida fissa (**Disegna la scatola…**): scritte, immagini e componenti si mettono come livelli, dove vuoi, anche a cavallo di più lati e sulle linguette; **Aggiungi su un lato** aggiunge una scritta o un'immagine già girata nel verso in cui il lato si legge. Parte con la prima carta sul davanti, il suo retro dietro e il titolo sui fianchi. Un pezzo troppo grande per il foglio è tagliato su quanti fogli servono, con strisce segnate da lettere per rimontarlo. La scatola e l'immagine promozionale si lavorano nel corpo dell'app, con le proprietà a destra. Nell'editor i livelli si agganciano alle pieghe e ai tagli dritti della fustella, sia spostandoli sia ridimensionandoli. In ogni template, un livello girato di quarti di giro ora si aggancia anche mentre lo ridimensioni, e ridimensionando un livello ruotato il lato opposto resta fermo. Dalla riga di comando, `stella box` elenca, crea e aggiorna le scatole, scrive il template della grafica e salva il PDF: un agente IA con la skill può così creare e disegnare una scatola.
- **Controllo del lessico.** Nel menu del progetto, **Controlla il lessico…** legge i testi di componenti e documenti ed elenca la stessa parola con e senza la maiuscola, le parole a un errore di battitura da una comune e quelle che hai scelto di non usare. Scegli la parola da usare e la scelta resta nel lessico del progetto, salvato con lui; un clic su un uso porta al componente o al documento.
- **Punti aperti.** Appunti brevi su ciò che resta da decidere o sistemare, su un componente, un set o tutto il progetto: **Aggiungi un punto aperto…** nel menu di un componente, oppure **Punti aperti (N)** nella Panoramica. Un componente con punti aperti mostra un pallino arancione; nella finestra si chiudono con una spunta, si rivedono i chiusi e si copia l'elenco come testo. Sono salvati in `notes/points.json` con il nome di chi li ha scritti, quindi viaggiano con il progetto su una cartella condivisa, e li può leggere e scrivere anche un agente.

#### Migliorato

- **Obiettivo della sessione, anche sul tavolo di Stella.** Nella scheda **Note** del tavolo scrivi che cosa vuoi capire con la partita: va in cima al riassunto del playtest, come per le partite al tavolo vero.
- **I cambi da un backup, carta per carta.** **Confronta… › Prima e dopo…** (era **Elenca i cambi…**, e ora è il pulsante in evidenza) si apre su **Prima e dopo**: ogni carta cambiata è disegnata com'era nel backup e com'è adesso, una accanto all'altra, con i campi cambiati contornati sulla carta e i valori di prima e di adesso a fianco. Ci sono anche le carte nuove, quelle tolte e i template cambiati (con la prima carta di ogni set che li usa). **Elenco** tiene l'elenco a parole, da copiare come testo.
- **Immagine promozionale più fluida.** Muovere l'inquadratura non ricostruisce più tutta la scena a ogni passo: mentre trascini o sposti un cursore una bozza svelta segue il movimento, e l'immagine fine si disegna quando ti fermi, a pezzi, senza bloccare la finestra. Trascinare i pezzi ridisegna una volta per fotogramma. Su una finestra grande o Retina un terzo passaggio disegna poi l'immagine alla misura piena dello schermo, nitida come il file salvato; le ombre dei pezzi che trascini aspettano il rilascio, così lo spostamento resta fluido; e la riga che dice dove è stata salvata l'immagine sta accanto ai pulsanti, sempre in vista.
- **Regolamenti lunghi, più svelti da scrivere.** In un documento avanzato con molto testo che continua su tante pagine, ogni lettera scritta nel codice e ogni paragrafo cambiato facevano rileggere a Stella tutto il testo più volte per ogni pagina. Ora lo legge una volta sola, e i paragrafi che non hai toccato non si ridisegnano. Su un regolamento di 52.000 caratteri e 17 pagine una lettera nel codice è passata da circa 0,38 a 0,14 secondi, un paragrafo cambiato da 0,5 a 0,15. Mentre scrivi il testo di una pagina, le pagine dietro la finestra, che non vedi, non si reimpaginano più a ogni lettera: il testo arriva al progetto quando ti fermi per un secondo, quando chiudi la finestra e prima di un salvataggio, e le pagine si ridisegnano quando la finestra si chiude: su un regolamento con schemi del tavolo e anatomie delle carte ogni lettera fermava la finestra per circa mezzo secondo. Anche scegliere una pagina è più svelto: le miniature delle varianti disegnano solo i primi paragrafi di un testo lungo, non il regolamento intero ciascuna, e i componenti disegnati dentro un testo saltano il controllo del testo che non entra. Nell'editor del template di una pagina, spostare un livello non rilega più tutte le carte mostrate nelle figure del testo.

## 1.23.0-beta.1

### English

#### New

- **A game at a real table.** In the **Playtest** area, **Note a game at a real table…** records a game played with the printed prototype: date, length, players and points, who went first, the goal of the session and your notes on what worked, what did not and the changes to try. It becomes a playtest like the others, with the data changes since the previous game, and joins **Compare games** when you choose its Stella game table.
- **Contents of the box in documents.** **+ Add › Contents of the box** inserts the list of the components counted from the sets of the project, one line per set with the sum of its copies. It updates by itself when rows or copies change; in the code (` ```components `) you can change the words of a line, hide a set or add the sizes. **Contents of the box, with pictures** draws one component of each set above its count, keeping the proportions of the real components (`scale: same` for pictures of equal height). **Edit…** on the block opens a window to put the sets in the order you want, hide some, change the words (**Add the type to the names** writes “25 cards Characters”), and choose the width of the block and whether the text flows beside it.
- **Working with others on a shared folder.** With the project in a shared folder (Google Drive, Dropbox, a network disk), Stella now tells you when another Stella has the same project open, on which computer, and when templates, documents, notes, game tables or the project file change on the disk while you work, with **Reload** to take the changes. Before, only the data file was watched and the last one to save silently won.
- **What changed since a backup, in words.** In a set, **More ▾ › Compare… › List the changes…** lists what changed since the chosen backup: fields of each component with the value before and after, components added and removed, templates with their layers, variables, styles, documents and game tables. **Copy as text** takes the list elsewhere, for example to tell playtesters what is new. Backups now record who made them and on which computer.
- **Library of styles, variables and templates across projects.** A shared folder can now hold styles, variables and templates to reuse in several games, next to its images. In **Manage the project › Templates**, **Styles** or **Variables**, **Library…** takes entries from the library into the project or sends the project's ones to the library (with the images they use; a template goes with everything it needs, like a template package). The project keeps its own copy and works without the folder; when the library changes something the project took, a notice offers to review and update.
- **Bot-only games you can go back to.** Every series now has a **Seed**: with the same seed the same games are played again, and the series of **Try values** play the same games, so their difference comes from the changed value and not from luck. **The single games** lists each game with seed, rounds, points and winner, and **Story** replays one move by move: which rule each bot used, what it touched and the points after it. Games that stop now explain why in your language.
- **Promotional image.** **Export ▾ › Promotional image…** composes a picture of the game to show around: the components on a surface (wood, felt, slate, marble, concrete, linen, cork, paper or a color), in their real proportions and with their shadows, seen from above or with a tilted shot that turns around the table and moves over it, where decks, tokens, boards and dice have their thickness and pawns stand upright; several pieces can be chosen, moved together and aligned in rows, and the components of chosen sets can be laid out aligned; a token that stands for a pawn can be shown as a real pawn; `stella promo` makes the picture from the command line, for AI agents too; the light can be soft daylight, a warm lamp, cool or a spotlight, from the side you choose. Start from the components posed by Stella or from the arrangement of a game table (also from a game in progress: **Game ▾ › Promotional image…** in the table), then move, turn, flip, add and remove pieces by hand. Wide, square or portrait; saved as PNG in the `export` folder or copied to the clipboard. The window uses almost the whole screen, so the picture you are composing is large. In the tilted shot the dice of the project are real solids, from the d4 to the d20, with every face in its place and the rolled one on top.

#### Changed

- **Updated libraries.** Electron 44.13, Vite 8.4 and the other libraries Stella is built on are at their latest compatible versions; the ones with known security advisories among those shipped in the app (reading CSV, YAML and Excel files) are replaced with fixed versions.

#### Fixed

- **Save while writing in a document.** ⌘S / Ctrl+S pressed with the cursor still inside a paragraph of a document saved the document without the text being written, which entered the file only after leaving the paragraph. Now the shortcut saves that text too.

### Italiano

#### Nuovo

- **Una partita al tavolo vero.** Nell'area **Playtest**, **Annota una partita al tavolo vero…** registra una partita giocata col prototipo stampato: data, durata, giocatori e punti, chi ha cominciato, l'obiettivo della sessione e i tuoi appunti su che cosa ha funzionato, che cosa no e le modifiche da provare. Diventa un playtest come gli altri, con i cambi ai dati dalla partita precedente, ed entra in **Confronta le partite** quando scegli il suo tavolo di Stella.
- **Contenuto della scatola nei documenti.** **+ Aggiungi › Contenuto della scatola** inserisce l'elenco dei componenti contato dai set del progetto, una riga per set con la somma delle sue copie. Si aggiorna da solo quando cambiano righe o copie; nel codice (` ```components `) puoi cambiare le parole di una riga, nascondere un set o aggiungere le misure. **Contenuto della scatola, con figure** disegna un componente di ogni set sopra il suo conteggio, rispettando le proporzioni dei componenti veri (`scale: same` per figure tutte alte uguali). **Modifica…** sul blocco apre una finestra per mettere i set nell'ordine che vuoi, nasconderne alcuni, cambiare le parole (**Aggiungi il tipo ai nomi** scrive «25 carte Personaggi») e scegliere la larghezza del blocco e se il testo gli scorre accanto.
- **Lavorare in più persone su una cartella condivisa.** Con il progetto in una cartella condivisa (Google Drive, Dropbox, un disco di rete), Stella ora avvisa quando un'altra Stella ha lo stesso progetto aperto, e su quale computer, e quando template, documenti, note, tavoli di gioco o il file del progetto cambiano sul disco mentre lavori, con **Ricarica** per prendere le modifiche. Prima era sorvegliato solo il file dati e vinceva in silenzio l'ultimo che salvava.
- **Che cosa è cambiato da un backup, a parole.** In un set, **Altro ▾ › Confronta… › Elenca i cambi…** elenca che cosa è cambiato dal backup scelto: i campi di ogni componente con il valore di prima e di adesso, i componenti aggiunti e tolti, i template con i loro livelli, le variabili, gli stili, i documenti e i tavoli di gioco. **Copia come testo** porta l'elenco altrove, per esempio per dire a chi prova il gioco che cosa c'è di nuovo. I backup ora registrano chi li ha fatti e su quale computer.
- **Libreria di stili, variabili e template fra progetti.** Una cartella condivisa ora può tenere stili, variabili e template da riusare in più giochi, accanto alle sue immagini. In **Gestisci il progetto › Template**, **Stili** o **Variabili**, **Libreria…** prende voci dalla libreria nel progetto o manda alla libreria quelle del progetto (con le immagini che usano; un template parte con tutto quello che gli serve, come un pacchetto di template). Il progetto tiene la sua copia e funziona senza la cartella; quando la libreria cambia qualcosa che il progetto aveva preso, un avviso propone di rivedere e aggiornare.
- **Partite fra bot su cui si può tornare.** Ogni serie ora ha un **Seme**: con lo stesso seme si rigiocano le stesse partite, e le serie di **Prova dei valori** giocano le stesse partite, così la loro differenza viene dal valore cambiato e non dalla fortuna. **Le singole partite** elenca ogni partita con seme, giri, punti e vincitore, e **Storia** ne rigioca una mossa per mossa: quale regola ha usato ogni bot, che cosa ha toccato e i punti dopo. Le partite che si fermano ora spiegano perché, nella tua lingua.
- **Immagine promozionale.** **Esporta ▾ › Immagine promozionale…** compone un'immagine del gioco da far vedere in giro: i componenti su un piano (legno, feltro, ardesia, marmo, cemento, lino, sughero, carta o un colore), nelle loro proporzioni vere e con le loro ombre, visti dall'alto o con un'inquadratura inclinata che gira attorno al tavolo e ci si sposta sopra, dove mazzi, segnalini, plance e dadi hanno il loro spessore e le pedine stanno in piedi; più pezzi si scelgono, si spostano insieme e si allineano in file, e i componenti dei set scelti si stendono allineati; un segnalino che fa da pedina si può mostrare come una vera pedina; `stella promo` fa l'immagine dalla riga di comando, anche per gli agenti AI; la luce può essere diurna morbida, di lampada calda, fredda o un faretto, dal lato che scegli. Si parte dai componenti messi in posa da Stella o dalla disposizione di un tavolo di gioco (anche da una partita in corso: **Partita ▾ › Immagine promozionale…** nel tavolo), poi si spostano, girano, voltano, aggiungono e tolgono i pezzi a mano. Larga, quadrata o verticale; salvata come PNG nella cartella `export` o copiata negli appunti. La finestra usa quasi tutto lo schermo, così l'immagine che componi è grande. Nell'inquadratura inclinata i dadi del progetto sono solidi veri, dal d4 al d20, con ogni faccia al suo posto e quella uscita in alto.

#### Cambiato

- **Librerie aggiornate.** Electron 44.13, Vite 8.4 e le altre librerie su cui Stella è costruita sono all'ultima versione compatibile; quelle con avvisi di sicurezza noti fra le librerie incluse nell'app (lettura di file CSV, YAML ed Excel) sono sostituite con versioni corrette.

#### Corretto

- **Salvare mentre si scrive in un documento.** ⌘S / Ctrl+S premuto con il cursore ancora dentro un paragrafo di un documento salvava il documento senza il testo in scrittura, che entrava nel file solo uscendo dal paragrafo. Ora la scorciatoia salva anche quel testo.

## 1.22.2

### English

This version lets you write in shapes and texts on the game table, adds texts, zone colours and zones off the table in Prepare the table, simplifies the Overview and fixes fades in PDFs printed or opened on a Mac. It includes the 1.22.2 betas.

#### New

- **Write in shapes and texts on the game table.** Besides grid cells, a shape or a text of the card can now be **Writable on the table**: double-click it on the table to write. A shape works like a single cell; in a text, what you write replaces the card's text, in the same style, and clearing it brings the original back. The option, for grids too, is in the new **Game table** section of the **Layer** tab, which also holds the Tabletop Simulator snap point.
- **Texts on the game table.** In **Prepare the table**, **Add › Text** places a text that stays on the table during the game, under the pieces, to find your way between the sections. It has size, bold, italic and colour; in the file: `text … size=200% bold italic visible`. Texts without **Always visible on the table** still show only with **Show texts**.
- **Zone colour in Prepare the table.** A selected zone now has **Colour** and **Border**, as `fill=` and `stroke=` already allowed in the file.
- **Zones off the table.** **Hidden (off the table)** on a zone (`zone … hidden`) works like a hidden counter: during the game the zone and the pieces on it are not shown and do not widen the area; automations move pieces there and take them back (discards, for example).

#### Improved

- **A simpler Overview.** The four big buttons at the top (**Add a component**, **Write the rules**, **Try the game on the table**, **Print or export**) are gone: the same things are already on the screen, in the rows of the Overview, in the **Playtest** area and in **Export** at the top. Only the **Guided paths** remain, in a box that is closed until you open it with **Show**, and it stays as you leave it.

#### Fixed

- **Color picker in advanced documents.** In the text of an advanced document (and in the windows opened from there, such as the table setup diagram or **Style › Format…**) the color square opened the picker behind the window, so a color could only be typed as a code. Now the picker opens on top.
- **Rows and hands of the setup diagram rotate.** Like components and decks, a row or a hand now has the round handle above it and the **Rotation** field with **+90°** on the right; it turns as a whole (`rotate=` in the code).
- **Minimum label size** in the table preferences now applies to the labels of zones, shapes and arrows too.
- **⋯ next to the name, in the Template tab.** It now acts on the template you are editing: **Duplicate** copies the template, not the set, and the menu also has **Derive**, **Variants…** and **Export package…** of the template. The set's menu is in the items tab, as before. The second ⋯ in the editor toolbar is gone, since it repeated the same menu.
- **Fades in PDFs printed or opened on a Mac.** macOS Preview and the Mac print system ignored layer fades, so on paper the faded image came out whole. In PDFs a faded layer without text now becomes an image with the fade already applied, which every program shows and prints the same way. It uses the resolution of the original image, up to 300 dpi, so a PDF with large faded pictures is somewhat heavier. Layers with text keep the fade as before.

### Italiano

Questa versione permette di scrivere in forme e testi sul tavolo di gioco, aggiunge testi, colori delle zone e zone fuori dal tavolo in Prepara il tavolo, semplifica la Panoramica e corregge le dissolvenze nei PDF stampati o aperti su Mac. Comprende le beta 1.22.2.

#### Nuovo

- **Scrivere in forme e testi sul tavolo di gioco.** Oltre alle caselle delle griglie, ora anche una forma o un testo della carta possono essere **Scrivibili sul tavolo**: un doppio clic sul tavolo e si scrive. Una forma si comporta come una casella sola; in un testo ciò che scrivi prende il posto del testo della carta, con lo stesso stile, e cancellando tutto torna quello di partenza. La voce, anche per le griglie, è nella nuova sezione **Tavolo da gioco** della scheda **Livello**, che contiene anche lo snap point di Tabletop Simulator.
- **Testi sul tavolo di gioco.** In **Prepara il tavolo**, **Aggiungi › Testo** mette un testo che resta sul tavolo durante la partita, sotto i pezzi, per orientarsi fra le sezioni. Ha grandezza, grassetto, corsivo e colore; nel file: `text … size=200% bold italic visible`. I testi senza **Sempre visibile sul tavolo** compaiono ancora solo con **Mostra testi**.
- **Colore delle zone in Prepara il tavolo.** Una zona scelta ora ha **Colore** e **Bordo**, come già permettevano `fill=` e `stroke=` nel file.
- **Zone fuori dal tavolo.** **Nascosta (fuori dal tavolo)** su una zona (`zone … hidden`) funziona come un contatore nascosto: durante la partita la zona e i pezzi che ci stanno sopra non si vedono e non allargano l'area; le automazioni ci portano i pezzi e li riprendono (per esempio gli scarti).

#### Migliorato

- **Panoramica più semplice.** Spariscono i quattro tasti grandi in alto (**Aggiungere un componente**, **Scrivere il regolamento**, **Provare il gioco sul tavolo**, **Stampare o esportare**): le stesse cose sono già sulla schermata, nelle righe della Panoramica, nell'area **Playtest** e in **Esporta** in alto. Restano solo i **Percorsi guidati**, in un riquadro chiuso finché non lo apri con **Mostra**, che resta come lo lasci.

#### Corretto

- **Selettore colori nei documenti avanzati.** Nel testo di un documento avanzato (e nelle finestre che si aprono da lì, come lo schema del tavolo o **Stile › Formatta…**) il quadratino del colore apriva il selettore dietro la finestra, e il colore si poteva solo scrivere col codice. Ora il selettore si apre sopra.
- **File e mani dello schema si ruotano.** Come componenti e mazzi, una fila o una mano ha ora sopra la maniglia tonda e a destra il campo **Rotazione** con **+90°**; gira tutta insieme (`rotate=` nel codice).
- **Dimensione minima delle etichette** nelle preferenze del tavolo ora vale anche per le etichette di zone, forme e frecce.
- **⋯ accanto al nome, nella scheda Template.** Ora agisce sul template che stai modificando: **Duplica** copia il template, non il set, e nel menu ci sono anche **Deriva**, **Varianti…** ed **Esporta pacchetto…** del template. Il menu del set resta nella scheda degli elementi, come prima. Il secondo ⋯ nella barra dell'editor non c'è più, perché ripeteva lo stesso menu.
- **Dissolvenze nei PDF stampati o aperti su Mac.** Anteprima e la stampa del Mac ignoravano la dissolvenza dei livelli: sulla carta l'immagine sfumata usciva intera. Nei PDF un livello sfumato senza testo diventa ora un'immagine con la dissolvenza già applicata, che tutti i programmi mostrano e stampano allo stesso modo. Usa la risoluzione dell'immagine originale, fino a 300 dpi, quindi un PDF con grandi immagini sfumate pesa un po' di più. I livelli con testo mantengono la dissolvenza come prima.

## 1.22.2-beta.3

### English

#### Fixed

- **Fades in PDFs printed or opened on a Mac.** macOS Preview and the Mac print system ignored layer fades, so on paper the faded image came out whole. In PDFs a faded layer without text now becomes an image with the fade already applied, which every program shows and prints the same way. It uses the resolution of the original image, up to 300 dpi, so a PDF with large faded pictures is somewhat heavier. Layers with text keep the fade as before.

### Italiano

#### Corretto

- **Dissolvenze nei PDF stampati o aperti su Mac.** Anteprima e la stampa del Mac ignoravano la dissolvenza dei livelli: sulla carta l'immagine sfumata usciva intera. Nei PDF un livello sfumato senza testo diventa ora un'immagine con la dissolvenza già applicata, che tutti i programmi mostrano e stampano allo stesso modo. Usa la risoluzione dell'immagine originale, fino a 300 dpi, quindi un PDF con grandi immagini sfumate pesa un po' di più. I livelli con testo mantengono la dissolvenza come prima.

## 1.22.2-beta.2

### English

#### New

- **Write in shapes and texts on the game table.** Besides grid cells, a shape or a text of the card can now be **Writable on the table**: double-click it on the table to write. A shape works like a single cell; in a text, what you write replaces the card's text, in the same style, and clearing it brings the original back. The option, for grids too, is in the new **Game table** section of the **Layer** tab, which also holds the Tabletop Simulator snap point.
- **Texts on the game table.** In **Prepare the table**, **Add › Text** places a text that stays on the table during the game, under the pieces, to find your way between the sections. It has size, bold, italic and colour; in the file: `text … size=200% bold italic visible`. Texts without **Always visible on the table** still show only with **Show texts**.
- **Zone colour in Prepare the table.** A selected zone now has **Colour** and **Border**, as `fill=` and `stroke=` already allowed in the file.
- **Zones off the table.** **Hidden (off the table)** on a zone (`zone … hidden`) works like a hidden counter: during the game the zone and the pieces on it are not shown and do not widen the area; automations move pieces there and take them back (discards, for example).

#### Fixed

- **Minimum label size** in the table preferences now applies to the labels of zones, shapes and arrows too.
- **⋯ next to the name, in the Template tab.** It now acts on the template you are editing: **Duplicate** copies the template, not the set, and the menu also has **Derive**, **Variants…** and **Export package…** of the template. The set's menu is in the items tab, as before. The second ⋯ in the editor toolbar is gone, since it repeated the same menu.

### Italiano

#### Nuovo

- **Scrivere in forme e testi sul tavolo di gioco.** Oltre alle caselle delle griglie, ora anche una forma o un testo della carta possono essere **Scrivibili sul tavolo**: un doppio clic sul tavolo e si scrive. Una forma si comporta come una casella sola; in un testo ciò che scrivi prende il posto del testo della carta, con lo stesso stile, e cancellando tutto torna quello di partenza. La voce, anche per le griglie, è nella nuova sezione **Tavolo da gioco** della scheda **Livello**, che contiene anche lo snap point di Tabletop Simulator.
- **Testi sul tavolo di gioco.** In **Prepara il tavolo**, **Aggiungi › Testo** mette un testo che resta sul tavolo durante la partita, sotto i pezzi, per orientarsi fra le sezioni. Ha grandezza, grassetto, corsivo e colore; nel file: `text … size=200% bold italic visible`. I testi senza **Sempre visibile sul tavolo** compaiono ancora solo con **Mostra testi**.
- **Colore delle zone in Prepara il tavolo.** Una zona scelta ora ha **Colore** e **Bordo**, come già permettevano `fill=` e `stroke=` nel file.
- **Zone fuori dal tavolo.** **Nascosta (fuori dal tavolo)** su una zona (`zone … hidden`) funziona come un contatore nascosto: durante la partita la zona e i pezzi che ci stanno sopra non si vedono e non allargano l'area; le automazioni ci portano i pezzi e li riprendono (per esempio gli scarti).

#### Corretto

- **Dimensione minima delle etichette** nelle preferenze del tavolo ora vale anche per le etichette di zone, forme e frecce.
- **⋯ accanto al nome, nella scheda Template.** Ora agisce sul template che stai modificando: **Duplica** copia il template, non il set, e nel menu ci sono anche **Deriva**, **Varianti…** ed **Esporta pacchetto…** del template. Il menu del set resta nella scheda degli elementi, come prima. Il secondo ⋯ nella barra dell'editor non c'è più, perché ripeteva lo stesso menu.

## 1.22.2-beta.1

### English

#### Improved

- **A simpler Overview.** The four big buttons at the top (**Add a component**, **Write the rules**, **Try the game on the table**, **Print or export**) are gone: the same things are already on the screen, in the rows of the Overview, in the **Playtest** area and in **Export** at the top. Only the **Guided paths** remain, in a box that is closed until you open it with **Show**, and it stays as you leave it.

#### Fixed

- **Color picker in advanced documents.** In the text of an advanced document (and in the windows opened from there, such as the table setup diagram or **Style › Format…**) the color square opened the picker behind the window, so a color could only be typed as a code. Now the picker opens on top.
- **Rows and hands of the setup diagram rotate.** Like components and decks, a row or a hand now has the round handle above it and the **Rotation** field with **+90°** on the right; it turns as a whole (`rotate=` in the code).

### Italiano

#### Migliorato

- **Panoramica più semplice.** Spariscono i quattro tasti grandi in alto (**Aggiungere un componente**, **Scrivere il regolamento**, **Provare il gioco sul tavolo**, **Stampare o esportare**): le stesse cose sono già sulla schermata, nelle righe della Panoramica, nell'area **Playtest** e in **Esporta** in alto. Restano solo i **Percorsi guidati**, in un riquadro chiuso finché non lo apri con **Mostra**, che resta come lo lasci.

#### Corretto

- **Selettore colori nei documenti avanzati.** Nel testo di un documento avanzato (e nelle finestre che si aprono da lì, come lo schema del tavolo o **Stile › Formatta…**) il quadratino del colore apriva il selettore dietro la finestra, e il colore si poteva solo scrivere col codice. Ora il selettore si apre sopra.
- **File e mani dello schema si ruotano.** Come componenti e mazzi, una fila o una mano ha ora sopra la maniglia tonda e a destra il campo **Rotazione** con **+90°**; gira tutta insieme (`rotate=` nel codice).

## 1.22.1

### English

#### Improved

- **New project in the browser's space with Chrome, Edge and Opera.** In the web version, **Location** in the **New project** window offers **Stella's space in this browser**, already chosen if you never picked a folder, the last folder used and **A folder on this computer…**. Those who only work with StellaSync no longer need a folder on the computer, as with projects downloaded from Drive. Below, a note reminds you that the browser can empty that space and suggests keeping the project on Drive.

### Italiano

#### Migliorato

- **Nuovo progetto nello spazio del browser con Chrome, Edge e Opera.** Nella versione web, **Posizione** nella finestra **Nuovo progetto** offre **Spazio di Stella in questo browser**, già scelto se non hai mai scelto una cartella, l'ultima cartella usata e **Una cartella del computer…**. Chi lavora solo con StellaSync non ha più bisogno di una cartella del computer, come per i progetti scaricati da Drive. Sotto, una nota ricorda che il browser può svuotare quello spazio e consiglia di tenere il progetto su Drive.

## 1.22.0

### English

This version reorganizes the properties panel in two tabs with gradients for strokes, text and tint, finds free images on the internet, makes online games over the Internet start in seconds through the Stella relay, and brings many improvements to the play table: hands anywhere, hands and private areas shown to the others, private areas hidden from their owner, and writing that works for every player. It includes the 1.22.0 betas.

#### New

- **Properties in two tabs.** The properties panel has a **Layer** tab with what every layer has (name, alignment, position and size, **Visible** with **Condition…**, **Locked**, **Transform and constraints**, **Effects**) and a tab for the layer type (**Text**, **Image**, **Shape**, **Grid**, **Group**…), with the panels regrouped. The app remembers the last tab used for each type, and the search looks in both. Essentials chosen before this version go back to the default ones.
- **Text alignment with nine buttons**, with **Justify** as a tick next to them; **⋯** next to the size opens the minimum and maximum size.
- **Several layers like a group.** With several layers selected, position, size, rotation and **Flip** act on the whole selection.
- **Gradients everywhere.** The stroke of shapes, lines and grids, the color of a text, the outline of texts and images and the tint of images can be gradients. Their colors can be reordered by dragging, and a gradient can be saved as a project color. A click on a color swatch opens a small window with Color and Gradient.
- **Stronger shadows**, with a Strength from 1 to 5 (`color/blur/x/y/strength` in a column).
- **`copies` column.** New and imported sets count copies from a column called `copies`; existing sets keep using `amount`.
- **Search images.** **Search images…**, in the image chooser and in the Images tab of Manage the project, finds free images in **Openverse** (photos and illustrations with free licenses), **Textures (Poly Haven)** (seamless CC0 textures at 1k, 2k or 4k) and **Old art (The Met)** (public domain works). The file goes into the project, with author, license and origin page in the credits. A free Openverse key, registered with your email, lifts the limit of about ten searches a day. The search fields say which language to use.
- **Hands without a player area.** A hand works in any area, and every player still gets their own; an area that holds only hands draws no empty box, and the hands of the other players sit below the table with their names.
- **Show your hand to the others** with the **Show … to the others** button above the table, until **Hide …**.
- **Eye on private areas.** Your private area has an eye in its top right corner: crossed out only you see it, open everyone does.
- **Private areas hidden from their owner.** `area private "Gang" hide=owner`, or **Private: everyone but the player sees it** in **Prepare the table**: everyone sees the area except its owner. Moves made in a private area show in the **Moves** panel only to those who see it.
- **Writable cells on the back** of a card, on the face that shows.

#### Improved

- **Public links without waiting.** An online game over the Internet goes through the Stella relay, which passes the moves between you and your guests without storing them: the link is ready in a few seconds instead of waiting for Cloudflare. Guests open the Stella web version that matches yours from the website; if your version is no longer there, Stella tells you to update. If the relay doesn't answer, Stella uses a Cloudflare quick link as before.
- **No more Keychain request on Mac.** StellaSync keeps the Google sign-in in a file in Stella's data folder that only your user can read, instead of the Mac Keychain, which asked for your password at every update. If you had already connected Google Drive, macOS asks one last time.
- **Code while writing: styles and page references.** `[text]{.style}` becomes a part with that style, with the project styles offered after `]{`, and `{page:Title}` becomes the page reference in advanced documents.
- **Edit a component in a document.** Opening a component in a document again also shows its caption, the caption position and the text beside, with their current values.
- **Edge around components** in documents, so a light card doesn't get lost on the white page.
- **Where you can write on the table.** Over text markers and writable cells the pointer turns into the text one, with the hint "Double-click to write".

#### Fixed

- **Writing on a network table.** What a player wrote in a writable cell was seen only on their own computer, and was lost when the project reloaded during a game.
- **Writing with a split view.** A double-click selected the piece and did not open writing.
- **Cards the table cannot place.** A `card` line asking for a row or value the set doesn't have used to be skipped without a word. Now `stella check` and a **⚠ N cards to fix** button above the table report it, and also a card placed more times than its copies.
- **Components in documents** no longer turn into an image when opened again and confirmed.
- **Format… and the `{` list** in the text of an advanced document were hidden behind the page.
- **Label width in card anatomies** under 26 mm is now kept.
- **Close warning** names the project, no longer appears after discarding the changes, and unsaved recent projects show **Unsaved changes**.

### Italiano

Questa versione riordina il pannello delle proprietà in due schede con sfumature per contorni, testo e colorazione, trova immagini libere su internet, fa partire in pochi secondi le partite in rete via Internet grazie al ripetitore di Stella e porta molte migliorie al tavolo di gioco: mani ovunque, mani e aree private mostrate agli altri, aree private nascoste a chi le possiede e una scrittura che funziona per tutti i giocatori. Comprende le beta 1.22.0.

#### Novità

- **Proprietà in due schede.** Il pannello delle proprietà ha una scheda **Livello** con quello che hanno tutti i livelli (nome, allineamento, posizione e dimensioni, **Visibile** con **Condizione…**, **Bloccato**, **Trasforma e vincoli**, **Effetti**) e una scheda per il tipo di livello (**Testo**, **Immagine**, **Forma**, **Griglia**, **Gruppo**…), con i pannelli raggruppati di nuovo. L'app ricorda l'ultima scheda usata per ogni tipo e la ricerca guarda in tutte e due. Le essenziali scelte prima di questa versione tornano a quelle di base.
- **Allineamento del testo con nove tasti**, con **Giustificato** come spunta accanto; **⋯** accanto alla dimensione apre la dimensione minima e massima.
- **Più livelli come un gruppo.** Con più livelli selezionati posizione, dimensioni, rotazione e **Rifletti** valgono per la selezione intera.
- **Sfumature ovunque.** Il contorno di forme, linee e griglie, il colore di un testo, il contorno di testi e immagini e la colorazione delle immagini possono essere sfumati. I colori si riordinano trascinandoli e una sfumatura si può salvare come colore del progetto. Un clic sul campione di un colore apre una finestrella con Colore e Sfumatura.
- **Ombre più forti**, con un'Intensità da 1 a 5 (`colore/sfocatura/x/y/intensità` in una colonna).
- **Colonna `copies`.** I set nuovi e quelli importati contano le copie da una colonna `copies`; i set che esistono già continuano a usare `amount`.
- **Cerca immagini.** **Cerca immagini…**, nella scelta delle immagini e nella scheda Immagini di Gestisci il progetto, trova immagini libere in **Openverse** (foto e illustrazioni con licenza libera), **Texture (Poly Haven)** (texture CC0 che si ripetono senza giunture, a 1k, 2k o 4k) e **Arte antica (Met)** (opere di pubblico dominio). Il file va nel progetto, con autore, licenza e pagina d'origine nei crediti. Una chiave gratuita di Openverse, registrata con la tua email, toglie il limite di una decina di ricerche al giorno. I campi di ricerca dicono in che lingua cercare.
- **Mani senza area del giocatore.** Una mano funziona in qualunque area e ogni giocatore ha comunque la sua; un'area con solo mani non disegna un riquadro vuoto, e le mani degli altri stanno sotto il tavolo con il loro nome.
- **Mostra la mano agli altri** con il pulsante **Mostra … agli altri** sopra il tavolo, fino a **Nascondi …**.
- **Occhio sulle aree private.** La tua area privata ha un occhio nell'angolo in alto a destra: barrato la vedi solo tu, aperto la vedono tutti.
- **Aree private nascoste a chi le possiede.** `area private "Banda" hide=owner`, o **Privata: la vedono tutti tranne il giocatore** in **Prepara il tavolo**: l'area la vedono tutti tranne chi la possiede. Le mosse fatte in un'area privata compaiono nel pannello **Mosse** solo a chi la vede.
- **Caselle scrivibili sul retro** della carta, sulla faccia che si vede.

#### Migliorato

- **Link pubblici senza attese.** Una partita in rete via Internet passa dal ripetitore di Stella, che passa le mosse fra te e gli ospiti senza salvarle: il link è pronto in pochi secondi invece di aspettare Cloudflare. Gli ospiti aprono dal sito la versione web di Stella uguale alla tua; se la tua non c'è più, Stella ti invita ad aggiornare. Se il ripetitore non risponde, Stella usa come prima un link rapido di Cloudflare.
- **Niente più richiesta del Portachiavi sul Mac.** StellaSync tiene l'accesso a Google in un file nella cartella dati di Stella che solo il tuo utente può leggere, invece che nel Portachiavi, che chiedeva la password a ogni aggiornamento. Se avevi già collegato Google Drive, macOS la chiede un'ultima volta.
- **Codice mentre scrivi: stili e rimandi alle pagine.** `[testo]{.stile}` diventa una porzione con quello stile, con gli stili del progetto proposti dopo `]{`, e `{page:Titolo}` diventa il rimando alla pagina nei documenti avanzati.
- **Modificare un componente nel documento.** Riaprendo un componente in un documento compaiono anche la didascalia, la sua posizione e il testo accanto, con i valori attuali.
- **Filo attorno ai componenti** nei documenti, così una carta chiara non si perde sulla pagina bianca.
- **Dove si scrive sul tavolo.** Sopra schede testo e caselle scrivibili il puntatore diventa quello del testo, con il suggerimento «Doppio clic per scrivere».

#### Corretto

- **Scrivere sul tavolo in rete.** Quello che un giocatore scriveva in una casella scrivibile si vedeva solo sul suo computer, e si perdeva se il progetto si ricaricava durante la partita.
- **Scrivere con la vista divisa.** Il doppio clic selezionava il pezzo e non apriva la scrittura.
- **Carte che il tavolo non riesce a mettere.** Una riga `card` che chiede una riga o un valore che il set non ha veniva saltata senza dire niente. Ora la segnalano `stella check` e il pulsante **⚠ N carte da sistemare** sopra il tavolo, insieme alle carte messe più volte delle loro copie.
- **Componenti nei documenti** non diventano più un'immagine quando li riapri e confermi.
- **Formatta… e l'elenco di `{`** nel testo di un documento avanzato restavano nascosti dietro la pagina.
- **Larghezza delle etichette nell'anatomia della carta** sotto i 26 mm ora resta quella scelta.
- **Avviso di chiusura** con il nome del progetto, che non compare più dopo aver scartato le modifiche; i progetti recenti non salvati hanno l'etichetta **Modifiche non salvate**.


## 1.22.0-beta.8

### English

#### Improved

- **Public links without waiting.** An online game over the Internet now goes through the Stella relay, a small service that passes the moves between you and your guests without storing them: the link is ready in a few seconds, instead of waiting for Cloudflare to activate it (sometimes many minutes). Guests open the Stella web version that matches yours, from the website; if your version is no longer there, Stella tells you to update. If the relay doesn't answer, Stella uses a Cloudflare quick link as before.

### Italiano

#### Migliorato

- **Link pubblici senza attese.** Una partita in rete via Internet ora passa dal ripetitore di Stella, un piccolo servizio che passa le mosse fra te e gli ospiti senza salvarle: il link è pronto in pochi secondi, invece di aspettare che Cloudflare lo attivi (a volte molti minuti). Gli ospiti aprono dal sito la versione web di Stella uguale alla tua; se la tua non c'è più, Stella ti invita ad aggiornare. Se il ripetitore non risponde, Stella usa come prima un link rapido di Cloudflare.

## 1.22.0-beta.7

### English

#### New

- **Hands without a player area.** A hand (`hand "Hand"`, or **+ Hidden area** in **Prepare the table**) now works in any area, even with no player area: every player still gets their own. An area that holds only hands draws no empty box on the table, and the hands of the other players sit below the table, with their names.
- **Show your hand to the others.** A hand that the others don't already see face up has a **Show … to the others** button above the table, like private areas: everyone sees the cards as you see them, until **Hide …**.
- **Eye on private areas.** Your private area has an eye in its top right corner: crossed out only you see it, open everyone does. One click switches it.

### Italiano

#### Novità

- **Mani senza area del giocatore.** Una mano (`hand "Mano"`, o **+ Area nascosta** in **Prepara il tavolo**) ora funziona in qualunque area, anche senza un'area del giocatore: ogni giocatore ha comunque la sua. Un'area con solo mani non disegna un riquadro vuoto sul tavolo, e le mani degli altri giocatori stanno sotto il tavolo, con il loro nome.
- **Mostra la mano agli altri.** Una mano che gli altri non vedono già scoperta ha sopra il tavolo il pulsante **Mostra … agli altri**, come le aree private: tutti vedono le carte come le vedi tu, fino a **Nascondi …**.
- **Occhio sulle aree private.** La tua area privata ha un occhio nell'angolo in alto a destra: barrato la vedi solo tu, aperto la vedono tutti. Un clic lo cambia.

## 1.22.0-beta.6

### English

#### Improved

- **No more Keychain request on Mac.** StellaSync no longer keeps the Google sign-in in the Mac Keychain: without an Apple signature macOS asked for your Mac password at every Stella update, even after **Always Allow** (the certificate of 1.22.0-beta.3 did not solve it). Now it is in a file in Stella's data folder that only your user can read; the sign-in only works on the files Stella created on Drive and you can revoke it from your Google account. If you had already connected Google Drive, macOS asks one last time at the first start, to move the sign-in. Windows and Linux do not change.
- **Code while writing: styles and page references.** With ⚙ › **Code while writing** on, `[text]{.style}` (or other attributes, like `[text]{color=red}`) typed on the page or in the writing panel becomes a part with that style, and after `]{` the list offers the project styles. In the text of an advanced document `{page:Title}` becomes the page reference. Before, both stayed plain text.

#### Fixed

- **Text of an advanced document.** **Style ▾ › Format…** now opens its window, and the list that opens when you type `{` shows up: both were hidden behind the page.
- **Label width in card anatomies.** With text beside the anatomy, or a narrow width, a label width under 26 mm was ignored and the labels stayed 26 mm wide. Now they keep the width you choose.

### Italiano

#### Migliorato

- **Niente più richiesta del Portachiavi sul Mac.** StellaSync non tiene più l'accesso a Google nel Portachiavi del Mac: senza una firma Apple macOS chiedeva la password del Mac a ogni aggiornamento di Stella, anche dopo **Sempre** (il certificato della 1.22.0-beta.3 non lo risolveva). Ora sta in un file nella cartella dati di Stella che solo il tuo utente può leggere; l'accesso vale solo per i file creati da Stella su Drive e puoi revocarlo dal tuo account Google. Se avevi già collegato Google Drive, al primo avvio macOS chiede la password un'ultima volta, per spostare l'accesso. Su Windows e Linux non cambia niente.
- **Codice mentre scrivi: stili e rimandi alle pagine.** Con ⚙ › **Codice mentre scrivi** acceso, `[testo]{.stile}` (o altri attributi, come `[testo]{color=red}`) scritto sulla pagina o nel pannello di scrittura diventa la porzione con quello stile, e dopo `]{` l'elenco propone gli stili del progetto. Nel testo di un documento avanzato `{page:Titolo}` diventa il rimando alla pagina. Prima restavano testo.

#### Corretto

- **Testo di un documento avanzato.** **Stile ▾ › Formatta…** ora apre la sua finestra, e l'elenco che si apre scrivendo `{` si vede: tutti e due restavano nascosti dietro la pagina.
- **Larghezza delle etichette nell'anatomia della carta.** Con il testo accanto all'anatomia, o una larghezza stretta, una larghezza delle etichette sotto i 26 mm non contava e le etichette restavano larghe 26 mm. Ora restano larghe quanto scegli.

## 1.22.0-beta.5

### English

#### Improved

- **Edit a component in a document.** When you open a component in a document again, the window now also has the caption, its position and the text beside, already set to the current values. Before, you could only choose another card.
- **Edge around components.** Components in a document get the same thin dark edge as card anatomies and table setups, so a light card doesn't get lost on the white page.

### Italiano

#### Migliorato

- **Modificare un componente nel documento.** Quando riapri un componente in un documento, la finestra ha anche la didascalia, la sua posizione e il testo accanto, già impostati con i valori attuali. Prima si poteva solo scegliere un'altra carta.
- **Filo attorno ai componenti.** I componenti nel documento hanno lo stesso filo scuro e leggero dell'anatomia della carta e dello schema del tavolo, così una carta chiara non si perde sulla pagina bianca.

## 1.22.0-beta.4

### English

#### Fixed

- **Components in documents.** Opening a component in a document again and confirming it no longer turns it into an image with the message “The image … is not in assets”. A component already changed this way needs `card:` back in front of its reference, or can be inserted again.

### Italiano

#### Corretto

- **Componenti nei documenti.** Riaprire un componente in un documento e confermarlo non lo trasforma più in un'immagine con il messaggio «L'immagine … non è negli asset». Un componente già cambiato così va corretto rimettendo `card:` davanti al riferimento, oppure inserito di nuovo.

## 1.22.0-beta.3

### English

#### Improved

- **Keychain request on Mac.** Stella for Mac is now signed with its own certificate, always the same one. After you enter your password and press **Always Allow** for “Stella Safe Storage” (StellaSync's Google sign-in), macOS no longer asks again at every Stella update. With this version it asks one last time. The security notice on first launch stays until Stella has an Apple signature. *Correction: it did not work, macOS kept asking at every update; see the next versions.*

### Italiano

#### Migliorato

- **Richiesta del Portachiavi sul Mac.** Stella per Mac ora è firmata con un suo certificato, sempre lo stesso. Dopo che hai inserito la password e premuto **Sempre** per «Stella Safe Storage» (l'accesso a Google di StellaSync), macOS non la chiede più a ogni aggiornamento di Stella. Con questa versione la chiede un'ultima volta. L'avviso di sicurezza al primo avvio resta finché Stella non avrà una firma Apple. *Correzione: non ha funzionato, macOS ha continuato a chiederla a ogni aggiornamento; vedi le versioni successive.*

## 1.22.0-beta.2

### English

#### New

- **Search images.** **Search images…**, in the image chooser and in the Images tab of Manage the project, finds free images in three archives: **Openverse** (photos and illustrations with free licenses from Flickr, Wikimedia and other sites), **Textures (Poly Haven)** (about 900 seamless CC0 textures, downloaded at 1k, 2k or 4k; the selected texture is shown flat, repeated 2×2) and **Old art (The Met)** (public domain works). The file goes into the project and its author, license and origin page go into the credits. CC BY-SA images have the orange license dot and can be hidden.
- **Openverse key.** Without a key Openverse allows about ten searches a day. **Get a free key…** registers one with your email: open the link Openverse sends you and press **Check**. The key stays on this computer.
- **Search language.** The search fields of images and icons say which language to use: the archives on the internet only understand English, while game-icons.net and Kenney also find Italian words.

### Italiano

#### Nuovo

- **Cerca immagini.** **Cerca immagini…**, nella scelta delle immagini e nella scheda Immagini di Gestisci il progetto, trova immagini libere in tre archivi: **Openverse** (foto e illustrazioni con licenza libera da Flickr, Wikimedia e altri siti), **Texture (Poly Haven)** (circa 900 texture CC0 che si ripetono senza giunture, da scaricare a 1k, 2k o 4k; la texture scelta si vede piatta, ripetuta 2×2) e **Arte antica (Met)** (opere di pubblico dominio). Il file va nel progetto e autore, licenza e pagina d'origine vanno nei crediti. Le immagini CC BY-SA hanno il pallino arancione e si possono nascondere.
- **Chiave di Openverse.** Senza chiave Openverse concede una decina di ricerche al giorno. **Crea una chiave gratuita…** ne registra una con la tua email: apri il collegamento che Openverse ti manda e premi **Controlla**. La chiave resta su questo computer.
- **Lingua della ricerca.** I campi di ricerca di immagini e icone dicono in che lingua cercare: gli archivi su internet capiscono solo l'inglese, mentre game-icons.net e Kenney trovano anche le parole italiane.

## 1.22.0-beta.1

### English

#### New

- **Properties in two tabs.** The properties panel has a **Layer** tab with what every layer has (name, alignment, position and size, **Visible** with **Condition…** next to it, **Locked**, then the **Transform and constraints** and **Effects** panels) and a tab for the layer type (**Text**, **Image**, **Shape**, **Grid**, **Group**…). The type tab opens first; the app remembers the last tab used for each type. The search looks in both tabs.
- **Panels regrouped.** Text: **Alignment**, **Paragraph**, **Fit and margins**, **Character**, **Advanced features**. Image: **Framing**, **Colours**, **Edges and corners**. Shape: **Corners, sides and points**. Grid: **Cells**, **Grid background and border**, **Cell appearance**, **Cell content**, **Cell rules**. Essentials chosen before this version go back to the default ones.
- **Text alignment with nine buttons.** One grid sets horizontal and vertical alignment together; **Justify** is a tick next to it. The **⋯** button next to the size opens the minimum and maximum size.
- **Several layers like a group.** With several layers selected, X, Y, width and height are those of the whole selection: changing them moves or resizes all the layers in proportion. Rotation turns them around the centre of the selection, and **Flip** mirrors them around it.
- **Gradient strokes.** The stroke of shapes, lines and grids (cells and border) can be a linear or radial gradient, like the fill.
- **Gradient text and tint.** The color of a text, the outline of texts and images and the tint of images can be a gradient. The colors of a gradient can be reordered by dragging them, and a gradient can be saved as a project color.
- **Color fields.** A click on the swatch of a fill, text or stroke color opens a small window with Color and Gradient; line style (three icons) and Round appear under the stroke only when it is on.
- **Stronger shadows.** New shadows start darker and wider, and the shadow has a Strength from 1 to 5 that darkens it without widening it (`color/blur/x/y/strength` in a column).
- **Panel details.** Flip is two icon buttons, text wrap around has three icons, ⋯ next to the font opens the Character panel, and the Shape tab starts with the shape.
- **`copies` column.** New and imported sets count copies from a column called `copies` (the set has `"copies": "copies"`); existing sets keep using `amount`.

#### Fixed

- **Close warning names the project.** When you close with unsaved changes, the warning says which project they belong to.
- **No phantom unsaved changes.** After going back to the start screen and discarding the changes, closing the app no longer warns about unsaved changes.
- **Unsaved projects in the recent list.** A recent project with changes not yet saved shows an **Unsaved changes** label.

### Italiano

#### Nuovo

- **Proprietà in due schede.** Il pannello delle proprietà ha una scheda **Livello** con quello che hanno tutti i livelli (nome, allineamento, posizione e dimensioni, **Visibile** con **Condizione…** accanto, **Bloccato**, poi i pannelli **Trasforma e vincoli** ed **Effetti**) e una scheda per il tipo di livello (**Testo**, **Immagine**, **Forma**, **Griglia**, **Gruppo**…). Si apre prima la scheda del tipo; l'app ricorda l'ultima scheda usata per ogni tipo. La ricerca guarda in tutte e due le schede.
- **Pannelli raggruppati di nuovo.** Testo: **Allineamento**, **Paragrafo**, **Adattamento e margini**, **Carattere**, **Funzioni avanzate**. Immagine: **Inquadratura**, **Colori**, **Bordi e angoli**. Forma: **Angoli, lati e punti**. Griglia: **Caselle**, **Sfondo e bordo della griglia**, **Aspetto delle caselle**, **Contenuto delle caselle**, **Regole delle caselle**. Le essenziali scelte prima di questa versione tornano a quelle di base.
- **Allineamento del testo con nove tasti.** Una griglia sceglie insieme l'allineamento orizzontale e quello verticale; **Giustificato** è una spunta accanto. Il tasto **⋯** accanto alla dimensione apre la dimensione minima e massima.
- **Più livelli come un gruppo.** Con più livelli selezionati X, Y, larghezza e altezza sono quelle della selezione intera: cambiandole tutti i livelli si spostano o si ridimensionano in proporzione. La rotazione li gira intorno al centro della selezione, e **Rifletti** li specchia intorno allo stesso centro.
- **Contorni sfumati.** Il contorno di forme, linee e griglie (caselle e bordo) può essere una sfumatura lineare o radiale, come il riempimento.
- **Testo e colorazione sfumati.** Il colore di un testo, il contorno di testi e immagini e la colorazione delle immagini possono essere sfumati. I colori di una sfumatura si riordinano trascinandoli, e una sfumatura si può salvare come colore del progetto.
- **Campi colore.** Un clic sul campione del riempimento, del colore del testo o del contorno apre una finestrella con Colore e Sfumatura; tipo di linea (tre icone) e Tondo compaiono sotto il contorno solo quando c'è.
- **Ombre più forti.** Le ombre nuove partono più scure e più ampie, e l'ombra ha un'Intensità da 1 a 5 che la scurisce senza allargarla (`colore/sfocatura/x/y/intensità` in una colonna).
- **Dettagli del pannello.** Rifletti ha due tasti a icona, Il testo gira intorno tre icone, ⋯ accanto al font apre il pannello Carattere e la scheda Forma comincia dalla forma.
- **Colonna `copies`.** I set nuovi e quelli importati contano le copie da una colonna `copies` (nel set c'è `"copies": "copies"`); i set che esistono già continuano a usare `amount`.

#### Corretto

- **L'avviso di chiusura dice il nome del progetto.** Chiudendo con modifiche non salvate, l'avviso dice di quale progetto sono.
- **Niente modifiche non salvate fantasma.** Dopo essere tornati alla schermata iniziale e aver scartato le modifiche, chiudendo l'app non compare più l'avviso.
- **Progetti non salvati nei recenti.** Un progetto recente con modifiche non ancora salvate ha l'etichetta **Modifiche non salvate**.

## 1.21.1

### English

This version lets images and shapes follow the height of a text, prints the booklet PDF on the sheet you choose, and fixes font variables in styles, 9-slice frames in the app and the cover of recent projects. It includes the 1.21.1 betas.

#### New

- **Fit to text.** An image or a shape can follow the height of a text in the same group: a rules box grows when the rule is long and shrinks to one line, leaving more room for the artwork. In the **Fit to text** panel you choose the text, which edge stays still (**Upward**, **Downward**, **Both ways**), the space around the text and a minimum and maximum height. With a 9-slice frame the minimum keeps the corners whole.
- **Guides for the 9-slice frame.** **Guides…**, next to **Image edges**, opens the image with four red lines to drag around the corners, and two tests of the stretched frame.

#### Improved

- **Booklet PDF on the sheet you choose.** **Booklet PDF** asks for the sheet you print on (A5, A4, A3, Letter, Legal, Tabloid): two pages per side when the sheet holds one pair, four when it holds two, with crop marks for smaller pages and the steps to fold and trim after the export. `export-doc --booklet --sheet A4` does the same.
- **Blank pages in the middle of the booklet**, so the last page stays the back cover.
- **Fades and macOS Preview.** When a PDF exported on a Mac has fades, which Preview does not draw, Stella says to open it with a browser or Adobe Acrobat.
- **Open project… starts in Documents/Stella** when the folder exists.

#### Fixed

- **Font variables in styles.** A style with `font={font_titoli}` now takes the font of the variable, on screen, in exports and in `check`.
- **Paragraph attributes with a variable** such as `{font={titles} center}` apply to the paragraph in documents instead of showing as text.
- **9-slice frames drawn crooked in the app** (card grid, preview, play table); exports were already right.
- **Cover picture in recent projects** that stayed old after changing it.

### Italiano

Questa versione fa seguire a immagini e forme l'altezza di un testo, stampa il PDF a libretto sul foglio che scegli e corregge le variabili di font negli stili, le cornici a 9 sezioni nell'app e la copertina dei progetti recenti. Comprende le beta 1.21.1.

#### Nuovo

- **Adatta al testo.** Un'immagine o una forma può seguire l'altezza di un testo dello stesso gruppo: un riquadro delle regole si allunga quando la regola è lunga e si accorcia a una riga, lasciando più spazio all'illustrazione. Nel pannello **Adatta al testo** si sceglie il testo, quale lato resta fermo (**Verso l'alto**, **Verso il basso**, **Da entrambi i lati**), lo spazio intorno al testo e un'altezza minima e massima. Con una cornice a 9 sezioni la minima tiene interi gli angoli.
- **Guide per la cornice a 9 sezioni.** **Guide…**, accanto a **Bordi immagine**, apre l'immagine con quattro linee rosse da trascinare intorno agli angoli, e due prove della cornice allungata.

#### Migliorato

- **PDF a libretto sul foglio che scegli.** **PDF a libretto** chiede il foglio su cui stampi (A5, A4, A3, Letter, Legal, Tabloid): due pagine per facciata se il foglio tiene una coppia, quattro se ne tiene due, con i segni di taglio per le pagine più piccole e i passi per piegare e rifilare dopo l'esportazione. `export-doc --booklet --sheet A4` fa lo stesso.
- **Pagine bianche al centro del libretto**, così l'ultima pagina resta la quarta di copertina.
- **Dissolvenze e Anteprima del Mac.** Quando un PDF esportato su Mac ha delle dissolvenze, che Anteprima non disegna, Stella dice di aprirlo con un browser o con Adobe Acrobat.
- **Apri progetto… parte da Documenti/Stella** se la cartella esiste.

#### Corretto

- **Variabili di font negli stili.** Uno stile con `font={font_titoli}` ora prende il font della variabile, a schermo, nelle esportazioni e in `check`.
- **Attributi del paragrafo con una variabile** come `{font={titoli} center}` valgono per il paragrafo nei documenti invece di comparire come testo.
- **Cornici a 9 sezioni storte nell'app** (griglia delle carte, anteprima, tavolo); le esportazioni erano già giuste.
- **Immagine di copertina nei progetti recenti** che restava quella vecchia dopo averla cambiata.

## 1.21.1-beta.3

### English

#### New

- **Fit to text.** An image or a shape can follow the height of a text in the same group: a rules box grows when the rule is long and shrinks to one line, leaving more room for the artwork. In the new **Fit to text** panel you choose the text, which edge stays still (**Upward**, **Downward**, **Both ways**), the space around the text and a minimum and maximum height. With a 9-slice frame the minimum keeps the corners whole; past the maximum the text shrinks as before, if it is set to.
- **Guides for the 9-slice frame.** **Guides…**, next to **Image edges**, opens the image with four red lines to drag around the corners, and two tests of the stretched frame.

#### Fixed

- **9-slice frames drawn crooked in the app.** In the card grid, in the preview and on the play table the pieces of a 9-slice frame took the shadow or the size meant for the whole card, and the frame came out broken. Exports were right; now the app is too.

### Italiano

#### Nuovo

- **Adatta al testo.** Un'immagine o una forma può seguire l'altezza di un testo dello stesso gruppo: un riquadro delle regole si allunga quando la regola è lunga e si accorcia a una riga, lasciando più spazio all'illustrazione. Nel nuovo pannello **Adatta al testo** si sceglie il testo, quale lato resta fermo (**Verso l'alto**, **Verso il basso**, **Da entrambi i lati**), lo spazio intorno al testo e un'altezza minima e massima. Con una cornice a 9 sezioni la minima tiene interi gli angoli; oltre la massima il testo si riduce come prima, se è impostato così.
- **Guide per la cornice a 9 sezioni.** **Guide…**, accanto a **Bordi immagine**, apre l'immagine con quattro linee rosse da trascinare intorno agli angoli, e due prove della cornice allungata.

#### Corretto

- **Cornici a 9 sezioni storte nell'app.** Nella griglia delle carte, nell'anteprima e al tavolo i pezzi di una cornice a 9 sezioni prendevano l'ombra o la misura pensate per la carta intera, e la cornice si vedeva rotta. Le esportazioni erano giuste; ora anche l'app.

## 1.21.1-beta.2

### English

#### Improved

- **Open project… starts in Documents/Stella.** When the folder exists, **Open project…** opens there instead of the last folder the system remembers.

#### Fixed

- **Font variables in styles.** A style with `font={font_titoli}` looked for the font "{font titoli}": the underscore that stands for a space in `font=Open_Sans` was changed also inside the name of a variable. Now only the font names written in full change, so styles take the font of the variable, on screen, in exports and in `check`.
- **Paragraph attributes with a variable.** A paragraph that starts with `{font={titles} center}` showed the attributes as text in documents; now they apply to the paragraph.
- **Cover picture in recent projects.** After changing the cover in **Project info…**, the start page could keep the old picture, also after reopening Stella, when Stella was closed right after saving. Now Stella waits for the picture before quitting and redraws an outdated one when the project opens.

### Italiano

#### Migliorato

- **Apri progetto… parte da Documenti/Stella.** Se la cartella esiste, **Apri progetto…** si apre lì invece che nell'ultima cartella ricordata dal sistema.

#### Corretto

- **Variabili di font negli stili.** Uno stile con `font={font_titoli}` cercava il font «{font titoli}»: il trattino basso che in `font=Open_Sans` sta per lo spazio veniva cambiato anche dentro il nome di una variabile. Ora cambiano solo i nomi di font scritti per esteso, e gli stili prendono il font della variabile a schermo, nelle esportazioni e in `check`.
- **Attributi del paragrafo con una variabile.** Un paragrafo che inizia con `{font={titoli} center}` nei documenti mostrava gli attributi come testo; ora valgono per il paragrafo.
- **Immagine di copertina nei progetti recenti.** Dopo aver cambiato la copertina in **Informazioni progetto…**, la schermata iniziale poteva tenere l'immagine vecchia, anche riaprendo Stella, se Stella veniva chiuso subito dopo il salvataggio. Ora Stella aspetta l'immagine prima di chiudersi e ridisegna quella non aggiornata quando il progetto si apre.

## 1.21.1-beta.1

### English

#### Improved

- **Booklet PDF on the sheet you choose.** **Booklet PDF** now first asks for the sheet you print on (A5, A4, A3, Letter, Legal, Tabloid; Stella remembers the last one). Two pages per side when the sheet holds one pair (A5 on A4), four when it holds two pairs one above the other (A6 on A4, A5 on A3), with the top ones upside down: fold the top half back, fold in half and cut the top fold, or cut each sheet in half first. Smaller pages sit in the middle with crop marks; if the pages do not fit, the export stops and names the smallest sheet that works. After the export the window lists the steps: which edge to flip on, how to fold, what to trim. `export-doc --booklet --sheet A4` does the same.
- **Blank pages in the middle of the booklet.** The blank pages needed to fill the sheets now go in the middle instead of at the end: the last page stays the back cover, folded sheets that are all blank slide out, and a single blank leaf can be cut off near the fold. 10 pages give a booklet of 5 leaves and 10 pages.
- **Fades and macOS Preview.** Preview on the Mac does not draw fades (it leaves them out or draws them in the wrong place), also in standard PDFs. When a PDF exported on a Mac, of components or of a document, has fades, Stella says to open it with a browser or Adobe Acrobat and print from there.

### Italiano

#### Migliorato

- **PDF a libretto sul foglio che scegli.** **PDF a libretto** ora chiede prima il foglio su cui stampi (A5, A4, A3, Letter, Legal, Tabloid; Stella ricorda l'ultimo). Due pagine per facciata se il foglio tiene una coppia (A5 su A4), quattro se ne tiene due una sopra l'altra (A6 su A4, A5 su A3), con quelle in alto capovolte: pieghi indietro la metà di sopra, pieghi a metà e tagli la piega in testa, oppure tagli prima ogni foglio a metà. Le pagine più piccole stanno al centro con i segni di taglio; se le pagine non ci stanno, l'esportazione si ferma e dice il foglio più piccolo che va bene. Dopo l'esportazione la finestra elenca i passi: su quale lato girare il foglio, come piegare, cosa rifilare. `export-doc --booklet --sheet A4` fa lo stesso.
- **Pagine bianche al centro del libretto.** Le pagine bianche che servono per riempire i fogli ora vanno al centro invece che in fondo: l'ultima pagina resta la quarta di copertina, i fogli piegati tutti bianchi si sfilano e una carta bianca singola si ritaglia vicino alla piega. Con 10 pagine il libretto ha 5 carte e 10 facciate.
- **Dissolvenze e Anteprima del Mac.** Anteprima del Mac non disegna le dissolvenze (le salta o le mette nel posto sbagliato), anche nei PDF standard. Quando un PDF esportato su Mac, di componenti o di un documento, ha delle dissolvenze, Stella dice di aprirlo con un browser o con Adobe Acrobat e di stampare da lì.

## 1.21.0

### English

This version brings advanced documents, whose pages are drawn with the template editor, with text that continues from page to page, text around pictures, an index and page references; a layer that shows another component of the project; the booklet PDF; a guided setup for new game tables, with grids on boards, phases with laps and resizable pieces; easier writing on the table; flipping for every layer; ⌘N / Ctrl+N to add a component; and a more reliable StellaSync. It includes the 1.21.0 betas.

#### New

- **Advanced documents.** In **Documents**, **New advanced document** makes a document whose pages are drawn with the template editor: one row of the sheet per page, a page template in A4, A5, Letter, A4 landscape or any size, with ready variants (cover, text and picture, picture, back). Pages can show the real components of the project. **Export document…** makes a PDF with one page per row, PNG images or an HTML page; `stella export-doc` does the same, `stella new-doc` creates a simple document with the sections of a rulebook or, with `--advanced`, an advanced one. Advanced documents stay out of the component export, Tabletop Simulator and the game table. The current documents are now called simple documents.
- **Advanced text features.** A text layer can take the blocks of a simple document with the **Advanced text features** switch: paragraphs, headings and lists, and also boxes, tables, images, components, card anatomies and table setups, one below the other inside its box. The ✎ button opens the document editor for that text, with a red line where the box ends.
- **Text that continues on the next pages.** **Continue on the next pages** carries what does not fit in the box on to the pages that follow with an empty cell: write the whole text on the first page. **Add the pages** adds the missing ones; pages with a different variant take whole paragraphs, and a page without continuing text, such as a full-page picture, is skipped. It also works with the translated columns (`text@en`).
- **Text around a layer.** **Text goes around**, in the properties of an image, shape or other layer, makes the advanced text below it leave room around its box or its shape (the non-transparent part of an image, an ellipse, a polygon or a star, also rotated), with a margin.
- **Index and page references.** **+ Add › Index of the pages** lists page titles and headings with their page numbers, and `{page:Title}` becomes the page number of that title; **Page reference ▾** inserts one from a list. Both update when pages move, and use translated titles in other languages; the exported file then has the language code in its name (`Rules-en.pdf`).
- **A component inside another component.** An image layer can show a component of the project (a card, a token, a board) instead of a picture, with the **Component** tool in the editor bar or the cards button next to the image name. It is the real component with the data of its row, and the reference can come from a column. Useful for reference cards, player boards that show cards and rules pages.
- **Booklet PDF.** A button next to **Standard PDF** in **Export document…**, also with `export-doc --booklet`: two pages per sheet twice as wide as the page (A5 on landscape A4, A4 on A3), in booklet order, to print double-sided flipping on the short edge, fold in half and nest. The blank pages needed to reach a multiple of four go at the end.
- **Guided setup for a new table.** An empty game table offers **Guided setup**: choose the components from their thumbnails, answer a few questions on each one (common or player areas, a copy for each player, cards dealt or split by a data field, hand, grids on the table or on a board, leftovers, discards, an empty deck), add pawns, cubes and counters, then the rules (turns, who starts, rounds, phases and steps, what happens by itself, the score sheet). Stella writes the table and opens it in **Prepare the table**.
- **Grids on a board** (`grid … on=@board`): the grid moves with the board, which stays locked; **Use the grid drawn on it** takes rows, columns and sizes from the board's template.
- **Phases with laps and their own order** (`laps=3`, `order=reverse`), shown in the turn bar and set in **Turns**. **Shuffle** can rebuild an empty deck (`reshuffle=@discards`); `on enter @common`, `on enter @area` and `phase "<phase>"` start automations on areas and in one phase.
- **Resize pawns, dice and counters** on the table with the handle in their corner, or with **Size (%)** in **Prepare the table** (`scale=150%`).
- **Flip any layer.** **Flip horizontally** and **Flip vertically** are in **Position and size** for every layer: shapes, texts, grids and whole groups are mirrored around the centre of their box (`layer.flipH`, `layer.flipV`).
- **Exact position of a point.** While editing the points of a shape, the selected point shows **X** and **Y** in mm.
- **Code while writing** (⚙, off by default): Markdown such as `**text**`, `- ` or `# ` becomes formatting as you write, in documents and in the writing panel of cards and layers; `{` opens the list of fields, variables and images.
- **Space** block in documents, headings down to level 6, and **Outlines** in the canvas bar to see the box of every layer.

#### Improved

- **Writing on the game table is easier to read.** A double-click on a writable cell or a text marker opens the writing inside it, dark on light, at its final size, or in a larger box just below when the cell is too small at the current zoom. Text markers wrap while you write and hold up to 1000 characters.
- **⌘N / Ctrl+N adds a component** after the selected one in a set (⌥N / Alt+N in the web version).
- **Components only in Prepare the table**: the **Components** panel moved there from the **Game** menu; **Panel** and **Preferences** work there too.
- **Public link of an online table.** Stella waits until Cloudflare has really turned the link on, asks for another one if it takes too long and warns if the tunnel closes; guests load the app compressed and cached.
- **StellaSync.** By default only the project files and Stella's own folders are synced and backed up (**Also the other folders in the project** sends the rest). `stella sync` shows its progress, `--no-backup` skips the daily backup, backups on Drive are faster, interrupted backups are recognised, requests to Google without an answer are retried, and old locks no longer block.
- In the anatomy window, **←**, **Auto** and **→** put each label on a side; the toolbar above the cards and the headings of the area homes stay at the top while scrolling.
- The French card ready template has a 10 of spades, to see a two-digit index.

#### Fixes

- Saving no longer fails with "Invalid time value" when a set is added to an .xlsx file whose dates, written by another program, could not be read.
- In advanced documents exported as PDF or HTML, the labels of anatomies and table setups use the text font instead of Times; the last letter of an italic line at the right edge is no longer cut; `<!-- clear -->` also moves the following text down; one click on a page's text selects it; `export-doc` stops with an error instead of writing an empty file.
- The writing field on the table is no longer a black box with a thick blue border, and written text shrinks instead of breaking a word in two.

### Italiano

Questa versione porta i documenti avanzati, con le pagine disegnate nell'editor dei template, il testo che continua di pagina in pagina, il testo intorno alle immagini, l'indice e i rimandi; un livello che mostra un altro componente del progetto; il PDF a libretto; il percorso guidato per i tavoli di gioco nuovi, con griglie sui tabelloni, fasi con più giri e pezzi ridimensionabili; una scrittura più comoda sul tavolo; il ribaltamento per tutti i livelli; ⌘N / Ctrl+N per aggiungere un componente; e uno StellaSync più affidabile. Comprende le beta della 1.21.0.

#### Novità

- **Documenti avanzati.** In **Documenti**, **Nuovo documento avanzato** crea un documento con le pagine disegnate nell'editor dei template: una riga del foglio per pagina, un template di pagina in A4, A5, Letter, A4 orizzontale o a misura, con varianti pronte (copertina, testo e immagine, illustrazione, retro). Le pagine possono mostrare i componenti veri del progetto. **Esporta documento…** fa un PDF con una pagina per riga, immagini PNG o una pagina HTML; `stella export-doc` fa lo stesso, `stella new-doc` crea un documento semplice con le sezioni di un regolamento o, con `--advanced`, uno avanzato. I documenti avanzati restano fuori dall'esportazione dei componenti, da Tabletop Simulator e dal tavolo di gioco. I documenti di prima ora si chiamano documenti semplici.
- **Funzioni avanzate del testo.** Un livello testo può accogliere i blocchi del documento semplice con l'interruttore **Funzioni avanzate del testo**: paragrafi, titoli ed elenchi, e anche riquadri, tabelle, immagini, componenti, anatomie e schemi del tavolo, uno sotto l'altro nel suo riquadro. Il pulsante ✎ apre l'editor dei documenti per quel testo, con una riga rossa dove finisce il riquadro.
- **Testo che continua nelle pagine dopo.** **Continua nelle pagine dopo** porta quello che non entra nel riquadro alle pagine che seguono con la cella vuota: il testo intero si scrive nella prima pagina. **Aggiungi le pagine** aggiunge quelle che mancano; le pagine con un'altra variante ricevono paragrafi interi, e una pagina senza testo che continua, come un'illustrazione a tutta pagina, si salta. Funziona anche con le colonne tradotte (`text@en`).
- **Testo intorno a un livello.** **Il testo gira intorno**, nelle proprietà di un'immagine, una forma o un altro livello, fa sì che il testo avanzato sotto gli lasci spazio intorno al riquadro o alla forma (la parte non trasparente di un'immagine, un'ellisse, un poligono o una stella, anche ruotati), con un margine.
- **Indice e rimandi.** **+ Aggiungi › Indice delle pagine** elenca i titoli delle pagine e del loro testo con il numero di pagina, e `{page:Titolo}` diventa il numero della pagina di quel titolo; **Rimando ▾** ne inserisce uno da un elenco. Si aggiornano quando le pagine si spostano e nelle altre lingue usano i titoli tradotti; il file esportato ha allora il codice della lingua nel nome (`Regolamento-en.pdf`).
- **Un componente dentro un altro componente.** Un livello immagine può mostrare un componente del progetto (una carta, un segnalino, una plancia) invece di un'immagine, con lo strumento **Componente** nella barra dell'editor o con il pulsante con le carte accanto al nome dell'immagine. È il componente vero con i dati della sua riga, e il riferimento può venire da una colonna. Utile per carte riassuntive, plance che mostrano carte e pagine di regolamento.
- **PDF a libretto.** Un pulsante accanto a **PDF standard** in **Esporta documento…**, anche con `export-doc --booklet`: due pagine per foglio largo il doppio della pagina (A5 su A4 orizzontale, A4 su A3), nell'ordine del libretto, da stampare fronte-retro con rilegatura sul lato corto, piegare a metà e infilare. Le pagine bianche che servono per arrivare a un multiplo di quattro vanno in fondo.
- **Percorso guidato per un tavolo nuovo.** Un tavolo di gioco vuoto propone **Percorso guidato**: scegli i componenti dalle miniature, rispondi a qualche domanda su ognuno (aree comuni o dei giocatori, una copia a testa, carte distribuite o divise da un campo dei dati, mano, griglie sul tavolo o su un tabellone, carte avanzate, scarti, mazzo finito), aggiungi pedine, cubetti e contatori, poi le regole (turni, chi inizia, round, fasi e passi, cosa succede da solo, il foglio dei punti). Stella scrive il tavolo e lo apre in **Prepara il tavolo**.
- **Griglie su un tabellone** (`grid … on=@tabellone`): la griglia si sposta con il tabellone, che resta bloccato; **Usa la griglia disegnata sopra** prende righe, colonne e misure dal template del tabellone.
- **Fasi con più giri e un ordine proprio** (`laps=3`, `order=reverse`), mostrate nella barra del turno e impostate in **Turni**. **Mescola** può rifare un mazzo finito (`reshuffle=@scarti`); `on enter @common`, `on enter @area` e `phase "<fase>"` fanno partire le automazioni sulle aree e in una fase.
- **Pedine, dadi e contatori ridimensionabili** sul tavolo con la maniglia nell'angolo, o con **Misura (%)** in **Prepara il tavolo** (`scale=150%`).
- **Specchiare qualsiasi livello.** **Rifletti in orizzontale** e **Rifletti in verticale** stanno in **Posizione e dimensioni** per tutti i livelli: forme, testi, griglie e gruppi interi si specchiano attorno al centro del loro riquadro (`livello.flipH`, `livello.flipV`).
- **Posizione esatta di un punto.** Mentre modifichi i punti di una forma, il punto scelto mostra **X** e **Y** in mm.
- **Codice mentre scrivi** (⚙, spento di base): il Markdown come `**testo**`, `- ` o `# ` diventa formattazione mentre scrivi, nei documenti e nel pannello di scrittura di carte e livelli; `{` apre l'elenco di campi, variabili e immagini.
- Blocco **Spazio** nei documenti, titoli fino al livello 6, e **Contorni** nella barra della tela per vedere il riquadro di ogni livello.

#### Migliorato

- **Scrivere sul tavolo di gioco è più leggibile.** Il doppio clic su una casella scrivibile o su una scheda testo apre la scrittura lì dentro, scura su chiaro, della misura finale, o in un riquadro più grande subito sotto quando la casella è troppo piccola a quell'ingrandimento. Le schede testo vanno a capo mentre scrivi e tengono fino a 1000 caratteri.
- **⌘N / Ctrl+N aggiunge un componente** dopo quello selezionato in un set (⌥N / Alt+N nella versione web).
- **Componenti solo in Prepara il tavolo**: il pannello **Componenti** passa lì dal menu **Partita**; anche **Pannello** e **Preferenze** funzionano lì.
- **Link pubblico del tavolo in rete.** Stella aspetta che Cloudflare abbia davvero attivato il link, ne chiede un altro se tarda e avvisa se il tunnel si chiude; gli ospiti caricano l'app compressa e in cache.
- **StellaSync.** Di base si sincronizzano e si salvano solo i file del progetto e le cartelle di Stella (**Anche le altre cartelle del progetto** manda il resto). `stella sync` mostra l'avanzamento, `--no-backup` salta la copia del giorno, le copie su Drive sono più veloci, quelle interrotte vengono riconosciute, le richieste a Google senza risposta si ripetono e i blocchi vecchi non fermano più.
- Nella finestra dell'anatomia **←**, **Auto** e **→** mettono ogni etichetta da un lato; la barra sopra le carte e le intestazioni delle case delle aree restano in alto mentre scorri.
- Il template pronto carta francese ha un 10 di picche, per vedere un indice a due cifre.

#### Correzioni

- Il salvataggio non si ferma più con «Invalid time value» quando si aggiunge un set a un file .xlsx con date, scritte da un altro programma, che non si riuscivano a leggere.
- Nei documenti avanzati esportati in PDF o HTML le scritte di anatomie e schemi del tavolo usano il font del testo invece del Times; l'ultima lettera di una riga in corsivo sul bordo destro non viene più tagliata; `<!-- clear -->` fa scendere anche il testo che segue; un clic sul testo di una pagina la seleziona; `export-doc` si ferma con un errore invece di scrivere un file vuoto.
- Il campo in cui si scrive sul tavolo non è più un riquadro nero con un bordo blu spesso, e il testo scritto si stringe invece di spezzare una parola in due.

## 1.21.0-beta.9

### English

#### New

- **Flip any layer.** **Flip horizontally** and **Flip vertically** are now in **Position and size** for every layer, not only images: shapes, texts (which read backwards), grids and whole groups are mirrored around the centre of their box. The box, the shadow and the fade stay where they are. Images keep mirroring the picture inside their frame, as before; the two options moved from **Fit and crop** to **Position and size**. As a column they are `layer.flipH` and `layer.flipV`.
- **Exact position of a point.** While editing the points of a shape, the selected point shows **X** and **Y** in mm, measured like the layer's X and Y: type a number to put it exactly there.

### Italiano

#### Novità

- **Specchiare qualsiasi livello.** **Rifletti in orizzontale** e **Rifletti in verticale** ora stanno in **Posizione e dimensioni** per tutti i livelli, non solo per le immagini: forme, testi (che si leggono al contrario), griglie e gruppi interi si specchiano attorno al centro del loro riquadro. Riquadro, ombra e dissolvenza restano dove sono. Le immagini specchiano ancora l'immagine dentro il riquadro, come prima; le due voci sono passate da **Adattamento e ritaglio** a **Posizione e dimensioni**. Come colonna sono `livello.flipH` e `livello.flipV`.
- **Posizione esatta di un punto.** Mentre modifichi i punti di una forma, il punto scelto mostra **X** e **Y** in mm, misurati come X e Y del livello: scrivi un numero per metterlo esattamente lì.

## 1.21.0-beta.8

### English

#### Improvements

- **Writing on the game table is easier to read.** A double-click on a writable cell of a card or on a text marker now opens the writing right inside it, dark text on a light background, at the size it will have once written. When the cell is too small to read at the current zoom, you write in a larger box just below it, so the cell stays visible. Text markers wrap the text at their width while you write, **Enter** starts a new line and ⌘/Ctrl+Enter, Esc or a click outside confirm; in cells **Enter** still confirms (Shift+Enter for a new line). A text marker now holds up to 1000 characters.

#### Fixes

- The writing field on the table no longer shows as a black box with a thick blue rounded border that hid the text.
- Written text shrinks instead of breaking a word in two (a name like "Mostarda" in a small cell stays on one line).

### Italiano

#### Miglioramenti

- **Scrivere sul tavolo di gioco è più leggibile.** Il doppio clic su una casella scrivibile di una carta o su una scheda testo apre la scrittura lì dentro, testo scuro su fondo chiaro, della misura che avrà una volta scritto. Quando a quell'ingrandimento la casella è troppo piccola per leggere, si scrive in un riquadro più grande subito sotto, e la casella resta visibile. Nelle schede testo il testo va a capo alla loro larghezza mentre scrivi, **Invio** va a capo e ⌘/Ctrl+Invio, Esc o un clic fuori confermano; nelle caselle **Invio** conferma ancora (Maiusc+Invio per andare a capo). Una scheda testo ora tiene fino a 1000 caratteri.

#### Correzioni

- Il campo in cui si scrive sul tavolo non è più un riquadro nero con un bordo blu spesso e arrotondato che copriva il testo.
- Il testo scritto si stringe invece di spezzare una parola in due (un nome come «Mostarda» in una casella piccola resta su una riga).

## 1.21.0-beta.7

### English

#### Improvements

- **⌘N / Ctrl+N adds a component.** In a set, ⌘N / Ctrl+N adds a new component right after the selected one, like **+ Card**, in both the grid and the table, when you are not typing in a field. In the web version the browser keeps ⌘N and Ctrl+N for a new window, so there the key is ⌥N / Alt+N. The **+ Card** tooltip and the Keys tab of Help show it.

### Italiano

#### Miglioramenti

- **⌘N / Ctrl+N aggiunge un componente.** In un set ⌘N / Ctrl+N aggiunge un componente nuovo subito dopo quello selezionato, come **+ Carta**, nella griglia e nella tabella, quando non stai scrivendo in un campo. Nella versione web il browser tiene ⌘N e Ctrl+N per una finestra nuova, quindi lì il tasto è ⌥N / Alt+N. Lo dicono il suggerimento di **+ Carta** e la scheda Tasti dell'Aiuto.

## 1.21.0-beta.6

### English

#### New

- **Code while writing.** The ⚙ setting that was **Markdown while writing** is now **Code while writing**, and it also works in the writing panel of cards and layers, not only in documents. When it is on, `**text**`, `*text*`, `_text_` and `- `, `1. `, `# `, `> ` at the start of a line become formatting as you write; typing `{` opens the list of fields, variables and images, and `{name}` typed in full becomes a token if the name exists (unknown names stay text). Off (the default), you only write text and use the buttons.

#### Improvements

- **French card ready template.** The sample set has a 10 of spades next to the ace of spades, so a two-digit rank shows how the corner index looks with the font you choose.

### Italiano

#### Novità

- **Codice mentre scrivi.** L'impostazione di ⚙ che era **Markdown mentre scrivi** ora è **Codice mentre scrivi**, e vale anche nel pannello di scrittura delle carte e dei livelli, non solo nei documenti. Accesa, `**testo**`, `*testo*`, `_testo_` e `- `, `1. `, `# `, `> ` all'inizio di una riga diventano formattazione mentre scrivi; scrivendo `{` si apre l'elenco di campi, variabili e immagini, e `{nome}` scritto per intero diventa un gettone se il nome esiste (i nomi sconosciuti restano testo). Spenta (di base), scrivi solo testo e usi i pulsanti.

#### Miglioramenti

- **Template pronto carta francese.** Il set d'esempio ha un 10 di picche accanto all'asso di picche, così un valore a due cifre mostra come sta l'indice nell'angolo con il font che scegli.

## 1.21.0-beta.5

### English

#### Fixes

- **Fonts of figures in PDF.** In advanced documents exported as PDF or HTML, the labels of anatomy and table setup figures (captions, labels, zone titles) use the font of the text instead of Times.

### Italiano

#### Correzioni

- **Font delle figure nel PDF.** Nei documenti avanzati esportati in PDF o HTML le scritte delle anatomie e degli schemi del tavolo (didascalie, etichette, titoli delle zone) usano il font del testo invece del Times.

## 1.21.0-beta.4

### English

#### New

- **What StellaSync syncs.** By default only the files at the top of the project and the folders Stella uses (`data`, `templates`, `assets`, `docs`, `notes`, `tables`, `games`, `playtest`, `deleted`, `shared`, `tts`) are synced and copied into the backups on Drive. Other folders, such as copies made by hand or working material, stay on the computer. **⚙ › StellaSync… › Also the other folders in the project** sends them too, for that computer, with longer syncs and backups.
- **`stella sync` shows its progress** on stderr, and `--no-backup` leaves the daily backup on Drive to the next sync.

#### Fixes

- **`stella sync` no longer looks stuck.** The daily backup on Drive is faster (folders created together, several files copied at a time). A backup that was interrupted is recognised: it is not offered for restore, does not push out the good ones and is removed at the next backup.
- **Requests to Google with no answer** are stopped after one minute (ten when sending a file) and tried again, instead of waiting forever.
- **Sync lock and app state left behind.** `.stella-sync.lock` is removed when `stella sync` is stopped, and a lock or an app state that has not been renewed for some minutes no longer counts, even if its process number now belongs to another program (after a restart). `sync --status` no longer says the app is open when it is not.

### Italiano

#### Novità

- **Cosa sincronizza StellaSync.** Di base si sincronizzano e si copiano nelle copie di sicurezza su Drive solo i file alla radice del progetto e le cartelle che Stella usa (`data`, `templates`, `assets`, `docs`, `notes`, `tables`, `games`, `playtest`, `deleted`, `shared`, `tts`). Le altre cartelle, come copie fatte a mano o materiale di lavoro, restano sul computer. **⚙ › StellaSync… › Anche le altre cartelle del progetto** manda anche quelle, per quel computer, con sincronizzazioni e copie più lunghe.
- **`stella sync` mostra l'avanzamento** su stderr, e `--no-backup` lascia la copia di sicurezza del giorno alla sincronizzazione successiva.

#### Correzioni

- **`stella sync` non sembra più bloccato.** La copia di sicurezza del giorno su Drive è più veloce (cartelle create insieme, più file copiati alla volta). Una copia interrotta viene riconosciuta: non si propone per il ripristino, non fa togliere quelle buone e si toglie alla copia successiva.
- **Le richieste a Google senza risposta** si interrompono dopo un minuto (dieci per l'invio di un file) e si ripetono, invece di aspettare per sempre.
- **Blocco della sincronizzazione e stato dell'app rimasti.** `.stella-sync.lock` si toglie quando `stella sync` viene fermato, e un blocco o uno stato dell'app non rinnovati da qualche minuto non contano più, anche se il loro numero di processo ora è di un altro programma (dopo un riavvio). `sync --status` non dice più che l'app è aperta quando non lo è.

## 1.21.0-beta.3

### English

#### Fixes

- **Advanced documents in another language.** Text that continues on the next pages is also drawn from the translated column (`text@en`), with the same pages as the main language. `export-doc` of an advanced document stops with an error if no page is drawn, instead of writing an empty file.

### Italiano

#### Correzioni

- **Documenti avanzati in un'altra lingua.** Anche il testo che continua nelle pagine dopo si disegna dalla colonna tradotta (`text@en`), con le stesse pagine della lingua principale. `export-doc` di un documento avanzato si ferma con un errore se non disegna nessuna pagina, invece di scrivere un file vuoto.

## 1.21.0-beta.2

### English

#### New

- **Guided setup for a new table.** An empty game table now offers **Guided setup**: you pick which components are in the game from their thumbnails, then answer a few questions on each one (common area or each player's area, a whole copy for each player, the cards with the player's number in a data field or the deck dealt out evenly, cards in hand at the start, cards laid out in a grid on the table or on a board, what happens to the cards left over, a discard pile, what happens when the deck runs out), add generic pieces such as pawns and cubes, and Stella writes the table with everything laid out. When a grid goes on a board, it explains how the grid is placed and how to adjust it. Then it asks about the rules: turns, who starts, how many rounds, phases and steps, what happens by itself in each step (draw cards, refill the grid, wait until a card is played) and the rows of the score sheet. The table then opens in **Prepare the table** to adjust it.
- **Grids on a board.** A grid can sit on a card or deck with a name, such as a board or a player mat (`grid … on=@board`): it moves with it, and the component stays locked. In **Prepare the table**, a grid has **On a component** and **Use the grid drawn on it**, which takes rows, columns and sizes from the grid in the board's template.
- **Shuffle can rebuild an empty deck.** The **Shuffle** action of an automation has **when empty reshuffle**, like **Refill** and **Deal**: when the deck has run out it makes a new one with the cards of that zone (`on deck.empty @deck` + `shuffle @deck reshuffle=@discards`).
- **Phases with laps and their own order.** A phase can go around the players several times (`phase "Place" laps=3`) and have its own order, such as from the last player to the first (`order=reverse`): games where everyone places pawns for three laps and then takes them back the other way round now work. The turn bar shows the lap. In **Prepare the table** the **Turns** section has **Laps** and **Order** for each phase.
- **More in the guided setup.** Counters for each player or for the table, and new things that happen by themselves: cards dealt to every player at the start of a phase, dice rolled, the cards of a grid turned face up, the turn that ends when you put a piece in the common area or in your own, the game that ends when a counter reaches a value.
- **Automations on areas and phases.** `on enter @common` and `on enter @area` start when a piece enters the common areas or the player's areas; `phase "<phase>"` limits `on enter`, `on leave` and `on flip` to a phase, and `on turn.start "<phase>"` to the turns of that phase.
- **Resize pawns, dice and counters.** On the table a chosen pawn, cube, token, counter or die has a handle in its corner that makes it bigger or smaller, keeping its shape; in **Prepare the table** they have **Size (%)** (`scale=150%`). Cards and the components of the project keep their size.
- **Booklet PDF.** A button next to **Standard PDF** in **Export document…** (simple and advanced documents), also with `export-doc --booklet`: two pages per sheet twice as wide as the page (A5 on landscape A4, A4 on A3), in booklet order, to print double-sided flipping on the short edge, fold in half and nest. The blank pages needed to reach a multiple of four go at the end.

#### Improved

- **Components only in Prepare the table.** The **Components** panel, with the sets of the project and the generic pieces, has moved from the **Game** menu to the bar of **Prepare the table**: a component dragged from it onto an area becomes an element of that area, and in a player's area pawns, cubes and counters take the player's color. On an empty table it opens by itself.
- **Panel** and **Preferences** now work in **Prepare the table** too: **Panel** closes the right panel to leave more room for the table.
- **Public link of an online table.** Stella waits until Cloudflare has really turned the link on before showing it, asks for another one if it takes too long, keeps waiting up to 30 minutes with a **Stop waiting** button, and warns you if the tunnel closes. Guests load the app files compressed and cached, which helps on slow links.

#### Fixes

- **Italic at the right edge.** In advanced text, the last letter of an italic line that reaches the right side of the box is no longer cut.
- **`<!-- clear -->` before a block at the side** now moves the following text down too, not only the block.
- **Advanced documents in another language.** The index and `{page:…}` references use the translated titles and headings (`title@en`, `text@en`), and the exported file has the language code in its name (`Rules-en.pdf`), so it no longer overwrites the main language one. `export-doc --lang` of an advanced document no longer writes empty files.

### Italiano

#### Novità

- **Percorso guidato per un tavolo nuovo.** Un tavolo di gioco vuoto ora propone **Percorso guidato**: scegli dalle miniature quali componenti sono in gioco, poi rispondi a qualche domanda su ognuno (area comune o di ogni giocatore, una copia intera a testa, le carte con il numero del giocatore indicato in un campo dei dati o il mazzo diviso in parti uguali, carte in mano all'inizio, carte in una griglia sul tavolo o su un tabellone, che cosa succede alle carte che avanzano, una pila degli scarti, che cosa succede quando il mazzo finisce), aggiungi pezzi generici come pedine e cubetti, e Stella scrive il tavolo con tutto già disposto. Quando una griglia va su un tabellone, spiega come viene posata e come sistemarla. Poi chiede le regole: turni, chi inizia, quanti round, fasi e passi, che cosa succede da solo in ogni passo (pescare carte, riempire la griglia, aspettare che si giochi una carta) e le righe del foglio dei punteggi. Poi il tavolo si apre in **Prepara il tavolo** per ritoccarlo.
- **Griglie su un tabellone.** Una griglia può stare sopra una carta o un mazzo con un nome, come un tabellone o una plancia (`grid … on=@tabellone`): si sposta con lui, e il componente resta bloccato. In **Prepara il tavolo** una griglia ha **Sopra un componente** e **Usa la griglia disegnata sopra**, che prende righe, colonne e misure dalla griglia del template del tabellone.
- **Mescola può rifare un mazzo finito.** L'azione **Mescola** di un'automazione ha **se finisce rimescola**, come **Riempi** e **Dai carte**: quando il mazzo è finito ne fa uno nuovo con le carte di quella zona (`on deck.empty @mazzo` + `shuffle @mazzo reshuffle=@scarti`).
- **Fasi con più giri e un ordine proprio.** Una fase può fare più giri dei giocatori (`phase "Piazza" laps=3`) e avere un ordine suo, come dall'ultimo giocatore al primo (`order=reverse`): ora funzionano i giochi in cui ognuno piazza pedine per tre giri e poi le riprende al contrario. La barra del turno mostra il giro. In **Prepara il tavolo** la sezione **Turni** ha **Giri** e **Ordine** per ogni fase.
- **Più cose nel percorso guidato.** I contatori, per ogni giocatore o per il tavolo, e nuove cose che succedono da sole: carte date a ogni giocatore all'inizio di una fase, dadi tirati, le carte di una griglia che si scoprono, il turno che finisce quando metti un pezzo nell'area comune o nella tua, la partita che finisce quando un contatore arriva a un valore.
- **Automazioni sulle aree e sulle fasi.** `on enter @common` e `on enter @area` partono quando un pezzo entra nelle aree comuni o in quelle del giocatore; `phase "<fase>"` limita `on enter`, `on leave` e `on flip` a una fase, e `on turn.start "<fase>"` ai turni di quella fase.
- **Pedine, dadi e contatori ridimensionabili.** Sul tavolo una pedina, un cubetto, un segnalino, un contatore o un dado scelto ha nell'angolo una maniglia che lo ingrandisce o lo rimpicciolisce, tenendo la forma; in **Prepara il tavolo** hanno **Misura (%)** (`scale=150%`). Le carte e i componenti del progetto restano della loro misura.
- **PDF a libretto.** Un pulsante accanto a **PDF standard** in **Esporta documento…** (documenti semplici e avanzati), anche con `export-doc --booklet`: due pagine per foglio largo il doppio della pagina (A5 su A4 orizzontale, A4 su A3), nell'ordine del libretto, da stampare fronte-retro con rilegatura sul lato corto, piegare a metà e infilare. Le pagine bianche che servono per arrivare a un multiplo di quattro vanno in fondo.

#### Migliorato

- **Componenti solo in Prepara il tavolo.** Il pannello **Componenti**, con i set del progetto e i pezzi generici, passa dal menu **Partita** alla barra di **Prepara il tavolo**: un componente trascinato su un'area diventa un elemento di quell'area, e nell'area di un giocatore pedine, cubetti e contatori prendono il suo colore. Su un tavolo vuoto si apre da solo.
- **Pannello** e **Preferenze** ora funzionano anche in **Prepara il tavolo**: **Pannello** chiude il pannello a destra per lasciare più spazio al tavolo.
- **Link pubblico del tavolo in rete.** Stella aspetta che Cloudflare abbia davvero attivato il link prima di mostrarlo, ne chiede un altro se tarda, continua ad aspettare fino a 30 minuti con il pulsante **Smetti di aspettare** e avvisa se il tunnel si chiude. Gli ospiti caricano i file dell'app compressi e in cache, il che aiuta con i collegamenti lenti.

#### Correzioni

- **Corsivo sul bordo destro.** Nel testo avanzato l'ultima lettera di una riga in corsivo che arriva al lato destro del riquadro non viene più tagliata.
- **`<!-- clear -->` prima di un blocco a lato** ora fa scendere anche il testo che segue, non solo il blocco.
- **Documenti avanzati in un'altra lingua.** Indice e rimandi `{page:…}` usano i titoli tradotti (`title@en`, `text@en`), e il file esportato ha il codice della lingua nel nome (`Regolamento-en.pdf`), così non sovrascrive quello della lingua principale. `export-doc --lang` di un documento avanzato non scrive più file vuoti.

## 1.21.0-beta.1

### English

#### New

- **Text that continues on the next pages** in advanced documents. **Continue on the next pages**, under **Advanced text features** and on in the `text` layer of new page templates, carries what does not fit in the box on to the pages that follow with an empty cell: write the whole text on the first page. The form says which page a text continues from, and when the text does not fit, **Add the pages** adds the missing ones; the text editor marks where each page starts, and the index and `{page:…}` references use the page where each heading really falls. Pages can use variants with a different box: then whole paragraphs move to the next page; a page whose variant has no continuing text, such as a full-page picture, is skipped.
- **Text around a layer.** **Text goes around** in the properties of an image, shape or other layer makes the text with the advanced text features below it leave room for it, around its box or its shape (the non-transparent part of an image, an ellipse, a polygon or a star, also rotated), with a margin; also on the pages of a text that continues.
- New advanced documents start with three more ready variants: text and picture, picture, back.
- `stella new-doc` creates a simple document with the sections of a rulebook, or with `--advanced` an advanced document; `stella export-doc` lists the pages of an advanced document whose text does not fit. The skill explains how to write a good rulebook.
- **Advanced documents.** In **Documents**, **New advanced document** makes a document whose pages are drawn with the template editor: one row of the sheet per page, a page template in A4, A5, Letter, A4 landscape or any size, and a cover variant, ready to change. Pages can show the real components of the project, with **Component** or **Component…** in the image picker. **Export document…** makes a PDF with one page per row, PNG images or an HTML page; `stella export-doc` does the same. Advanced documents stay out of the component export, Tabletop Simulator and the game table. The current documents are now called simple documents.
- **Advanced text features.** A text layer can take the blocks of a simple document with the new **Advanced text features** switch: paragraphs, headings and lists, and also boxes, tables, images, components, card anatomies and table setups, one below the other inside its box. The ✎ button opens the document editor for that text, with a red line where the box ends. The text of a new advanced document page uses it, so text and graphics can alternate in the same column.
- **Index and page references** in advanced documents: **+ Add › Index of the pages** lists the titles of the pages and the headings of their text with the page numbers, and `{page:Title}` in a text becomes the page number of that title. Both update by themselves when pages move.
- In the document editor headings go up to level 6 (**Text ▾** › Heading 4-6, `####` with Markdown while writing), with the `heading4`… styles. **Done** in the text editor of a layer keeps the block you are writing.
- **Space** block in documents (**+ Add › Space**): an empty space between two blocks, as high as some lines of the text or a measure in millimetres, set with **Edit…**.
- The index of the pages takes the levels from the headings actually used (headings made with the bar are `##`) and **Edit…** on the index chooses whether to list the page titles, how deep to go among the headings (from `#` to `######`) and the first and last page. **Page reference ▾** in the text bar inserts a reference from a list of titles, the number shows in the editor too, and references work for headings of any level.
- ⚙ › **Markdown while writing** (off by default): in the document editor `#`, `-`, `1.` and `>` at the start of a paragraph and `**bold**`, `*italic*`, `_no wrap_` become formatting while you write.
- The text editor of an advanced text layer always opens with the code hidden.
- The toolbar above the cards and pages (+ Card, search, Altro, Grid/Table) and the headings of the lists in the area homes stay at the top while you scroll.
- **Outlines** in the canvas bar of the template editor shows the box of every layer, dashed, so you see the space of an empty text; it never goes on the component.
- In the anatomy window, **←**, **Auto** and **→** next to each label put it on the left, on the nearest side or on the right of the component. The Side buttons no longer overlap the Width field.
- **A component inside another component.** An image layer can show a component of the project (a card, a token, a board) instead of a picture: choose it with the new **Component** tool in the editor bar, or with the cards button next to the image name. It is the real component, with the data of its row, so when the card changes, every place that shows it changes too, with no images to export. The reference can come from a column, so each card or board can show a different one, and the component form has the same button. Useful for reference cards, player boards that show cards, and rules pages drawn with a template.

#### Fixes

- In the grid of the pages of an advanced document, one click on the text of a page selects it (before only a click on an empty spot did).
- Saving no longer fails with "Invalid time value" when a set is added to an .xlsx data file whose creation or modification date, written by another program, could not be read.

### Italiano

#### Novità

- **Testo che continua nelle pagine dopo** nei documenti avanzati. **Continua nelle pagine dopo**, sotto **Funzioni avanzate del testo** e acceso nel livello `text` dei nuovi template di pagina, porta quello che non entra nel riquadro alle pagine che seguono con la cella vuota: il testo intero si scrive nella prima pagina. Il modulo dice da quale pagina continua un testo e, quando il testo non entra, **Aggiungi le pagine** aggiunge quelle che mancano; l'editor del testo segna dove comincia ogni pagina, e l'indice e i rimandi `{page:…}` usano la pagina dove cade davvero ogni titolo. Le pagine possono usare varianti con un riquadro diverso: allora i paragrafi passano interi alla pagina dopo; una pagina la cui variante non ha il testo che continua, come un'illustrazione a tutta pagina, viene saltata.
- **Testo intorno a un livello.** **Il testo gira intorno**, nelle proprietà di un'immagine, una forma o un altro livello, fa sì che il testo con le funzioni avanzate che sta sotto gli lasci spazio, intorno al riquadro o alla forma (la parte non trasparente di un'immagine, un'ellisse, un poligono o una stella, anche ruotati), con un margine; anche nelle pagine di un testo che continua.
- I nuovi documenti avanzati nascono con altre tre varianti pronte: testo e immagine, illustrazione, retro.
- `stella new-doc` crea un documento semplice con le sezioni di un regolamento, o con `--advanced` un documento avanzato; `stella export-doc` segnala le pagine di un documento avanzato il cui testo non entra. La skill spiega come scrivere un buon regolamento.
- **Documenti avanzati.** In **Documenti**, **Nuovo documento avanzato** crea un documento con le pagine disegnate nell'editor dei template: una riga del foglio per pagina, un template di pagina in A4, A5, Letter, A4 orizzontale o a misura, e una variante copertina, pronti da cambiare. Le pagine possono mostrare i componenti veri del progetto, con **Componente** o con **Componente…** nella scelta delle immagini. **Esporta documento…** fa un PDF con una pagina per riga, immagini PNG o una pagina HTML; `stella export-doc` fa lo stesso. I documenti avanzati restano fuori dall'esportazione dei componenti, da Tabletop Simulator e dal tavolo di gioco. I documenti di prima ora si chiamano documenti semplici.
- **Funzioni avanzate del testo.** Un livello testo può accogliere i blocchi del documento semplice con il nuovo interruttore **Funzioni avanzate del testo**: paragrafi, titoli ed elenchi, e anche riquadri, tabelle, immagini, componenti, anatomie e schemi del tavolo, uno sotto l'altro nel suo riquadro. Il pulsante ✎ apre l'editor dei documenti per quel testo, con una riga rossa dove finisce il riquadro. Il testo delle pagine di un nuovo documento avanzato lo usa, così testo e grafica si alternano nella stessa colonna.
- **Indice e rimandi** nei documenti avanzati: **+ Aggiungi › Indice delle pagine** elenca i titoli delle pagine e i titoli del loro testo con il numero di pagina, e `{page:Titolo}` in un testo diventa il numero della pagina di quel titolo. Si aggiornano da soli quando le pagine si spostano.
- Nell'editor dei documenti i titoli arrivano al livello 6 (**Testo ▾** › Titolo 4-6, `####` con il Markdown mentre scrivi), con gli stili `heading4`… **Fine** nell'editor del testo di un livello salva anche il blocco che si sta scrivendo.
- Blocco **Spazio** nei documenti (**+ Aggiungi › Spazio**): uno spazio vuoto tra due blocchi, alto qualche riga del testo o una misura in millimetri, da **Modifica…**.
- L'indice delle pagine prende i livelli dai titoli usati davvero (quelli fatti con la barra sono `##`) e **Modifica…** sull'indice sceglie se elencare i titoli delle pagine, fino a quale titolo arrivare (da `#` a `######`) e la prima e l'ultima pagina. **Rimando ▾** nella barra del testo inserisce un rimando scegliendo il titolo da un elenco, il numero si vede anche nell'editor e i rimandi valgono per titoli di ogni livello.
- ⚙ › **Markdown mentre scrivi** (spento di base): nell'editor dei documenti `#`, `-`, `1.` e `>` all'inizio di un paragrafo e `**grassetto**`, `*corsivo*`, `_non divisibile_` diventano formattazione mentre scrivi.
- L'editor del testo di un livello con le funzioni avanzate si apre sempre con il codice nascosto.
- La barra sopra carte e pagine (+ Carta, ricerca, Altro, Griglia/Tabella) e le intestazioni degli elenchi nelle case delle aree restano in alto mentre scorri.
- **Contorni**, nella barra della tela dell'editor dei template, mostra il riquadro di ogni livello tratteggiato, così si vede lo spazio di un testo vuoto; non finisce mai sul componente.
- Nella finestra dell'anatomia, **←**, **Auto** e **→** accanto a ogni etichetta la mettono a sinistra, dal lato più vicino o a destra del componente. I pulsanti del Lato non si sovrappongono più al campo Larghezza.
- **Un componente dentro un altro componente.** Un livello immagine può mostrare un componente del progetto (una carta, un segnalino, una plancia) invece di un'immagine: si sceglie con il nuovo strumento **Componente** nella barra dell'editor, o con il pulsante con le carte accanto al nome dell'immagine. È il componente vero, con i dati della sua riga: se la carta cambia, cambia anche ovunque è mostrata, senza esportare immagini. Il riferimento può venire da una colonna, così ogni carta o plancia ne mostra uno diverso, e il modulo del componente ha lo stesso pulsante. Serve per carte riassuntive, plance che mostrano carte e pagine di regolamento disegnate con un template.

#### Correzioni

- Nella griglia delle pagine di un documento avanzato basta un clic sul testo di una pagina per selezionarla (prima solo un clic su uno spazio vuoto).
- Il salvataggio non si ferma più con «Invalid time value» quando si aggiunge un set a un file dati .xlsx con una data di creazione o modifica, scritta da un altro programma, che non si riusciva a leggere.

## 1.20.0

### English

This version brings shared image folders for the images you use in several games, templates made from a sheet you already have, the number of copies from any column, the classic side panel as an option and a chapter of frequently asked questions in the guide. It also fixes the eye on layers with a "Visible if" condition, the order of Value layers and the colors of the variant thumbnails. It includes the 1.20.0 betas.

#### New

- **Shared image folders.** Images you use in several games no longer need a copy in each project. In **Manage the project › Images**, **Add shared folder…** picks a folder on the computer (also in Google Drive): the project remembers it by name, each computer remembers where it is, so the same project works on Mac and Windows. Shared images are called by name like the others; a project image with the same name wins, and `@Base/sword` picks the shared one. Change an image in the folder and every project that uses it follows. Shared images are not moved or deleted from Stella, **Copy into the project** makes a version for one game, and images dragged from the shared folder are not copied. The project ZIP, online games, backups and template and set packages take the shared images in use along, in the project's `shared` folder. On another computer a notice asks where the folder is. The `stella` command reads the same settings and takes `--shared Name=<folder>`. Desktop app only: the web version can't add shared folders, and uses the copies that the project ZIP carries.
- **A template from a sheet you already have.** In **New component**, with **New template**, the **Sheet** menu now also lists the sheets already in the data file. Choose one and the template starts with one layer per column, named after it and already linked: images where the cells are file names or addresses, colored shapes for color codes, texts for the rest. The set uses the sheet's rows, so the cards are there right away; then you arrange the layers on the canvas.
- **Copies from any column.** The number of copies no longer has to be in a column called `amount`: **Copies column…** in the set's ⋯ menu picks another one, such as `Quantity`, and **New component** suggests it when you link a sheet. Table, exports, statistics, the game table and `{card.copies}` all count with it. Projects that use `amount` stay as they are.
- **The classic side panel, if you want it.** **Side panel** in ⚙ (Hidden / Visible, hidden by default) shows again the panel on the left with everything in the project: components, templates, images, styles, variables, documents, notes, tables, recorded games. The rest of the interface stays as it is. It can shrink to icons, be dragged wider or moved to the right, and shows only in a wide window.
- **Text size in the guide.** **A−** and **A+** at the top of the guide make its text smaller or larger, in the Help window and in the separate window; Stella remembers the size. The text now starts a little larger than before.

#### Improved

- `stella check` reports `pick` filters written wrong: a `near=` piece that does not exist, a `dist=` or `diag=` that cannot be read (or without `near=`), an `if=` formula that does not parse.
- **Frequently asked questions in the guide.** A new chapter 20 answers the questions that come up most often: using an Excel file you already have, copies in a column other than `amount`, the "No component has a field" notice, "Visible if" with empty cells, the eye on layers with a condition, "missing:" images, the old Stella icon on the Mac after an update (with the command that refreshes it), the side panel, opening Stella the first time, where to ask for help. It can be read in the Help window too.
- The guide chapter on using an Excel file you already have now starts from **New component › New template** with the sheet chosen.
- **"Keep together" button in the writing panel.** The button that keeps the selected text on one line now says **Keep together** instead of showing `_ _`.

#### Fixes

- **The eye now hides layers with a "Visible if" condition.** Closing the eye in the Layers panel hides the layer in the editor and on the cards even where the condition is true; opening it again brings the condition back as it was. A `layer.visible` column in the sheet still decides card by card.
- **"Visible if" warns when an empty cell is not empty.** If the condition tests a field whose layer has a base value (an image, a text), the window explains that an empty cell takes that value, so the condition sees it as filled, and that clearing the layer's base value leaves it empty.
- **Add images starts from the last folder you used**, even after restarting Stella, instead of Downloads.
- **Stella's icon is readable at small sizes** on the Mac: `.stella` files in the Finder list view and the app no longer show random pixels.
- **Value layers are calculated in the right order.** A Value layer whose formula uses another Value layer, such as `=SWITCH({set.name}; "red deck"; "red"; {color})`, now gets that layer's result wherever it sits in the Layers list. Before, a formula placed above the layer it read (where new layers go) saw it empty, so a fill set to `{player}` stayed empty until the layer was moved below.
- **Variant thumbnails show the right colors.** In the **Variants of …** window, the thumbnails of the base template and of the variants drew project colors (such as `paper`) and colors from fields (such as `{color}`) as black; now they look like the cards, with the data of the first card of a set that uses the template.
- **The note under "A file you already have"** in **New project** also mentions **New template**, which since 1.20.0-beta.1 can start from a sheet in the file.

### Italiano

Questa versione porta le cartelle di immagini condivise per le immagini che usi in più giochi, i template creati da un foglio che hai già, il numero di copie da qualsiasi colonna, il pannello laterale classico come opzione e un capitolo di domande frequenti nella guida. Corregge anche l'occhio sui livelli con la condizione «Visibile se», l'ordine dei livelli Valore e i colori delle miniature delle varianti. Comprende le beta della 1.20.0.

#### Novità

- **Cartelle di immagini condivise.** Le immagini che usi in più giochi non devono più avere una copia in ogni progetto. In **Gestisci il progetto › Immagini**, **Aggiungi cartella condivisa…** sceglie una cartella del computer (anche in Google Drive): il progetto la ricorda per nome, ogni computer ricorda dove sta, così lo stesso progetto funziona sul Mac e su Windows. Le immagini condivise si richiamano per nome come le altre; un'immagine del progetto con lo stesso nome vince, e `@Base/spada` sceglie quella condivisa. Modifichi un'immagine nella cartella e tutti i progetti che la usano si aggiornano. Da Stella le immagini condivise non si spostano né si eliminano, **Copia nel progetto** fa una versione per un solo gioco, e le immagini trascinate dalla cartella condivisa non si copiano. Lo ZIP del progetto, le partite in rete, i backup e i pacchetti di template e set portano con sé le immagini condivise usate, nella cartella `shared` del progetto. Su un altro computer un avviso chiede dov'è la cartella. Il comando `stella` legge le stesse impostazioni e accetta `--shared Nome=<cartella>`. Solo nell'app per computer: la versione web non aggiunge cartelle condivise e usa le copie che porta lo ZIP del progetto.
- **Un template da un foglio che hai già.** In **Nuovo componente**, con **Template nuovo**, il menu **Foglio** elenca ora anche i fogli già presenti nel file dei dati. Scegline uno e il template nasce con un livello per ogni colonna, con il suo nome e già collegato: immagini dove le celle sono nomi di file o indirizzi, forme colorate per i codici colore, testi per il resto. Il set usa le righe del foglio, quindi le carte ci sono subito; poi sistemi i livelli sulla tela.
- **Copie da qualsiasi colonna.** Il numero di copie non deve più stare in una colonna che si chiama `amount`: **Colonna delle copie…** nel menu ⋯ del set ne sceglie un'altra, per esempio `Quantità`, e **Nuovo componente** la propone quando colleghi un foglio. Tabella, esportazione, statistiche, tavolo di gioco e `{card.copies}` contano con quella. I progetti che usano `amount` restano come sono.
- **Il pannello laterale classico, se lo vuoi.** **Pannello laterale** in ⚙ (Nascosto / Visibile, nascosto di base) mostra di nuovo il pannello a sinistra con tutto il progetto: componenti, template, immagini, stili, variabili, documenti, note, tavoli, partite registrate. Il resto dell'interfaccia non cambia. Si riduce a icone, si allarga trascinando il bordo o si sposta a destra, e compare solo con la finestra ampia.
- **Grandezza del testo nella guida.** **A−** e **A+** in cima alla guida rimpiccioliscono o ingrandiscono il testo, nella finestra Aiuto e in quella a parte; Stella ricorda la grandezza. Il testo parte un po' più grande di prima.

#### Migliorato

- `stella check` segnala i filtri di `pick` scritti male: un pezzo di `near=` che non c'è, un `dist=` o un `diag=` che non si leggono (o senza `near=`), una formula di `if=` che non si legge.
- **Domande frequenti nella guida.** Un nuovo capitolo 20 risponde alle domande che arrivano più spesso: usare un file Excel che hai già, copie in una colonna diversa da `amount`, l'avviso «Nessun componente ha ancora un campo», «Visibile se» con le celle vuote, l'occhio sui livelli con una condizione, le immagini «manca:», l'icona vecchia di Stella sul Mac dopo un aggiornamento (con il comando che la rinfresca), il pannello laterale, aprire Stella la prima volta, dove chiedere aiuto. Si legge anche nella finestra Aiuto.
- Il capitolo della guida sul file Excel che hai già ora parte da **Nuovo componente › Template nuovo** con il foglio scelto.
- **Pulsante «Non spezzare» nel pannello di scrittura.** Il pulsante che tiene il testo scelto su una riga ora dice **Non spezzare** invece di mostrare `_ _`.

#### Correzioni

- **L'occhio ora nasconde i livelli con la condizione "Visibile se".** Chiudendo l'occhio nel pannello Livelli il livello sparisce nell'editor e sulle carte anche dove la condizione è vera; riaprendolo la condizione torna a valere com'era. Una colonna `livello.visible` nel foglio decide ancora carta per carta.
- **«Visibile se» avvisa quando una cella vuota non è vuota.** Se la condizione prova un campo il cui livello ha un valore di base (un'immagine, un testo), la finestra spiega che la cella vuota prende quel valore, quindi per la condizione è piena, e che cancellando il valore di base del livello resta vuota.
- **Aggiungi immagini riparte dall'ultima cartella usata**, anche dopo aver riavviato Stella, invece che da Download.
- **L'icona di Stella si legge anche piccola** sul Mac: i file `.stella` nella vista elenco del Finder e l'app non mostrano più pixel a caso.
- **I livelli Valore si calcolano nell'ordine giusto.** Un livello Valore con una formula che usa un altro livello Valore, come `=SWITCH({set.name}; "mazzo rosso"; "red"; {colore})`, ora ne riceve il risultato in qualunque punto dell'elenco dei livelli si trovi. Prima una formula messa sopra il livello che leggeva (dove arrivano i livelli nuovi) lo vedeva vuoto, e un riempimento impostato a `{giocatore}` restava vuoto finché non si spostava il livello sotto.
- **Le miniature delle varianti hanno i colori giusti.** Nella finestra **Varianti di …** le miniature del template di base e delle varianti disegnavano neri i colori del progetto (come `paper`) e quelli dai campi (come `{colore}`); ora sono come le carte, con i dati della prima carta di un set che usa il template.
- **La nota sotto «Un file che hai già»** in **Nuovo progetto** cita anche **Template nuovo**, che dalla 1.20.0-beta.1 può partire da un foglio del file.

## 1.20.0-beta.2

### English

#### Improved

- **Frequently asked questions in the guide.** A new chapter 20 answers the questions that come up most often: using an Excel file you already have, copies in a column other than `amount`, the "No component has a field" notice, "Visible if" with empty cells, the eye on layers with a condition, "missing:" images, the old Stella icon on the Mac after an update (with the command that refreshes it), the side panel, opening Stella the first time, where to ask for help. It can be read in the Help window too.
- The guide chapter on using an Excel file you already have now starts from **New component › New template** with the sheet chosen.

#### Fixes

- **Value layers are calculated in the right order.** A Value layer whose formula uses another Value layer, such as `=SWITCH({set.name}; "red deck"; "red"; {color})`, now gets that layer's result wherever it sits in the Layers list. Before, a formula placed above the layer it read (where new layers go) saw it empty, so a fill set to `{player}` stayed empty until the layer was moved below.

### Italiano

#### Migliorato

- **Domande frequenti nella guida.** Un nuovo capitolo 20 risponde alle domande che arrivano più spesso: usare un file Excel che hai già, copie in una colonna diversa da `amount`, l'avviso «Nessun componente ha ancora un campo», «Visibile se» con le celle vuote, l'occhio sui livelli con una condizione, le immagini «manca:», l'icona vecchia di Stella sul Mac dopo un aggiornamento (con il comando che la rinfresca), il pannello laterale, aprire Stella la prima volta, dove chiedere aiuto. Si legge anche nella finestra Aiuto.
- Il capitolo della guida sul file Excel che hai già ora parte da **Nuovo componente › Template nuovo** con il foglio scelto.

#### Correzioni

- **I livelli Valore si calcolano nell'ordine giusto.** Un livello Valore con una formula che usa un altro livello Valore, come `=SWITCH({set.name}; "mazzo rosso"; "red"; {colore})`, ora ne riceve il risultato in qualunque punto dell'elenco dei livelli si trovi. Prima una formula messa sopra il livello che leggeva (dove arrivano i livelli nuovi) lo vedeva vuoto, e un riempimento impostato a `{giocatore}` restava vuoto finché non si spostava il livello sotto.

## 1.20.0-beta.1

### English

#### New

- **Shared image folders.** Images you use in several games no longer need a copy in each project. In **Manage the project › Images**, **Add shared folder…** picks a folder on the computer (also in Google Drive): the project remembers it by name, each computer remembers where it is, so the same project works on Mac and Windows. Shared images are called by name like the others; a project image with the same name wins, and `@Base/sword` picks the shared one. Change an image in the folder and every project that uses it follows. Shared images are not moved or deleted from Stella, **Copy into the project** makes a version for one game, and images dragged from the shared folder are not copied. The project ZIP, online games, backups and template and set packages take the shared images in use along, in the project's `shared` folder. On another computer a notice asks where the folder is. The `stella` command reads the same settings and takes `--shared Name=<folder>`. Desktop app only: the web version can't add shared folders, and uses the copies that the project ZIP carries.
- **A template from a sheet you already have.** In **New component**, with **New template**, the **Sheet** menu now also lists the sheets already in the data file. Choose one and the template starts with one layer per column, named after it and already linked: images where the cells are file names or addresses, colored shapes for color codes, texts for the rest. The set uses the sheet's rows, so the cards are there right away; then you arrange the layers on the canvas.
- **Copies from any column.** The number of copies no longer has to be in a column called `amount`: **Copies column…** in the set's ⋯ menu picks another one, such as `Quantity`, and **New component** suggests it when you link a sheet. Table, exports, statistics, the game table and `{card.copies}` all count with it. Projects that use `amount` stay as they are.
- **The classic side panel, if you want it.** **Side panel** in ⚙ (Hidden / Visible, hidden by default) shows again the panel on the left with everything in the project: components, templates, images, styles, variables, documents, notes, tables, recorded games. The rest of the interface stays as it is. It can shrink to icons, be dragged wider or moved to the right, and shows only in a wide window.
- **Text size in the guide.** **A−** and **A+** at the top of the guide make its text smaller or larger, in the Help window and in the separate window; Stella remembers the size. The text now starts a little larger than before.

#### Improved

- `stella check` reports `pick` filters written wrong: a `near=` piece that does not exist, a `dist=` or `diag=` that cannot be read (or without `near=`), an `if=` formula that does not parse.

#### Fixes

- **The eye now hides layers with a "Visible if" condition.** Closing the eye in the Layers panel hides the layer in the editor and on the cards even where the condition is true; opening it again brings the condition back as it was. A `layer.visible` column in the sheet still decides card by card.
- **"Visible if" warns when an empty cell is not empty.** If the condition tests a field whose layer has a base value (an image, a text), the window explains that an empty cell takes that value, so the condition sees it as filled, and that clearing the layer's base value leaves it empty.
- **Add images starts from the last folder you used**, even after restarting Stella, instead of Downloads.
- **Stella's icon is readable at small sizes** on the Mac: `.stella` files in the Finder list view and the app no longer show random pixels.

### Italiano

#### Novità

- **Cartelle di immagini condivise.** Le immagini che usi in più giochi non devono più avere una copia in ogni progetto. In **Gestisci il progetto › Immagini**, **Aggiungi cartella condivisa…** sceglie una cartella del computer (anche in Google Drive): il progetto la ricorda per nome, ogni computer ricorda dove sta, così lo stesso progetto funziona sul Mac e su Windows. Le immagini condivise si richiamano per nome come le altre; un'immagine del progetto con lo stesso nome vince, e `@Base/spada` sceglie quella condivisa. Modifichi un'immagine nella cartella e tutti i progetti che la usano si aggiornano. Da Stella le immagini condivise non si spostano né si eliminano, **Copia nel progetto** fa una versione per un solo gioco, e le immagini trascinate dalla cartella condivisa non si copiano. Lo ZIP del progetto, le partite in rete, i backup e i pacchetti di template e set portano con sé le immagini condivise usate, nella cartella `shared` del progetto. Su un altro computer un avviso chiede dov'è la cartella. Il comando `stella` legge le stesse impostazioni e accetta `--shared Nome=<cartella>`. Solo nell'app per computer: la versione web non aggiunge cartelle condivise e usa le copie che porta lo ZIP del progetto.
- **Un template da un foglio che hai già.** In **Nuovo componente**, con **Template nuovo**, il menu **Foglio** elenca ora anche i fogli già presenti nel file dei dati. Scegline uno e il template nasce con un livello per ogni colonna, con il suo nome e già collegato: immagini dove le celle sono nomi di file o indirizzi, forme colorate per i codici colore, testi per il resto. Il set usa le righe del foglio, quindi le carte ci sono subito; poi sistemi i livelli sulla tela.
- **Copie da qualsiasi colonna.** Il numero di copie non deve più stare in una colonna che si chiama `amount`: **Colonna delle copie…** nel menu ⋯ del set ne sceglie un'altra, per esempio `Quantità`, e **Nuovo componente** la propone quando colleghi un foglio. Tabella, esportazione, statistiche, tavolo di gioco e `{card.copies}` contano con quella. I progetti che usano `amount` restano come sono.
- **Il pannello laterale classico, se lo vuoi.** **Pannello laterale** in ⚙ (Nascosto / Visibile, nascosto di base) mostra di nuovo il pannello a sinistra con tutto il progetto: componenti, template, immagini, stili, variabili, documenti, note, tavoli, partite registrate. Il resto dell'interfaccia non cambia. Si riduce a icone, si allarga trascinando il bordo o si sposta a destra, e compare solo con la finestra ampia.
- **Grandezza del testo nella guida.** **A−** e **A+** in cima alla guida rimpiccioliscono o ingrandiscono il testo, nella finestra Aiuto e in quella a parte; Stella ricorda la grandezza. Il testo parte un po' più grande di prima.

#### Migliorato

- `stella check` segnala i filtri di `pick` scritti male: un pezzo di `near=` che non c'è, un `dist=` o un `diag=` che non si leggono (o senza `near=`), una formula di `if=` che non si legge.

#### Correzioni

- **L'occhio ora nasconde i livelli con la condizione "Visibile se".** Chiudendo l'occhio nel pannello Livelli il livello sparisce nell'editor e sulle carte anche dove la condizione è vera; riaprendolo la condizione torna a valere com'era. Una colonna `livello.visible` nel foglio decide ancora carta per carta.
- **«Visibile se» avvisa quando una cella vuota non è vuota.** Se la condizione prova un campo il cui livello ha un valore di base (un'immagine, un testo), la finestra spiega che la cella vuota prende quel valore, quindi per la condizione è piena, e che cancellando il valore di base del livello resta vuota.
- **Aggiungi immagini riparte dall'ultima cartella usata**, anche dopo aver riavviato Stella, invece che da Download.
- **L'icona di Stella si legge anche piccola** sul Mac: i file `.stella` nella vista elenco del Finder e l'app non mostrano più pixel a caso.

## 1.19.2

### English

This version brings the whole user guide inside Stella, fixes the Help button on the game table and gives the large windows their width back. It also includes the 1.19.2 beta: picks that follow the game.

#### New

- **The complete guide inside Stella.** **Read the complete user guide**, in the Help window (F1), opens the guide in the app instead of the browser: the chapters on the left, one section at a time on the right, with **‹ Previous** and **Next ›**. Links between sections stay in the window; code blocks and tables read as such. Search results and **Search a function** open the section there. The pictures still come from the internet: without a connection a notice says so and the text can be read anyway.
- **The guide in its own window.** **Open in a separate window** moves the guide to a window of its own, to maximize, move and keep next to Stella while you work.
- **A manual for writing tables by hand.** _Programming the game table_ teaches, step by step on the Marvels table, how to write `.table` and `.bot` files without Prepare the table or an AI agent, and lists every command by topic. It comes after the guide in the Help window, and in the search.
- **Picks that follow the game.** `pick` takes the filters `if=<formula>` (only the pieces for which the formula is true, reading their card, their grid cell, counters and calculations) and `near=@<piece> dist=<n> diag=yes` (only the pieces within n steps in the same grid). After the choice `{cell.num}` gives the chosen piece's cell.
- Calculations that compare (`AND`, `>`…) are worth 1 when true and 0 when false.

#### Fixes

- On the game table the **Help** button and F1 seemed to do nothing: the window opened behind the table.
- Guide and New project window: linking an existing Excel sheet no longer refers to the removed sidebar and to New set.

- **Wide windows are wide again.** Since 1.19.1 Manage the project, Help, the image and font pickers, the formula assistant and other large windows opened only 480 px wide, with tabs on several rows. They have their own width again.

### Italiano

Questa versione porta tutta la guida dentro Stella, corregge il tasto Aiuto sul tavolo di gioco e ridà alle finestre grandi la loro larghezza. Comprende anche la beta della 1.19.2: scelte che seguono la partita.

#### Novità

- **La guida completa dentro Stella.** **Leggi la guida completa**, nella finestra Aiuto (F1), apre la guida nell'app invece che nel browser: i capitoli a sinistra, una sezione alla volta a destra, con **‹ Precedente** e **Successiva ›**. I link fra le sezioni restano nella finestra; blocchi di codice e tabelle si leggono come tali. I risultati della ricerca e **Cerca una funzione** aprono lì la sezione. Le immagini arrivano ancora da internet: senza connessione un avviso lo dice e il testo si legge lo stesso.
- **La guida in una finestra sua.** **Apri in una finestra a parte** porta la guida in una finestra a parte, da ingrandire, spostare e tenere accanto a Stella mentre si lavora.
- **Un manuale per scrivere i tavoli a mano.** _Programmare il tavolo di gioco_ insegna, passo per passo sul tavolo di Meraviglie, a scrivere i file `.table` e `.bot` senza Prepara il tavolo né un agente IA, ed elenca tutti i comandi per argomento. Si legge dopo la guida nella finestra Aiuto, e si trova con la ricerca.
- **Scelte che seguono la partita.** `pick` ha i filtri `if=<formula>` (solo i pezzi per cui la formula è vera, leggendo la loro carta, la loro casella, i contatori e i calcoli) e `near=@<pezzo> dist=<n> diag=yes` (solo i pezzi a non più di n passi nella stessa griglia). Dopo la scelta `{cell.num}` dà la casella del pezzo scelto.
- I calcoli che confrontano (`AND`, `>`…) valgono 1 se veri e 0 se falsi.

#### Correzioni

- Sul tavolo di gioco il tasto **Aiuto** e F1 sembravano non fare nulla: la finestra si apriva dietro il tavolo.
- Guida e finestra Nuovo progetto: collegare un foglio Excel esistente non cita più la barra laterale tolta né Nuovo set.

- **Le finestre larghe tornano larghe.** Dalla 1.19.1 Gestisci il progetto, Aiuto, la scelta di immagini e font, l'assistente delle formule e altre finestre grandi si aprivano larghe solo 480 px, con le schede su più righe. Hanno di nuovo la loro larghezza.

## 1.19.2-beta.1

### English

#### New

- **Picks that follow the game.** `pick` takes two new filters. `if=<formula>` keeps only the pieces for which the formula, worked out for each of them, is true: it can read the piece's card (`{card.<field>}`), its grid cell (`{cell.grid}`, `{cell.num}`, the number at the end of the grid name, `{cell.row}`, `{cell.col}`), counters and calculations worked out for that piece. `near=@<piece> dist=<n> diag=yes` keeps the pieces in the same grid within n steps of that piece, with or without diagonals. If no piece passes, the table says so and the automation does not start. After the choice, `{cell.num}` gives the chosen piece's cell, such as `counter @goal ={cell.num}`.
- Calculations that compare (`AND`, `>`…) are worth 1 when true and 0 when false.

### Italiano

#### Novità

- **Scelte che seguono la partita.** `pick` ha due filtri nuovi. `if=<formula>` tiene solo i pezzi per cui la formula, fatta per ognuno, è vera: legge la carta del pezzo (`{card.<campo>}`), la sua casella (`{cell.grid}`, `{cell.num}`, il numero in fondo al nome della griglia, `{cell.row}`, `{cell.col}`), i contatori e i calcoli fatti per quel pezzo. `near=@<pezzo> dist=<n> diag=yes` tiene i pezzi della stessa griglia a non più di n passi da quel pezzo, con o senza diagonali. Se nessun pezzo passa, il tavolo lo dice e l'automazione non parte. Dopo la scelta `{cell.num}` dà la casella del pezzo scelto, come `counter @meta ={cell.num}`.
- I calcoli che confrontano (`AND`, `>`…) valgono 1 se veri e 0 se falsi.

## 1.19.1

### English

This version gathers the 1.19.1 betas and adds player preferences on the game table, windows that can be moved and rolled up, and choices made by online guests: calculations on the table, `stella sync` for StellaSync, a fold that moves where more cards fit, a hand on the side of the table.

#### New

- **Player preferences on the table.** A blue **Preferences** button in the table bar, also for online guests and on tables without a hand, gathers with large buttons what each player sets for their own screen: their name and color, also mid-game and online; where table messages appear (nine positions, top center by default), the transparency of their background and the size of their text; the **minimum label size** of areas, decks and supplies, so they stay readable when zooming out; the split view; and the hand (below or on one side, card size, one row or several, overlap, choosing several cards with a click). Stella remembers them on each device.
- **Online guests choose.** In an online game, every `pick` and every `ask` in the chain of automations started by a guest's move is answered by that guest, on their own table, also when the automation starts from another one (`on counter`). The host sees who is choosing and can cancel; the chain is cancelled if the guest leaves.
- **Windows that move and roll up.** Every window can be dragged by its title, and rolled up with ▴ or a double-click on the title: only the title stays and what is underneath can be seen and used. Unrolled, it comes back as it was, with what you were writing.
- **A saved color takes the place of the hand-written code.** After **Save as project color…** in the color picker, if the same code is written by hand elsewhere in the project's layers, **Find and replace** opens ready to replace it with the color's name. **Find and replace** now also searches layer colors (color, fill and gradients, outline, tint, background, shadow).
- **Calculations on the table.** `calc <name> = <formula>` works out a value for each player without a score sheet; automations read it with `{calc.<name>}` and `if calc <name>`. In score and calculation terms, `p[@pos + 1..@goal]` stands for a range of numbered places.
- **`stella sync`** syncs a project already linked to StellaSync from the terminal, as **Sync now** does; the app and the command no longer sync the same project together.
- **The fold moves where more cards fit.** With **Rotate the components**, sheets to fold also try the back above the front with the fold at the top, and pairs turned by 90°, keeping the arrangement with the most pairs per page (poker cards on A4 with bleed: from 2 to 4). The cutting plotter export makes the same choice.
- **Hand on the side and a panel that closes.** The hand can sit below, on the left or on the right of the table; the right panel opens and closes with **Panel**; with the split view, zoom and **Fit** act on the view clicked last.
- **A free note at the end of the test** on tables without `question` lines, which goes into the playtest summary.
- **Change data sheet…** in the set's ⋯ menu links a set to another sheet of the data file.
- **− and + on table counters**, inside the counter's top corners.
- **+ Image**, **\_ \_** (keep together) and **Paragraph ▾** in the writing panel; a size slider for the tiles in the area homes; **Outer marks: To the edge of the sheet** in the PDF; `{set.name}` in the `template` formula.
- **DPI in the Tabletop Simulator export.** The **Maximum size** choices show the DPI each one gives to the sets being exported.

#### Fixes

- Table messages appear at the top center by default, on a slightly transparent background, instead of covering the middle of the table.
- Tabletop Simulator: landscape cards were shown upright in the Alt zoom and in the hand (`SidewaysCard` is now always false).
- Online games in projects without styles: a guest redrew all the cards at every move.
- Changing only the color of a seat now redraws the components and areas tied to it.
- Icons chosen by parameters show in the text variable window while you write it.
- The legibility check points to **More ▾ › Checks** for the color blindness preview.

### Italiano

Questa versione raccoglie le beta della 1.19.1 e aggiunge le preferenze del giocatore al tavolo di gioco, finestre che si spostano e si arrotolano e le scelte fatte dagli ospiti in rete: calcoli sul tavolo, `stella sync` per StellaSync, una piega che si sposta dove entrano più carte, la mano a lato del tavolo.

#### Novità

- **Preferenze del giocatore al tavolo.** Un pulsante blu **Preferenze** nella barra del tavolo, anche per gli ospiti in rete e sui tavoli senza mano, raccoglie con tasti grandi quello che ogni giocatore sceglie per il suo schermo: il suo nome e colore, anche a partita avviata e in rete; dove compaiono i messaggi del tavolo (nove posizioni, di base in alto al centro), la trasparenza del loro sfondo e la grandezza del testo; la **dimensione minima delle etichette** di aree, mazzi e riserve, perché restino leggibili quando allontani la vista; la vista divisa; e la mano (sotto o a lato, grandezza delle carte, una fila o più file, sovrapposizione, scelta di più carte con un clic). Stella le ricorda su ogni dispositivo.
- **Gli ospiti in rete scelgono.** In una partita in rete ogni `pick` e ogni `ask` della catena di automazioni partita dalla mossa di un ospite li risolve quell'ospite, sul suo tavolo, anche quando l'automazione parte da un'altra (`on counter`). L'host vede chi sta scegliendo e può annullare; la catena si annulla se l'ospite esce.
- **Finestre che si spostano e si arrotolano.** Ogni finestra si trascina dal titolo e si arrotola con ▴ o con un doppio clic sul titolo: resta solo il titolo e quello che c'è sotto si vede e si usa. Srotolata torna com'era, con quello che stavi scrivendo.
- **Un colore salvato prende il posto del codice scritto a mano.** Dopo **Salva come colore del progetto…** nel selettore dei colori, se lo stesso codice è scritto a mano in altri livelli del progetto, **Cerca e sostituisci** si apre già pronto a sostituirlo con il nome del colore. **Cerca e sostituisci** ora cerca anche nei colori dei livelli (colore, riempimento e sfumature, contorno, tinta, sfondo, ombra).
- **Calcoli sul tavolo.** `calc <nome> = <formula>` calcola un valore per ogni giocatore senza foglio dei punteggi; le automazioni lo leggono con `{calc.<nome>}` e `if calc <nome>`. Nei termini dei punteggi e dei calcoli `p[@pos + 1..@meta]` vale un intervallo di posti numerati.
- **`stella sync`** sincronizza dal terminale un progetto già collegato a StellaSync, come **Sincronizza ora**; l'app e il comando non sincronizzano più lo stesso progetto insieme.
- **La piega si sposta dove entrano più carte.** Con **Ruota i componenti**, i fogli da piegare provano anche il retro sopra il fronte con la piega in alto, e le coppie girate di 90°, e tengono la disposizione con più coppie per pagina (carte poker su A4 con l'abbondanza: da 2 a 4). L'esportazione per plotter da taglio fa la stessa scelta.
- **Mano a lato e pannello che si chiude.** La mano può stare sotto, a sinistra o a destra del tavolo; il pannello di destra si apre e si chiude con **Pannello**; con la vista divisa, zoom e **Adatta** valgono per l'ultima vista cliccata.
- **Una nota libera a fine test** sui tavoli senza righe `question`, che finisce nel riassunto del playtest.
- **Cambia foglio dati…** nel menu ⋯ del set collega un set a un altro foglio del file dati.
- **− e + sui contatori del tavolo**, dentro gli angoli in alto del contatore.
- **+ Immagine**, **\_ \_** (non spezzare) e **Paragrafo ▾** nel pannello di scrittura; un cursore per la grandezza delle schede nelle case delle aree; **Segni esterni: Fino al bordo del foglio** nel PDF; `{set.name}` nella formula `template`.
- **DPI nell'esportazione per Tabletop Simulator.** Le scelte di **Dimensione massima** mostrano i DPI che danno ai set esportati.

#### Correzioni

- I messaggi del tavolo compaiono di base in alto al centro, su uno sfondo leggermente trasparente, invece di coprire il centro del tavolo.
- Tabletop Simulator: le carte orizzontali si vedevano in verticale nello zoom con Alt e in mano (ora `SidewaysCard` è sempre false).
- Partite in rete nei progetti senza stili: un ospite ridisegnava tutte le carte a ogni mossa.
- Cambiare solo il colore di un posto ora ridisegna componenti e aree legati a quel colore.
- Le icone scelte dai parametri si vedono nella finestra delle variabili di testo mentre la scrivi.
- Il controllo leggibilità rimanda ad **Altro ▾ › Controlli** per l'anteprima del daltonismo.

## 1.19.1-beta.8

### English

#### PDF export

- **The fold moves where more cards fit.** In sheets to fold (**Front and back side by side, to fold**) the back was always to the right of the front. With **Rotate the components** on, Stella now also tries the back above the front, upside down, with the fold on the top edge, and the pairs turned by 90°, and keeps the arrangement that fits the most pairs per page; when they tie, nothing changes. On A4 portrait with bleed, poker cards go from 2 to 4 per page. The layout hint says "fold at the top" when it applies. Rotation is no longer turned off with folding. The same choice applies to the cutting plotter export.

### Italiano

#### Esportazione PDF

- **La piega si sposta dove entrano più carte.** Nei fogli da piegare (**Fronte e retro affiancati, da piegare**) il retro stava sempre a destra del fronte. Con **Ruota i componenti** attivo, Stella prova anche il retro sopra il fronte, capovolto, con la piega sul lato in alto, e le coppie girate di 90°, e tiene la disposizione in cui entrano più coppie per pagina; a parità non cambia nulla. Su A4 verticale con l'abbondanza le carte poker passano da 2 a 4 per pagina. Il suggerimento della disposizione dice «piega in alto» quando serve. La rotazione non si spegne più con la piegatura. La stessa scelta vale per l'esportazione per plotter da taglio.

## 1.19.1-beta.7

### English

#### StellaSync

- **Sync from the terminal.** `stella sync <project>` sends the changes of a project already linked to StellaSync to Google Drive and brings in the others, as **Sync now** does in the app (backup on Drive included when due), so an AI working remotely no longer needs someone to press the button. It prints files sent, received, removed, conflicts and errors (`--json` for the same report as JSON); `--status` only says whether account and project are linked and when the last sync was. It never links the account or the project, never opens the browser, and follows the rules of the other writes (`begin`/`end` with the app open, exit code 3 with unsaved changes).
- **One sync at a time.** The app and the command no longer sync the same project together: the second one waits for the first to finish.
- **After an AI's work.** While an AI works on the project (`begin` … `end`) the app makes no automatic syncs; when it finishes, if "Shortly after saving" is on, the app syncs as after a save.

### Italiano

#### StellaSync

- **Sincronizzare dal terminale.** `stella sync <progetto>` manda su Google Drive le modifiche di un progetto già collegato a StellaSync e riceve le altre, come **Sincronizza ora** nell'app (copia di sicurezza su Drive compresa, se è il momento): un'IA che lavora da remoto non ha più bisogno che qualcuno prema il pulsante. Stampa file inviati, ricevuti, tolti, conflitti ed errori (`--json` per lo stesso risultato in JSON); `--status` dice solo se account e progetto sono collegati e quando è stata l'ultima sincronizzazione. Non collega mai l'account né il progetto, non apre il browser e segue le regole delle altre scritture (`begin`/`end` con l'app aperta, codice di uscita 3 con modifiche non salvate).
- **Una sincronizzazione per volta.** L'app e il comando non sincronizzano più lo stesso progetto insieme: il secondo aspetta che finisca il primo.
- **Dopo il lavoro di un'IA.** Mentre un'IA lavora sul progetto (`begin` … `end`) l'app non sincronizza da sola; quando finisce, se è attivo «Poco dopo il salvataggio», sincronizza come dopo un salvataggio.

## 1.19.1-beta.6

### English

#### Game table

- **Faster online games for guests.** In projects without project styles, every move made a remote guest redraw all the cards from scratch, which took seconds at each move. Now a move only updates what changed.
- **A free note at the end of the test.** On a table without `question` lines, **End game** (and closing the table with **Write the summary**) still opens the form, with a single free note, "Notes on the game". The note goes into the playtest summary under the seat's name; **Skip** closes the form as before. Tables with questions do not change.
- **Seat colors update the table.** Changing only the color of a seat, for example from **Names and colors**, now redraws the components and areas tied to the player’s color, without closing the table and keeping the moves made.

### Italiano

#### Tavolo di gioco

- **Partite in rete più veloci per gli ospiti.** Nei progetti senza stili di progetto, a ogni mossa l'ospite collegato da remoto ridisegnava da capo tutte le carte, e ci volevano secondi a ogni mossa. Ora una mossa aggiorna solo quello che cambia.
- **Una nota libera a fine test.** Su un tavolo senza righe `question`, **Fine partita** (e la chiusura del tavolo con **Scrivi il riassunto**) apre lo stesso il modulo, con una sola nota libera, «Note sulla partita». La nota finisce nel riassunto del playtest a nome del posto; **Salta** chiude il modulo come prima. I tavoli con le domande non cambiano.
- **Il colore dei posti aggiorna il tavolo.** Cambiare solo il colore di un posto, per esempio da **Nomi e colori**, ora ridisegna componenti e aree legati al colore del giocatore, senza chiudere il tavolo e tenendo le mosse fatte.

## 1.19.1-beta.5

### English

#### Game table

- **The right panel can be closed.** The **Panel** button in the top bar now opens and closes the panel with the preview, the moves and the notes also when the window is wide, and the ✕ next to its tabs closes it. It starts open with a wide window and closed with a narrower one, so the table gets all the room.
- **Hand on the side.** A new menu in the hand bar puts it **Below**, **On the left** or **On the right** of the table, handy on wide screens. At the side the cards wrap, and dragging the edge facing the table makes the hand wider or narrower. Stella remembers the choice.
- **Split view follows your click.** With the view split in two, zoom, **Fit** and the keys act on the view you clicked last, not on the one under the mouse, which changed while you moved towards the buttons. The wheel still zooms the view under the pointer, without changing the active one.

### Italiano

#### Tavolo di gioco

- **Il pannello di destra si chiude.** Il pulsante **Pannello** nella barra in alto ora apre e chiude il pannello con l'anteprima, le mosse e le note anche con la finestra ampia, e la ✕ accanto alle sue schede lo chiude. All'inizio è aperto con la finestra ampia e chiuso con quella più stretta, così il tavolo ha tutto lo spazio.
- **Mano a lato.** Un nuovo menu nella barra della mano la mette **Sotto**, **A sinistra** o **A destra** del tavolo, comodo con gli schermi larghi. A lato le carte vanno a capo, e trascinando il bordo verso il tavolo la mano si allarga o si stringe. Stella ricorda la scelta.
- **La vista divisa segue il clic.** Con la vista divisa in due, zoom, **Adatta** e i tasti valgono per l'ultima vista su cui hai cliccato, non per quella sotto il mouse, che cambiava mentre andavi verso i pulsanti. La rotella ingrandisce sempre la vista sotto il puntatore, senza cambiare quella attiva.

## 1.19.1-beta.4

### English

#### Improvements

- **Image button in the writing panel.** Next to **+ Icon** there is **+ Image**: it opens the project images and puts the chosen one into the text at the cursor, in line like an icon.
- **Size of the tiles in the area homes.** A slider on the right of each section heading (Components, Templates, Documents…) makes the tiles smaller or larger; the thumbnails shrink with them and Stella remembers the size. On tiles that can be dragged to change the order, the pointer becomes a hand.
- **Keep together and paragraph in the writing panel.** **\_ \_** keeps the selected text on one line (`_4{coin}_`) and **Paragraph ▾** sets the alignment and balanced lines (`{center}`, `{balance}`) without switching to code.
- **Outer crop marks to the edge of the sheet.** In the PDF, **Outer marks: To the edge of the sheet** extends the cut lines around the block of components to the edge of the sheet, to line it up on the paper cutter, whatever the marks between components.
- **`{set.name}` in the variant formula.** The formula of a Value layer named `template` now reads the system variables and the project variables, so one template with variants can give each deck its own look (one deck per player with the same cards).

#### Game table

- **Calculations without scores.** A table line `calc <name> = <formula>` works out a value for each player with the same formulas as the score rows (`COUNT`, `SUM`, `DISTINCT`, counters), but it does not go into the score sheet and does not show the **Scores** button. Automations read it with `{calc.<name>}` in texts and counters and with `if calc <name>` in conditions, on the state of that moment. `stella check` reports missing calculations, wrong formulas and unknown places.
- **Ranges of numbered places.** In the score and calculation terms `p[@pos + 1..@goal]` stands for all the places `p1`, `p2`… between the two numbers, so a route along a track is one term instead of one per space.

### Italiano

#### Miglioramenti

- **Tasto Immagine nel pannello di scrittura.** Accanto a **+ Icona** c'è **+ Immagine**: apre le immagini del progetto e mette quella scelta nel testo, al cursore, in linea come un'icona.
- **Dimensione delle schede nelle case delle aree.** Un cursore a destra dell'intestazione di ogni sezione (Componenti, Template, Documenti…) rimpicciolisce o ingrandisce le schede; le miniature si adattano e Stella ricorda la misura. Sulle schede che si trascinano per cambiare l'ordine il puntatore diventa una mano.
- **Non spezzare e paragrafo nel pannello di scrittura.** **\_ \_** tiene il testo scelto su una riga (`_4{moneta}_`) e **Paragrafo ▾** imposta l'allineamento e le righe bilanciate (`{center}`, `{balance}`) senza passare al codice.
- **Segni di taglio esterni fino al bordo del foglio.** Nel PDF, **Segni esterni: Fino al bordo del foglio** prolunga le linee di taglio attorno al blocco di componenti fino al bordo del foglio, per allinearlo alla taglierina, qualunque siano i segni tra un componente e l'altro.
- **`{set.name}` nella formula della variante.** La formula di un livello Valore chiamato `template` legge ora le variabili di sistema e quelle del progetto, così un solo template con varianti dà a ogni mazzo il suo aspetto (un mazzo per giocatore con le stesse carte).

#### Tavolo di gioco

- **Calcoli senza punteggi.** Una riga del tavolo `calc <nome> = <formula>` calcola un valore per ogni giocatore con le stesse formule delle righe dei punteggi (`COUNT`, `SUM`, `DISTINCT`, contatori), ma non entra nel foglio dei punteggi e non fa comparire il pulsante **Punteggi**. Le automazioni lo leggono con `{calc.<nome>}` nei testi e nei contatori e con `if calc <nome>` nelle condizioni, sullo stato di quel momento. `stella check` segnala i calcoli che non ci sono, le formule sbagliate e i posti sconosciuti.
- **Intervalli di posti numerati.** Nei termini dei punteggi e dei calcoli `p[@pos + 1..@meta]` vale tutti i posti `p1`, `p2`… fra i due numeri, così un percorso su un tracciato è un termine solo invece di uno per casella.

## 1.19.1-beta.3

### English

#### Improvements

- **Counter buttons inside the counter.** The − and + buttons of table counters now sit inside the counter, in its top corners, and are faint so they don't hide the number; they darken when the pointer is over them.

### Italiano

#### Miglioramenti

- **Tasti dei contatori dentro il contatore.** I tasti − e + dei contatori del tavolo ora stanno dentro il contatore, negli angoli in alto, e sono tenui per non coprire il numero; si scuriscono quando ci passi sopra col puntatore.

## 1.19.1-beta.2

### English

#### New

- **Change data sheet of a set.** The set's ⋯ menu has **Change data sheet…**: it links an existing set to another sheet of the data file, one not linked to a set or one used by another set (the data is then shared). The window lists the columns the template reads that the new sheet lacks. The previous sheet stays in the data file among the sheets not linked to a set.
- **− and + buttons on table counters.** During a game every counter has a small − button on its left and a + button on its right: a click takes 1 off or adds 1, like the − and + keys. Observers don't see them, and neither does the score counter, which Stella computes by itself.

### Italiano

#### Novità

- **Cambia foglio dati di un set.** Il menu ⋯ del set ha **Cambia foglio dati…**: collega un set che c'è già a un altro foglio del file dati, uno non collegato o uno usato da un altro set (e allora i dati si condividono). La finestra elenca le colonne che il template legge e il foglio nuovo non ha. Il foglio di prima resta nel file dati, tra i fogli non collegati.
- **Tasti − e + sui contatori del tavolo.** Durante la partita ogni contatore ha un piccolo tasto − a sinistra e uno + a destra: un clic toglie o aggiunge 1, come i tasti − e +. Non li vede chi guarda la partita senza giocare, e non li ha il contatore del punteggio, che Stella calcola da sola.

## 1.19.1-beta.1

### English

#### Fixes

- **Icons chosen by parameters in the text variable window.** A text variable with an icon and a quantity that both come from parameters, such as `{{m1}*{q1}}`, now shows the icons with the parameters' default values while you write it, instead of its code.

### Italiano

#### Correzioni

- **Icone scelte dai parametri nella finestra delle variabili di testo.** Una variabile di testo con un'icona e una quantità che vengono entrambe dai parametri, come `{{m1}*{q1}}`, ora mentre la scrivi mostra le icone con i valori base dei parametri, invece del suo codice.

## 1.19.0

### English

This version gathers the 1.19.0 betas: ready templates, Steam Cloud and the open table for Tabletop Simulator 2, conditions on layer visibility, the SWITCH formula, icons in curved text, and Stella in the browser on phones and tablets.

#### New

- **Ready templates.** **New template** and **New component** have a **Ready templates** tab: sixteen finished templates, each in its own style (French card, color card, character and holographic character, deck-building action in two styles, trading card, mission, event, resource token in two styles, number token, hex terrain tile, player board, track board, icon die). **Add** brings in the template with its variants, variables, images, fonts, a set of sample cards and a note on how it is made. From the command line: `stella add-template` and `stella pack`.
- **The variant from a formula.** A Value layer named `template` with a formula chooses each card's template or variant from its fields; a `template` cell in the sheet still wins.
- **Packages carry groups and notes**, and a renamed template keeps its `template` formula in step.
- **Steam Cloud for Tabletop Simulator 2.** **Upload to Steam Cloud** sends images and models through the open game, so the objects work in multiplayer and on other computers without the Cloud Manager. Only changed files are uploaded again, old versions are replaced, and **Clean up files no longer used…** deletes, after confirmation, what no object uses.
- **Open table.** **Open table** adds the exported objects to the hosted game, or updates Stella's objects already on a table: name, description, tags, snap points, size, scale and images change, while positions, deck order and cards in hand stay. New cards go in a pile beside the table, cards no longer in the project are listed and left in place, and a summary says what changed.
- **Visible if.** Under the **Visible** checkbox of every layer, **Condition…** opens the formula assistant: the layer shows only where the condition is true.
- **SWITCH formula.** `SWITCH(value; case; result; …; otherwise)` replaces chains of nested IFs; the formula assistant offers it as **A value for each value of a field**.
- **Icons and styles in curved text.** A text layer with **Curve** shows the icons and styles written in its text, every letter and icon following the arc.
- **Anatomy: click the part to explain.** In the anatomy window a click on an element of the card adds its label and puts the cursor in its field.
- **Table setup on a board's spaces.** A row or a hand attached to a space fills the following spaces at the grid's step; boards with several grids work too (`cell=track:1,4`).
- **Code and links in notes.** Text between backticks shows as code; a link `[text](https://…)` opens its page.
- **StellaSync in the web version**, with **Sign out and erase everything** for a computer that is not yours, and a cloud icon next to synced projects.
- **Safari and Firefox.** The web version works in these browsers too, with projects kept in the site's private space.
- **Stella on phones and tablets.** In the browser, or added to the Home screen, Stella is made for looking at the project, its data and playing: the keyboard no longer covers fields, the table opens components from a **Pieces** tab, windows, Help and Manage project fit the screen. The template editor, anatomy and table setup stay on computers and tablets.
- **New video tutorials.** The red play buttons, Help and the search open the 29 videos of the new series, which builds Marvels from an empty project; StellaSync has its own video.
- **Own icon for .stella files**, and **⌘↩ / Ctrl+Enter** in the card form opens the writing panel or the image picker.

#### Fixes

- Tab in the card form goes straight to the next field.
- By default the Tabletop Simulator export goes to Saved Objects › Stella › project name.
- The **Edit history** button shows again in windows narrower than 1300 points.
- Spaces hidden by a grid's space rules no longer count in the table setup.
- An element with **Only if…** was written again in the table setup at every save.
- `stella check` no longer reports images in grid cells as missing.
- The website has a section on Stella in the browser, on tablets and phones, and is easier for search engines to find.
- Online table: cloudflared 2026.12.2.

### Italiano

Questa versione raccoglie le beta della 1.19.0: template pronti, Steam Cloud e tavolo aperto per Tabletop Simulator 2, condizioni sulla visibilità dei livelli, la formula SWITCH, icone nel testo curvo e Stella nel browser su telefono e tablet.

#### Novità

- **Template pronti.** **Nuovo template** e **Nuovo componente** hanno una scheda **Template pronti**: sedici template finiti, ognuno nel suo stile (carta francese, carta a colori, personaggio e personaggio olografico, azione da deck-building in due stili, carta collezionabile, missione, evento, segnalino risorsa in due stili, segnalino numerico, tessera esagonale, plancia del giocatore, tabellone a percorso, dado a icone). **Aggiungi** porta nel progetto il template con varianti, variabili, immagini, font, un set di carte d'esempio e una nota su come è fatto. Dalla riga di comando: `stella add-template` e `stella pack`.
- **La variante da una formula.** Un livello Value chiamato `template` con una formula sceglie il template o la variante di ogni carta dai suoi campi; una cella `template` nel foglio vince ancora.
- **I pacchetti portano gruppi e note**, e un template rinominato tiene allineata la sua formula `template`.
- **Steam Cloud per Tabletop Simulator 2.** **Carica su Steam Cloud** manda immagini e modelli attraverso il gioco aperto, così gli oggetti funzionano in multigiocatore e su altri computer senza il Cloud Manager. Si ricaricano solo i file cambiati, le versioni vecchie si sostituiscono, e **Pulisci file non più usati…** cancella, dopo conferma, ciò che nessun oggetto usa.
- **Tavolo aperto.** **Tavolo aperto** aggiunge gli oggetti esportati alla partita ospitata, oppure aggiorna gli oggetti di Stella già sul tavolo: cambiano nome, descrizione, tag, snap point, misure, scala e immagini, mentre posizioni, ordine dei mazzi e carte in mano restano. Le carte nuove vanno in un mazzetto accanto al tavolo, quelle che il progetto non ha più si elencano e restano al loro posto, e un riepilogo dice cosa è cambiato.
- **Visibile se.** Sotto la spunta **Visibile** di ogni livello, **Condizione…** apre l'assistente delle formule: il livello si vede solo dove la condizione è vera.
- **Formula SWITCH.** `SWITCH(valore; caso; risultato; …; altrimenti)` sostituisce le catene di IF uno dentro l'altro; l'assistente delle formule la propone come **Un valore per ogni valore di un campo**.
- **Icone e stili nel testo curvo.** Un livello di testo con **Curva** mostra le icone e gli stili scritti nel testo, con ogni lettera e icona che segue l'arco.
- **Anatomia: clic sulla parte da spiegare.** Nella finestra dell'anatomia un clic su un elemento della carta ne aggiunge l'etichetta e porta il cursore nel suo campo.
- **Schema del tavolo sulle caselle.** Una fila o una mano agganciata a una casella riempie le caselle che seguono con il passo della griglia; funzionano anche le plance con più griglie (`cell=percorso:1,4`).
- **Codice e link nelle note.** Il testo tra apici inversi si vede come codice; un link `[testo](https://…)` apre la sua pagina.
- **StellaSync nella versione web**, con **Esci e cancella tutto** per un computer che non è il tuo, e una nuvola accanto ai progetti sincronizzati.
- **Safari e Firefox.** La versione web funziona anche in questi browser, con i progetti nello spazio privato del sito.
- **Stella su telefono e tablet.** Nel browser, o aggiunta alla schermata Home, Stella serve a guardare il progetto, i dati e a giocare: la tastiera non copre più i campi, il tavolo apre i componenti dalla scheda **Pezzi**, finestre, Aiuto e Gestisci il progetto stanno nello schermo. L'editor dei template, l'anatomia e lo schema del tavolo restano su computer e tablet.
- **Nuovi video tutorial.** I pulsanti play rossi, l'Aiuto e la ricerca aprono i 29 video della nuova serie, che costruisce Meraviglie da un progetto vuoto; StellaSync ha il suo video.
- **Icona propria dei file .stella**, e **⌘↩ / Ctrl+Invio** nel modulo della carta apre il pannello di scrittura o la scelta delle immagini.

#### Correzioni

- Tab nel modulo della carta passa subito al campo successivo.
- Di base l'esportazione per Tabletop Simulator va in Saved Objects › Stella › nome del progetto.
- Il pulsante **Cronologia delle modifiche** compare di nuovo nelle finestre più strette di 1300 punti.
- Le caselle nascoste dalle regole delle caselle di una griglia non contano più nello schema del tavolo.
- Un elemento con **Solo se…** si riscriveva nello schema del tavolo a ogni salvataggio.
- `stella check` non segnala più come mancanti le immagini nelle caselle di una griglia.
- Il sito ha una sezione su Stella nel browser, su tablet e telefono, e si trova più facilmente nei motori di ricerca.
- Tavolo in rete: cloudflared 2026.12.2.

## 1.19.0-beta.7

### English

#### Fixes

- **Android phones.** Screens leave some room at the bottom, so the last lines (the card preview, for example) are no longer covered. In documents the page commands stay on one line that scrolls, and while the keyboard is open the bars hide, so the text being written is no longer squeezed into a narrow strip.

- **Website.** The site has a sitemap, canonical addresses and structured data, so search engines find it more easily; the beta web version stays out of search results.

### Italiano

#### Correzioni

- **Telefoni Android.** Le schermate lasciano un po' di spazio in basso, così le ultime righe (per esempio l'anteprima della carta) non restano coperte. Nei documenti i comandi della pagina stanno su una riga che scorre e, con la tastiera aperta, le barre si nascondono: il testo che si scrive non resta più in una finestrella stretta.
- **Sito.** Il sito ha una mappa per i motori di ricerca, indirizzi canonici e dati strutturati, così si trova più facilmente; la versione web beta resta fuori dai risultati di ricerca.

## 1.19.0-beta.6

### English

#### New

- **Icons and styles in curved text.** A text layer with **Curve** now shows the icons and the styles written in its text: every letter and icon follows the arc, turned like the arc at that point, with bold, italics, colors and the project's styles. Text without icons or styles is drawn as before.

#### Fixes

- **Table setup on a board's spaces.** Spaces hidden by the grid's space rules no longer count: a row or a card is no longer attached to them, and a row skips them.

### Italiano

#### Novità

- **Icone e stili nel testo curvo.** Un livello di testo con **Curva** ora mostra le icone e gli stili scritti nel testo: ogni lettera e ogni icona segue l'arco, girata come l'arco in quel punto, con grassetti, corsivi, colori e stili del progetto. Il testo senza icone né stili si disegna come prima.

#### Correzioni

- **Schema del tavolo sulle caselle.** Le caselle nascoste dalle regole delle caselle della griglia non contano più: una fila o una carta non si aggancia lì, e una fila le salta.

## 1.19.0-beta.5

### English

#### New

- **Update the whole open table.** **Open table › Update Stella's objects** (Tabletop Simulator 2) no longer changes only the images: every card and piece exported by Stella also takes its name, description, tags, snap points, size, scale and thickness, and stays where it is, decks in the same order and cards in hand included. New cards go in a pile beside the table; cards no longer in the project are listed and left on the table; a piece that changed type is created again in the same place. A summary after the export says what changed.
- **Anatomy: click the part to explain.** In the anatomy window a click on an element of the card adds its label, as ticking its layer does; the element under the mouse is outlined and the cursor goes to its label's field. Ticking in the list still works, and also moves the cursor there.

#### Fixes

- **History button.** The **Edit history** button next to undo and redo shows again in windows narrower than 1300 points.
- **Table setup on a board's spaces.** A row or a hand attached to a space (`on=@board cell=r,c`) puts its first card on that space and the others on the following spaces, at the grid's step, instead of centring the whole row on one space. Boards with several grids work too: dragging attaches to the nearest space of any grid, and in the code the grid's name goes before the space (`cell=track:1,4`).
- **Phones.** Help tables put the code above its explanation, so shortcuts no longer break letter by letter, and full-screen windows scroll on their own while the page below stays still. The template editor, card anatomy, table setup and Prepare the table are no longer reachable on a phone: a notice says to use a computer or a tablet.
- **Table setup.** An element with **Only if…** was written again in the setup at every save of the editor when the current choice had its variant off.

### Italiano

#### Novità

- **Aggiornare tutto il tavolo aperto.** **Tavolo aperto › Aggiorna gli oggetti di Stella** (Tabletop Simulator 2) non cambia più solo le immagini: ogni carta e pezzo esportato da Stella prende anche nome, descrizione, tag, snap point, misure, scala e spessore, e resta dov'è, con i mazzi nello stesso ordine e le carte in mano. Le carte nuove vanno in un mazzetto accanto al tavolo; quelle che il progetto non ha più si elencano e restano sul tavolo; un pezzo che ha cambiato tipo si ricrea nello stesso posto. Dopo l'esportazione un riepilogo dice cosa è cambiato.
- **Anatomia: clic sulla parte da spiegare.** Nella finestra dell'anatomia un clic su un elemento della carta ne aggiunge l'etichetta, come la spunta del suo livello; l'elemento sotto il mouse si vede contornato e il cursore va nel campo della sua etichetta. La spunta nell'elenco resta, e anche lei porta il cursore nel campo.

#### Correzioni

- **Pulsante della cronologia.** Il pulsante **Cronologia delle modifiche** accanto ad annulla e ripristina compare di nuovo nelle finestre più strette di 1300 punti.
- **Schema del tavolo sulle caselle.** Una fila o una mano agganciata a una casella (`on=@plancia cell=r,c`) mette la prima carta su quella casella e le altre sulle caselle che seguono, con il passo della griglia, invece di centrare tutta la fila su una casella. Funzionano anche le plance con più griglie: trascinando ci si aggancia alla casella più vicina di qualsiasi griglia, e nel codice il nome della griglia va davanti alla casella (`cell=percorso:1,4`).
- **Telefono.** Le tabelle dell'Aiuto mettono il codice sopra la spiegazione, così le scorciatoie non si spezzano più lettera per lettera, e le finestre a tutto schermo scorrono da sole mentre la pagina sotto resta ferma. L'editor dei template, l'anatomia della carta, lo schema del tavolo e Prepara il tavolo non si raggiungono più dal telefono: un avviso dice di usare un computer o un tablet.
- **Schema del tavolo.** Un elemento con **Solo se…** si riscriveva nello schema a ogni salvataggio dell'editor quando la scelta corrente aveva la sua variante spenta.

## 1.19.0-beta.4

### English

#### New

- **Ready templates.** **New template** and **New component** have a second tab, **Ready templates**: sixteen finished templates, each in its own style (French card, color card, character and holographic character, deck-building action in two styles, trading card, mission, event, resource token in two styles, number token, hex terrain tile, player board, track board, icon die), with a preview of front and back and two lines on what each shows. **Add** brings in the template with its variants, its variables in a group named after it, its images and fonts, a set of sample cards and a note on how it is made, which opens right away. Italian interface: Italian templates and notes; other languages: English.
- **The variant from a formula.** A Value layer named `template` with a formula chooses each card's template or variant from its fields, for example the ace, face card and number layouts of a French card from the value; a `template` cell written in the sheet still wins, and the card form no longer offers the variant choice.
- **Packages carry groups and notes.** A package keeps the groups of its variables and styles; it can also carry notes, added to the project (an identical note is not added twice). When a template is renamed on import, the formula of its `template` layer follows.
- **Code and links in notes.** In a note, text between backticks shows as code, as written, without turning into icons or variables; a link `[text](https://…)` shows its text and opens the page with a click.
- **Command line.** `stella add-template <project> [<id>|<file.zip>]` lists and adds ready templates (or imports a package); `stella pack <project> --set S --out file.zip` writes a package.

#### Fixes

- Online table: cloudflared 2026.12.2.
- `stella check` read the images in the cells of a grid without the fields of each cell, and reported them as missing.

### Italiano

#### Novità

- **Template pronti.** **Nuovo template** e **Nuovo componente** hanno una seconda scheda, **Template pronti**: sedici template finiti, ognuno nel suo stile (carta francese, carta a colori, personaggio e personaggio olografico, azione da deck-building in due stili, carta collezionabile, missione, evento, segnalino risorsa in due stili, segnalino numerico, tessera esagonale, plancia del giocatore, tabellone a percorso, dado a icone), con l'anteprima di fronte e retro e due righe su cosa mostra ognuno. **Aggiungi** porta nel progetto il template con le sue varianti, le variabili in un gruppo con il suo nome, le immagini e i font, un set di carte d'esempio e una nota su come è fatto, che si apre subito. Con l'interfaccia in italiano template e note sono in italiano, con le altre lingue in inglese.
- **La variante da una formula.** Un livello Value chiamato `template` con una formula sceglie il template o la variante di ogni carta dai suoi campi, per esempio le disposizioni di asso, figura e numero di una carta francese dal valore; una cella `template` scritta nel foglio vince ancora, e il modulo della carta non propone più la scelta della variante.
- **I pacchetti portano gruppi e note.** Un pacchetto tiene i gruppi delle sue variabili e dei suoi stili; può portare anche note, che si aggiungono al progetto (una nota uguale non si aggiunge due volte). Quando all'importazione un template cambia nome, la formula del suo livello `template` lo segue.
- **Codice e link nelle note.** In una nota il testo tra apici inversi si vede come codice, così com'è scritto, senza diventare icone o variabili; un link `[testo](https://…)` mostra il suo testo e con un clic apre la pagina.
- **Riga di comando.** `stella add-template <progetto> [<id>|<file.zip>]` elenca e aggiunge i template pronti (o importa un pacchetto); `stella pack <progetto> --set S --out file.zip` scrive un pacchetto.

#### Correzioni

- Tavolo in rete: cloudflared 2026.12.2.
- `stella check` leggeva le immagini nelle caselle di una griglia senza i campi di ogni casella, e le segnalava come mancanti.

## 1.19.0-beta.3

### English

#### New

- **Visible if.** Under the **Visible** checkbox of every layer, **Condition…** opens the formula assistant: the layer shows only on the components where the condition is true, for example `{points} > 0`. No need to put the layer in a group with a Formula source; a `layer.visible` column in the sheet still wins.
- **SWITCH formula.** `SWITCH(value; case; result; …; otherwise)` gives the result of the first case equal to the value, with an optional last result for everything else: `=SWITCH({family}; "sea"; "blue"; "land"; "green"; "grey")`. It replaces chains of nested IFs, and the formula assistant offers it among the guided choices as **A value for each value of a field**, with **+ Another case**.

#### Fixes

- **Phones.** Manage project, Help and the Styles and variables panel fit the screen: tabs and filters on one line that scrolls sideways, the list above its details, the last rows no longer under the bar at the bottom.

### Italiano

#### Novità

- **Visibile se.** Sotto la spunta **Visibile** di ogni livello, **Condizione…** apre l'assistente delle formule: il livello si vede solo sui componenti in cui la condizione è vera, per esempio `{punti} > 0`. Non serve più chiudere il livello in un gruppo con la fonte Formula; una colonna `livello.visible` nel foglio vince ancora.
- **Formula SWITCH.** `SWITCH(valore; caso; risultato; …; altrimenti)` dà il risultato del primo caso uguale al valore, con un ultimo risultato facoltativo per tutto il resto: `=SWITCH({famiglia}; "mare"; "blu"; "terra"; "verde"; "grigio")`. Sostituisce le catene di IF uno dentro l'altro, e l'assistente delle formule la propone fra le scelte guidate come **Un valore per ogni valore di un campo**, con **+ Un altro caso**.

#### Correzioni

- **Telefono.** Gestisci il progetto, Aiuto e il pannello Stili e variabili stanno nello schermo: schede e filtri su una riga che scorre di lato, l'elenco sopra i suoi dettagli, le ultime righe non più sotto la barra in basso.

## 1.19.0-beta.2

### English

#### Fixes

- **On-screen keyboard.** On phones and tablets, in the browser too, the keyboard no longer covers the fields at the bottom of windows: they can be scrolled into view and the field you type in stays visible.
- **Stella on the iPhone Home screen.** Added to the Home screen from Safari, Stella opens full screen with its own icon and a status bar matching the app.
- **Phones.** On the table the components open from the new **Pieces** tab at the bottom, in a panel that leaves the table visible, instead of covering it; the component language moves under ⋯ so the project name fits in the top bar; the document commands scroll sideways on one line; the links at the bottom of the start screen no longer break word by word.

### Italiano

#### Correzioni

- **Tastiera a schermo.** Su telefono e tablet, anche nel browser, la tastiera non copre più i campi in fondo alle finestre: si possono scorrere in vista e il campo in cui scrivi resta visibile.
- **Stella sulla schermata Home dell'iPhone.** Aggiunta alla schermata Home da Safari, Stella si apre a tutto schermo con la sua icona e una barra di stato intonata all'app.
- **Telefono.** Sul tavolo i componenti si aprono dalla nuova scheda **Pezzi** in fondo, in un pannello che lascia vedere il tavolo invece di coprirlo; la lingua dei componenti passa sotto ⋯, così nella barra in alto c'è posto per il nome del progetto; i comandi dei documenti scorrono di lato su una riga; i collegamenti in fondo alla schermata iniziale non vanno più a capo parola per parola.

## 1.19.0-beta.1

### English

#### New

- **Upload to Steam Cloud for Tabletop Simulator 2.** In the Tabletop Simulator export, **Upload to Steam Cloud** sends images and models to your Steam Cloud through the open game (the main menu is enough), and the objects in Saved Objects use the online addresses: they work in multiplayer and on other computers without the Cloud Manager. Only changed files are uploaded again; **Replace changed files** (on by default) deletes their old versions, and **Clean up files no longer used…** lists and deletes, after confirmation, what no object uses. From the command line: `export --profile NAME --tts-cloud`.
- **Open table in Tabletop Simulator.** With Steam Cloud upload, **Open table** can add the exported objects to the game hosted in Tabletop Simulator, or update the images of Stella's objects already on a table you set up, leaving positions, deck order and cards in hand as they are (`--tts-table add|update` from the command line).
- **StellaSync icon.** Projects synced with StellaSync show a small cloud next to their name among the recent projects; the same icon marks the StellaSync buttons (⚙ menu, Overview, Drive projects).
- **Own icon for .stella files.** In Finder and Explorer, project files have a sheet with the Stella star instead of the app icon; at the smallest sizes the star fills the icon, so it is easy to recognize.
- **StellaSync in the web version.** Stella in the browser connects to Google Drive too: **Projects on Drive** downloads a project into the site's private space, and the sign-in lasts one hour without saving anything on the computer. **⚙ › StellaSync… › Sign out and erase everything** syncs, disconnects Google and erases what the site saved, for a computer that is not yours.
- **Safari and Firefox.** The web version now works in these browsers too: projects are kept in the site's private space (new, imported or from Drive), since they cannot open folders on the computer.
- **⌘↩ / Ctrl+Enter in the card form.** In a text field it opens the writing panel, in an image field the image picker, like the button beside the field (its tooltip shows the shortcut).

#### Fixes

- **Tab in the card form.** Tab goes straight to the next field: the properties, eye, pin, writing (✎) and image buttons beside each field are no longer in the Tab order (they still work with the mouse).
- **Tabletop Simulator folder.** By default the export goes to Saved Objects › Stella › project name instead of straight into Saved Objects, so Stella's objects do not mix with yours; a folder chosen in **Saved Objects** works as before. Earlier exports stay where they are.

### Italiano

#### Novità

- **Caricamento su Steam Cloud per Tabletop Simulator 2.** Nell'esportazione per Tabletop Simulator, **Carica su Steam Cloud** manda immagini e modelli sul tuo Steam Cloud attraverso il gioco aperto (basta il menu principale), e gli oggetti in Saved Objects usano gli indirizzi online: funzionano in multigiocatore e su altri computer senza il Cloud Manager. Si ricaricano solo i file cambiati; **Sostituisci i file cambiati** (acceso di base) ne cancella le versioni vecchie, e **Pulisci file non più usati…** elenca e cancella, dopo conferma, ciò che nessun oggetto usa. Dalla riga di comando: `export --profile NOME --tts-cloud`.
- **Tavolo aperto in Tabletop Simulator.** Con il caricamento su Steam Cloud, **Tavolo aperto** può aggiungere gli oggetti esportati alla partita ospitata in Tabletop Simulator, oppure aggiornare le immagini degli oggetti di Stella su un tavolo già preparato, lasciando posizioni, ordine dei mazzi e carte in mano come sono (`--tts-table add|update` dalla riga di comando).
- **Icona di StellaSync.** I progetti sincronizzati con StellaSync hanno una piccola nuvola accanto al nome fra i progetti recenti; la stessa icona segna i pulsanti di StellaSync (menu ⚙, Panoramica, Progetti su Drive).
- **Icona propria dei file .stella.** Nel Finder e in Esplora file i file dei progetti hanno un foglio con la stella di Stella invece dell'icona dell'app; nelle misure più piccole la stella riempie l'icona e si riconosce bene.
- **StellaSync nella versione web.** Anche Stella nel browser si collega a Google Drive: **Progetti su Drive** scarica un progetto nello spazio privato del sito, e l'accesso dura un'ora senza salvare niente sul computer. **⚙ › StellaSync… › Esci e cancella tutto** sincronizza, scollega Google e cancella ciò che il sito ha salvato, per un computer che non è il tuo.
- **Safari e Firefox.** La versione web ora funziona anche in questi browser: i progetti stanno nello spazio privato del sito (nuovi, importati o da Drive), perché lì non si aprono le cartelle del computer.
- **⌘↩ / Ctrl+Invio nel modulo della carta.** In un campo di testo apre il pannello di scrittura, in un campo immagine la scelta delle immagini, come il pulsante accanto al campo (il suo suggerimento mostra la scorciatoia).

#### Correzioni

- **Tab nel modulo della carta.** Tab passa subito al campo successivo: i pulsanti proprietà, occhio, puntina, scrittura (✎) e immagine accanto a ogni campo non sono più nell'ordine del Tab (col mouse funzionano come prima).
- **Cartella di Tabletop Simulator.** Di base l'esportazione va in Saved Objects › Stella › nome del progetto invece che direttamente in Saved Objects, così gli oggetti di Stella non si mescolano ai tuoi; una cartella scelta in **Saved Objects** funziona come prima. Le esportazioni precedenti restano dove sono.

## 1.18.1

### English

This version gathers the 1.18.1 betas: StellaSync to keep projects on Google Drive, cards for each player on the game table, break into shapes, notes written as formatted text and import from Word.

#### New

- **StellaSync: projects on Google Drive.** In **⚙ › StellaSync…** connect your Google account and choose **Sync this project**: Stella keeps a copy in a StellaSync folder of your Drive, and on another computer **Projects on Drive** downloads it and keeps the two copies in sync. Google Drive for desktop is not needed, and Stella only sees the files it creates. The first sync of the day (or of the week) also keeps a backup inside Drive; **Download as a new project** gets one back. **Projects on Drive** recognizes the projects already on the device and says whether they are in sync.
- **Game table: cards for each player.** A deck in the player area has **Cards for each player** in **Prepare the table**: a full copy of the set each, a different set for each player or only the cards with the player's number (`each`, `{seat:Red|Green|Blue}`, `where=Player={seat}`). **From:** now comes before **+ Add ▾**.
- **Break into shapes.** An SVG image layer, in a template or in a layered icon, becomes a group of shape layers (up to 40) whose fill, outline and position can be changed one by one. Shape outlines have a **Round** box.
- **Default values for parameters** of text variables and composite images (`defaults`), and **snap points inside composite images**, which reach every card using the icon, in Tabletop Simulator, on Stella's table and in the editor.
- **Kind of component at a glance.** Cards in Components and in the Overview have a badge with the kind, and a row **All · Cards · Tokens…** shows one kind only. Items left out by a filter stay at the bottom as small chips under **Outside the filter (N)**.
- **Zoom in the crop window**, with **−** and **+**, the slider, ⌘/Ctrl + wheel or the pinch, **Fit** and **Zoom to crop**.
- **Notes written as formatted text**, with **B**, _I_, **H1**, **H2**, **•**, **1.** and **‹/› Code** for the Markdown.
- **Import from Word.** In Documents, **Import from Word…** turns a .docx file into a document, with headings, lists, tables and images.
- **Component names with letters.** Without a name field, components are called A, B, C… instead of the row number.
- **AI agents build tidier projects**: new rules in the skill, and a way to review an existing project.

#### Fixes

- The top bar no longer runs off the screen between 1080 and 1300 points wide (an iPad in landscape).
- The search in the layer properties shows a whole panel when its title matches; choosing an image also offers image variables.
- The StellaSync window no longer spills past its right edge on narrow windows.

### Italiano

Questa versione raccoglie le beta della 1.18.1: StellaSync per tenere i progetti su Google Drive, carte per ogni giocatore sul tavolo di gioco, scomponi in forme, note scritte come testo formattato e importazione da Word.

#### Novità

- **StellaSync: progetti su Google Drive.** In **⚙ › StellaSync…** collega il tuo account Google e scegli **Sincronizza questo progetto**: Stella tiene una copia in una cartella StellaSync del tuo Drive, e su un altro computer **Progetti su Drive** la scarica e tiene allineate le due copie. Google Drive per computer non serve, e Stella vede solo i file che crea lei. La prima sincronizzazione del giorno (o della settimana) tiene anche una copia di sicurezza dentro Drive; **Scarica come nuovo progetto** ne riporta una. **Progetti su Drive** riconosce i progetti già sul dispositivo e dice se sono allineati.
- **Tavolo di gioco: carte per ogni giocatore.** Un mazzo nell'area del giocatore ha **Carte per ogni giocatore** in **Prepara il tavolo**: una copia intera del set a testa, un set diverso per ogni giocatore o solo le carte con il numero del giocatore (`each`, `{seat:Rosso|Verde|Blu}`, `where=Giocatore={seat}`). **Da:** viene ora prima di **+ Aggiungi ▾**.
- **Scomponi in forme.** Un livello immagine SVG, nel template o in un'icona composta, diventa un gruppo di livelli forma (fino a 40) di cui cambiare riempimento, contorno e posizione uno per uno. Il contorno delle forme ha la casella **Tondo**.
- **Valori base dei parametri** delle variabili di testo e delle immagini composte (`defaults`), e **snap point dentro le immagini composte**, che arrivano su ogni carta che usa l'icona, in Tabletop Simulator, sul tavolo di Stella e nell'editor.
- **Il tipo del componente a colpo d'occhio.** Le schede in Componenti e nella Panoramica hanno un bollino con il tipo, e una fila **Tutti · Carte · Segnalini…** ne mostra uno solo. Le voci escluse da un filtro restano in fondo come piccoli chip sotto **Fuori dal filtro (N)**.
- **Ingrandimento nel ritaglio**, con **−** e **+**, il cursore, ⌘/Ctrl + rotella o il pizzico, **Adatta** e **Ingrandisci il ritaglio**.
- **Note scritte come testo formattato**, con **B**, _I_, **H1**, **H2**, **•**, **1.** e **‹/› Codice** per il Markdown.
- **Importa da Word.** Nei Documenti, **Importa da Word…** trasforma un file .docx in un documento, con titoli, elenchi, tabelle e immagini.
- **Nomi dei componenti a lettere.** Senza un campo per il nome, i componenti si chiamano A, B, C… invece del numero di riga.
- **Gli agenti IA costruiscono progetti più ordinati**: nuove regole nella skill e un modo per rivedere un progetto esistente.

#### Correzioni

- Fra 1080 e 1300 punti di larghezza (un iPad in orizzontale) la barra in alto non esce più dallo schermo.
- La ricerca nelle proprietà del livello mostra intero un pannello il cui titolo corrisponde; la scelta di un'immagine propone anche le variabili immagine.
- La finestra di StellaSync non esce più dal bordo destro nelle finestre strette.

## 1.18.1-beta.4

### English

#### New

- **Zoom in the crop window.** To crop a small part of a large image, zoom in with **−** and **+**, the slider or ⌘/Ctrl + wheel (and the trackpad pinch) under the pointer, and move around by dragging the image outside the rectangle, or anywhere while holding Space. **Fit** shows the whole image again, **Zoom to crop** fills the view with the rectangle; a small crop opens already zoomed. The image has more room in the window.
- **Notes written as formatted text.** Titles, lists, bold and italic look as they will, without the Markdown signs; the bar has **B**, _I_, **H1**, **H2**, **•** and **1.**. The note file stays Markdown, and **‹/› Code** shows it; tables are shown and edited from there.
- **Import from Word.** In Documents, **Import from Word…** turns a .docx file into a document: headings, bold, italic, lists, quotes, tables and images (into the assets). A window says what Word had that the document cannot hold. From Google Docs: File › Download › Microsoft Word.
- **Component names with letters.** When the template does not choose a field for the name, components are called A, B, C… Z, AA, AB… instead of the row number, which got mixed up with the number of copies. Also on the game table and in playtest reports; exported file names do not change.

### Italiano

#### Novità

- **Ingrandimento nel ritaglio.** Per ritagliare un pezzetto di un'immagine grande si ingrandisce con **−** e **+**, il cursore o ⌘/Ctrl + rotella (e il pizzico del trackpad) sotto il puntatore, e ci si sposta trascinando l'immagine fuori dal rettangolo, o dove si vuole tenendo premuta la barra spaziatrice. **Adatta** torna all'immagine intera, **Ingrandisci il ritaglio** riempie la vista con il rettangolo; un ritaglio piccolo si apre già ingrandito. L'immagine ha più spazio nella finestra.
- **Note scritte come testo formattato.** Titoli, elenchi, grassetto e corsivo si vedono come saranno, senza i segni del Markdown; la barra ha **B**, _I_, **H1**, **H2**, **•** e **1.**. Il file della nota resta in Markdown e **‹/› Codice** lo mostra; le tabelle si vedono e si modificano da lì.
- **Importa da Word.** Nei Documenti, **Importa da Word…** trasforma un file .docx in un documento: titoli, grassetto, corsivo, elenchi, citazioni, tabelle e immagini (negli asset). Una finestra dice cosa c'era in Word che il documento non può tenere. Da Google Documenti: File › Scarica › Microsoft Word.
- **Nomi dei componenti a lettere.** Quando il template non sceglie un campo per il nome, i componenti si chiamano A, B, C… Z, AA, AB… invece del numero di riga, che si confondeva con il numero di copie. Anche sul tavolo di gioco e nei resoconti dei playtest; i nomi dei file esportati non cambiano.

## 1.18.1-beta.3

### English

#### New

- **Kind of component at a glance.** In Components and in the Overview every card has a badge in its corner with the kind of component (for dice, the shape of the face). When a project has two kinds or more, a row **All · Cards · Tokens…** with the count of each kind shows one kind only; Stella remembers it for each project.
- **Filters never hide anything.** In the homes of the areas, the items left out by a filter (by kind or by name) stay at the bottom as small chips under **Outside the filter (N)**, with **Clear the filter**: a forgotten filter no longer looks like something lost.
- **AI agents build tidier projects.** The skill for AI agents has new rules for building well (fixed, field, list and formula layers set right, variables for what recurs, derived templates and variants instead of copies, formulas that read value layers) and a way to review an existing project: the agent lists what can be rationalized and applies only what you accept, checking that the cards stay the same.
- **Projects on Drive** recognizes the projects already on this device: instead of downloading them again it offers **Open**, and says whether the copy is in sync, whether Drive has a newer version, whether there are changes not yet on Drive or whether it changed on both sides. **Download another copy** is still there.

#### Fixes

- The StellaSync window no longer spills past its right edge on narrow windows.

### Italiano

#### Novità

- **Il tipo del componente a colpo d'occhio.** In Componenti e nella Panoramica ogni scheda ha nell'angolo un bollino con il tipo di componente (per i dadi, la forma della faccia). Quando un progetto ha almeno due tipi, una fila **Tutti · Carte · Segnalini…** con il numero di ciascun tipo ne mostra uno solo; Stella lo ricorda per ogni progetto.
- **I filtri non nascondono più nulla.** Nelle case delle aree le voci escluse da un filtro (per tipo o per nome) restano in fondo come piccoli chip sotto **Fuori dal filtro (N)**, con **Togli il filtro**: un filtro dimenticato non sembra più qualcosa di perso.
- **Gli agenti IA costruiscono progetti più ordinati.** La skill per gli agenti IA ha nuove regole per costruire bene (livelli fissi, campo, elenco e formula impostati giusti, variabili per ciò che si ripete, template derivati e varianti invece di copie, formule che leggono livelli valore) e un modo per rivedere un progetto esistente: l'agente elenca cosa si può razionalizzare e applica solo ciò che accetti, controllando che le carte restino uguali.
- **Progetti su Drive** riconosce i progetti già su questo dispositivo: invece di riscaricarli propone **Apri**, e dice se la copia è sincronizzata, se su Drive c'è una versione più recente, se ci sono modifiche non ancora su Drive o se è cambiata da tutte e due le parti. **Scarica un'altra copia** resta disponibile.

#### Correzioni

- La finestra di StellaSync non esce più dal bordo destro nelle finestre strette.

## 1.18.1-beta.2

### English

#### New

- **StellaSync: projects on Google Drive.** Connect your Google account in **⚙ › StellaSync…** and choose **Sync this project**: Stella keeps a copy of the project in a StellaSync folder of your Drive, while on this computer the project stays where it is. On another computer, **Projects on Drive** on the start screen downloads it into a folder of your choice, and from then on the two copies stay in sync. Google Drive for desktop is not needed. Stella syncs when a project opens, shortly after saving and when it closes, or only with **Sync now**: each moment can be turned off in the StellaSync window, on each computer. A file changed in both places keeps this computer's version and saves the other next to it, with the date. Stella only sees the files it creates (Google's `drive.file` permission), never the rest of your Drive.
- **Backups on Drive.** The first sync of the day (or of the week) also makes a backup of the project inside Drive, without uploading anything again; the last 5 are kept, and the number can be changed. **Download as a new project** gets one back in a new folder, without touching the current project.
- A folder kept by StellaSync (for example the StellaSync folder seen through Google Drive for desktop) does not open: Stella asks you to open the original project or to download it with **Projects on Drive**.
- **Game table: cards for each player.** A deck in the player area now has **Cards for each player** in **Prepare the table**: a full copy of the set each (the starting decks of deck-building games), a different set for each player (the red deck to player 1, the green one to player 2…) or only the cards with the player's number. In the table file: `each`, `{seat:Red|Green|Blue}` and `where=Player={seat}`.
- In **Prepare the table**, **From:** now comes before **+ Add ▾**: first choose the set, then add the element.

### Italiano

#### Novità

- **StellaSync: progetti su Google Drive.** Collega il tuo account Google in **⚙ › StellaSync…** e scegli **Sincronizza questo progetto**: Stella tiene una copia del progetto in una cartella StellaSync del tuo Drive, mentre su questo computer il progetto resta dov'è. Su un altro computer, **Progetti su Drive** nella schermata iniziale lo scarica in una cartella a scelta, e da lì le due copie restano allineate. Google Drive per computer non serve. Stella sincronizza all'apertura del progetto, poco dopo ogni salvataggio e alla chiusura, oppure solo con **Sincronizza ora**: ogni momento si spegne nella finestra di StellaSync, computer per computer. Un file cambiato in tutti e due i posti tiene la versione di questo computer e salva l'altra accanto, con la data. Stella vede solo i file che crea lei (permesso `drive.file` di Google), mai il resto del tuo Drive.
- **Copie di sicurezza su Drive.** La prima sincronizzazione del giorno (o della settimana) fa anche una copia del progetto dentro Drive, senza ricaricare nulla; se ne tengono le ultime 5, e il numero si cambia. **Scarica come nuovo progetto** ne riporta una in una cartella nuova, senza toccare il progetto attuale.
- Una cartella tenuta da StellaSync (per esempio la cartella StellaSync vista con Google Drive per computer) non si apre: Stella chiede di aprire il progetto originale o di scaricarlo con **Progetti su Drive**.
- **Tavolo di gioco: carte per ogni giocatore.** Un mazzo nell'area del giocatore ha ora **Carte per ogni giocatore** in **Prepara il tavolo**: una copia intera del set a testa (i mazzi iniziali dei deck building), un set diverso per ogni giocatore (il mazzo rosso al giocatore 1, il verde al giocatore 2…) o solo le carte con il numero del giocatore. Nel file del tavolo: `each`, `{seat:Rosso|Verde|Blu}` e `where=Giocatore={seat}`.
- In **Prepara il tavolo** il menu **Da:** viene ora prima di **+ Aggiungi ▾**: prima si sceglie il set, poi si aggiunge l'elemento.

## 1.18.1-beta.1

### English

#### New

- **Break into shapes.** An SVG image layer, in a template or in the editor of a layered icon, has **Break into shapes…**: the drawing becomes a group of shape layers whose fill, outline and position can be changed one by one. Up to 40 shapes; images with text, raster pictures or filters inside are refused; gradients become their average colour, with a warning first.
- **Round outline.** Shape outlines have a **Round** box for rounded ends and corners, as in line icons.
- **Default values for parameters.** In the variable window each parameter has a **default** (it was **try**): the value used when a call does not give that parameter, saved in the variable (`defaults`), for text variables and composite images.
- **Snap points inside composite images.** Snap points placed in the layers of a composite image now reach every card that uses it in an image layer, in Tabletop Simulator, on Stella's table and in the editor: they follow the icon's position, size and rotation, and their tags can read the icon's parameters (`{type}` with `medal:type=wood`).

#### Fixed

- Between 1080 and 1300 points wide (an iPad in landscape) the top bar no longer runs off the screen: below 1300 the history button and Saved step aside, below 1180 the areas go on a row of their own.
- The search in the layer properties shows a whole panel when its title matches (position finds Position and size).
- Choosing the image of an image layer (new layer, properties, card form) also offers the image variables, and the image field suggests them when you type `{`.

### Italiano

#### Novità

- **Scomponi in forme.** Un livello immagine SVG, nel template o nell'editor di un'icona composta, ha **Scomponi in forme…**: il disegno diventa un gruppo di livelli forma di cui cambiare riempimento, contorno e posizione uno per uno. Fino a 40 forme; le immagini con testo, immagini raster o filtri dentro vengono rifiutate; le sfumature diventano il loro colore medio, con un avviso prima.
- **Contorno tondo.** Il contorno delle forme ha la casella **Tondo** per estremità e angoli arrotondati, come nelle icone a tratto.
- **Valori base dei parametri.** Nella finestra della variabile ogni parametro ha un valore **base** (era **prova**): il valore usato quando un richiamo non dà quel parametro, salvato nella variabile (`defaults`), per le variabili di testo e le immagini composte.
- **Snap point dentro le immagini composte.** Gli snap point messi nei livelli di un'immagine composta ora arrivano su ogni carta che la usa in un livello immagine, in Tabletop Simulator, sul tavolo di Stella e nell'editor: seguono posizione, misura e rotazione dell'icona, e i loro tag possono leggere i parametri dell'icona (`{tipo}` con `medaglione:tipo=legno`).

#### Corretto

- Fra 1080 e 1300 punti di larghezza (un iPad in orizzontale) la barra in alto non esce più dallo schermo: sotto i 1300 la cronologia e «Salvato» si fanno da parte, sotto i 1180 le aree vanno su una riga loro.
- La ricerca nelle proprietà del livello mostra intero un pannello il cui titolo corrisponde (posizione trova Posizione e dimensioni).
- La scelta dell'immagine di un livello immagine (livello nuovo, proprietà, modulo della carta) propone anche le variabili immagine, e il campo dell'immagine le suggerisce scrivendo `{`.

## 1.18.0

### English

This version gathers the 1.18.0 betas: a new interface for whoever opens Stella for the first time, with four areas, homes made of cards, guided paths and a new example, Marvels.

#### New

- **Four areas.** The top bar has **Overview**, **Components**, **Documents** and **Playtest**. A project opens on the Overview: what to do next, warnings, and a row of small cards for each area. **Manage the project** is a large button at its top right.
- **Homes made of cards instead of the sidebar.** Components, Documents and Playtest open on a home of their own, with large cards and a preview (the first cards of a component, the top of a document, the first lines of a note, a table at the start of a game). Cards are reordered by dragging, sorted by name or filtered; **⋯** or a right click opens their menu. The name with ▾ of the open component or document lists the others.
- **Component = set + template.** A component opens with its name, kind, size and number of elements on top, and two tabs: the elements (Cards, Tokens…) and **Template**. **New component** creates the set and its template in one window. Every card has a **⋯** menu that says what it acts on; the whole-component tools are in **More ▾**; **Search cards** holds filter and order.
- **Styles and variables** open in a panel over the left side, from the button next to the name; × , Esc or a click outside close it.
- **Search a function** (⌘K / Ctrl+K): app functions, guide chapters and videos, with what to do when a function is not available yet.
- **Guided paths.** Eight small real jobs, done one step at a time in your own project: what changes from card to card, your first component, a different image on each card, icons in the text, a test PDF, Tabletop Simulator, the rulebook with a card inside, a test game. They are in the Overview, under What do you want to do now?, and in the search.
- **A new example: Marvels.** Explore the example offers Marvels, simple, included in Stella, and Marvels, complete, downloaded from the site the first time (about 12 MB).
- **Pick a piece in an automation.** `pick @table set=Players "Who gets the ball?"` lets whoever presses the button tap one of the highlighted pieces; the chosen piece is `@this` for the following lines, such as `move @ball to=@this`.

#### Improved

- **Fewer things on screen at once.** Less used command groups (editor guides and tools, other items of the project menu, table rules and bots) sit closed behind a button and stay open until you close them. The property panels of a layer start closed, with the essential properties of the layer type on top; **Takes the value from: Field** replaces **Value on components: Column**.
- **The project name opens the project menu**, with the shortcuts; a button next to it closes the project. Playtest commands are buttons in the Playtest area.
- **Narrow windows, tablets and phones.** The top bar adapts to the width of the window (language choice included); touch gets taller buttons, long press menus, pinch and pan in the template editor; on a phone windows and the chosen card open full screen.
- **Keyboard.** Arrows, Home and End move through menu items; after Esc the focus goes back to the button that opened a menu or a window.

#### Fixed

- `move` with a named card or pawn finds it where it is now, and `to=@<name>` goes to where that piece is now.
- Typing `{` in a short card field keeps the field and its suggestions open; translated fields (effect@en) are shown formatted, with the variables in their language.
- Layered icons called with parameters count as used, follow renames, and are no longer reported as missing images when exporting; in the icon editor the layers that are not parameters are fixed.
- An empty document can be written by clicking on the page; windows opened from Styles and variables are no longer hidden behind the panel; More ▾ closes when one of its items opens a window.
- In the web version, project fonts in WOFF2 files named like Google Fonts downloads get their full family name.

### Italiano

Questa versione raccoglie le beta della 1.18.0: un'interfaccia nuova per chi apre Stella la prima volta, con quattro aree, case a schede, percorsi guidati e un nuovo esempio, Meraviglie.

#### Novità

- **Quattro aree.** La barra in alto ha **Panoramica**, **Componenti**, **Documenti** e **Playtest**. Il progetto si apre sulla Panoramica: che cosa fare adesso, gli avvisi e una riga di piccole schede per ogni area. **Gestisci il progetto** è un pulsante grande in alto a destra.
- **Case a schede al posto della barra laterale.** Componenti, Documenti e Playtest si aprono su una casa loro, con schede grandi e un'anteprima (le prime carte di un componente, la cima di un documento, le prime righe di una nota, un tavolo all'inizio della partita). Le schede si riordinano trascinandole, si ordinano per nome o si filtrano; **⋯** o il tasto destro aprono il loro menu. Il nome con ▾ del componente o del documento aperto elenca gli altri.
- **Componente = set + template.** Un componente si apre con nome, tipo, misura e numero di elementi in alto, e due schede: gli elementi (Carte, Segnalini…) e **Template**. **Nuovo componente** crea set e template in una finestra sola. Ogni carta ha un menu **⋯** che dice su che cosa agisce; gli strumenti di tutto il componente sono in **Altro ▾**; **Cerca carte** contiene filtro e ordine.
- **Stili e variabili** si aprono in un pannello sopra il lato sinistro, dal pulsante accanto al nome; si chiude con ×, Esc o un clic fuori.
- **Cerca una funzione** (⌘K / Ctrl+K): funzioni dell'app, capitoli della guida e video, con che cosa fare quando una funzione non è ancora disponibile.
- **Percorsi guidati.** Otto piccoli lavori veri, fatti un passo alla volta nel tuo progetto: cosa cambia da una carta all'altra, il primo componente, un'immagine diversa per ogni carta, icone nel testo, un PDF di prova, Tabletop Simulator, il regolamento con una carta dentro, una partita di prova. Sono nella Panoramica, sotto Che cosa vuoi fare adesso?, e nella ricerca.
- **Un esempio nuovo: Meraviglie.** Esplora l'esempio propone Meraviglie semplice, incluso in Stella, e Meraviglie completo, scaricato dal sito la prima volta (circa 12 MB).
- **Scegliere un pezzo in un'automazione.** `pick @table set=Cestisti "A chi passi la palla?"` fa toccare a chi preme il pulsante uno dei pezzi evidenziati; il pezzo scelto è `@this` per le righe dopo, come `move @pallone to=@this`.

#### Migliorato

- **Meno cose sullo schermo insieme.** I gruppi di comandi meno usati (guide e strumenti dell'editor, altre voci del menu del progetto, regole e bot del tavolo) stanno chiusi in un tasto e restano aperti finché non li richiudi. I pannelli delle proprietà di un livello partono chiusi, con in alto le proprietà essenziali del tipo di livello; **Prende il valore da: Campo** sostituisce **Valore sui componenti: Colonna**.
- **Il nome del progetto apre il menu del progetto**, con le scorciatoie; un tasto accanto chiude il progetto. I comandi del playtest sono pulsanti nell'area Playtest.
- **Finestre strette, tablet e telefoni.** La barra in alto si adatta alla larghezza della finestra (scelta della lingua compresa); al tocco pulsanti più alti, menu con la pressione lunga, pizzico e spostamento nell'editor del template; sul telefono finestre e carta scelta a tutto schermo.
- **Tastiera.** Frecce, Home e Fine scorrono le voci dei menu; dopo Esc il fuoco torna al tasto che ha aperto un menu o una finestra.

#### Corretto

- `move` con una carta o una pedina con nome la trova dove sta adesso, e `to=@<nome>` va dove quel pezzo sta adesso.
- Scrivendo `{` in un campo corto della carta il campo e i suggerimenti restano aperti; i campi tradotti (effetto@en) si vedono formattati, con le variabili nella loro lingua.
- Le icone composte richiamate con i parametri risultano usate, seguono le rinomine e non sono più segnalate come immagini mancanti all'esportazione; nell'editor dell'icona i livelli che non sono parametri sono fissi.
- Un documento vuoto si scrive con un clic sulla pagina; le finestre aperte da Stili e variabili non restano più dietro il pannello; Altro ▾ si chiude quando una sua voce apre una finestra.
- Nella versione web i font del progetto in file WOFF2 con i nomi dei download di Google Fonts prendono il nome intero della famiglia.

## 1.18.0-beta.4

### English

#### Changed

- **No more sidebar.** Components, Documents and Playtest open on a home of their own, with cards: **Open**, **⋯** (also with a right click) and, on each section, **Chosen order** / **By name** and **Filter**. With the chosen order you reorder the cards by dragging them, and the order is saved in the project. A click on the area, even the one already open, takes you back to its home.
- **The name with ▾** of the open component or document lists the others, to switch from one to another without going back.
- **Styles and variables** opens over the left side, from the button next to the name of the component, in the Components home and in documents; × or Esc close it.
- The **Overview** is now a summary: what to do next, and a row of small cards for each area, with **Other (N)** leading to the area.
- Cards in the homes are larger and show a preview: the cards of a component, the top of the first page of a document, the first lines of a note, the table as it is at the start of a game.
- **Manage the project** is a large button at the top right of the Overview.
- The **Cards** / **Template** tabs of a component look like the app's other switches.

### Italiano

#### Modifiche

- **Niente più barra laterale.** Componenti, Documenti e Playtest si aprono su una casa a schede: **Apri**, **⋯** (anche con il tasto destro) e, su ogni sezione, **Ordine scelto** / **Per nome** e **Filtra**. Con l'ordine scelto le schede si riordinano trascinandole, e l'ordine si salva nel progetto. Un clic sull'area, anche su quella già aperta, riporta alla sua casa.
- **Il nome con ▾** del componente o del documento aperto elenca gli altri, per passare dall'uno all'altro senza tornare indietro.
- **Stili e variabili** si apre sopra il lato sinistro, dal pulsante accanto al nome del componente, nella casa dei Componenti e nei documenti; si chiude con × o Esc.
- La **Panoramica** ora è un riassunto: che cosa fare adesso e una riga di piccole schede per ogni area, con **Altro (N)** che porta all'area.
- Le schede delle case sono più grandi e mostrano un'anteprima: le carte di un componente, la cima della prima pagina di un documento, le prime righe di una nota, il tavolo com'è all'inizio della partita.
- **Gestisci il progetto** è un pulsante grande in alto a destra nella Panoramica.
- Le schede **Carte** / **Template** di un componente hanno lo stile degli altri selettori dell'app.

## 1.18.0-beta.3

### English

#### Changed

- **Commands that open on request.** Some groups of less used commands now sit closed behind a button and stay open, also after a restart, until you close them: **Guides** in the bottom bar of the template editor (bleed, safe area, grid, snapping), **›** next to the editor tools (Grid, Value, Snap), **Other items** in the project menu, **Show all templates** in the sidebar, **Rules and bots…** in Prepare the table. What the project already uses stays in sight, and the search finds everything. If you used Stella before this version you find them all open, as before.
- The property panels of a template layer start closed every time you choose a layer, and you open the one you need; **Tabletop Simulator** (snap point) is now one of them, with ✓ when the layer has a snap point.
- The **Template** field of a single card shows only when the card has a template of its own; otherwise choose it from the card's **⋯** menu.
- **On a phone** windows and the chosen card open full screen, a tap no longer shows the tooltip of the button, and **Saved** shows up only when there is something to save.

### Italiano

#### Modifiche

- **Comandi che si aprono a richiesta.** Alcuni gruppi di comandi meno usati ora stanno chiusi in un tasto e, una volta aperti, restano aperti, anche dopo un riavvio, finché non li richiudi: **Guide** nella barra in basso dell'editor del template (abbondanza, area sicura, griglia, aggancio), **›** accanto agli strumenti dell'editor (Griglia, Valore, Snap), **Altre voci** nel menu del progetto, **Mostra tutti i template** nella barra laterale, **Regole e bot…** in Prepara il tavolo. Ciò che il progetto usa già resta in vista, e la ricerca trova tutto. Chi usava Stella prima di questa versione li trova tutti aperti, come prima.
- I pannelli delle proprietà di un livello del template sono chiusi ogni volta che si sceglie un livello, e si apre quello che serve; anche **Tabletop Simulator** (snap point) è uno di loro, con ✓ quando il livello ha uno snap point.
- Il campo **Template** di una singola carta compare solo se la carta ha un template suo; altrimenti si sceglie dal menu **⋯** della carta.
- **Sul telefono** le finestre e la carta scelta si aprono a tutto schermo, un tocco non mostra più il suggerimento del tasto e **Salvato** compare solo quando c'è da salvare.

## 1.18.0-beta.2

### English

#### Changed

- **The project name opens the project menu.** The **Project ▾** button is gone: a click on the name of the project, on the left of the top bar, opens the same commands, in groups that open one at a time and in a new order: Project, File, Data, Safety, Exchange.
- **AI tools from the Help window.** **AI tools…** is also at the bottom of the **Help** window, so it can be reached from the start screen too.
- The videos for the current screen, in the **Help** window, start closed.
- **Playtest from its area.** The **Playtest ▾** menu of the top bar is gone: recording a game on Tabletop Simulator, playing on a Stella table, pasting answers from an email and comparing games are buttons on the page of the **Playtest** area. With fewer buttons, the top bar keeps **Help** in sight also on narrower windows; only on phones undo, export and help are gathered under **⋯**.
- **Component header.** A set opens with its name, kind, size and number of elements on top, and two tabs: the elements (Cards, Tokens…) and **Template**. The Template tab says which sets use that template, and warns when other sets share it. A template opened on its own shows the sets that use it.
- **Components in the sidebar.** In the Components area the sidebar lists the components (the sets) and stays on the open one also in its Template tab; + creates a new component. **Used by all** gathers images, styles, icons and texts. Templates appear only under **Unused templates** when nothing uses them (no component, no single card, no derived template): the template of a component opens from its tab.
- **Card menu and More ▾.** In the grid every card has a **⋯** menu (also with a right click): duplicate, copy, paste after, copies, another template, delete. It always says what it acts on: "this card only" or "3 cards". The whole-component tools (fields, statistics, checks, template) are in **More ▾** next to the new **Search cards…** field, which holds two small buttons: the column to search in and the order of the cards. So the set opens with a single row of buttons. The ⋯ of the set moved next to its name.
- **New component.** One window creates a component: the name, then a new template (kind, size, starting layout, already on the classic one) or an existing one. With a new template the set and its template are created together and the Template tab opens. The Help's first steps start from here.
- **Essential properties.** The properties panel shows on top the few items used most for the selected layer type (for a text font, size, color and alignment); the other sections are panels that open one at a time, with the number of items they hold. **↑** on an item brings it among the essentials, **×** sends it back; the choice is remembered for each layer type. The **Advanced** groups are gone.
- **Takes the value from: Field.** The top of a layer's properties now reads **Takes the value from** (it was **Value on components**), and the first choice is **Field** instead of **Column**, the word used for the components' data everywhere else.
- **Template editor by touch.** On a tablet two fingers zoom the canvas, one finger on an empty spot moves the view (with the mouse it still draws the selection box) and the layer handles are twice as big.

### Italiano

#### Modifiche

- **Il nome del progetto apre il menu del progetto.** Il pulsante **Progetto ▾** non c'è più: un clic sul nome del progetto, a sinistra nella barra in alto, apre gli stessi comandi, in gruppi che si aprono uno alla volta e in un ordine nuovo: Progetto, File, Dati, Sicurezza, Scambio.
- **Strumenti IA dalla finestra Aiuto.** **Strumenti IA…** è anche in fondo alla finestra **Aiuto**, così si raggiunge anche dalla schermata d'ingresso.
- I video per la schermata aperta, nella finestra **Aiuto**, partono chiusi.
- **Il playtest dalla sua area.** Il menu **Playtest ▾** della barra in alto non c'è più: registrare una partita su Tabletop Simulator, giocare su un tavolo di Stella, incollare le risposte da una mail e confrontare le partite sono pulsanti nella pagina dell'area **Playtest**. Con meno pulsanti la barra in alto tiene **Aiuto** in vista anche nelle finestre più strette; solo sul telefono annulla, esporta e aiuto si raccolgono sotto **⋯**.
- **Intestazione del componente.** Un set si apre con nome, tipo, misura e numero di elementi in alto, e due schede: gli elementi (Carte, Segnalini…) e **Template**. La scheda Template dice quali set usano quel template e avvisa quando lo condividono altri set. Un template aperto da solo mostra i set che lo usano.
- **Componenti nella barra laterale.** Nell'area Componenti la barra laterale elenca i componenti (i set) e resta sul componente aperto anche nella sua scheda Template; il + crea un componente nuovo. **Usati da tutti** raccoglie immagini, stili e icone e testi. I template compaiono solo sotto **Template non usati** quando non li usa nessuno (né un componente, né una singola carta, né un template derivato): il template di un componente si apre dalla sua scheda.
- **Menu della carta e Altro ▾.** Nella griglia ogni carta ha un menu **⋯** (anche con il tasto destro): duplica, copia, incolla dopo, copie, un altro template, elimina. Dice sempre su che cosa agisce: «solo questa carta» o «3 carte». Gli strumenti di tutto il componente (campi, statistiche, controlli, template) sono in **Altro ▾** accanto al nuovo campo **Cerca carte…**, che ha dentro due tastini: la colonna in cui cercare e l'ordine delle carte. Così il set si apre con una riga sola di pulsanti. Il ⋯ del set è passato accanto al suo nome.
- **Nuovo componente.** Una finestra sola crea un componente: il nome, poi un template nuovo (tipo, misure, disposizione di partenza, già sulla classica) o un template esistente. Con un template nuovo set e template nascono insieme e si apre la scheda Template. I primi passi dell'Aiuto partono da qui.
- **Proprietà essenziali.** Il pannello delle proprietà mostra in alto le poche voci più usate per il tipo di livello scelto (per un testo font, dimensione, colore e allineamento); le altre sezioni sono pannelli che si aprono uno alla volta, con il numero di voci che contengono. **↑** su una voce la porta fra le essenziali, **×** la rimanda indietro; la scelta si ricorda per ogni tipo di livello. I gruppi **Avanzate** non ci sono più.
- **Prende il valore da: Campo.** In cima alle proprietà di un livello ora c'è scritto **Prende il valore da** (era **Valore sui componenti**), e la prima scelta è **Campo** invece di **Colonna**, la parola usata per i dati dei componenti nel resto del programma.
- **Editor del template con il tocco.** Su un tablet due dita ingrandiscono la tela, un dito sul vuoto sposta la vista (con il mouse disegna ancora il rettangolo di selezione) e le maniglie dei livelli sono grandi il doppio.

## 1.18.0-beta.1

### English

#### New

- **Four areas and a home for the project.** The top bar now has four areas: **Overview**, **Components**, **Documents** and **Playtest**. A project opens on Overview, a page with a tile for each component (first cards, size, buttons for the cards and the template), the documents, the game tables and the most frequent next steps. The sidebar shows only the sections of the open area. Nothing was removed: every function is where it was, inside its area, and **Manage the project** still lists everything.
- **Narrow windows and touch.** The top bar adapts to the width of the window: below 1400 points the less used menus are gathered under **⋯**, below 1080 the areas have a row of their own and the sidebar becomes a drawer, below 700 the areas sit in a bar at the bottom. On touch screens buttons are taller and a long press opens the right-click menus. The screens inside each area (cards, template editor, game table) are not adapted yet.
- **Search a function.** A new field in the top bar, also opened with ⌘K / Ctrl+K: write what you want to do and choose among the functions of the app (create a set, a template, a document, export, back up, the items of the **Project** menu…), the chapters of the guide and the video tutorials. Each result has an icon for its kind. A chapter of the guide opens inside the Help window, with its text and images. A function that cannot be used at that moment says when it becomes available. In the desktop app the search is also in the **Help** menu and the four areas in the **View** menu. The search ignores capitals and accents and tolerates plurals and small typos; arrows and Enter work from the keyboard.

### Italiano

#### Novità

- **Quattro aree e una casa per il progetto.** La barra in alto ha ora quattro aree: **Panoramica**, **Componenti**, **Documenti** e **Playtest**. Il progetto si apre sulla Panoramica, una pagina con un riquadro per ogni componente (prime carte, misura, pulsanti per le carte e il template), i documenti, i tavoli di gioco e i passi successivi più frequenti. La barra laterale mostra solo le sezioni dell'area aperta. Non è stato tolto nulla: ogni funzione è dov'era, dentro la sua area, e **Gestisci il progetto** elenca ancora tutto.
- **Finestre strette e tocco.** La barra in alto si adatta alla larghezza della finestra: sotto i 1400 punti i menu meno usati si raccolgono sotto **⋯**, sotto i 1080 le aree hanno una riga loro e la barra laterale diventa un cassetto, sotto i 700 le aree stanno in una barra in basso. Sugli schermi tattili i pulsanti sono più alti e la pressione lunga apre i menu del tasto destro. Le schermate dentro ogni area (carte, editor del template, tavolo di gioco) non sono ancora adattate.
- **Cerca una funzione.** Un campo nuovo nella barra in alto, che si apre anche con ⌘K / Ctrl+K: scrivi che cosa vuoi fare e scegli fra le funzioni dell'app (creare un set, un template, un documento, esportare, fare una copia di sicurezza, le voci del menu **Progetto**…), i capitoli della guida e i video tutorial. Ogni risultato ha un'icona per il suo tipo. Un capitolo della guida si apre dentro la finestra Aiuto, con il testo e le immagini. Una funzione che in quel momento non si può usare dice quando torna disponibile. Nell'app per computer la ricerca è anche nel menu **Aiuto** e le quattro aree nel menu **Vista**. La ricerca non bada a maiuscole e accenti e tollera plurali e piccoli refusi; frecce e Invio funzionano dalla tastiera.

## 1.17.0

### English

This version gathers the 1.17.0 betas: writing without code, documents edited on the page, and icons made of several layers.

#### New

- **Writing panel.** Long card texts are shown formatted in the form, and a click opens a large panel under the grid or the table, with the preview still visible; in the template editor it opens under the canvas. Bold, italic, color, style and **Aa Format…** from a bar; icons, variables and fields go in as tokens, and a click on a token opens it (parameters, a color for a simple icon). The markup stays hidden behind **‹/› Code** and the file does not change.
- **Create without leaving the set.** **+ Icon → New icon…** makes an icon on the spot; **+ Variable → Save selection as variable…** turns the selected text into a text variable, with the card fields and numbers it uses as parameters; **Style → Save as style…** saves the format of the text as a project style.
- **Three kinds of icon.** A new icon first asks for its kind: **Simple image**; **Number or text on top**, a value written on an image or a shape (coins, points, costs); or **Composite image**, several images, shapes and texts in layers, edited in the template editor, with parameters (`{cost:3}`). A composite icon works in texts and as the source of an image layer, and **Save as icon…** turns a group of the template editor into one.
- **Variable window, redone.** It opens docked to the left so the cards in the preview change while you choose: a large sample, the everyday choices with dots and buttons, the writing panel for texts, and the rest under **More** and **‹/› Code**. In the sidebar, variables become **Icons & texts**, with **All**, **Icons**, **Texts**, **Colors** and **Values**.
- **Variables with named parameters.** `Give {give}, get {get}` is called with names in any order, `{trade:give=3:get=1}`, or in order as before, `{trade:3:1}`; `;` also separates arguments and double quotes keep one whole. Renaming a parameter updates the calls across the project; **Give names to {1}, {2}…** converts old variables.
- **Documents: work on the page.** A click on a heading, paragraph, list item or note lets you type right there, with a format bar above the page; a click on a component, image, table, box, anatomy or table setup selects it, to edit, align, resize, move or delete it. **+** and **+ Add** insert blocks, **⠿** drags them. The code is hidden by default (**Show code**); the file format does not change.
- **Import from Card Creator**, from **Import… › Tabletop Creator / Card Creator**: blueprints become templates and sets become sheets.

#### Improved

- **Imports download their Google Fonts**, with the weights they use.
- **Safari, iPad and iPhone**: colored icons, badges with a shape and the `---` line in card texts appear as in the desktop app.
- **Color picker**: **More color…** opens Stella's picker, which now has **OK** and **Save as project color…** everywhere.
- **Icon flip** is chosen with four icon buttons; light lines separate the fields in the creation boxes.

#### Fixed

- A tinted image layer with a shadow or bevel lost its tint.
- A semi-transparent tint on an icon or on its background image now lets the image show through, as on image layers.
- In the writing panel menus every icon showed the same drawing; icons that are image files were marked as errors in a variable's text.

### Italiano

Questa versione raccoglie le beta della 1.17.0: scrivere senza codice, documenti modificati sulla pagina e icone fatte di più livelli.

#### Novità

- **Pannello di scrittura.** I testi lunghi della carta si vedono formattati nel modulo, e un clic apre un pannello grande sotto la griglia o la tabella, con l'anteprima sempre visibile; nell'editor del template si apre sotto la tela. Grassetto, corsivo, colore, stile e **Aa Formatta…** da una barra; icone, variabili e campi entrano come gettoni, e un clic su un gettone lo apre (parametri, un colore per un'icona semplice). Il markup resta nascosto dietro **‹/› Codice** e il file non cambia.
- **Creare senza uscire dal set.** **+ Icona → Nuova icona…** crea un'icona sul posto; **+ Variabile → Salva la selezione come variabile…** trasforma il testo scelto in una variabile di testo, con i campi e i numeri che usa come parametri; **Stile → Salva come stile…** salva la formattazione del testo come stile del progetto.
- **Tre tipi di icona.** Una nuova icona chiede prima il tipo: **Immagine semplice**; **Numero o testo sopra**, un valore scritto sopra un'immagine o una forma (monete, punti, costi); oppure **Immagine composta**, più immagini, forme e testi a livelli, modificata nell'editor dei template, con i parametri (`{costo:3}`). Un'icona composta funziona nei testi e come sorgente di un livello immagine, e **Salva come icona…** trasforma in icona un gruppo dell'editor dei template.
- **Finestra della variabile, rifatta.** Si apre attaccata a sinistra, così le carte nell'anteprima cambiano mentre scegli: un esempio grande, le scelte di tutti i giorni a pallini e pulsanti, il pannello di scrittura per i testi, e il resto sotto **Altro** e **‹/› Codice**. Nella barra laterale le variabili diventano **Icone e testi**, con **Tutti**, **Icone**, **Testi**, **Colori** e **Valori**.
- **Variabili con parametri con nome.** `Dai {dai}, ricevi {ricevi}` si richiama con i nomi in qualsiasi ordine, `{scambia:dai=3:ricevi=1}`, oppure in ordine come prima, `{scambia:3:1}`; anche `;` divide gli argomenti e le virgolette ne tengono intero uno. Rinominare un parametro aggiorna i richiami in tutto il progetto; **Dai un nome a {1}, {2}…** converte le variabili vecchie.
- **Documenti: si lavora sulla pagina.** Un clic su un titolo, un paragrafo, una voce di elenco o una nota permette di scrivere lì, con una barra di formattazione sopra la pagina; un clic su un componente, un'immagine, una tabella, un riquadro, un'anatomia o uno schema del tavolo lo sceglie, per modificarlo, allinearlo, ridimensionarlo, spostarlo o eliminarlo. **+** e **+ Aggiungi** inseriscono blocchi, **⠿** li trascina. Il codice di base è nascosto (**Mostra il codice**); il formato del file non cambia.
- **Importazione da Card Creator**, da **Importa… › Tabletop Creator / Card Creator**: i blueprint diventano template e i set diventano fogli.

#### Migliorie

- **Le importazioni scaricano i loro Google Font**, con i pesi usati.
- **Safari, iPad e iPhone**: icone colorate, badge con una forma e la riga `---` nei testi delle carte si vedono come nell'app per computer.
- **Selettore colore**: **Altro colore…** apre il selettore di Stella, che ha ora **OK** e **Salva come colore del progetto…** ovunque.
- **Ribaltamento dell'icona** con quattro pulsanti a icona; linee leggere separano i campi nei riquadri di creazione.

#### Correzioni

- Un livello immagine colorato con ombra o rilievo perdeva la tinta.
- Una tinta semitrasparente su un'icona o sulla sua immagine di sfondo ora lascia vedere l'immagine, come nei livelli immagine.
- Nei menu del pannello di scrittura tutte le icone mostravano lo stesso disegno; le icone che sono file d'immagine erano segnate come errori nel testo di una variabile.

## 1.17.0-beta.4

### English

#### Improved

- **Writing panel**: a saved text with `{1}`, `{2}` (parameters without names) now shows one box per value when you click its token; previews show `x` for parameters without a value; the text of a template layer is shown formatted in the properties panel, and a click opens the writing panel; the Format box fits narrow windows.
- **Color picker**: **More color…** in the new boxes opens Stella's picker instead of the system one, and the picker now has **OK** and **Save as project color…** everywhere.
- **Icon flip** is chosen with four icon buttons.
- **Safari, iPad and iPhone**: colored icons, badges with a shape and the `---` line in card texts now appear as in the desktop app.

#### Fixed

- A tinted image layer with a shadow or bevel lost its tint.

### Italiano

#### Migliorie

- **Pannello di scrittura**: un testo salvato con `{1}`, `{2}` (parametri senza nome) mostra una casella per valore quando si clicca il suo gettone; le anteprime mostrano `x` al posto dei parametri senza valore; il testo di un livello del template si vede formattato nel pannello delle proprietà e un clic apre il pannello di scrittura; il riquadro Formatta si adatta alle finestre strette.
- **Selettore colore**: **Altro colore…** nei riquadri nuovi apre il selettore di Stella invece di quello di sistema, e il selettore ha ora **OK** e **Salva come colore del progetto…** ovunque.
- **Ribaltamento dell'icona** con quattro pulsanti a icona.
- **Safari, iPad e iPhone**: icone colorate, badge con una forma e la riga `---` nei testi delle carte ora si vedono come nell'app per computer.

#### Corretto

- Un livello immagine colorato con ombra o rilievo perdeva la tinta.

## 1.17.0-beta.3

### English

#### New

- **Import from Card Creator.** Projects made with Card Creator, the Pixelatto program Tabletop Creator grew from, are imported from the Tabletop Creator window (**Import… › Tabletop Creator / Card Creator**, or by dragging the folder onto the start screen): choose the folder with the `.cc` file. Each blueprint becomes a template, with a group for each of its layers and the panels as layers placed where they appear on the card; each set becomes a sheet, with a column only for what a card changes from its blueprint (text, image, tint, zoom, offset, visibility). Images in `assets/images` are copied, library icons come from the app catalogs, the **Border** material becomes rounded corners with a thin outline. Text size is converted approximately and text shrinks to fit, as in Card Creator.

#### Improved

- **Imports download their Google Fonts.** Importing from Tabletop Creator or Card Creator downloads into the new project the fonts of the texts that are on Google Fonts, with the weights they use; only the others are listed as fonts to install.

### Italiano

#### Novità

- **Importazione da Card Creator.** I progetti fatti con Card Creator, il programma di Pixelatto da cui è nato Tabletop Creator, si importano dalla finestra di Tabletop Creator (**Importa… › Tabletop Creator / Card Creator**, o trascinando la cartella nella schermata iniziale): si sceglie la cartella con il file `.cc`. Ogni blueprint diventa un template, con un gruppo per ciascuno dei suoi livelli e i pannelli come livelli messi dove stanno sulla carta; ogni set diventa un foglio, con una colonna solo per ciò che una carta cambia rispetto al blueprint (testo, immagine, tinta, zoom, spostamento, visibilità). Le immagini di `assets/images` si copiano, le icone della libreria si prendono dai cataloghi dell'app, il materiale **Border** diventa angoli arrotondati con un sottile contorno. La dimensione del testo è convertita in modo approssimato e il testo si riduce per entrare, come in Card Creator.

#### Migliorie

- **Le importazioni scaricano i loro Google Font.** Importando da Tabletop Creator o da Card Creator, i font dei testi che sono su Google Fonts si scaricano nel nuovo progetto, con i pesi usati; restano da installare solo gli altri.

## 1.17.0-beta.2

### English

#### New

- **Writing panel**: long card texts are shown formatted in the form, and a click opens a large panel under the grid or the table, with the preview still visible. Bold, italic, color and style from a bar; icons, variables and fields go in as tokens, and a click on a token opens it (a variable shows one box per named parameter). The markup stays hidden behind **‹/› Code** and the file does not change. In the template editor the same panel opens under the canvas.
- **Writing panel: Aa Format…** formats the selected text from a box in the panel: color, weight, outline, size and background (a shape or an image), with **More…** for the full format window.
- **Create from the writing panel**: **+ Icon → New icon…** makes an icon on the spot (image, color, background shape, image or icon and its color, size, and under **More** rotation, flip, opacity, outline and the other settings; the name comes from the image) and inserts it; **+ Variable → Save selection as variable…** turns the selected text into a text variable, with the card fields it uses (and, if you choose, the numbers written in it) as named parameters, and puts the call in its place; **Style → Save as style…** saves the color and format of the text under the cursor, bold and italic included, as a project style and applies it.
- **Variable window, redone**: it opens docked to the left and leaves the app visible, so the cards in the preview change while you choose. A large sample at the top, the everyday choices with dots and buttons (an icon's image, color, background and size), the writing panel for texts with **+ Parameter**, and the rest under **More** and **‹/› Code**, closed by default. In the sidebar, variables become **Icons & texts**, with **All**, **Icons**, **Texts**, **Colors** and **Values** to show one type at a time.

### Italiano

#### Novità

- **Pannello di scrittura**: i testi lunghi della carta si vedono formattati nel modulo, e un clic apre un pannello grande sotto la griglia o la tabella, con l'anteprima sempre visibile. Grassetto, corsivo, colore e stile da una barra; icone, variabili e campi entrano come gettoni, e un clic su un gettone lo apre (una variabile mostra una casella per ogni parametro con nome). Il markup resta nascosto dietro **‹/› Codice** e il file non cambia. Nell'editor del template lo stesso pannello si apre sotto la tela.
- **Pannello di scrittura: Aa Formatta…** formatta il testo scelto da un riquadro nel pannello: colore, peso, contorno, misura e sfondo (una forma o un'immagine), con **Altro…** per la finestra di formattazione completa.
- **Creare dal pannello di scrittura**: **+ Icona → Nuova icona…** crea un'icona sul posto (immagine, colore, sfondo a forma, immagine o icona con il suo colore, misura, e sotto **Altro** rotazione, ribaltamento, opacità, contorno e le altre impostazioni; il nome viene dall'immagine) e la inserisce; **+ Variabile → Salva la selezione come variabile…** trasforma il testo scelto in una variabile di testo, con i campi della carta che usa (e, se vuoi, i numeri scritti) come parametri con nome, e mette il richiamo al suo posto; **Stile → Salva come stile…** salva colore e formattazione del testo dove sta il cursore, grassetto e corsivo compresi, come stile del progetto e lo applica.
- **Finestra della variabile, rifatta**: si apre attaccata a sinistra e lascia visibile l'app, così le carte nell'anteprima cambiano mentre scegli. In alto un esempio grande, sotto le scelte di tutti i giorni a pallini e pulsanti (immagine, colore, sfondo e misura di un'icona), il pannello di scrittura per i testi con **+ Parametro**, e il resto sotto **Altro** e **‹/› Codice**, chiusi di base. Nella barra laterale le variabili diventano **Icone e testi**, con **Tutti**, **Icone**, **Testi**, **Colori** e **Valori** per vedere un tipo alla volta.

## 1.17.0-beta.1

### English

#### New

- **Documents: work on the page.** A click on a heading, paragraph, list item or note lets you type right there, with bold, italic, underline, styles, **Format…** and icons with their thumbnails in the bar above the page; Enter starts a new paragraph or list item. A click on a component, image, table, box, anatomy or table setup selects it: **Edit…** (or a double click) opens its window, ◧ ▣ ◨ align images and components, and the corner handles change their width; boxes, tables, anatomies and table setups widen from a handle on either side. Over each block, **+** adds a block below and **⠿** drags it somewhere else; **+ Add** inserts headings, paragraphs, lists, notes, lines, components, images, tables, boxes, anatomies and table setups; ↑ ↓, **Duplicate** and **Delete** work on the selected block. The code is hidden by default: **Show code** opens it beside the page, as before. The file format does not change, and only the block you touch is rewritten.

#### Improved

- **Variables with named parameters.** In a text variable's window, **Add parameter** gives each parameter a name, written in the text between braces: `Give {give}, get {get}`. A card calls it with names, in any order, `{trade:give=3:get=1}` or `{trade:get=1:give=3}`, or in order as before, `{trade:3:1}`; arguments can also be separated by `;` as in Excel (`{trade:3;1}`) or, before a name, by a space (`{trade:give=3 get=1}`), and double quotes keep an argument with `:` or `;` whole (`{effect:"Draw: 2 cards"}`); plurals become `{give|coin|coins}`. Each parameter has its own try value for the preview, the suggestions offer the names still to give after `{trade:`, a missing parameter is reported by name, and renaming a parameter updates the calls across the project. Variables with `{1}`, `{2}` keep working, and **Give names to {1}, {2}…** converts them.

### Italiano

#### Novità

- **Documenti: si lavora sulla pagina.** Un clic su un titolo, un paragrafo, una voce di elenco o una nota permette di scrivere lì, con grassetto, corsivo, sottolineato, stili, **Formatta…** e icone con la loro miniatura nella barra sopra la pagina; Invio comincia un paragrafo o una voce nuova. Un clic su un componente, un'immagine, una tabella, un riquadro, un'anatomia o uno schema del tavolo lo sceglie: **Modifica…** (o un doppio clic) apre la sua finestra, ◧ ▣ ◨ allineano immagini e componenti e le maniglie negli angoli ne cambiano la larghezza; riquadri, tabelle, anatomie e schemi si allargano da una maniglia su ciascun lato. Su ogni blocco **+** aggiunge un blocco sotto e **⠿** lo trascina altrove; **+ Aggiungi** inserisce titoli, paragrafi, elenchi, note, linee, componenti, immagini, tabelle, riquadri, anatomie e schemi del tavolo; ↑ ↓, **Duplica** ed **Elimina** agiscono sul blocco scelto. Il codice di base è nascosto: **Mostra il codice** lo apre accanto alla pagina, come prima. Il formato del file non cambia, e si riscrive solo il blocco toccato.

#### Migliorie

- **Variabili con parametri con nome.** Nella finestra di una variabile di testo, **Aggiungi parametro** dà un nome a ogni parametro, che nel testo si scrive tra graffe: `Dai {dai}, ricevi {ricevi}`. Una carta la richiama con i nomi, in qualsiasi ordine, `{scambia:dai=3:ricevi=1}` o `{scambia:ricevi=1:dai=3}`, oppure in ordine come prima, `{scambia:3:1}`; gli argomenti si possono dividere anche con `;` come in Excel (`{scambia:3;1}`) o, prima di un nome, con uno spazio (`{scambia:dai=3 ricevi=1}`), e le virgolette tengono intero un argomento con `:` o `;` (`{effetto:"Pesca: 2 carte"}`); il plurale diventa `{dai|moneta|monete}`. Ogni parametro ha il suo valore di prova per l'anteprima, i suggerimenti propongono dopo `{scambia:` i nomi ancora da dare, un parametro mancante è segnalato con il suo nome e rinominare un parametro aggiorna i richiami in tutto il progetto. Le variabili con `{1}`, `{2}` continuano a funzionare, e **Dai un nome a {1}, {2}…** le converte.

## 1.16.1

### English

#### New

- **Interface in French, Spanish and German.** Choose the language in ⚙ › Interface language; on a system in one of these languages Stella starts in it. The guide and the videos stay in English. On Windows and Linux the shortcuts use the local key names (Maj, Suppr; Mayús, Supr; Strg, Umschalt, Entf).
- **Guided tour on first launch.** A few tips, one at a time, show the parts of the start screen and, the first time you open a project, of the project screen. It can be skipped, and taken again from **Help** › **Take the tour again**, and turned on or off in ⚙ › **Guided tour**. The template editor, documents, notes, the game table and Prepare the table have a short tour of their own the first time you enter them.
- **End-of-game questions.** A game table can hold a few questions for the testers (a scale, a choice or free text), written in the new **Questions** tab of **Prepare the table**. **End game…** asks every player to answer from their own seat, online too, and the answers go into the playtest summary. Answering is optional, and can be done later from the playtest window (**Answer the questions…**); **Add basic questions** gives three to start from.
- **Data changes in the playtest summary.** Each playtest of a game table keeps the rows of the sets it used, and its summary lists what changed in the sheet since the previous playtest of the same table: cards changed (old and new value), added or removed.
- **Compare games.** Playtest ▾ › Compare games… lists all the games of a table (played and bot-only) with players, minutes, rounds, points and data changes, and sums them up: wins and mean points per seat, first-player wins, answers to the end-of-game questions, cards never moved or moved in every game.
- **Try values in bot-only games.** Game › Bot-only games… can play the games again for each value you write for a column of a set (one card or all): `5`, `+1`, `-1`, `x1.5`. A comparison table shows wins and mean points per seat for each series; the sheet does not change.
- **End-of-game questions by link.** With **Receive answers by email too** in the **Questions** tab, the question form shows the link and lets each player leave an email or phone (kept in the summary); a playtest's **Send the questions…** sends it later, with those emails as recipients: the link opens a page of the Stella website where testers answer in the browser and send the answers to you by email (the questions travel inside the link; the site reads and keeps nothing). Paste the email with **Playtest ▾ › Paste answers from an email…** and the answers go into the right playtest on their own.
- **Game table, search**: **Search…** in the menu of a deck, a bag or a supply (or **I** with the pointer on it) shows every piece inside in a scrolling grid. Choose the ones you want, face up or face down, then put them in your hand or click where they go on the table: a grid that accepts them is filled cell by cell, a free spot gets a nearly square block.
- **Usage count, stated openly.** Once a day, when it starts, Stella sends GoatCounter an anonymous count with its version, the system (Mac, Windows or Linux) and the interface language: no names, no projects, nothing that identifies you. On first launch a message explains why (to know how many people use Stella and which languages to translate it into) and lets you turn it off; you can also turn it off in ⚙ › Usage count. The browser version does not count.

#### Improved

- **Game table**: «End test» is now **End game**, a red button always visible next to the turn (or in the top bar) while a game has moves, filled red when the game is over, and **End game…** in the Game menu; closing the table with moves not in a summary asks whether to write it; in the question form **Send me the link later** saves just the contact (so does **Later**).
- **Game table, End game**: the summary is written at once, then updates by itself with every answer or move; the **Game** menu can turn the automation blocks off and on again for the current game.
- **Game table, hand**: **Choose several with a click** in the hand bar (no ⌘/Ctrl needed); a double click, or a double tap with a finger, on an empty spot of the table moves the chosen hand cards or table pieces there, and on the hand takes the chosen table cards (it replaces **Tap to move** in the piece menu and the single tap on phones); the outline of a chosen card no longer goes past the hand.
- **Game table**: the view controls at the bottom right fold into a single button and open again with a click.
- **Game table, Prepare the table**: Undo and Redo sit on the right of the bar, as while playing.
- **Bot-only games**: the number of games can be typed freely (the field no longer jumps back to 1 while you delete).
- **Game table, speed**: moving the pointer and dragging pieces no longer slow the computer down; text sizes fitted to their box are remembered, and the table no longer measures the whole bar at every move.
- **Game table, much lighter**: each card face is drawn once and shown as a picture, so dragging, panning and zooming keep the computer cool even with many cards (on a table with 45 pieces the processor works from a third to two thirds less). Zoom in close and the cards you are looking at turn sharp again; the big preview on the right is always sharp. When a table opens, the cards appear over a moment while their pictures are made; the cards still in the decks are prepared in the background. While the table is open, the project screen underneath rests.
- **Game table, playing time**: a game saved and resumed later counts only the time spent playing, in the summary and in Compare games; in older records a silence of over half an hour between two moves is left out.
- **Game table, Prepare the table**: every element in the **Add ▾** menu has its icon.
- **Game table, rotation step**: **Players and variants** chooses how far Q, E and the Rotate commands turn a piece (90° by default; 60° for hexagonal tiles, 45°, 30° or 15° for free placement). In the file it is the `rotation <degrees>` line. During the game each player can change their own step from the piece menu (**Rotation step**).
- **Faster**: typing in a secondary language no longer redraws every card (with 300 cards each key took about 120 ms); going back to a large grid shows the visible cards at once and draws the others in the background; exporting images draws the next card while the previous one is being encoded (40 illustrated cards: from 16 to 10.5 s, same files); dragging a piece over a pile on the game table stays smooth.
- **Prepare the table**: the panel tabs are in three groups (Table, Rules, Bots) and the open tab is marked; **+ Add ▾** is a menu and **From:** names the set new pieces come from; ↶ and ↷ undo and redo, in play and while preparing; the table color is in the **Players and variants** tab; the bar fits on one row. The schema now saves itself while you change it: **Save schema** is gone.
- **Game table**: the bar shows the project name and **Help**; shortcuts show only the keys of your system.
- **Project menu** in five groups with titles (Project, Data, Safety, Exchange, File), in the same order as the desktop **File** menu. It now holds **Manage the project…**, **AI tools…** (moved from ⚙), **Check data file…** and the read-only switch of the data file (moved from the bottom of the sidebar). **Languages…** is now **Localization…**, and ⚙ › Language is **Interface language**.
- **Export ▾** also lists **This document…**, **Package of …** and **Project as ZIP…**.
- **Set bar**: **Generate…** and **Split image…** are in the ▾ next to **+ Card**; compare, readability and color blindness are in **Checks ▾**; **Colors** appears only in the Table view; filter, sort and export say **Copies** instead of `amount`.
- **Sidebar**: reduced to icons in the template editor by default, remembered apart from the other screens; the default styles are gathered in one row that opens.
- **Project menu**: **Open project folder**, in the **Data** group, opens the project folder on your computer.

### Italiano

#### Novità

- **Interfaccia in francese, spagnolo e tedesco.** Si sceglie la lingua in ⚙ › Lingua dell'interfaccia; su un sistema in una di queste lingue Stella parte in quella. Guida e video restano in inglese. Su Windows e Linux le scorciatoie usano i nomi locali dei tasti (Maj, Suppr; Mayús, Supr; Strg, Umschalt, Entf).
- **Giro guidato al primo avvio.** Qualche nuvoletta, una alla volta, mostra le parti della schermata di ingresso e, la prima volta che si apre un progetto, della schermata del progetto. Si può saltare e rifare da **Aiuto** › **Rifai il giro guidato**, e si riattiva o si spegne in ⚙ › **Giro guidato**. L'editor del template, i documenti, le note, il tavolo di gioco e Prepara il tavolo hanno un giro breve tutto loro la prima volta che ci si entra.
- **Domande di fine partita.** Un tavolo di gioco può avere poche domande per chi prova il gioco (una scala, una scelta o un testo libero), scritte nella nuova scheda **Domande** di **Prepara il tavolo**. **Fine partita…** chiede a ogni giocatore di rispondere dal suo posto, anche in rete, e le risposte finiscono nel riassunto del playtest. Rispondere è facoltativo, e si può fare più tardi dalla finestra del playtest (**Rispondi alle domande…**); **Aggiungi domande di base** ne mette tre da cui partire.
- **Cambi ai dati nel riassunto del playtest.** Ogni playtest di un tavolo di gioco conserva le righe dei set usati, e il riassunto elenca che cosa è cambiato nel foglio dal playtest precedente dello stesso tavolo: carte cambiate (valore di prima e nuovo), aggiunte o tolte.
- **Confronta le partite.** Playtest ▾ › Confronta le partite… elenca tutte le partite di un tavolo (giocate e fra soli bot) con giocatori, minuti, round, punti e cambi ai dati, e le riassume: vittorie e punti medi per posto, vittorie di chi comincia, risposte alle domande di fine partita, carte mai mosse o mosse in ogni partita.
- **Prova dei valori nelle partite fra bot.** Partita › Partite fra bot… può rigiocare le partite per ogni valore che scrivi per una colonna di un set (una carta o tutte): `5`, `+1`, `-1`, `x1.5`. Una tabella di confronto mostra vittorie e punti medi per posto in ogni serie; il foglio non cambia.
- **Domande di fine partita con un link.** Con **Ricevi le risposte anche per email** nella scheda **Domande**, il modulo delle domande mostra il link e lascia a ogni giocatore un campo per email o telefono (conservati nel riassunto); **Invia il questionario…** di un playtest lo manda dopo, con quelle email come destinatari: il link apre una pagina del sito di Stella dove chi ha provato il gioco risponde nel browser e ti manda le risposte per email (le domande viaggiano nel link; il sito non legge e non conserva niente). Incolla la mail con **Playtest ▾ › Incolla le risposte da una mail…** e le risposte finiscono da sole nel playtest giusto.
- **Tavolo di gioco, cerca**: **Cerca…** nel menu di un mazzo, un sacchetto o una riserva (o **I** col puntatore sopra) mostra tutti i pezzi che contiene in una griglia che scorre. Scegli quelli che vuoi, a faccia in su o in giù, poi mettili nella tua mano o fai clic dove vanno sul tavolo: una griglia che li accetta si riempie casella per casella, un punto libero riceve un blocco quasi quadrato.
- **Conteggio d'uso, dichiarato.** Una volta al giorno, all'avvio, Stella manda a GoatCounter un conteggio anonimo con la versione, il sistema (Mac, Windows o Linux) e la lingua dell'interfaccia: niente nomi, niente progetti, nulla che ti identifichi. Al primo avvio un messaggio ne spiega lo scopo (sapere quante persone usano Stella e in quali lingue tradurla) e permette di spegnerlo; si spegne anche da ⚙ › Conteggio d'uso. La versione nel browser non conta.

#### Migliorie

- **Tavolo di gioco**: «Fine test» diventa **Fine partita**, un pulsante rosso sempre in vista accanto al turno (o nella barra in alto) quando la partita ha delle mosse, rosso pieno a partita finita, e **Fine partita…** nel menu Partita; chiudere il tavolo con mosse non ancora in un riassunto chiede se scriverlo; nel modulo delle domande **Mandami il link più tardi** salva solo il contatto (lo salva anche **Più tardi**).
- **Tavolo di gioco, Fine partita**: il riassunto si scrive subito e poi si aggiorna da solo a ogni risposta o mossa; il menu **Partita** può spegnere e riaccendere i blocchi delle automazioni per la partita in corso.
- **Tavolo di gioco, mano**: **Scegli più carte con un clic** nella barra della mano (senza ⌘/Ctrl); un doppio clic, o un doppio tocco col dito, su un punto vuoto del tavolo sposta lì le carte scelte della mano o i pezzi scelti del tavolo, e sulla mano ci porta le carte scelte sul tavolo (sostituisce **Tocca e posa** nel menu del pezzo e il tocco singolo sul telefono); il contorno della carta scelta non esce più dalla mano.
- **Tavolo di gioco**: i comandi della vista in basso a destra si chiudono in un solo pulsante e si riaprono con un clic.
- **Tavolo di gioco, Prepara il tavolo**: Annulla e Ripeti stanno a destra nella barra, come in gioco.
- **Partite fra bot**: il numero di partite si scrive liberamente (il campo non torna più a 1 mentre si cancella).
- **Tavolo di gioco, velocità**: muovere il puntatore e trascinare i pezzi non rallenta più il computer; il corpo dei testi adattati al riquadro si ricorda, e il tavolo non rimisura più tutta la barra a ogni mossa.
- **Tavolo di gioco, molto più leggero**: ogni faccia di carta si disegna una volta sola e si mostra come immagine, così trascinare, spostare la vista e ingrandire non affaticano il computer anche con molte carte (su un tavolo con 45 pezzi il processore lavora da un terzo a due terzi in meno). Ingrandendo molto, le carte che si guardano tornano nitide; l'anteprima grande a destra è sempre nitida. All'apertura di un tavolo le carte compaiono in un momento, mentre si preparano le immagini; quelle ancora nei mazzi si preparano intanto. Finché il tavolo è aperto, la schermata del progetto che sta sotto riposa.
- **Tavolo di gioco, tempo di gioco**: una partita salvata e ripresa più tardi conta solo il tempo giocato, nel riassunto e in Confronta le partite; nei log di prima un silenzio di oltre mezz'ora fra due mosse non si conta.
- **Tavolo di gioco, Prepara il tavolo**: ogni elemento del menu **Aggiungi ▾** ha la sua icona.
- **Tavolo di gioco, passo di rotazione**: **Giocatori e varianti** sceglie di quanto Q, E e i comandi Ruota girano un pezzo (di base 90°; 60° per le tessere esagonali, 45°, 30° o 15° per piazzare liberamente). Nel file è la riga `rotation <gradi>`. Durante la partita ogni giocatore può cambiare il proprio passo dal menu del pezzo (**Passo di rotazione**).

- **Più veloce**: scrivendo in una lingua secondaria non si ridisegnano più tutte le carte (con 300 carte ogni tasto costava circa 120 ms); tornando a una griglia grande le carte visibili compaiono subito e le altre si disegnano dopo; l'esportazione in immagini disegna la carta successiva mentre codifica la precedente (40 carte illustrate: da 16 a 10,5 s, file identici); sul tavolo di gioco un pezzo trascinato sopra una pila resta fluido.
- **Prepara il tavolo**: le schede del pannello sono in tre gruppi (Tavolo, Regole, Bot) e quella aperta si vede; **+ Aggiungi ▾** è un menu e **Da:** dice da quale set prendono le carte i pezzi nuovi; ↶ e ↷ annullano e rifanno, in gioco e in preparazione; il colore del tavolo è nella scheda **Giocatori e varianti**; la barra sta su una riga. Lo schema ora si salva da solo mentre lo cambi: **Salva schema** non c'è più.
- **Tavolo di gioco**: la barra mostra il nome del progetto e **Aiuto**; le scorciatoie mostrano solo i tasti del tuo sistema.
- **Menu Progetto** in cinque gruppi con il titolo (Progetto, Dati, Sicurezza, Scambio, File), nello stesso ordine del menu **File** dell'app per computer. Ora contiene **Gestisci il progetto…**, **Strumenti IA…** (spostato da ⚙), **Controlla file dati…** e la sola lettura del file dei dati (spostati dal fondo della barra laterale). **Lingue…** ora si chiama **Localizzazione…**, e ⚙ › Lingua diventa **Lingua dell'interfaccia**.
- **Esporta ▾** elenca anche **Questo documento…**, **Pacchetto di …** e **Progetto in ZIP…**.
- **Barra del set**: **Genera…** e **Dividi immagine…** sono nel ▾ accanto a **+ Carta**; confronto, leggibilità e daltonismo sono in **Controlli ▾**; **Colori** compare solo nella vista Tabella; filtro, ordinamento ed esportazione dicono **Copie** al posto di `amount`.
- **Barra laterale**: nell'editor del template parte ridotta a icone, e la scelta si ricorda a parte dalle altre schermate; gli stili predefiniti sono raccolti in una riga che si apre.
- **Menu Progetto**: **Apri la cartella del progetto**, nel gruppo **Dati**, apre la cartella del progetto sul computer.

## 1.16.1-beta.3

### English

#### New

- **Usage count, stated openly.** Once a day, when it starts, Stella sends GoatCounter an anonymous count with its version, the system (Mac, Windows or Linux) and the interface language: no names, no projects, nothing that identifies you. On first launch a message explains why (to know how many people use Stella and which languages to translate it into) and lets you turn it off; you can also turn it off in ⚙ › Usage count. The browser version does not count.

### Italiano

#### Novità

- **Conteggio d'uso, dichiarato.** Una volta al giorno, all'avvio, Stella manda a GoatCounter un conteggio anonimo con la versione, il sistema (Mac, Windows o Linux) e la lingua dell'interfaccia: niente nomi, niente progetti, nulla che ti identifichi. Al primo avvio un messaggio ne spiega lo scopo (sapere quante persone usano Stella e in quali lingue tradurla) e permette di spegnerlo; si spegne anche da ⚙ › Conteggio d'uso. La versione nel browser non conta.

## 1.16.1-beta.2

### English

#### Improved

- **Faster**: typing in a secondary language no longer redraws every card (with 300 cards each key took about 120 ms); going back to a large grid shows the visible cards at once and draws the others in the background; exporting images draws the next card while the previous one is being encoded (40 illustrated cards: from 16 to 10.5 s, same files); dragging a piece over a pile on the game table stays smooth.
- **Prepare the table**: the panel tabs are in three groups (Table, Rules, Bots) and the open tab is marked; **+ Add ▾** is a menu and **From:** names the set new pieces come from; ↶ and ↷ undo and redo, in play and while preparing; the table color is in the **Players and variants** tab; the bar fits on one row. The schema now saves itself while you change it: **Save schema** is gone.
- **Game table**: the bar shows the project name and **Help**; shortcuts show only the keys of your system.
- **Project menu** in five groups with titles (Project, Data, Safety, Exchange, File), in the same order as the desktop **File** menu. It now holds **Manage the project…**, **AI tools…** (moved from ⚙), **Check data file…** and the read-only switch of the data file (moved from the bottom of the sidebar). **Languages…** is now **Localization…**, and ⚙ › Language is **Interface language**.
- **Export ▾** also lists **This document…**, **Package of …** and **Project as ZIP…**.
- **Set bar**: **Generate…** and **Split image…** are in the ▾ next to **+ Card**; compare, readability and color blindness are in **Checks ▾**; **Colors** appears only in the Table view; filter, sort and export say **Copies** instead of `amount`.
- **Sidebar**: reduced to icons in the template editor by default, remembered apart from the other screens; the default styles are gathered in one row that opens.

### Italiano

#### Migliorie

- **Più veloce**: scrivendo in una lingua secondaria non si ridisegnano più tutte le carte (con 300 carte ogni tasto costava circa 120 ms); tornando a una griglia grande le carte visibili compaiono subito e le altre si disegnano dopo; l'esportazione in immagini disegna la carta successiva mentre codifica la precedente (40 carte illustrate: da 16 a 10,5 s, file identici); sul tavolo di gioco un pezzo trascinato sopra una pila resta fluido.
- **Prepara il tavolo**: le schede del pannello sono in tre gruppi (Tavolo, Regole, Bot) e quella aperta si vede; **+ Aggiungi ▾** è un menu e **Da:** dice da quale set prendono le carte i pezzi nuovi; ↶ e ↷ annullano e rifanno, in gioco e in preparazione; il colore del tavolo è nella scheda **Giocatori e varianti**; la barra sta su una riga. Lo schema ora si salva da solo mentre lo cambi: **Salva schema** non c'è più.
- **Tavolo di gioco**: la barra mostra il nome del progetto e **Aiuto**; le scorciatoie mostrano solo i tasti del tuo sistema.
- **Menu Progetto** in cinque gruppi con il titolo (Progetto, Dati, Sicurezza, Scambio, File), nello stesso ordine del menu **File** dell'app per computer. Ora contiene **Gestisci il progetto…**, **Strumenti IA…** (spostato da ⚙), **Controlla file dati…** e la sola lettura del file dei dati (spostati dal fondo della barra laterale). **Lingue…** ora si chiama **Localizzazione…**, e ⚙ › Lingua diventa **Lingua dell'interfaccia**.
- **Esporta ▾** elenca anche **Questo documento…**, **Pacchetto di …** e **Progetto in ZIP…**.
- **Barra del set**: **Genera…** e **Dividi immagine…** sono nel ▾ accanto a **+ Carta**; confronto, leggibilità e daltonismo sono in **Controlli ▾**; **Colori** compare solo nella vista Tabella; filtro, ordinamento ed esportazione dicono **Copie** al posto di `amount`.
- **Barra laterale**: nell'editor del template parte ridotta a icone, e la scelta si ricorda a parte dalle altre schermate; gli stili predefiniti sono raccolti in una riga che si apre.

## 1.16.1-beta.1

### English

#### New

- **Game table, search**: **Search…** in the menu of a deck, a bag or a supply (or **I** with the pointer on it) shows every piece inside in a scrolling grid. Choose the ones you want, face up or face down, then put them in your hand or click where they go on the table: a grid that accepts them is filled cell by cell, a free spot gets a nearly square block.

### Italiano

#### Novità

- **Tavolo di gioco, cerca**: **Cerca…** nel menu di un mazzo, un sacchetto o una riserva (o **I** col puntatore sopra) mostra tutti i pezzi che contiene in una griglia che scorre. Scegli quelli che vuoi, a faccia in su o in giù, poi mettili nella tua mano o fai clic dove vanno sul tavolo: una griglia che li accetta si riempie casella per casella, un punto libero riceve un blocco quasi quadrato.

## 1.16.0

### English

#### New

- **Game table**: play your prototype inside Stella, with the components of the project drawn as in the export. Alone to try a rule, with friends at the same computer, or online. Open it from the **Game tables** section of the sidebar or from **Playtest ▾ → Play on a Stella game table**. Chapter 13 of the guide explains it step by step.
  - **Playing**: drag cards, decks, dice, counters and pawns; every player has a hand and can have hidden areas (objectives…). Keys or the right-click menu flip, rotate, shuffle, roll and lock pieces. Undo goes back one move at a time, and a split view shows two parts of the table at once.
  - **Prepare the table**: build the table with menus (areas for each player, grids of cells, decks dealt at the start, supplies, bags, buttons) without writing code. The table is saved as a text file in `tables/`, which an AI agent can also write from the rulebook; the code editor has line numbers.
  - **Turns and automations**: rounds, phases and steps, with a turn bar that guides the game. Turn order can be fixed, chosen at each turn or free, and a first player marker can pass every round. Automations apply rules by themselves (refill the market, deal cards, pay a cost…), with `else` and `else if` for alternative outcomes, `on flip` for cards turned over, filters on the pieces and `@this` for the card that triggered them. Blocks stop the game until a rule is respected. A `hidden` counter is read and changed only by automations.
  - **Scores**: a score sheet with formulas or manual rows, and points per component (for example 2 points for each card of the same color in a row) with a step-by-step assistant.
  - **Variants**: one table for different player counts and optional rules, chosen when the game starts. **Changes for** in Prepare the table edits the table for one case only: elements, turns, cell rules, scores and automations.
  - **Bots**: a seat can be played by a bot, described by a profile in `tables/bot/` with rules on which pieces to take, play, move, flip or discard. The **Bots** tab of Prepare the table writes profiles without code. Bots can show their move and wait for confirmation, or let you choose among their moves. **Game › Bot-only games…** plays many games between bots and reports wins, scores and rules used.
  - **Saved games, notes and replay**: the game saves itself after every move, notes go in the log, and **End test** writes the same summary as a Tabletop Simulator playtest.
  - **Online play**: others join from any browser with a link, on your Wi-Fi or over the Internet (no account needed). Every player sees only what their seat may see, and a shared note appears for a few seconds on the others' screens. The game runs on your computer, in the desktop app.
  - Tablets and phones work as guests, with a layout for small screens and touch controls.
- **Playtest recording on Tabletop Simulator**: the **Playtest** button in the top bar records a game played on the table you already use (draws, moves, flips, shuffles, die rolls, cards taken into hand) without reloading it. Notes are written in the chat (`note:` private, `note+:` for everyone) or in the notebook. **End test** writes a summary and the full log in the project's `playtest` folder, listed in the new **Playtest** section of the sidebar; `stella playtests` reads them for an AI agent. Summaries name pawns by color and dice by the name of their face. Works with Tabletop Simulator and Tabletop Simulator 2. Exports put a hidden label (Memo) on every card and piece so the recorder recognizes them, dice and coins included.
- **Video tutorials in the app**: a red play button in the top bar, next to **?** in the windows, on the game table and in **Prepare the table** opens the video about that screen at the right chapter. **Help** (F1) lists the videos for the screen in use at the top.
- **Curved text**: text layers have a **Curve** property, from -100 to 100 (bridge or cup); the fit options measure the text along the arc. It can also come from a column (`name.curve`).
- **Blend modes**: layers now offer all 16 CSS blend modes (Overlay, Difference, Hue, Luminosity…).
- **Inner shadow** and **Bevel** in the Appearance group of every layer, also from a column.
- **OpenType features** for text layers (field **OpenType features**, or `features=` in the markup), such as `lnum`, `onum`, `smcp`; and **Case → Small Caps** next to UPPERCASE and lowercase.
- **9-slice frames** for image layers: the corners keep their size and the edges stretch, so one frame fits components of any size.
- **Writable cells** of grids and **writable** grid layers in the template editor, for notes written on the table.
- `stella check` also checks game tables and bot profiles.
- The start screen shows the Predigarama Games logo with the author's name.

#### Fixed

- **Dice in Tabletop Simulator**: pressing a number key now brings the chosen face up straight for the player, on every kind of die and on coins. Export the dice set again to update the table.
- The warning “The set X uses the template Y, which doesn't exist” now disappears as soon as the template exists.

### Italiano

#### Novità

- **Tavolo di gioco**: gioca il prototipo dentro Stella, con i componenti del progetto disegnati come nell'export. Da soli per provare una regola, con amici allo stesso computer o in rete. Si apre dalla sezione **Tavoli di gioco** della barra laterale o da **Playtest ▾ → Gioca su un tavolo di Stella**. Il capitolo 13 della guida lo spiega passo per passo.
  - **Giocare**: si trascinano carte, mazzi, dadi, contatori e pedine; ogni giocatore ha la sua mano e può avere aree nascoste (obiettivi…). I tasti o il menu del clic destro girano, ruotano, mescolano, tirano e bloccano i pezzi. Annulla torna indietro di una mossa alla volta, e la vista divisa mostra due parti del tavolo insieme.
  - **Prepara il tavolo**: costruisci il tavolo con i menu (aree per ogni giocatore, griglie di caselle, mazzi distribuiti all'inizio, riserve, sacchetti, pulsanti) senza scrivere codice. Il tavolo si salva come file di testo in `tables/`, che anche un agente IA può scrivere partendo dal regolamento; l'editor del codice ha i numeri di riga.
  - **Turni e automazioni**: round, fasi e passi, con una barra del turno che guida la partita. L'ordine di gioco può essere fisso, scelto a ogni turno o libero, e un segnalino del primo giocatore può passare a ogni round. Le automazioni applicano le regole da sole (riempire il mercato, dare carte, pagare un costo…), con `else` ed `else if` per esiti alternativi, `on flip` per le carte voltate, i filtri sui pezzi e `@this` per la carta che le ha fatte partire. I blocchi fermano la partita finché una regola non è rispettata. Un contatore `hidden` lo leggono e cambiano solo le automazioni.
  - **Punteggi**: un foglio dei punteggi con formule o righe manuali, e punti per componente (per esempio 2 punti per ogni carta dello stesso colore in fila) con un assistente passo per passo.
  - **Varianti**: un solo tavolo per numeri di giocatori diversi e regole facoltative, scelte all'inizio della partita. **Modifiche per** in Prepara il tavolo cambia il tavolo per un solo caso: elementi, turni, regole delle caselle, punteggi e automazioni.
  - **Bot**: un posto può essere giocato da un bot, descritto da un profilo in `tables/bot/` con regole su quali pezzi prendere, giocare, spostare, girare o scartare. La scheda **Bot** di Prepara il tavolo scrive i profili senza codice. I bot possono mostrare la mossa e aspettare la conferma, o farti scegliere fra le loro mosse. **Partita › Partite fra bot…** gioca tante partite fra bot e riporta vittorie, punteggi e regole usate.
  - **Partite salvate, note e replay**: la partita si salva da sola dopo ogni mossa, le note vanno nel log, e **Fine test** scrive lo stesso riassunto di un playtest su Tabletop Simulator.
  - **Gioco in rete**: gli altri entrano da un browser qualsiasi con un link, sulla tua rete Wi-Fi o via Internet (senza account). Ogni giocatore vede solo ciò che il suo posto può vedere, e una nota condivisa compare per qualche secondo sullo schermo degli altri. La partita gira sul tuo computer, nell'app desktop.
  - Tablet e telefoni funzionano come ospiti, con un'impaginazione per schermi piccoli e i comandi al tocco.
- **Registrazione dei playtest su Tabletop Simulator**: il pulsante **Playtest** nella barra in alto registra una partita giocata sul tavolo che usi già (pescate, spostamenti, carte girate, mescolate, tiri di dado, carte prese in mano) senza ricaricarla. Le note si scrivono in chat (`note:` privata, `note+:` per tutti) o nel notebook. **Fine test** scrive un riassunto e il log completo nella cartella `playtest` del progetto, elencati nella nuova sezione **Playtest** della barra laterale; `stella playtests` li legge per un agente IA. I riassunti chiamano le pedine col loro colore e i dadi col nome della faccia. Funziona con Tabletop Simulator e Tabletop Simulator 2. Le esportazioni mettono un'etichetta nascosta (Memo) su ogni carta e pezzo perché il registratore li riconosca, dadi e monete compresi.
- **Video tutorial nell'app**: un pulsante play rosso nella barra in alto, accanto a **?** nelle finestre, sul tavolo di gioco e in **Prepara il tavolo** apre il video di quella schermata al capitolo giusto. **Aiuto** (F1) elenca in cima i video della schermata in uso.
- **Testo curvo**: i livelli testo hanno la proprietà **Curva**, da -100 a 100 (a ponte o a coppa); le opzioni di adattamento misurano il testo lungo l'arco. Può venire anche da una colonna (`nome.curve`).
- **Fusioni**: i livelli offrono tutte le 16 fusioni CSS (Sovrapponi, Differenza, Tonalità, Luminosità…).
- **Ombra interna** e **Rilievo** nel gruppo Aspetto di ogni livello, anche da una colonna.
- **Caratteristiche OpenType** per i livelli testo (campo **Caratteristiche OpenType**, o `features=` nel markup), come `lnum`, `onum`, `smcp`; e **Maiuscole → Maiuscoletto** accanto a MAIUSCOLO e minuscolo.
- **Cornici a 9 sezioni** per i livelli immagine: gli angoli restano della loro misura e i lati si allungano, così una sola cornice va bene per componenti di ogni misura.
- Le **caselle scrivibili** delle griglie e i livelli griglia **scrivibili** nell'editor dei template, per gli appunti scritti sul tavolo.
- `stella check` controlla anche i tavoli di gioco e i profili dei bot.
- La schermata di ingresso mostra il logo di Predigarama Games con il nome dell'autore.

#### Corretto

- **Dadi in Tabletop Simulator**: premendo un tasto numerico la faccia scelta ora va in alto dritta per il giocatore, su ogni tipo di dado e sulle monete. Riesporta il set del dado per aggiornare il tavolo.
- L'avviso «Il set X usa il template Y, che non esiste» ora sparisce appena il template esiste.

## 1.16.0-beta.13

### English

#### New

- **Video tutorials in the app**: a red play button in the top bar, next to **?** in the windows, on the game table and in **Prepare the table** opens the video about that screen at the right chapter (a menu when there are several). **Help** (F1) lists the videos for the screen in use at the top.
- **Table automations**: `on flip @<place>` runs an automation when a card already there is turned over. `on enter`, `on leave` and `on flip` take piece filters (`set=`, `face=`, `<column>=<value>`) and `step "<step>"`. In their lines `@this` is that card: `take 1 from=@supply to=@this` puts a piece on it, `move @this type=gold to=@supply` takes pieces off it, `if count @this … > 0` counts them; `{card.<field>}` also works in place names and filters (`@supply-{card.actor}`).
- **Table automations**: `else` and `else if <condition>` choose between outcomes in one automation, without repeating the conditions the other way round.
- **Table automations**: `move` takes from a supply (one piece unless `count`) and a piece sent to a supply of the same piece goes back into it; `move` filters keep only some pieces of the source; `take <n> from=@… to=@…` is a short form of `move`.
- **Game table**: `counter … hidden` is a counter that only automations read and change: it is not drawn on the table and does not make its area bigger.
- **Bots**: `{piece.<field>}` works in the destination (`to=@supply-{piece.type}`), and a piece sent to a supply of the same piece goes back into it.

### Italiano

#### Novità

- **Video tutorial nell'app**: un pulsante play rosso nella barra in alto, accanto a **?** nelle finestre, sul tavolo di gioco e in **Prepara il tavolo** apre il video di quella schermata al capitolo giusto (un menu quando sono più d'uno). **Aiuto** (F1) elenca in cima i video della schermata in uso.
- **Automazioni del tavolo**: `on flip @<posto>` fa partire un'automazione quando si volta una carta che sta già lì. `on enter`, `on leave` e `on flip` accettano i filtri dei pezzi (`set=`, `face=`, `<colonna>=<valore>`) e `step "<passo>"`. Nelle loro righe `@this` è quella carta: `take 1 from=@riserva to=@this` ci mette sopra un pezzo, `move @this tipo=dorata to=@riserva` toglie i pezzi che ci stanno sopra, `if count @this … > 0` li conta; `{card.<campo>}` vale anche nei nomi dei posti e nei filtri (`@riserva-{card.attore}`).
- **Automazioni del tavolo**: `else` ed `else if <condizione>` scelgono fra più esiti nella stessa automazione, senza ripetere le condizioni al contrario.
- **Automazioni del tavolo**: `move` prende da una riserva (un pezzo, se `count` non dice di più) e un pezzo mandato in una riserva dello stesso pezzo ci rientra; i filtri di `move` tengono solo alcuni pezzi dell'origine; `take <n> from=@… to=@…` è una forma breve di `move`.
- **Tavolo di gioco**: `counter … hidden` è un contatore che leggono e cambiano solo le automazioni: sul tavolo non si vede e non allarga la sua area.
- **Bot**: `{piece.<campo>}` vale nella destinazione (`to=@riserva-{piece.tipo}`), e un pezzo mandato in una riserva dello stesso pezzo ci rientra.

## 1.16.0-beta.12

### English

#### New

- **Bots on the game table**: a seat can be played by a bot. Each bot is a profile in `tables/bot/<name>.bot`, with rules that say which pieces to take, play, move, flip or discard, with criteria such as the highest or lowest value, a calculation or the best cell for its score (see the project format). Choose the profile in **Game › Names and colors**, or for a **Bot** seat online. The bot sees only what its seat sees; **Pause bots** and **One move** in the turn bar stop it and advance it one move at a time. With `confirm` it shows its move with arrows and waits for **Confirm**; with `pick=choose` the person at the table picks among its possible moves, each line of an `either` or `cycle` included. **Players and bots…**, next to **Start the game**, chooses who plays each seat.
- **Points per component**: in a corner of the grid, `line` is the row or column with the components of other sets (the one the card points at), not the edge with cards like it: corner sponsors no longer score 0.
- **Bot-only games**: **Game › Bot-only games…** plays many games between bots in memory and shows wins by seat and by turn order, average, lowest and highest scores, rounds, games that stopped and rules used; the report can be saved in Playtests.
- **Bots**: a move that finds nothing to do stops its rule, so a bot no longer pays for a card it could not flip; several stars on the same card sit side by side instead of on top of each other.
- **Game table**: a piece much smaller than a grid cell (a star, a marker) stays where you drop it instead of snapping to the centre of the cell.
- **Bots**: a much smaller piece (a star, a marker) doesn't take up a grid cell: the bot can play a card there, and the piece stays on top of the card.
- `stella check` also checks the game tables (lines it doesn't understand, sets that don't exist) and the bot profiles (lines it doesn't understand, and tables, steps, places and buttons that don't exist).
- **Game table**: a `supply` line takes `name=`, so automations and bots can take from it (`@<name>`).
- **Game table code**: line numbers on the left of the editor.
- **Bot editor**: the **Bots** tab in **Prepare the table** writes a profile without code: its options, rules with conditions, moves with where from, filters, criteria and destination, groups of alternatives, and the code with line numbers. **Manage the project › Bots** lists the profiles to open, create, duplicate or delete. A new profile already has one rule for each step of the turn, each rule is summed up in a sentence, and **+ Ready move…** adds the most common moves (take the highest or lowest, play, discard down to, flip, press, pass) asking only what they need.

### Italiano

#### Novità

- **Bot sul tavolo di gioco**: un posto può essere giocato da un bot. Ogni bot è un profilo in `tables/bot/<nome>.bot`, con regole che dicono quali pezzi prendere, giocare, spostare, girare o scartare, con criteri come il valore più alto o più basso, un calcolo o la casella migliore per il suo punteggio (vedi il formato del progetto). Il profilo si sceglie in **Partita › Nomi e colori**, o per un posto **Bot** in rete. Il bot vede solo quello che vede il suo posto; **Ferma i bot** e **Una mossa** nella barra del turno lo fermano e lo fanno avanzare una mossa alla volta. Con `confirm` mostra la sua mossa con delle frecce e aspetta **Conferma**; con `pick=choose` chi sta al tavolo sceglie fra le sue mosse possibili, anche fra le righe di un `either` o di un `cycle`. **Giocatori e bot…**, accanto a **Inizia la partita**, sceglie chi gioca ogni posto.
- **Punti per componente**: in un angolo della griglia `line` è la riga o la colonna con i componenti di altri set (quella verso cui guarda la carta), non il bordo con le carte come lei: gli sponsor negli angoli non valgono più 0.
- **Partite fra bot**: **Partita › Partite fra bot…** gioca in memoria tante partite fra bot e mostra le vittorie per posto e per ordine di turno, il punteggio medio, minimo e massimo, i giri, le partite che si sono fermate e le regole usate; il resoconto si può salvare nei Playtest.
- **Bot**: una mossa che non trova niente da fare ferma la sua regola, così un bot non paga più una carta che non è riuscito a girare; più star sulla stessa carta stanno affiancate invece che una sopra l'altra.
- **Tavolo di gioco**: un pezzo molto più piccolo di una casella della griglia (una star, un segnalino) resta dove lo lasci invece di agganciarsi al centro della casella.
- **Bot**: un pezzo molto più piccolo (una star, un segnalino) non occupa una casella della griglia: il bot ci può giocare una carta, e il pezzo resta sopra la carta.
- `stella check` controlla anche i tavoli di gioco (righe che non capisce, set che non esistono) e i profili dei bot (righe che non capisce, e tavoli, passi, posti e pulsanti che non esistono).
- **Tavolo di gioco**: una riga `supply` accetta `name=`, così automazioni e bot possono prendere da quella riserva (`@<nome>`).
- **Codice del tavolo**: i numeri di riga a sinistra dell'editor.
- **Editor dei bot**: la scheda **Bot** di **Prepara il tavolo** scrive un profilo senza codice: le sue opzioni, le regole con le condizioni, le mosse con provenienza, filtri, criteri e destinazione, i gruppi di alternative, e il codice con i numeri di riga. **Gestisci il progetto › Bot** elenca i profili da aprire, creare, duplicare o eliminare. Un profilo nuovo ha già una regola per ogni passo del turno, ogni regola è riassunta in una frase e **+ Mossa pronta…** aggiunge le mosse più comuni (prendere la più alta o la più bassa, giocare, scartare fino a, girare, premere, passare) chiedendo solo quello che serve.

## 1.16.0-beta.11

### English

#### New

- **Blend modes**: besides the four existing ones, layers now offer all 16 CSS blend modes (Overlay, Difference, Hue, Luminosity…).
- **Inner shadow** and **Bevel** in the Appearance group of every layer: the inner shadow darkens the inside edge; the bevel lights one side and shades the other (size, light angle, strength). Both can also come from a column.
- **OpenType features** for text layers (field **OpenType features**, or `features=` in the markup): for example `lnum` for lining figures, `onum` for old-style figures, `smcp` for small caps. Small caps are simulated when the font has none.
- **Case → Small Caps**: a new option next to UPPERCASE and lowercase.
- **9-slice frames** for image layers (**9-slice frame**): the corners of the image keep their size and the edges stretch, so one frame fits cards and boards of any size. Set **Image edges (%)** and **Edge width (mm)** on the card; a column can hold `30 / 6`.
- The start screen shows the Predigarama Games logo with the author's name.
- **Game table, online**: a note shared with the table now appears for 8 seconds on the other players' screens; a click closes it.

#### Fixed

- The warning “The set X uses the template Y, which doesn't exist” now disappears as soon as the template exists, without closing it by hand.

### Italiano

#### Novità

- **Fusioni**: oltre alle quattro di prima, i livelli offrono tutte le 16 fusioni CSS (Sovrapponi, Differenza, Tonalità, Luminosità…).
- **Ombra interna** e **Rilievo** nel gruppo Aspetto di ogni livello: l'ombra interna scurisce il bordo all'interno; il rilievo illumina un lato e ombreggia l'altro (spessore, angolo della luce, intensità). Tutti e due possono venire anche da una colonna.
- **Caratteristiche OpenType** per i livelli testo (campo **Caratteristiche OpenType**, o `features=` nel markup): per esempio `lnum` per le cifre allineate, `onum` per quelle in stile antico, `smcp` per il maiuscoletto. Il maiuscoletto è simulato se il carattere non lo ha.
- **Maiuscole → Maiuscoletto**: una nuova opzione accanto a MAIUSCOLO e minuscolo.
- **Cornici a 9 sezioni** per i livelli immagine (**Cornice a 9 sezioni**): gli angoli dell'immagine restano della loro misura e i lati si allungano, così una sola cornice va bene per carte e plance di ogni misura. Si indicano **Bordi immagine (%)** e **Spessore (mm)** sulla carta; una colonna può contenere `30 / 6`.
- La schermata di ingresso mostra il logo di Predigarama Games con il nome dell'autore.
- **Tavolo di gioco, in rete**: una nota condivisa con il tavolo ora compare per 8 secondi sullo schermo degli altri giocatori; un clic la chiude.

#### Corretto

- L'avviso «Il set X usa il template Y, che non esiste» ora sparisce appena il template esiste, senza chiuderlo a mano.

## 1.16.0-beta.10

### English

#### New

- **Curved text**: text layers have a new **Curve** property, from -100 to 100. Positive values bend the line upwards like a bridge, negative values like a cup; 0 keeps it straight. **Shrink to fit** and **Grow or shrink to fill the box** measure the text along the arc. It can also come from a column (`name.curve`).

#### Improved

- **Game table, Prepare the table → Changes for**: changes made for one case (a player count or a variant) now also split turns, cell rules, scores and automations, not only the elements on the table. For example, the market cell closed only with two players, or a shorter game in a variant set in the Turns tab.
- An element changed only in one case keeps its calculations such as `{players}`, and its version for the other cases stays next to it in the file. Comments stay above their line.
- A new score row starts at `=0`, so **Build a term** fills it instead of adding to an example formula.

#### Fixed

- Choosing **variant** as the subject of an **If…** line in an automation did nothing: the line now takes the first variant of the table. The subject is offered only when the table has variants.

### Italiano

#### Novità

- **Testo curvo**: i livelli testo hanno la nuova proprietà **Curva**, da -100 a 100. I valori positivi piegano la riga verso l'alto, a ponte, quelli negativi a coppa; 0 la lascia dritta. **Riduci per stare nel riquadro** e **Ingrandisci o riduci per riempire il riquadro** misurano il testo lungo l'arco. Può venire anche da una colonna (`nome.curve`).

#### Migliorato

- **Tavolo di gioco, Prepara il tavolo → Modifiche per**: le modifiche fatte per un solo caso (un numero di giocatori o una variante) ora dividono anche turni, regole delle caselle, punteggi e automazioni, non solo gli elementi sul tavolo. Per esempio la casella del mercato chiusa solo con due giocatori, o una partita più breve in una variante impostata nella scheda Turni.
- Un elemento cambiato in un solo caso tiene i suoi calcoli, come `{players}`, e la sua versione per gli altri casi resta accanto nel file. I commenti restano sopra la loro riga.
- Una nuova riga di punteggio parte da `=0`, così **Componi un termine** la riempie invece di aggiungersi a una formula d'esempio.

#### Corretto

- Scegliere **variante** come soggetto di una riga **Se…** in un'automazione non cambiava nulla: ora la riga prende la prima variante del tavolo. Il soggetto si propone solo se il tavolo ha varianti.

## 1.16.0-beta.9

### English

#### New

- **Game table**: play your prototype inside Stella, with the components of the project drawn as in the export. Alone to try a rule, with friends at the same computer, or online. Open it from the new **Game tables** section of the sidebar or from **Playtest ▾ → Play on a Stella game table**. Chapter 13 of the guide explains it step by step.
  - **Playing**: drag cards, decks, dice, counters and pawns; every player has a hand and can have hidden areas (objectives…). Keys or the right-click menu flip, rotate, shuffle, roll and lock pieces. Undo goes back one move at a time, and a split view shows two parts of the table at once.
  - **Prepare the table**: build the table with menus (areas for each player, grids of cells, decks dealt at the start, supplies, bags, buttons) without writing code. The table is saved as a text file in `tables/`, which an AI agent can also write from the rulebook.
  - **Turns and automations**: rounds, phases and steps, with a turn bar that guides the game. Turn order can be fixed, chosen at each turn or free, and a first player marker can pass every round. Automations apply rules by themselves (refill the market, deal cards, pay a cost…), and blocks stop the game until a rule is respected.
  - **Scores**: a score sheet with formulas or manual rows, and points per component (for example 2 points for each card of the same color in a row) with a step-by-step assistant.
  - **Variants**: one table for different player counts and optional rules, chosen when the game starts.
  - **Saved games, notes and replay**: the game saves itself after every move, notes go in the log, and **End test** writes the same summary as a Tabletop Simulator playtest.
  - **Online play**: others join from any browser with a link, on your Wi-Fi or over the Internet (no account needed). Every player sees only what their seat may see. The game runs on your computer, in the desktop app.
  - Tablets and phones work as guests, with a layout for small screens and touch controls.
- **Writable cells** of grids and **writable** grid layers in the template editor, for notes written on the table, are now always available.

### Italiano

#### Novità

- **Tavolo di gioco**: gioca il prototipo dentro Stella, con i componenti del progetto disegnati come nell'export. Da soli per provare una regola, con amici allo stesso computer o in rete. Si apre dalla nuova sezione **Tavoli di gioco** della barra laterale o da **Playtest ▾ → Gioca su un tavolo di Stella**. Il capitolo 13 della guida lo spiega passo per passo.
  - **Giocare**: si trascinano carte, mazzi, dadi, contatori e pedine; ogni giocatore ha la sua mano e può avere aree nascoste (obiettivi…). I tasti o il menu del clic destro girano, ruotano, mescolano, tirano e bloccano i pezzi. Annulla torna indietro di una mossa alla volta, e la vista divisa mostra due parti del tavolo insieme.
  - **Prepara il tavolo**: costruisci il tavolo con i menu (aree per ogni giocatore, griglie di caselle, mazzi distribuiti all'inizio, riserve, sacchetti, pulsanti) senza scrivere codice. Il tavolo si salva come file di testo in `tables/`, che anche un agente IA può scrivere partendo dal regolamento.
  - **Turni e automazioni**: round, fasi e passi, con una barra del turno che guida la partita. L'ordine di gioco può essere fisso, scelto a ogni turno o libero, e un segnalino del primo giocatore può passare a ogni round. Le automazioni applicano le regole da sole (riempire il mercato, dare carte, pagare un costo…), e i blocchi fermano la partita finché una regola non è rispettata.
  - **Punteggi**: un foglio dei punteggi con formule o righe manuali, e punti per componente (per esempio 2 punti per ogni carta dello stesso colore in fila) con un assistente passo per passo.
  - **Varianti**: un solo tavolo per numeri di giocatori diversi e regole facoltative, scelte all'inizio della partita.
  - **Partite salvate, note e replay**: la partita si salva da sola dopo ogni mossa, le note vanno nel log, e **Fine test** scrive lo stesso riassunto di un playtest su Tabletop Simulator.
  - **Gioco in rete**: gli altri entrano da un browser qualsiasi con un link, sulla tua rete Wi-Fi o via Internet (senza account). Ogni giocatore vede solo ciò che il suo posto può vedere. La partita gira sul tuo computer, nell'app desktop.
  - Tablet e telefoni funzionano come ospiti, con un'impaginazione per schermi piccoli e i comandi al tocco.
- Le **caselle scrivibili** delle griglie e i livelli griglia **scrivibili** nell'editor dei template, per gli appunti scritti sul tavolo, ora sono sempre disponibili.

## 1.16.0-beta.8

### English

#### Improved

- More groundwork for the feature in preparation, not visible yet.
- Small fixes and internal improvements.

### Italiano

#### Migliorie

- Altri lavori preparatori per la funzione in arrivo, non ancora visibile.
- Piccole correzioni e migliorie interne.

## 1.16.0-beta.7

### English

#### Improved

- More groundwork for the feature in preparation, not visible yet.
- Small fixes and internal improvements.

### Italiano

#### Migliorie

- Altri lavori preparatori per la funzione in arrivo, non ancora visibile.
- Piccole correzioni e migliorie interne.

## 1.16.0-beta.6

### English

#### Improved

- More groundwork for the feature in preparation, not visible yet.
- Small fixes and internal improvements.

### Italiano

#### Migliorie

- Altri lavori preparatori per la funzione in arrivo, non ancora visibile.
- Piccole correzioni e migliorie interne.

## 1.16.0-beta.5

### English

#### Improved

- Groundwork for a feature in preparation, not visible yet.
- Small fixes and internal improvements.

### Italiano

#### Migliorie

- Lavori preparatori per una funzione in arrivo, non ancora visibile.
- Piccole correzioni e migliorie interne.

## 1.16.0-beta.4

### English

#### Improved

- **Playtest summary**: Tabletop Simulator pawns and meeples are named by their color ("red pawn") instead of a code; a code is added only when two of them share a color. Rolls of dice exported by Stella show the name of the face (from the label field or a `face` column) instead of its number. **Regenerate summary** applies the face names to past recordings too; pawn colors need a new recording.

### Italiano

#### Migliorie

- **Riassunto dei playtest**: le pedine e i meeple di Tabletop Simulator sono chiamati col loro colore ("pedina rossa") invece che con un codice; il codice si aggiunge solo se due hanno lo stesso colore. I lanci dei dadi esportati da Stella mostrano il nome della faccia (dal campo etichetta o da una colonna `face`/`faccia`) invece del numero. **Rigenera riassunto** applica i nomi delle facce anche alle registrazioni passate; per i colori delle pedine serve una nuova registrazione.

## 1.16.0-beta.3

### English

#### Fixed

- **Dice in Tabletop Simulator**: when you press a number key, the chosen face now comes up straight for the player, on every kind of die and on coins. Before, only some faces were upright (on the d6 only the 5). Export the dice set again to update the table.

### Italiano

#### Correzioni

- **Dadi in Tabletop Simulator**: premendo un tasto numerico la faccia scelta ora va in alto dritta per il giocatore, su ogni tipo di dado e sulle monete. Prima solo alcune facce erano dritte (sul d6 solo la 5). Riesporta il set del dado per aggiornare il tavolo.

## 1.16.0-beta.2

### English

#### Fixed

- **Playtest**: dice and coins exported by Stella are now recognized on the table and named in the summary, also on tables exported before this version. New exports also give them the hidden label.

### Italiano

#### Correzioni

- **Playtest**: i dadi e le monete esportati da Stella sono ora riconosciuti sul tavolo e nominati nel riassunto, anche sui tavoli esportati prima di questa versione. Le nuove esportazioni mettono anche su di loro l'etichetta nascosta.

## 1.16.0-beta.1

### English

#### New

- **Playtest recording on Tabletop Simulator**: the **Playtest** button in the top bar records a game played on the table you already use. It checks that Tabletop Simulator answers, that the project was exported and that the open table holds its components, then records draws, moves, flips, shuffles, die rolls and cards taken into hand, without reloading the game. Notes are written in the chat (`note:` private, `note+:` for everyone) or in the Tabletop Simulator notebook. **End test** writes a summary (moves numbered, notes linked to their move and also shown among the moves, cards left in hand) and the full log, one move per line, in the project's `playtest` folder. The new **Playtest** section of the sidebar lists the summaries; `stella playtests` reads them for an AI agent. **Regenerate summary** rewrites a summary from the recorded events with the current wording and component names. It works with Tabletop Simulator and Tabletop Simulator 2.
- Tabletop Simulator exports now put a hidden label (Memo) with project, set and row on every card and piece, so the recorder recognizes them for sure.

### Italiano

#### Novità

- **Registrazione dei playtest su Tabletop Simulator**: il pulsante **Playtest** nella barra in alto registra una partita giocata sul tavolo che usi già. Controlla che Tabletop Simulator risponda, che il progetto sia stato esportato e che il tavolo aperto ne contenga i componenti, poi registra pescate, spostamenti, carte girate, mescolate, tiri di dado e carte prese in mano, senza ricaricare la partita. Le note si scrivono in chat (`note:` privata, `note+:` per tutti) o nel notebook di Tabletop Simulator. **Fine test** scrive nella cartella `playtest` del progetto un riassunto (mosse numerate, note collegate alla loro mossa e riportate anche tra le mosse, carte rimaste in mano) e il log completo, una mossa per riga. La nuova sezione **Playtest** della barra laterale elenca i riassunti; `stella playtests` li legge per un agente IA. **Rigenera riassunto** riscrive un riassunto dagli eventi registrati con il testo e i nomi dei componenti attuali. Funziona con Tabletop Simulator e Tabletop Simulator 2.
- Le esportazioni per Tabletop Simulator mettono ora su ogni carta e pezzo un'etichetta nascosta (Memo) con progetto, set e riga, così il registratore li riconosce con sicurezza.

## 1.15.0

### English

#### New

- **Images and components inline with the text** in documents: an image or a component written in the middle of a paragraph, heading, note or list item sits in the line like an icon, as tall as the text or as `height=8` (mm) or `height=150%` says. **Insert component** and **Image** have **Inline with the text** to put them at the cursor. PDF, HTML and Word keep them in the line; Markdown writes them as PNG.
- **Heading styles in documents**: a project style named `heading1`, `heading2`… up to `heading6` now gives its look to the `#`, `##`… headings of documents (font, size, color, weight, italic, capitals, alignment), in the preview and in PDF, HTML and Word exports. Headings from `####` to `######` are now levels of their own, also in the table of contents.
- **Balanced lines**: the new **Balanced lines** option of text layers (in Advanced) makes wrapped lines about the same length, for icons and words, without formulas. New text layers have it on; existing ones stay as they are until you turn it on. **`{balance}`** at the start of a paragraph balances it in component texts, documents and styles.
- **COUNTICONS**: a new formula function that counts the icons in a text, repeats included: `=COUNTICONS("{fire}{water*2}")` gives 3.
- **Rename variants**: in the variants window, **Rename** (or a double click on the name) changes a variant's name, also in sets, in the **template** column and in saved generations.
- **Label and caption width**: a **Label width (mm)** field (`labels: 60`) for all the labels of an anatomy, and a **Caption width** field (`labelwidth=60`) for each element of a table setup.
- **Arrows attached where you want**: in the table setup an arrow end dropped on an element attaches at that point (`@deck:30%,70%`) and follows the element. Hold Alt while dropping to leave it free.
- **Collapse all sections** and **One section at a time**: two buttons at the top of the sidebar, next to **Manage the project**. The first closes Sets, Templates, Styles, Variables, Documents and Notes at once (and opens them again when they are all closed); the second, when on, makes opening a section close the others. Stella remembers the choice.

#### Fixed

- **Search in documents**: moving to the next or previous match now scrolls to it, and matches are highlighted.
- **Text variables in recalled texts**: a text layer recalled with `{name}` now shows its text variables, also those with parameters (`{pt:2}`).
- **Repeat (tile) with SVG icons**: an SVG with `width="1em"`, as Iconify writes it, was repeated as if it were 1 pixel wide. Units are now read, so tiles made with these icons get bigger: check the zoom of those textures. An image variable with a background now repeats whole, background included, in each tile.
- **Repeat (tile) in PDF**: the texture was blurred and its shapes larger than on screen. Tiles are now drawn one by one and a tinted image becomes a single 600 dpi PNG, so the file is smaller and macOS Preview shows every tile.

### Italiano

#### Novità

- **Immagini e componenti in linea con il testo** nei documenti: un'immagine o un componente scritti in mezzo a un paragrafo, a un titolo, a una nota o a una voce di elenco stanno nella riga come un'icona, alti quanto il testo o quanto dice `height=8` (mm) o `height=150%`. **Inserisci componente** e **Immagine** hanno **In linea con il testo** per metterli al cursore. PDF, HTML e Word li tengono nella riga; Markdown li scrive come PNG.
- **Stili dei titoli nei documenti**: uno stile del progetto chiamato `heading1`, `heading2`… fino a `heading6` ora dà l'aspetto ai titoli `#`, `##`… dei documenti (font, dimensione, colore, peso, corsivo, maiuscole, allineamento), nell'anteprima e negli export PDF, HTML e Word. I titoli da `####` a `######` ora sono livelli a sé, anche nell'indice.
- **Righe bilanciate**: la nuova opzione **Righe bilanciate** dei livelli di testo (in Avanzate) fa sì che le righe che vanno a capo abbiano più o meno la stessa lunghezza, per le icone e per le parole, senza formule. I livelli di testo nuovi la hanno attiva; quelli creati prima restano come sono finché non la si accende. **`{balance}`** all'inizio di un paragrafo lo bilancia nei testi dei componenti, nei documenti e negli stili.
- **COUNTICONS**: una nuova funzione delle formule che conta le icone di un testo, ripetizioni comprese: `=COUNTICONS("{fuoco}{acqua*2}")` dà 3.
- **Rinomina delle varianti**: nella finestra delle varianti, **Rinomina** (o un doppio clic sul nome) cambia il nome di una variante, anche nei set, nella colonna **template** e nelle generazioni salvate.
- **Larghezza di etichette e didascalie**: il campo **Larghezza etichette (mm)** (`labels: 60`) per tutte le etichette di un'anatomia, e il campo **Larghezza didascalia** (`labelwidth=60`) per ogni elemento dello schema del tavolo.
- **Frecce agganciate dove vuoi**: nello schema del tavolo l'estremo di una freccia lasciato su un elemento si aggancia in quel punto (`@mazzo:30%,70%`) e segue l'elemento. Tenendo premuto Alt mentre lo si lascia, resta libero.
- **Comprimi tutti i gruppi** e **Un gruppo alla volta**: due pulsanti in cima alla barra laterale, accanto a **Gestisci il progetto**. Il primo chiude in un colpo Set, Template, Stili, Variabili, Documenti e Note (e li riapre quando sono già tutti chiusi); il secondo, quando è acceso, fa sì che aprendo un gruppo gli altri si chiudano. Stella ricorda la scelta.

#### Corretto

- **Cerca nei documenti**: passando all'occorrenza successiva o precedente il testo ora scorre fino a lei, e le occorrenze sono evidenziate.
- **Variabili di testo nei testi richiamati**: un livello di testo richiamato con `{nome}` ora mostra le sue variabili di testo, anche quelle con parametri (`{pt:2}`).
- **Ripeti (texture) con icone SVG**: un SVG con `width="1em"`, come lo scrive Iconify, veniva ripetuto come se fosse largo 1 pixel. Ora le unità vengono lette, quindi le piastrelle di queste icone diventano più grandi: controlla lo zoom delle texture fatte con loro. Una variabile immagine con uno sfondo ora si ripete intera, sfondo compreso, in ogni piastrella.
- **Ripeti (texture) nel PDF**: la texture usciva sfocata e con le forme più grandi che a schermo. Ora le piastrelle vengono disegnate una per una e un'immagine con la tinta diventa una sola PNG a 600 dpi, così il file è più leggero e Anteprima di macOS mostra tutte le piastrelle.

## 1.15.0-beta.5

### English

#### New

- **Label width in anatomies**: a **Label width (mm)** field (the `labels: 60` line) widens or narrows all the labels of an anatomy together; empty keeps 42 mm.
- **Caption width in setups**: a **Caption width** field in the panel of a component, deck, row, hand or arrow (`labelwidth=60`) sets the width of its caption in the table setup; 0 keeps the automatic one.
- **Arrows attached where you want**: in the table setup an arrow end dropped on an element now attaches at that point (`@deck:30%,70%`) and keeps following the element; drag the end again to move the point. Hold Alt while dropping to leave the arrow free, even over an element.

#### Fixed

- **Repeat (tile) in PDF**: the texture came out blurred and with shapes larger than on screen, because Chromium turned the repeated image into a 72 dpi picture. Tiles are now drawn one by one; a tinted image becomes a single 600 dpi PNG, stored once in the PDF and repeated, so the file gets smaller and macOS Preview shows every tile. With very small tiles (over 1,500 in a layer) Stella keeps the previous way.

### Italiano

#### Novità

- **Larghezza delle etichette nelle anatomie**: il campo **Larghezza etichette (mm)** (riga `labels: 60`) allarga o stringe tutte le etichette di un'anatomia insieme; vuoto resta 42 mm.
- **Larghezza delle didascalie negli schemi**: il campo **Larghezza didascalia** nel pannello di un componente, mazzo, fila, mano o freccia (`labelwidth=60`) sceglie la larghezza della sua didascalia nello schema del tavolo; 0 lascia quella automatica.
- **Frecce agganciate dove vuoi**: nello schema del tavolo l'estremo di una freccia lasciato su un elemento ora si aggancia in quel punto (`@mazzo:30%,70%`) e continua a seguire l'elemento; per spostare il punto si trascina di nuovo l'estremo. Tenendo premuto Alt mentre lo si lascia, la freccia resta libera anche sopra un elemento.

#### Corretto

- **Ripeti (texture) nel PDF**: la texture usciva sfocata e con le forme più grandi che a schermo, perché Chromium trasformava l'immagine ripetuta in una figura a 72 dpi. Ora le piastrelle vengono disegnate una per una; un'immagine con la tinta diventa una sola PNG a 600 dpi, salvata una volta nel PDF e ripetuta, così il file è più leggero e Anteprima di macOS mostra tutte le piastrelle. Con piastrelle molto piccole (oltre 1.500 in un livello) resta il modo di prima.

## 1.15.0-beta.4

### English

#### New

- **Balanced lines**: a new **Balance lines** option for text layers (under Advanced) makes wrapped lines roughly the same length. In a box three icons wide, four icons go on two lines of two and five on three above and two below, with no formula. It works on words too. New text layers have it on; layers made before keep their look until you turn it on.
- **`{balance}`** at the start of a paragraph balances its lines in component texts and in documents, also inside a style. Document headings, anatomy labels and setup texts are always balanced.
- **COUNTICONS**: a new formula function that counts the icons in a text, repetitions included: `=COUNTICONS("{fire}{water*2}")` gives 3.
- **Rename variants**: in the variants window, **Rename** (or a double-click on the name) changes a variant's name, also in the sets, in the components' **template** column and in saved generations.

### Italiano

#### Novità

- **Righe bilanciate**: la nuova opzione **Righe bilanciate** dei livelli di testo (in Avanzate) fa sì che le righe che vanno a capo abbiano più o meno la stessa lunghezza. In un riquadro largo tre icone, quattro icone vanno su due righe da due e cinque su tre sopra e due sotto, senza formule. Vale anche per le parole. I livelli di testo nuovi la hanno attiva; quelli creati prima restano come sono finché non la si accende.
- **`{balance}`** all'inizio di un paragrafo ne bilancia le righe nei testi dei componenti e nei documenti, anche dentro uno stile. I titoli dei documenti, le etichette dell'anatomia e i testi dello schema del tavolo sono sempre bilanciati.
- **COUNTICONS**: una nuova funzione delle formule che conta le icone di un testo, ripetizioni comprese: `=COUNTICONS("{fuoco}{acqua*2}")` dà 3.
- **Rinomina delle varianti**: nella finestra delle varianti, **Rinomina** (o un doppio clic sul nome) cambia il nome di una variante, anche nei set, nella colonna **template** dei componenti e nelle generazioni salvate.

## 1.15.0-beta.3

### English

#### Fixed

- **Text variables in referenced texts**: a text layer referenced with `{name}` in another text now shows its text variables, also those with parameters (`{pt:2}`), and not only image variables and fields. Likewise a text variable used without parameters now expands the variables with parameters it contains. Before, these stayed written as `{pt:2}` and the check reported them as unknown.

### Italiano

#### Corretto

- **Variabili di testo nei testi richiamati**: un livello di testo richiamato con `{nome}` in un altro testo ora mostra le sue variabili di testo, anche quelle con parametri (`{pt:2}`), e non solo le variabili immagine e i campi. Allo stesso modo una variabile di testo usata senza parametri ora espande le variabili con parametri che contiene. Prima restavano scritte come `{pt:2}` e il controllo le segnalava come sconosciute.

## 1.15.0-beta.2

### English

#### New

- **Heading styles in documents**: a project style named `heading1`, `heading2`, `heading3`… up to `heading6` now sets the look of the `#`, `##`, `###`… headings of documents (font, size, color, weight, italic, capitals, alignment), in the preview and in PDF, HTML and Word exports. What the style does not set still comes from the document settings; a percentage size is of the body text. The built-in `heading1` and `heading2`, meant for cards, leave document headings as they are until you redefine them.
- **Headings `####` to `######`** in documents are now levels of their own, with smaller sizes, in the index too. Before they all became `###`.

#### Fixed

- **Repeat (tile) with SVG icons**: an SVG with `width="1em"`, as Iconify writes it, was tiled as if it were 1 pixel wide. Units are now read (1em = 16 px, also pt, mm, cm, in); a missing or percentage size falls back to the viewBox. Tiles of these icons get larger: check the zoom of textures made with them.
- **Repeat with an image variable that has a background**: each tile is now the whole variable, background included, as in the text. Before, a single background covered the whole layer and the tiles were drawn inside its margin.

### Italiano

#### Novità

- **Stili dei titoli nei documenti**: uno stile del progetto chiamato `heading1`, `heading2`, `heading3`… fino a `heading6` ora dà l'aspetto ai titoli `#`, `##`, `###`… dei documenti (font, dimensione, colore, peso, corsivo, maiuscole, allineamento), nell'anteprima e negli export PDF, HTML e Word. Quello che lo stile non dice viene ancora dalle impostazioni del documento; una dimensione in percentuale è del corpo del testo. `heading1` e `heading2` predefiniti, pensati per le carte, lasciano i titoli dei documenti come sono finché non li ridefinisci.
- **Titoli da `####` a `######`** nei documenti ora sono livelli a sé, più piccoli, anche nell'indice. Prima diventavano tutti `###`.

#### Corretto

- **Ripeti (texture) con icone SVG**: un SVG con `width="1em"`, come lo scrive Iconify, veniva ripetuto come se fosse largo 1 pixel. Ora le unità vengono lette (1em = 16 px, anche pt, mm, cm, in); se la misura manca o è in percentuale vale il viewBox. Le piastrelle di queste icone diventano più grandi: controlla lo zoom delle texture fatte con loro.
- **Ripeti con una variabile immagine che ha uno sfondo**: ogni piastrella ora è la variabile intera, sfondo compreso, come nel testo. Prima un solo sfondo copriva tutto il livello e le piastrelle stavano dentro il suo margine.

## 1.15.0-beta.1

### English

#### New

- **Images and components in line with the text** in documents: an image or a component written in the middle of a paragraph, heading, note or list item sits in the line like an icon, as tall as the text or as `height=8` (mm) or `height=150%` says. **Insert component** and **Image** have **In line with the text** to put it at the cursor. PDF, HTML and Word keep it in the line; Markdown writes it as a PNG.

#### Fixed

- **Find in documents**: moving to the next or previous match now scrolls the text to it, and the preview follows. Matches are highlighted in the text, the current one in a stronger color.

### Italiano

#### Nuovo

- **Immagini e componenti in linea con il testo** nei documenti: un'immagine o un componente scritti in mezzo a un paragrafo, a un titolo, a una nota o a una voce di elenco stanno nella riga come un'icona, alti quanto il testo o quanto dice `height=8` (mm) o `height=150%`. **Inserisci componente** e **Immagine** hanno **In linea con il testo** per metterli al cursore. PDF, HTML e Word li tengono nella riga; Markdown li scrive come PNG.

#### Corretto

- **Cerca nei documenti**: passando all'occorrenza successiva o precedente il testo ora scorre fino a lei, e l'anteprima la segue. Le occorrenze sono evidenziate nel testo, quella scelta con un colore più forte.

## 1.14.3

### English

#### New

- **Export for cutting plotters**: Cricut (Print Then Cut), Silhouette, Brother ScanNCut and similar. Stella fits the components in the area the machine accepts, crops each sheet to them and writes a PNG to print plus the cut and fold lines as SVG and DXF, with step-by-step instructions and the size of each sheet. Rounded corners, custom shapes and holes are cut along their outline; front and back can be one piece to fold, dice come out as nets with tabs.
- **Generate with template variants and list choices**: in Generate, the **template** column is always available when the set's template has variants (or other templates have its size), and its values are ticked from a list instead of typed, each with a quantity for sequences and random draws. Columns of layers with the List source work the same way, with thumbnails and color swatches. For example, every variant crossed with the numbers 1-10, or five normal cards then a boss in each round. Names that match no template or choice are flagged, and renaming a template also updates saved generations.
- **Import from Dextrous**: converts a project of the Dextrous web app into a new Stella project. Download the project JSON, choose its folder, and the window lists the layouts and image folders to download next to it, what it has found and what will not be converted completely; the project is created even if something is missing. Zones become layers (images, texts, backgrounds, gradients, clip shapes), flex containers become groups with a layout, text styles and inline icons are converted, backs follow the front or get their own layers.
- **List choices**: image lists also offer image variables, with their thumbnail, and **Add image…** picks several images at once (**Select all shown**, then **Add N**). Text and value lists add a project variable with **+ Variable…**. The new **Empty** choice leaves the layer empty even when the template has a value.
- **One Import button** on the start screen: it asks what to import, a Stella project as ZIP, Tabletop Creator, nanDECK or Dextrous.
- **Restore a project that no longer opens**: when the project file is damaged, the error on the start screen has **Restore from backup…**. It offers the copy from the previous save and the project's backups, without opening the project. **Import… › Stella backup** restores a backup zip chosen from disk, even from another computer.

#### Changed

- **Every window has an ✕ to close it** at the top right, and closes with Esc. A click outside no longer closes it, so a slip of the mouse does not lose what you were writing.

#### Fixed

- **Safer saving**: every file of the project is now forced to disk before it replaces the old one. A power cut or a crash during a save leaves the previous version or the new one, never an empty file. Stella also keeps a hidden copy of the project file as it was before the last save.
- **Windows always inside the app**: messages and windows no longer go past the edges of the app when it is small; they shrink, long file paths wrap, and a window taller than the app scrolls. On a small screen the app no longer opens bigger than the free space.

### Italiano

#### Nuovo

- **Esportazione per plotter da taglio**: Cricut (Stampa e taglia), Silhouette, Brother ScanNCut e simili. Stella mette i componenti nell'area che la macchina accetta, ritaglia ogni foglio su di loro e scrive un PNG da stampare con le linee di taglio e di piega in SVG e DXF, le istruzioni passo passo e la misura di ogni foglio. Angoli arrotondati, sagome e fori si tagliano lungo il contorno; fronte e retro possono essere un pezzo solo da piegare, i dadi escono come sviluppi con le linguette.
- **Genera con le varianti del template e le voci degli elenchi**: in Genera la colonna **template** c'è sempre quando il template del set ha varianti (o altri template hanno le sue misure), e i valori si spuntano da un elenco invece di scriverli, ognuno con la quantità per le sequenze e le estrazioni a caso. Le colonne dei livelli con la fonte Elenco funzionano allo stesso modo, con miniature e campioni di colore. Per esempio, ogni variante incrociata con i numeri da 1 a 10, o cinque carte normali e poi una boss a ogni giro. I nomi che non corrispondono a nessun template o voce si segnalano, e rinominare un template aggiorna anche le generazioni salvate.
- **Importa da Dextrous**: converte un progetto dell'app web Dextrous in un nuovo progetto Stella. Si scarica il JSON del progetto, se ne sceglie la cartella e la finestra elenca i layout e le cartelle di immagini da scaricare lì accanto, ciò che ha già trovato e cosa non si converte del tutto; il progetto si crea anche se manca qualcosa. Le zone diventano livelli (immagini, testi, sfondi, sfumature, ritagli), i contenitori flex gruppi con la disposizione, gli stili di testo e le icone nel testo si convertono, i retri seguono il fronte o hanno livelli loro.
- **Voci degli elenchi**: gli elenchi di immagini propongono anche le variabili immagine, con la miniatura, e **Aggiungi immagine…** sceglie più immagini insieme (**Seleziona tutte quelle mostrate**, poi **Aggiungi N**). Gli elenchi di testi e valori aggiungono una variabile del progetto con **+ Variabile…**. La nuova voce **Vuoto** lascia vuoto il livello anche quando il template ha un valore.
- **Un solo tasto Importa** nella schermata di avvio: chiede cosa importare, un progetto Stella in ZIP, Tabletop Creator, nanDECK o Dextrous.
- **Ripristinare un progetto che non si apre più**: quando il file del progetto è rovinato, l'errore nella schermata iniziale ha **Ripristina da backup…**. Propone la copia del salvataggio precedente e i backup del progetto, senza aprirlo. **Importa… › Backup di Stella** ripristina uno zip di backup scelto dal disco, anche da un altro computer.

#### Cambiato

- **Ogni finestra ha una ✕ per chiuderla** in alto a destra, e si chiude con Esc. Un clic fuori non la chiude più, così un clic sbagliato non fa perdere quello che si stava scrivendo.

#### Corretto

- **Salvataggi più sicuri**: ogni file del progetto ora viene forzato sul disco prima di prendere il posto di quello vecchio. Un blocco della corrente o un arresto durante il salvataggio lascia la versione di prima o quella nuova, mai un file vuoto. Stella tiene anche una copia nascosta del file del progetto com'era prima dell'ultimo salvataggio.
- **Finestre sempre dentro l'app**: messaggi e finestre non escono più dai bordi dell'app quando è piccola; si stringono, i percorsi lunghi vanno a capo e una finestra più alta dell'app si scorre. Su uno schermo piccolo l'app non si apre più grande dello spazio libero.

## 1.14.3-beta.1

### English

- **Safer saving**: every file of the project is now forced to disk before it replaces the old one. A power cut or a crash during a save leaves the previous version or the new one, never an empty file. Stella also keeps a hidden copy of the project file as it was before the last save.
- **Restore a project that no longer opens**: when the project file is damaged, the error on the start screen has **Restore from backup…**. It offers the copy from the previous save and the project's backups, without opening the project. **Import… › Stella backup** restores a backup zip chosen from disk, even from another computer.

### Italiano

- **Salvataggi più sicuri**: ogni file del progetto ora viene forzato sul disco prima di prendere il posto di quello vecchio. Un blocco della corrente o un arresto durante il salvataggio lascia la versione di prima o quella nuova, mai un file vuoto. Stella tiene anche una copia nascosta del file del progetto com'era prima dell'ultimo salvataggio.
- **Ripristinare un progetto che non si apre più**: quando il file del progetto è rovinato, l'errore nella schermata iniziale ha **Ripristina da backup…**. Propone la copia del salvataggio precedente e i backup del progetto, senza aprirlo. **Importa… › Backup di Stella** ripristina uno zip di backup scelto dal disco, anche da un altro computer.

## 1.14.2-beta.1

### English

- **One Import button** on the start screen: it asks what to import, a Stella project as ZIP, Tabletop Creator, nanDECK or Dextrous.
- **Import from Dextrous**: converts a project of the Dextrous web app into a new Stella project. Download the project JSON, choose its folder, and the window lists the layouts and image folders to download next to it, what it has found and what will not be converted completely; the project is created even if something is missing. Zones become layers (images, texts, backgrounds, gradients, clip shapes), flex containers become groups with a layout, text styles and inline icons are converted, backs follow the front or get their own layers.

### Italiano

- **Un solo tasto Importa** nella schermata di avvio: chiede cosa importare, un progetto Stella in ZIP, Tabletop Creator, nanDECK o Dextrous.
- **Importa da Dextrous**: converte un progetto dell'app web Dextrous in un nuovo progetto Stella. Si scarica il JSON del progetto, se ne sceglie la cartella e la finestra elenca i layout e le cartelle di immagini da scaricare lì accanto, ciò che ha già trovato e cosa non si converte del tutto; il progetto si crea anche se manca qualcosa. Le zone diventano livelli (immagini, testi, sfondi, sfumature, ritagli), i contenitori flex gruppi con la disposizione, gli stili di testo e le icone nel testo si convertono, i retri seguono il fronte o hanno livelli loro.

## 1.14.1-beta.1

### English

- **Generate with template variants and list choices**: in Generate, the **template** column is always available when the set's template has variants (or other templates have its size), and its values are ticked from a list instead of typed, each with a quantity for sequences and random draws. Columns of layers with the List source work the same way, with thumbnails and color swatches. For example, every variant crossed with the numbers 1-10, or five normal cards then a boss in each round. Names that match no template or choice are flagged, and renaming a template also updates saved generations.
- **List choices**: image lists also offer image variables, with their thumbnail, and **Add image…** picks several images at once (**Select all shown**, then **Add N**). Text and value lists add a project variable with **+ Variable…**. The new **Empty** choice leaves the layer empty even when the template has a value.

### Italiano

- **Genera con le varianti del template e le voci degli elenchi**: in Genera la colonna **template** c'è sempre quando il template del set ha varianti (o altri template hanno le sue misure), e i valori si spuntano da un elenco invece di scriverli, ognuno con la quantità per le sequenze e le estrazioni a caso. Le colonne dei livelli con la fonte Elenco funzionano allo stesso modo, con miniature e campioni di colore. Per esempio, ogni variante incrociata con i numeri da 1 a 10, o cinque carte normali e poi una boss a ogni giro. I nomi che non corrispondono a nessun template o voce si segnalano, e rinominare un template aggiorna anche le generazioni salvate.
- **Voci degli elenchi**: gli elenchi di immagini propongono anche le variabili immagine, con la miniatura, e **Aggiungi immagine…** sceglie più immagini insieme (**Seleziona tutte quelle mostrate**, poi **Aggiungi N**). Gli elenchi di testi e valori aggiungono una variabile del progetto con **+ Variabile…**. La nuova voce **Vuoto** lascia vuoto il livello anche quando il template ha un valore.

## 1.14.0-beta.1

### English

- **Export for cutting plotters**: Cricut (Print Then Cut), Silhouette, Brother ScanNCut and similar. Stella fits the components in the area the machine accepts, crops each sheet to them and writes a PNG to print plus the cut and fold lines as SVG and DXF, with step-by-step instructions and the size of each sheet. Rounded corners, custom shapes and holes are cut along their outline; front and back can be one piece to fold, dice come out as nets with tabs.

### Italiano

- **Esportazione per plotter da taglio**: Cricut (Stampa e taglia), Silhouette, Brother ScanNCut e simili. Stella mette i componenti nell'area che la macchina accetta, ritaglia ogni foglio su di loro e scrive un PNG da stampare con le linee di taglio e di piega in SVG e DXF, le istruzioni passo passo e la misura di ogni foglio. Angoli arrotondati, sagome e fori si tagliano lungo il contorno; fronte e retro possono essere un pezzo solo da piegare, i dadi escono come sviluppi con le linguette.

## 1.13.2

### English

- **Shapes in the table setup**: rectangles, ellipses, polygons and stars, with fill, border, dashed or dotted lines, rounded corners and opacity. Zones get the same colors and lines, texts and arrows a color.
- **Layers panel**: lists the elements of the drawing, selects them, reorders them by dragging (a shape can now go over a card), locks them so a click doesn't move them, and hides them while you work.
- **Rows and hands of cards**: several cards side by side or fanned out, also from different sets.
- **Arrows that follow**: drop an end of an arrow on an element and it stays attached when the element moves.
- **Elements on board spaces**: drag a component, an image or any other element onto a space of a board with a grid and it stays there when the board moves.
- **More control**: snapping to the other elements (⌥ / Alt to turn it off), zoom on cards and decks to make them stand out, caption above, below or beside, rotation of zones, shapes and texts, outlined text, several cards of a set added to a row at once.
- **Deleting a template waits for Save**, like deleting a set: the template and the variants or derived templates made independent are written only when you save. Closing without saving leaves the project as it was, and ⌘Z / Ctrl+Z brings everything back.
- **Clearer ZIP names**: projects are exported as `.stella-project.zip`, packages as `.stella-set.zip` or `.stella-template.zip`. Older `.stella.zip` packages still import.
- **Project ZIPs without an inner folder**: the files sit at the top of the ZIP and, when importing, the proposed folder name is the ZIP file's. ZIPs exported with 1.13 still import.

### Italiano

- **Forme nello schema del tavolo**: rettangoli, ellissi, poligoni e stelle, con riempimento, bordo, linee tratteggiate o a puntini, angoli arrotondati e opacità. Le zone hanno gli stessi colori e linee, testi e frecce un colore.
- **Pannello dei livelli**: elenca gli elementi del disegno, li sceglie, li riordina trascinandoli (ora una forma può stare sopra una carta), li blocca perché un clic non li sposti e li nasconde mentre lavori.
- **File e mani di carte**: più carte una accanto all'altra o a ventaglio, anche da set diversi.
- **Frecce che seguono**: lascia un estremo di una freccia su un elemento e resta agganciata quando l'elemento si sposta.
- **Elementi sulle caselle**: trascina un componente, un'immagine o qualsiasi altro elemento su una casella di una plancia con la griglia, e ci resta quando la plancia si sposta.
- **Più controllo**: aggancio agli altri elementi (⌥ / Alt per toglierlo), zoom su carte e mazzi per dar loro risalto, didascalia sopra, sotto o di lato, rotazione di zone, forme e testi, testo con il contorno, più carte di un set aggiunte insieme a una fila.
- **Eliminare un template aspetta «Salva»**, come eliminare un set: il template e le varianti o i derivati resi indipendenti si scrivono solo quando salvi. Chiudendo senza salvare il progetto resta com'era, e ⌘Z / Ctrl+Z rimette tutto.
- **Nomi degli ZIP più chiari**: i progetti si esportano come `.stella-project.zip`, i pacchetti come `.stella-set.zip` o `.stella-template.zip`. I vecchi pacchetti `.stella.zip` si importano ancora.
- **ZIP del progetto senza cartella interna**: i file stanno alla radice dello ZIP e, importandolo, il nome proposto per la cartella è quello del file ZIP. Gli ZIP esportati con la 1.13 si importano ancora.

## 1.13.2-beta.1

### English

- **Shapes in the table setup**: rectangles, ellipses, polygons and stars, with fill, border, dashed or dotted lines, rounded corners and opacity. Zones get the same colors and lines, texts and arrows a color.
- **Layers panel**: lists the elements of the drawing, selects them, reorders them by dragging (a shape can now go over a card), locks them so a click doesn't move them, and hides them while you work.
- **Rows and hands of cards**: several cards side by side or fanned out, also from different sets.
- **Arrows that follow**: drop an end of an arrow on an element and it stays attached when the element moves.
- **Elements on board spaces**: drag a component, an image or any other element onto a space of a board with a grid and it stays there when the board moves.
- **More control**: snapping to the other elements (⌥ / Alt to turn it off), zoom on cards and decks to make them stand out, caption above, below or beside, rotation of zones, shapes and texts, outlined text, several cards of a set added to a row at once.

### Italiano

- **Forme nello schema del tavolo**: rettangoli, ellissi, poligoni e stelle, con riempimento, bordo, linee tratteggiate o a puntini, angoli arrotondati e opacità. Le zone hanno gli stessi colori e linee, testi e frecce un colore.
- **Pannello dei livelli**: elenca gli elementi del disegno, li sceglie, li riordina trascinandoli (ora una forma può stare sopra una carta), li blocca perché un clic non li sposti e li nasconde mentre lavori.
- **File e mani di carte**: più carte una accanto all'altra o a ventaglio, anche da set diversi.
- **Frecce che seguono**: lascia un estremo di una freccia su un elemento e resta agganciata quando l'elemento si sposta.
- **Elementi sulle caselle**: trascina un componente, un'immagine o qualsiasi altro elemento su una casella di una plancia con la griglia, e ci resta quando la plancia si sposta.
- **Più controllo**: aggancio agli altri elementi (⌥ / Alt per toglierlo), zoom su carte e mazzi per dar loro risalto, didascalia sopra, sotto o di lato, rotazione di zone, forme e testi, testo con il contorno, più carte di un set aggiunte insieme a una fila.

## 1.13.1-beta.1

### English

- **Deleting a template waits for Save**, like deleting a set: the template and the variants or derived templates made independent are written only when you save. Closing without saving leaves the project as it was, and ⌘Z / Ctrl+Z brings everything back.
- **Clearer ZIP names**: projects are exported as `.stella-project.zip`, packages as `.stella-set.zip` or `.stella-template.zip`. Older `.stella.zip` packages still import.
- **Project ZIPs without an inner folder**: the files sit at the top of the ZIP and, when importing, the proposed folder name is the ZIP file's. ZIPs exported with 1.13 still import.

### Italiano

- **Eliminare un template aspetta «Salva»**, come eliminare un set: il template e le varianti o i derivati resi indipendenti si scrivono solo quando salvi. Chiudendo senza salvare il progetto resta com'era, e ⌘Z / Ctrl+Z rimette tutto.
- **Nomi degli ZIP più chiari**: i progetti si esportano come `.stella-project.zip`, i pacchetti come `.stella-set.zip` o `.stella-template.zip`. I vecchi pacchetti `.stella.zip` si importano ancora.
- **ZIP del progetto senza cartella interna**: i file stanno alla radice dello ZIP e, importandolo, il nome proposto per la cartella è quello del file ZIP. Gli ZIP esportati con la 1.13 si importano ancora.

## 1.13.0

### English

- **Template variants and lists**: **Variants…**, in a template's menu, makes preset versions of it (a gold, silver and copper frame, each with its band color), shown once in the sidebar; each component picks its variant from thumbnails. A layer can also take its value from a **List** of choices written in the template, picked with thumbnails, swatches or a drop-down. Variants can be reordered, made independent and travel in the template's package.
- **Readability check**: Tools › **Check readability…** shows a component at a chosen distance (40 to 150 cm), marks text, icons and images too small to read from there and text that does not fit, can turn it **Upside down** (6 and 9) and show it at **Real size** after a one-time screen calibration. For the whole set it lists small text, low contrast, colors confused with color blindness and unsuitable fonts. Glasses next to a text's size tell how it reads from each distance.
- **Projects travel more easily**: **Export project as ZIP…** and **Import project from ZIP…** (also by dragging the ZIP onto the window), a `<project name>.stella` file to open a project with a double-click (installed app), project folders dragged onto the start screen (Tabletop Creator projects open the import), package ZIPs dropped on the window.
- **Faster editing of sets**: in the set grid Delete removes the selected components, ⌘D / Ctrl+D duplicates them and ⌘X/⌘C/⌘V / Ctrl+X/C/V cut, copy and paste them, also into another set or into Excel. Components are named by row number unless the template picks a field.
- **Renaming a layer updates what uses it**: formulas and texts that call it, in the template, its derived templates and variants, and the columns of the sets that use them.
- **Manage the project**: delete several sets, documents or templates at once, also with the Delete key; **Add images…**, **Import icons…** and images dragged from the computer; a **Folder** for new images saved in the project.
- **Fixes**: very large shrink-to-fit texts (some Tabletop Creator imports) no longer stop the app with React error #185; moving images no longer changes card texts equal to their name; templates made independent when deleting their base are saved at once; load warnings can be closed; wide components fit the set preview; the color blindness preview says **No filter** and **Close preview**.

### Italiano

- **Varianti dei template ed elenchi**: **Varianti…**, nel menu di un template, ne crea versioni preimpostate (una cornice d'oro, d'argento e di rame, ciascuna con il colore della sua banda), che compaiono una volta sola nella barra laterale; ogni componente sceglie la sua variante dalle miniature. Un livello può anche prendere il valore da un **Elenco** di voci scritte nel template, scelte con miniature, campioni o una tendina. Le varianti si riordinano, si rendono indipendenti e viaggiano nel pacchetto del template.
- **Controllo della leggibilità**: Strumenti › **Controlla leggibilità…** mostra un componente alla distanza scelta (da 40 a 150 cm), segna testi, icone e immagini troppo piccoli da lì e i testi che non stanno nel riquadro, lo gira **Capovolto** (6 e 9) e lo mostra in **Grandezza reale** dopo una calibrazione dello schermo da fare una volta. Per tutto il set elenca testi piccoli, contrasto basso, colori che si confondono con il daltonismo e font poco adatti. Gli occhiali accanto alla dimensione di un testo dicono come si legge da ogni distanza.
- **I progetti si spostano più facilmente**: **Esporta il progetto in ZIP…** e **Importa progetto da ZIP…** (anche trascinando lo ZIP sulla finestra), un file `<nome progetto>.stella` per aprire un progetto con un doppio clic (app installata), cartelle di progetto trascinate nella schermata di avvio (i progetti Tabletop Creator aprono l'importazione), ZIP dei pacchetti lasciati cadere sulla finestra.
- **Set più veloci da modificare**: nella griglia del set Canc elimina i componenti selezionati, ⌘D / Ctrl+D li duplica e ⌘X/⌘C/⌘V / Ctrl+X/C/V li tagliano, copiano e incollano, anche in un altro set o in Excel. I componenti si chiamano con il numero di riga, salvo che il template scelga un campo.
- **Rinominare un livello aggiorna ciò che lo usa**: formule e testi che lo richiamano, nel template, nei derivati e nelle varianti, e le colonne dei set che li usano.
- **Gestisci il progetto**: eliminare più set, documenti o template insieme, anche con Canc; **Aggiungi immagini…**, **Importa icone…** e immagini trascinate dal computer; una **Cartella** per le immagini nuove salvata nel progetto.
- **Correzioni**: i testi molto grandi con «riduci per stare nel riquadro» (alcune importazioni da Tabletop Creator) non fermano più l'app con l'errore React #185; spostare immagini non cambia più i testi delle carte uguali al loro nome; i template resi indipendenti eliminando il loro base si salvano subito; gli avvisi del caricamento si chiudono; i componenti larghi entrano nell'anteprima del set; l'anteprima daltonismo dice **Senza filtro** e **Chiudi l'anteprima**.

## 1.13.0-beta.3

### English

- **Moving images no longer changes card texts.** Moving images that sat in `assets` without a folder (with **Move to folder…** or **Make template folders…**) rewrote every text equal to their name: a card named "Goblin" became "monster/goblin". Now only references written as `assets/name` change; the bare name keeps working after the move.
- **Manage the project › Images, grouped by template**: clicking an image used by two templates no longer says "2 images selected" and now shows its details.
- **Manage the project › Templates** no longer counts the variants in the tab, which lists them inside their template.

### Italiano

- **Spostare immagini non cambia più i testi delle carte.** Spostando immagini che stavano in `assets` senza cartella (con **Sposta in cartella…** o **Crea cartelle per template…**) l'app riscriveva ogni testo uguale al loro nome: una carta chiamata «Goblin» diventava «mostro/goblin». Ora cambiano solo i riferimenti scritti come `assets/nome`; il nome da solo continua a funzionare dopo lo spostamento.
- **Gestisci il progetto › Immagini, raggruppate per template**: un clic su un'immagine usata da due template non dice più «2 immagini selezionate» e ne mostra i dettagli.
- **Gestisci il progetto › Template** non conta più le varianti nella scheda, che le mostra dentro il loro template.

## 1.13.0-beta.2

### English

- **Reorder variants**: in the variants window, drag a row or use the ↑ ↓ arrows; the order is the one of the thumbnails in the component form. A right click on a row opens Open, Move up, Move down and Delete, and Delete on the selected row removes the variant.
- **List choices can be dragged** to change their order, besides the arrows.
- **Deleting a template with variants or derived templates** now asks whether to delete them too or make them independent, instead of refusing.
- **Folder for new images**: a **Folder** field in the image chooser, in Manage the project › Images and in the web image window sets where new images go, however they arrive (added, dragged onto the canvas, table or form, downloaded). Pick an existing folder or type a new one; it is saved in the project. Default `images`.
- **Drop a package ZIP on the window** to import it, as with Project › Import package…. Packages are now saved as `.stella.zip`; any ZIP made by Stella is still accepted.
- **Manage the project › Images** has **Add images…** and **Import icons…**, and accepts images dragged from the computer (onto a folder group, they go into that folder). The new images stay selected. The image chooser accepts dragged images too.

### Italiano

- **Riordinare le varianti**: nella finestra delle varianti si trascina una riga o si usano le frecce ↑ ↓; l'ordine è quello delle miniature nel modulo del componente. Il tasto destro su una riga apre Apri, Sposta su, Sposta giù ed Elimina, e Canc sulla riga selezionata elimina la variante.
- **Le voci di un elenco si trascinano** per cambiarne l'ordine, oltre che con le frecce.
- **Eliminare un template con varianti o derivati** ora chiede se eliminarli insieme o renderli indipendenti, invece di rifiutare.
- **Cartella delle immagini nuove**: un campo **Cartella** nella scelta delle immagini, in Gestisci il progetto › Immagini e nella finestra delle immagini da internet decide dove vanno le immagini nuove, in qualunque modo arrivino (aggiunte, trascinate su tela, tabella o modulo, scaricate). Si sceglie una cartella che c'è o se ne scrive una nuova; resta salvata nel progetto. Di base `images`.
- **Uno ZIP di un pacchetto lasciato cadere sulla finestra** si importa come con Progetto › Importa pacchetto…. I pacchetti ora si salvano come `.stella.zip`; ogni ZIP creato da Stella resta accettato.
- **Gestisci il progetto › Immagini** ha **Aggiungi immagini…** e **Importa icone…**, e accetta immagini trascinate dal computer (su un gruppo di una cartella vanno in quella cartella). Le immagini nuove restano selezionate. Anche la scelta delle immagini accetta immagini trascinate.

## 1.13.0-beta.1

### English

- **List as the source of a layer**: besides **Column**, **Fixed** and **Formula**, a text, image, shape or value layer can take its value from a **List** of choices written in the template, such as frames `gold`, `silver`, `copper` or band colors. Each component picks one: thumbnails for images, swatches for colors, a drop-down for texts, in the component form and in the table. **From a folder…** adds all the images of a folder; a value outside the list is still drawn and reported. The images of the choices belong to the template and travel in its package.
- **Template variants**: **Variants…**, in a template's menu, makes preset versions of it, such as a gold, silver and copper frame each with its band color. A table shows one row per variant with its thumbnail and a column for each layer that changes; click to pick an image or a color. The template appears once in the sidebar, with the number of its variants, and each component picks its variant from thumbnails of the card itself. Variants are derived templates kept inside their template, and travel in its package.

### Italiano

- **Elenco come fonte di un livello**: oltre a **Colonna**, **Fisso** e **Formula**, un livello di testo, immagine, forma o valore può prendere il valore da un **Elenco** di voci scritte nel template, come le cornici `oro`, `argento`, `rame` o i colori di una banda. Ogni componente ne sceglie una: miniature per le immagini, campioni per i colori, una tendina per i testi, nel modulo del componente e nella tabella. **Da una cartella…** aggiunge tutte le immagini di una cartella; un valore fuori elenco si disegna lo stesso ed è segnalato. Le immagini delle voci appartengono al template e viaggiano nel suo pacchetto.
- **Varianti dei template**: **Varianti…**, nel menu di un template, ne crea versioni preimpostate, come una cornice d'oro, d'argento e di rame ciascuna con il colore della sua banda. Una tabella mostra una riga per variante con la miniatura e una colonna per ogni livello che cambia; un clic sceglie un'immagine o un colore. Nella barra laterale il template compare una volta sola, con il numero delle varianti, e ogni componente sceglie la sua variante dalle miniature della carta stessa. Le varianti sono template derivati tenuti dentro il loro template, e viaggiano nel suo pacchetto.

## 1.12.1-beta.1

### English

- **Set preview fits the component**: a board or any other wide component is scaled down to fit the preview panel instead of being cut at the sides; a tall, narrow one stays within the window. Cards keep their usual size.

### Italiano

- **L'anteprima del set si adatta al componente**: una plancia o un altro componente largo viene ridotto per entrare nel pannello dell'anteprima invece di essere tagliato ai lati; uno alto e stretto resta dentro la finestra. Le carte mantengono la solita misura.

## 1.12.0

### English

- **Manage the project**: a button at the top of the sidebar (and ⤢ next to each section title) opens a large window with a tab for sets, templates, styles, variables, images, documents and notes, with search, filters, multiple selection and the actions of the sidebar menus. It shows where variables and styles are used, also through fields, formulas and `#`/`##`/`>` paragraphs, and what templates, sets and documents use; names are links to the item in its tab. The **Images** tab deletes unused images (to the project trash) or moves them to folders, and references keep working.
- **Combine shapes and edit points**: **Union**, **Intersect**, **Subtract** and **Exclude** draw two or more shapes as one, still editable; **Edit points** moves the points of a shape one by one, with curves. Lines and table setup arrows can be curved, **Corner radius** works on paths and combined shapes too, and arrows get tips at either end, size and thickness.
- **Packages of templates and sets**: **Export package…** saves a ZIP with a template or a set and the images, fonts, variables and styles they use; **Project ▾ › Import package…** adds it to another project and asks what to do with what is already there.
- **Outline for image variables**: an icon can have an **Outline** that follows its shape, in texts, image layers, documents and table setups; `{sword stroke=white/0.3}` sets it for a single use.
- **Documents**: dashed lines show where each PDF page begins, the PDF is laid out in pages exactly like the preview (no heading left alone at the bottom), and **PDF preview** shows it page by page. `{center}` or `{right}` at the start of a paragraph, heading or note aligns it; boxes and tables narrower than the text can sit in the center or on the right.
- **Saved generations**: **Generate…** can save its settings with a name in the set, and **Saved generations** fills the fields with them next time.
- **Aligning fronts and backs**: the PDF export explains step by step how to measure **Back offset** with the **Test page**, and **Correct** adds what you read on the cross to the offset, with no sums to do.
- **Thumbnail background** (**No background**, **Light**, **Dark**) in every window with thumbnails, notes that follow renames like documents, components outlined in anatomy and table setup, table setups that make room for every caption and arrow label, and the right size for repeated SVG images in the web version.

### Italiano

- **Gestisci il progetto**: un pulsante in cima alla barra laterale (e ⤢ accanto al titolo di ogni sezione) apre una finestra grande con una scheda per set, template, stili, variabili, immagini, documenti e note, con ricerca, filtri, selezione multipla e le azioni dei menu della barra. Mostra dove sono usati variabili e stili, anche attraverso campi, formule e paragrafi con `#`/`##`/`>`, e cosa usano template, set e documenti; i nomi portano all'elemento nella sua scheda. La scheda **Immagini** elimina le immagini non usate (nel cestino del progetto) o le sposta in cartelle, e i riferimenti continuano a funzionare.
- **Combinare forme e modificare i punti**: **Unisci**, **Interseca**, **Sottrai** ed **Escludi** disegnano due o più forme come una sola, sempre modificabili; **Modifica punti** sposta i punti di una forma uno a uno, con le curve. Le linee e le frecce dello schema del tavolo si curvano, **Raggio angoli** vale anche per tracciati e forme combinate, e le frecce hanno punte a uno o due capi, dimensione e spessore.
- **Pacchetti di template e set**: **Esporta pacchetto…** salva uno ZIP con un template o un set e le immagini, i font, le variabili e gli stili che usano; **Progetto ▾ › Importa pacchetto…** lo aggiunge a un altro progetto e chiede cosa fare con quello che c'è già.
- **Contorno delle variabili immagine**: un'icona può avere un **Contorno** che ne segue la forma, nei testi, nei livelli immagine, nei documenti e negli schemi del tavolo; `{spada stroke=white/0.3}` lo imposta per un solo uso.
- **Documenti**: linee tratteggiate mostrano dove inizia ogni pagina del PDF, il PDF è impaginato esattamente come l'anteprima (nessun titolo resta solo in fondo) e **Anteprima PDF** lo mostra pagina per pagina. `{center}` o `{right}` all'inizio di un paragrafo, titolo o nota lo allinea; riquadri e tabelle più stretti del testo possono stare al centro o a destra.
- **Generazioni salvate**: **Genera…** può salvare le impostazioni con un nome nel set, e **Generazioni salvate** riempie i campi con quelle la volta dopo.
- **Allineare fronti e retri**: l'esportazione PDF spiega passo per passo come misurare lo **Spostamento retri** con la **Pagina di prova**, e **Correggi** aggiunge allo spostamento quello che leggi sulla croce, senza somme da fare.
- **Sfondo delle miniature** (**Nessuno sfondo**, **Chiaro**, **Scuro**) in tutte le finestre con miniature, note che seguono le rinomine come i documenti, componenti con il contorno nell'anatomia e nello schema del tavolo, schemi del tavolo che fanno spazio a tutte le didascalie e alle etichette delle frecce, e la giusta dimensione delle immagini SVG ripetute nella versione web.

## 1.12.0-beta.6

### English

- **Project images**: **Project ▾ › Project images…** (or **Manage…** in the image chooser) shows every image with where it is used, and filters them: in templates, only in sets, in documents, unused. Select several with ⌘/Ctrl+click, ⇧+click or a rectangle, then **Delete** them (they go to the project trash, from where you can restore them) or **Move** them to a folder, new or existing. **Make template folders…** puts the images used by a single template in a folder named after it. References keep working.
- **Packages of templates and sets**: **Export package…** in the menu of a template or a set saves a ZIP with the template, the cards of the set, and the images, fonts, variables and styles they use. **Project ▾ › Import package…** adds it to another project; for anything already there with different content you choose whether to keep both (the new one gets a number), replace or keep the project's.
- **Thumbnail background**: the image chooser, the icon import and **Project images** let you pick **No background**, **Light** or **Dark** for the thumbnails; the choice is shared and remembered.

### Italiano

- **Immagini del progetto**: **Progetto ▾ › Immagini del progetto…** (o **Gestisci…** nella scelta delle immagini) mostra tutte le immagini con dove sono usate, e le filtra: nei template, solo nei set, nei documenti, non usate. Se ne selezionano più di una con ⌘/Ctrl+clic, ⇧+clic o un rettangolo, poi si **eliminano** (vanno nel cestino del progetto, da cui si ripristinano) o si **spostano** in una cartella, nuova o esistente. **Crea cartelle per template…** mette in una cartella con il nome del template le immagini usate solo da quello. I riferimenti continuano a funzionare.
- **Pacchetti di template e set**: **Esporta pacchetto…** nel menu di un template o di un set salva uno ZIP con il template, le carte del set e le immagini, i font, le variabili e gli stili che usano. **Progetto ▾ › Importa pacchetto…** lo aggiunge a un altro progetto; per quello che c'è già con un contenuto diverso scegli se tenere entrambi (il nuovo prende un numero), sostituire o tenere quello del progetto.
- **Sfondo delle miniature**: la scelta delle immagini, l'importazione delle icone e **Immagini del progetto** permettono di scegliere **Nessuno sfondo**, **Chiaro** o **Scuro** per le miniature; la scelta è comune e viene ricordata.

## 1.12.0-beta.5

### English

- **Saved generations**: in **Generate…** you can write a name in **Save as** before generating, and the settings are saved in the set. Next time, **Saved generations** at the top of the window fills every field with them: generate again as they are or change them first. Without a name nothing is saved; **Delete** removes a saved generation you no longer need.

### Italiano

- **Generazioni salvate**: in **Genera…** puoi scrivere un nome in **Salva come** prima di generare, e le impostazioni si salvano nel set. La volta dopo, **Generazioni salvate** in cima alla finestra compila tutti i campi con quelle: generi di nuovo così come sono o le cambi prima. Senza nome non si salva niente; **Elimina** toglie una generazione salvata che non serve più.

## 1.12.0-beta.4

### English

- **Aligning fronts and backs**: the PDF export explains step by step how to measure **Back offset** with the **Test page** (under **Pages and files**, open _How to measure the offset, step by step_), with an example of how to read the ruler, two fields where you write what you read on cross 1 (**Correct** adds it to the current offset, so there are no sums to do) and what to do when something does not add up. The steps also say what to expect from a second test print (crosses on 0, or the small correction still missing) and how to spot a sheet flipped on the wrong edge, which the cross in the middle cannot show. The test page itself has clearer instructions on its back, and the **Duplex** choice reminds you to pick the same edge in the printer. The test page also saves the PDF options, so a measured offset is not lost.
- **Back offset fields**: x and y are now compact like the other measures, and accept negative numbers with the arrow keys too. The other number fields of the export window are compact as well.

### Italiano

- **Allineare fronti e retri**: l'esportazione del PDF spiega passo per passo come misurare **Spostamento retri** con la **Pagina di prova** (in **Pagine e file**, apri _Come misurare lo spostamento, passo per passo_), con un esempio di come leggere il righello, due campi dove scrivere quello che leggi sulla croce 1 (**Correggi** lo somma allo spostamento di ora, quindi non servono conti) e cosa fare se qualcosa non torna. I passi dicono anche cosa aspettarsi da una seconda stampa di prova (croci sullo 0, o la piccola correzione che manca ancora) e come accorgersi di un foglio girato sul lato sbagliato, che la croce al centro non mostra. Anche la pagina di prova ha istruzioni più chiare sul retro, e la scelta **Fronte-retro** ricorda di usare lo stesso lato nella stampante. La pagina di prova salva anche le opzioni del PDF, così uno spostamento misurato non si perde.
- **Campi dello spostamento retri**: x e y sono ora stretti come le altre misure e accettano numeri negativi anche con le frecce. Sono stretti anche gli altri campi numerici della finestra di esportazione.

## 1.12.0-beta.3

### English

- **Web version, repeated SVG images**: an SVG image set to **Tile** (or **Original size**) now has the same size as in the desktop app. Before, SVGs without width and height came out about ten times smaller on the web, so a pattern looked much denser.

### Italiano

- **Versione web, immagini SVG ripetute**: un'immagine SVG con **Ripeti** (o **Dimensione originale**) ha ora la stessa misura dell'app desktop. Prima, gli SVG senza larghezza e altezza venivano circa dieci volte più piccoli sul web, e il motivo risultava molto più fitto.

## 1.12.0-beta.2

### English

- **Outline for image variables**: an image variable has an **Outline** (color and width, in mm or in % of the image height) that follows the shape of the icon, like the outline of layers. It shows wherever the variable is used: in texts, image layers (unless the layer has its own outline), documents and table setups. In text it can be set for a single use: `{sword stroke=white/0.3}`, `{sword stroke=white/8%}`, or `stroke=none` to remove the variable's. The Word export of documents shows icons without outline.

### Italiano

- **Contorno per le variabili immagine**: una variabile immagine ha un **Contorno** (colore e spessore, in mm o in % dell'altezza dell'immagine) che segue la sagoma dell'icona, come il contorno dei livelli. Si vede ovunque si usi la variabile: nei testi, nei livelli immagine (se il livello non ha un contorno suo), nei documenti e nello schema del tavolo. Nel testo si può dare per un solo uso: `{spada stroke=white/0.3}`, `{spada stroke=white/8%}`, oppure `stroke=none` per togliere quello della variabile. L'export Word dei documenti mostra le icone senza contorno.

## 1.12.0-beta.1

### English

- **Combine shapes**: select two or more shapes and choose **Union**, **Intersect**, **Subtract** or **Exclude** to draw them as one shape, with the fill, stroke and shadow of the bottom one. The shapes stay editable in a group, and the result follows them, also when their position, size or visibility come from the data. **Convert to path** freezes the result into a single shape.
- **Edit points**: the points of a shape can be moved one by one on the canvas: **Edit points** in the properties, or a double-click on the shape. Curves have their own handles; a double-click on the outline adds a point, Delete removes the chosen one.
- **Curved lines and arrows**: the round handle in the middle of a line curves it, and moves in any direction, so the curve can also be lopsided (**Curve** and **Curve shift** in the properties). In the table setup the same handle curves arrows (`bend=8 shift=3` in the text).
- **Rounded corners everywhere**: **Corner radius** now also works on paths and on combined shapes, inner corners included, and while editing points **Corner of this point** rounds just the chosen point.
- **Arrows in the table setup**: tips at the end, at the start, at both ends or none (**Arrowheads**, `heads=both`), a **Size** for line and tips (`size=150%`) and a **Thickness** for the line alone (`thickness=1`).
- **Table setup fixes**: the window wraps texts with the document font, as the page does; arrows are chosen with a click near the line, and a text's selection box is as tall as its lines.

### Italiano

- **Combina forme**: seleziona due o più forme e scegli **Unisci**, **Interseca**, **Sottrai** o **Escludi** per disegnarle come una forma sola, con riempimento, contorno e ombra di quella in fondo. Le forme restano modificabili in un gruppo, e il risultato le segue, anche quando posizione, misura o visibilità vengono dai dati. **Converti in tracciato** congela il risultato in una forma sola.
- **Modifica punti**: i punti di una forma si spostano uno per uno sulla tela: **Modifica punti** nelle proprietà, o un doppio clic sulla forma. Le curve hanno le loro maniglie; un doppio clic sul contorno aggiunge un punto, Canc toglie quello scelto.
- **Linee e frecce curve**: la maniglia tonda al centro di una linea la curva, e si muove in ogni direzione, così la curva può anche essere sbilanciata (**Curva** e **Spostamento curva** nelle proprietà). Nello schema del tavolo la stessa maniglia curva le frecce (`bend=8 shift=3` nel testo).
- **Angoli arrotondati ovunque**: **Raggio angoli** ora vale anche per i tracciati e per le forme combinate, angoli rientranti compresi, e mentre si modificano i punti **Angolo di questo punto** arrotonda solo il punto scelto.
- **Frecce nello schema del tavolo**: punte alla fine, all'inizio, a entrambe le estremità o nessuna (**Punte**, `heads=both`), una **Misura** per linea e punte (`size=150%`) e uno **Spessore** per la sola linea (`thickness=1`).
- **Correzioni allo schema del tavolo**: la finestra manda a capo i testi con il carattere del documento, come la pagina; le frecce si scelgono con un clic vicino alla linea, e il riquadro scelto di un testo è alto quanto le sue righe.

## 1.11.1-beta.4

### English

- **Table position**: a table narrower than the text can sit in the center or on the right of the line: **Position** in the **Table** window, `align=center` in the `<!-- table ... -->` line. PDF, HTML and Word keep it.

### Italiano

- **Posizione delle tabelle**: una tabella più stretta del testo può stare al centro o a destra della riga: **Posizione** nella finestra **Tabella**, `align=center` nella riga `<!-- table ... -->`. PDF, HTML e Word la mantengono.

## 1.11.1-beta.3

### English

- **Centered text in documents**: `{center}` at the start of a paragraph centers it, as in component texts: `{center} *The castle will not fall tonight.*`. It also works for headings (`## {center} Setup`) and notes (`> {center} text`); `{right}` aligns to the right, and `{left}` or `{justify}` override the document alignment for that paragraph. A style in the same braces applies to the whole paragraph (`{.flavor center} Text`). PDF, HTML and Word keep the alignment.
- **Centered boxes**: a box narrower than the line can sit in the center or on the right: **Position** in the **Box** window, `<!-- box width=60% align=center -->` in the text. In Word, a box now also keeps its width.

### Italiano

- **Testo centrato nei documenti**: `{center}` a inizio paragrafo lo centra, come nei testi dei componenti: `{center} *Il castello non cadrà stanotte.*`. Vale anche per i titoli (`## {center} Preparazione`) e per le note (`> {center} testo`); `{right}` allinea a destra, e `{left}` o `{justify}` cambiano l'allineamento del documento solo per quel paragrafo. Uno stile nelle stesse graffe vale per tutto il paragrafo (`{.flavor center} Testo`). PDF, HTML e Word mantengono l'allineamento.
- **Riquadri centrati**: un riquadro più stretto della riga può stare al centro o a destra: **Posizione** nella finestra **Riquadro**, `<!-- box width=60% align=center -->` nel testo. In Word il riquadro ora mantiene anche la sua larghezza.

## 1.11.1-beta.2

### English

- **Document pages**: the document preview marks with a dashed line where each PDF page begins (**Page 2**, **Page 3**…). The PDF is now laid out in pages the same way as the preview, so the lines show exactly where its pages begin, also next to drawings placed beside the text. No line is left alone at the bottom or top of a page, cards, tables and quotes are not split, and a heading never stays alone at the bottom of a page: it moves to the next one with the text that follows. **Pages**, next to the zoom buttons, hides or shows the lines.
- **PDF preview**: the button next to **Export document…** shows the PDF as it will be exported, page by page, in a separate window (in the browser it opens the print window, which has its own preview).
- **Settings**: the document's **Page** button is now called **Settings**.
- **Outline in anatomy and table setup**: components have a thin dark outline, so a white component stays visible on the white page. The outline follows what is drawn: a token without background is outlined along its shape. The anatomy window is now called just **Anatomy**, since it works with any component.
- **Same lines as the PDF**: with the preview zoomed out, the text is laid out at its real size and then reduced, so it goes to a new line in the same places as in the PDF. Before, on some systems the reduced text could wrap differently and look narrower.

### Italiano

- **Pagine del documento**: l'anteprima del documento segna con una linea tratteggiata dove comincia ogni pagina del PDF (**Pagina 2**, **Pagina 3**…). Il PDF ora si divide in pagine nello stesso modo dell'anteprima, quindi le linee mostrano esattamente dove cominciano le sue pagine, anche accanto ai disegni messi a lato del testo. Nessuna riga resta da sola in fondo o in cima a una pagina, carte, tabelle e citazioni non si dividono, e un titolo non resta mai da solo in fondo a una pagina: passa alla pagina dopo con il testo che segue. **Pagine**, accanto ai tasti dello zoom, nasconde o mostra le linee.
- **Anteprima PDF**: il tasto accanto a **Esporta documento…** mostra il PDF come sarà esportato, pagina per pagina, in una finestra a parte (nel browser apre la finestra di stampa, che ha la sua anteprima).
- **Impostazioni**: il tasto **Pagina** del documento ora si chiama **Impostazioni**.
- **Contorno nell'anatomia e nello schema del tavolo**: i componenti hanno un sottile contorno scuro, così un componente bianco si vede anche sulla pagina bianca. Il contorno segue ciò che è disegnato: un segnalino senza sfondo ha il contorno lungo la sua forma. La finestra dell'anatomia ora si chiama solo **Anatomia**, perché vale per qualsiasi componente.
- **Stesse righe del PDF**: con l'anteprima rimpicciolita, il testo si impagina a grandezza vera e poi si riduce, così va a capo negli stessi punti del PDF. Prima su alcuni sistemi il testo ridotto poteva andare a capo diversamente e sembrare più stretto.

## 1.11.1-beta.1

### English

- **Table setup**: without a fixed table size, the drawing now also makes room for captions wider than their card, for every line of long captions and texts, and for arrow labels, and leaves no space below when there are no captions. Before, they could go past the dashed outline and be cut in the document. **Margin (mm)** sets the space around the automatic area (`margin 10` in the text, 3 mm by default).

### Italiano

- **Schema del tavolo**: senza una misura fissa del tavolo, il disegno ora fa spazio anche alle didascalie più larghe della loro carta, a tutte le righe delle didascalie e dei testi lunghi e alle etichette delle frecce, e non lascia spazio sotto se non ci sono didascalie. Prima potevano uscire dal contorno tratteggiato ed essere tagliate nel documento. **Margine (mm)** sceglie lo spazio intorno all'area automatica (`margin 10` nel testo, di base 3 mm).

## 1.11.0

### English

- **Choose the components to export**: below the sets, **Choose components…** shows the thumbnails of the components and lets you export only some of them. **New or changed since** picks only those that differ from the last export or from a backup, and with a backup **Show before and after** puts each changed component next to how it was. Useful to reprint only what changed.
- **Seed and Regenerate**: a set that uses chance has **🎲 Regenerate** and a **Seed** field in its bar. The same seed always gives the same cards, and ⌘Z / Ctrl+Z goes back. New formula functions `RAND()` and `RANDBETWEEN(from; to)`; like `DEAL` and `{cell.random}` they change with the set's seed. **Generate** remembers its random settings, so Regenerate writes the same rows again with another seed. Sets without a seed keep the numbers they had.
- **No more lost work**: closing the window or quitting with unsaved changes asks first (**Save**, **Don't save**, **Cancel**), and a recovery file offers to bring back the changes after a sudden close.
- **Import from nanDECK** (experimental): the start screen converts the scripts of a nanDECK game into templates and sets, with the data, shapes, text, images and icons. A note lists what was not converted, and the **stella-nandeck** skill lets an AI agent finish the work.
- **Transparent components**: a component is transparent where no layer draws. New templates keep the white `background` layer; delete or hide it for transparent PNG and WebP images, Tabletop Simulator tokens shaped like the drawing, and documents that show what is beneath. PDF, JPG, decks, tiles and dice stay on white.
- **Anatomy in documents**: drag the point where a label's line ends (`(at 30% 80%)`) and drag a label up or down to choose its height (`(label 30%)`); double-click a label to change its text. **⤢ Enlarge** shows the anatomy large, and the anatomy window lays it out with the page width and text size of the document, so it looks as in the rulebook. The anatomy and table setup windows also show the block's code in a field you can edit.
- **Numbers from a field**: **X**, **Y**, width, height, **Rotation** and **Opacity** of a layer accept a field such as `{orientation}` or a formula starting with `=`.
- **QR codes**: **QR code…** in the image picker, or `qr:` followed by a text in a column or formula (`qr:{link}`).
- **Printing at home**: the **Ink** choice prints in **Black and white** or as a lighter **Draft** to save ink, and **Test page** next to **Back offset** tells the numbers that line up the backs of a duplex print.
- **Color blindness preview** in the set's **Tools** menu, to check that suits and factions stay distinct.
- **Search the guide** from the Help window (F1), offline too.
- **Easier editor and sets**: starting layouts for new templates, the editor remembers the **Data** choice of each template, layer buttons with names and bigger icons, properties in the order you work in, a coloured band on the cursor line of documents, faster large sets and a web version that starts sooner.
- **Larger grids** (up to 10,000 cells), warnings for PNG images over 8 MB, and `rgba(...)`/`hsl(...)` in every color field.
- Electron 44.9.3, with a security fix, and small fixes.

### Italiano

- **Scegliere i componenti da esportare**: sotto i set, **Scegli i componenti…** mostra le miniature dei componenti e permette di esportarne solo alcuni. **Nuovi o cambiati rispetto a** sceglie solo quelli diversi dall'ultima esportazione o da un backup, e con un backup **Mostra prima e dopo** mette accanto a ogni componente cambiato com'era. Serve per ristampare solo quello che è cambiato.
- **Seed e Rigenera**: un set che usa il caso ha nella barra **🎲 Rigenera** e il campo **Seed**. Lo stesso seed dà sempre le stesse carte e ⌘Z / Ctrl+Z torna indietro. Nuove funzioni nelle formule, `RAND()` e `RANDBETWEEN(da; a)`; come `DEAL` e `{cell.random}` cambiano con il seed del set. **Genera** ricorda le impostazioni a caso, così Rigenera riscrive le stesse righe con un altro seed. I set senza seed tengono i numeri che avevano.
- **Niente più lavoro perso**: chiudendo la finestra o uscendo con modifiche non salvate Stella chiede prima (**Salva**, **Non salvare**, **Annulla**), e un file di recupero propone di riprendere le modifiche dopo una chiusura improvvisa.
- **Importa da nanDECK** (sperimentale): dalla schermata iniziale converte gli script di un gioco nanDECK in template e set, con dati, forme, testi, immagini e icone. Una nota elenca quello che non è stato convertito, e la skill **stella-nandeck** permette a un agente IA di finire il lavoro.
- **Componenti trasparenti**: un componente è trasparente dove nessun livello disegna. I template nuovi tengono il livello bianco `background`; cancellalo o nascondilo per avere immagini PNG e WebP trasparenti, segnalini di Tabletop Simulator con la forma del disegno e documenti che mostrano quello che c'è sotto. PDF, JPG, mazzi, tessere e dadi restano su bianco.
- **Anatomia nei documenti**: si trascina il punto dove arriva la linea di un'etichetta (`(at 30% 80%)`) e si trascina un'etichetta in su o in giù per sceglierne l'altezza (`(label 30%)`); un doppio clic su un'etichetta ne cambia il testo. **⤢ Ingrandisci** mostra l'anatomia in grande, e la finestra dell'anatomia la dispone con la larghezza della pagina e il corpo del testo del documento, così si vede come nel regolamento. Le finestre dell'anatomia e dello schema del tavolo mostrano anche il codice del blocco in un campo modificabile.
- **Numeri da un campo**: **X**, **Y**, larghezza, altezza, **Rotazione** e **Opacità** di un livello accettano un campo come `{orientamento}` o una formula che inizia con `=`.
- **Codici QR**: **Codice QR…** nella scelta delle immagini, oppure `qr:` seguito da un testo in una colonna o in una formula (`qr:{link}`).
- **Stampa a casa**: la scelta **Inchiostro** stampa in **Bianco e nero** o come **Bozza** più chiara per risparmiare inchiostro, e **Pagina di prova** accanto a **Spostamento retri** dice i numeri che allineano i retri di una stampa fronte-retro.
- **Anteprima daltonismo** nel menu **Strumenti** del set, per controllare che semi e fazioni restino distinti.
- **Cercare nella guida** dalla finestra Aiuto (F1), anche senza rete.
- **Editor e set più comodi**: disposizioni di partenza per i template nuovi, l'editor ricorda la scelta di **Dati** di ogni template, pulsanti dei livelli con il nome e icone più grandi, proprietà nell'ordine in cui si lavora, una fascia colorata sulla riga del cursore nei documenti, set grandi più veloci e una versione web che parte prima.
- **Griglie più grandi** (fino a 10.000 caselle), avvisi per le immagini PNG oltre 8 MB, e `rgba(...)`/`hsl(...)` in tutti i campi colore.
- Electron 44.9.3, con una correzione di sicurezza, e piccole correzioni.

## 1.11.0-beta.4

### English

- **Choose the components to export**: below the sets, **Choose components…** shows the thumbnails of the components and lets you export only some of them, one by one. **New or changed since** picks only those that differ from the last export or from a backup; with a backup, **Show before and after** puts each changed component next to how it was. Useful to reprint only what changed.
- **Seed and Regenerate**: a set that uses chance has **🎲 Regenerate** and a **Seed** field in its bar. Regenerate draws the random numbers again with a new seed; the same seed always gives the same cards, and ⌘Z / Ctrl+Z goes back. The seed is saved in the project and shown with `{set.seed}`.
- **Random formulas**: new functions `RAND()` (a number from 0 to 1) and `RANDBETWEEN(from; to)` (a whole number). Like `DEAL` and `{cell.random}`, they give the same result every time a card is drawn and change with the set's seed. Sets without a seed keep the numbers they had.
- **Generate remembers**: after a random generation (at random or with a shuffled sequence) the set keeps the settings, so Regenerate writes the same rows again with another seed and **Generate…** opens with those settings.
- **Anatomy points**: in the anatomy window you can drag the point where a label's line ends, and a double-click puts it back. In the text it is written `(at 30% 80%)`, a position in the layer's area, so it follows the layer when the template changes. The preview in that window is larger, a double-click on a label changes its text right on the drawing, and **⤢ Enlarge** shows the anatomy large, with the same editing.
- **Anatomy labels**: drag a label up or down to choose its height (`(label 30%)` in the text); the other labels move out of its way instead of overlapping it.
- **Editable code**: the anatomy and table setup windows show the block's code in a field you can edit; the drawing follows the change.

### Italiano

- **Scegliere i componenti da esportare**: sotto i set, **Scegli i componenti…** mostra le miniature dei componenti e permette di esportarne solo alcuni, uno per uno. **Nuovi o cambiati rispetto a** sceglie solo quelli diversi dall'ultima esportazione o da un backup; con un backup, **Mostra prima e dopo** mette accanto a ogni componente cambiato com'era. Serve per ristampare solo quello che è cambiato.
- **Seed e Rigenera**: un set che usa il caso ha nella barra **🎲 Rigenera** e il campo **Seed**. Rigenera estrae di nuovo i numeri a caso con un nuovo seed; lo stesso seed dà sempre le stesse carte e ⌘Z / Ctrl+Z torna indietro. Il seed si salva nel progetto e si mostra con `{set.seed}`.
- **Formule a caso**: nuove funzioni `RAND()` (un numero da 0 a 1) e `RANDBETWEEN(da; a)` (un numero intero). Come `DEAL` e `{cell.random}` danno lo stesso risultato a ogni disegno della carta e cambiano con il seed del set. I set senza seed tengono i numeri che avevano.
- **Genera ricorda**: dopo una generazione a caso (a caso o in sequenza mescolata) il set conserva le impostazioni, così Rigenera riscrive le stesse righe con un altro seed e **Genera…** si riapre con quelle impostazioni.
- **Punti dell'anatomia**: nella finestra dell'anatomia si trascina il punto dove arriva la linea di un'etichetta, e un doppio clic lo rimette a posto. Nel testo si scrive `(at 30% 80%)`, una posizione nell'area del livello, così segue il livello quando il template cambia. L'anteprima della finestra è più grande, un doppio clic su un'etichetta ne cambia il testo direttamente sul disegno e **⤢ Ingrandisci** mostra l'anatomia in grande, con le stesse modifiche.
- **Etichette dell'anatomia**: si trascina un'etichetta in su o in giù per sceglierne l'altezza (`(label 30%)` nel testo); le altre si spostano per farle posto invece di sovrapporsi.
- **Codice modificabile**: le finestre dell'anatomia e dello schema del tavolo mostrano il codice del blocco in un campo modificabile; il disegno segue la modifica.

## 1.11.0-beta.3

### English

- **Transparent components**: a component is transparent where no layer draws; before, there was always white underneath. New templates still start with the white `background` layer: delete or hide it and the editor shows a checkerboard, PNG and WebP images with **Transparent background** are transparent there, Tabletop Simulator tokens take the shape of what is drawn, and documents, the project cover and the table setup show what is beneath. PDF, JPG, Tabletop Simulator decks, tiles and dice stay on white. Templates without a background layer (made by hand or imported from Tabletop Creator) become transparent in those images; the nanDECK import adds a white `paper` layer, as nanDECK draws on white.
- **Import from nanDECK**: the import window warns that the import is experimental and incomplete, and that an AI agent with the nanDECK skill can give better results. The importer now handles combination labels (`C`, `CR`, `P`, `PR`), using the same engine as the **Generate** window, joined and repeated labels, `IF` conditions with `_AND_`, `_OR_`, `_NOT_`, `@` and `#`, `CANVAS` boards split over several cards, scripts in a subfolder and `DIRFILES`. Borders are centered on the outline as in nanDECK, the back is found even when a frame is drawn on every card, icon variables get readable names, `ICONS` icons become image layers placed as nanDECK places them (icon size, width and height factors, angle, `W`/`H`, longer keys), `IF ... ELSEIF` images become one image with a formula, layers get readable names, a deck repeated twice becomes copies, and fonts that are not installed are listed in the note.
- **Large grids**: a grid can now have up to 10,000 cells (before, 400: a 22 × 20 grid lost two columns and its contents were shifted). Over the limit, the check says so.
- **Heavy PNG images**: the check and the export warn about PNG images over 8 MB, which may be left out of the export, and suggest converting them to JPG. Large images also get more time to load before an export.
- **Semi-transparent colors**: color fields (fill, stroke, text) accept `rgba(...)` and `hsl(...)`; before, the stroke field ignored them.

### Italiano

- **Componenti trasparenti**: un componente è trasparente dove nessun livello disegna; prima sotto c'era sempre il bianco. I template nuovi nascono ancora con il livello bianco `background`: se lo cancelli o lo nascondi, l'editor mostra una scacchiera, le immagini PNG e WebP con **Sfondo trasparente** sono trasparenti lì, i segnalini di Tabletop Simulator prendono la forma di ciò che è disegnato, e documenti, copertina del progetto e schema del tavolo mostrano quello che c'è sotto. PDF, JPG, mazzi di Tabletop Simulator, tessere e dadi restano su bianco. I template senza un livello di sfondo (fatti a mano o importati da Tabletop Creator) diventano trasparenti in quelle immagini; l'importazione da nanDECK aggiunge un livello bianco `paper`, perché nanDECK disegna su bianco.
- **Importa da nanDECK**: la finestra di importazione avvisa che l'importazione è sperimentale e incompleta, e che un agente IA con la skill nanDECK può dare risultati migliori. L'importazione ora gestisce le etichette combinatorie (`C`, `CR`, `P`, `PR`), con lo stesso motore della finestra **Genera**, le etichette concatenate e ripetute, le condizioni `IF` con `_AND_`, `_OR_`, `_NOT_`, `@` e `#`, i tabelloni `CANVAS` divisi su più carte, gli script in una sottocartella e `DIRFILES`. I bordi stanno a cavallo del contorno come in nanDECK, il retro si riconosce anche quando una cornice è disegnata su tutte le carte, le variabili delle icone hanno nomi leggibili, le icone di `ICONS` diventano livelli immagine messi dove li mette nanDECK (misura dell'icona, fattori di larghezza e altezza, angolo, `W`/`H`, tasti lunghi), le immagini di `IF ... ELSEIF` diventano una sola immagine con una formula, i livelli hanno nomi leggibili, un mazzo ripetuto due volte diventa copie, e i font non installati sono elencati nella nota.
- **Griglie grandi**: una griglia può avere fino a 10.000 caselle (prima 400: una griglia 22 × 20 perdeva due colonne e il contenuto risultava spostato). Oltre il limite, il controllo lo segnala.
- **Immagini PNG pesanti**: il controllo e l'esportazione avvisano delle PNG oltre 8 MB, che possono mancare nell'esportazione, e consigliano di convertirle in JPG. Le immagini grandi hanno anche più tempo per caricarsi prima di un'esportazione.
- **Colori semitrasparenti**: i campi colore (riempimento, bordo, testo) accettano `rgba(...)` e `hsl(...)`; prima il campo del bordo li ignorava.

## 1.11.0-beta.2

### English

- **Import from nanDECK**: the start screen has **Import from nanDECK**. Choose the folder of a nanDECK game and the scripts to convert (copies and print-only scripts are unchecked; files read only through INCLUDE are not offered). Each script becomes a template and a set: labels and linked data go into the data sheet, fonts, shapes, images, HTML text, icons and ranges become layers, and the images used are copied into the project. The import is partial: the note **Import nanDECK** lists, script by script, the lines not converted and those converted approximately. The summary window offers the **stella-nandeck** skill, downloaded from GitHub, so that an AI agent can finish the work from that note.
- **Numbers from a field**: in the template, the **X**, **Y**, width, height, **Rotation** and **Opacity** fields accept a field in braces, such as `{orientation}`, or a formula starting with `=`. Each component takes its own value, without copying the column into a `layer.rotation` column.

### Italiano

- **Importa da nanDECK**: la schermata iniziale ha **Importa da nanDECK**. Si sceglie la cartella di un gioco nanDECK e gli script da convertire (le copie e gli script solo di stampa sono deselezionati; i file letti solo con INCLUDE non sono proposti). Ogni script diventa un modello e un set: le etichette e i dati collegati vanno nel foglio dei dati, font, forme, immagini, testo HTML, icone e intervalli diventano livelli, e le immagini usate sono copiate nel progetto. L'importazione è parziale: la nota **Import nanDECK** elenca, script per script, le righe non convertite e quelle convertite in modo approssimato. La finestra di riepilogo offre la skill **stella-nandeck**, scaricata da GitHub, perché un agente IA possa finire il lavoro a partire da quella nota.
- **Numeri da un campo**: nel template i campi **X**, **Y**, larghezza, altezza, **Rotazione** e **Opacità** accettano un campo tra graffe, come `{orientamento}`, o una formula che inizia con `=`. Ogni componente prende il suo valore, senza copiare la colonna in una colonna `livello.rotation`.

## 1.11.0-beta.1

### English

- **Closing with unsaved changes**: closing the window or quitting Stella with unsaved changes now asks first: **Save**, **Don't save** or **Cancel**. Before, the desktop app closed without a word and the changes were lost.
- **Recovering after a sudden close**: Stella keeps the unsaved changes aside in a recovery file a few seconds after each change. If the app closes suddenly, opening the project again offers to recover them. A screen that fails now shows a message with **Try again** and **Copy the details**, instead of an empty window.
- **Starting layouts for new templates**: the **New template** window has a **Starting layout** choice, with a thumbnail for each: **Empty** (the default) or a few layers already in place, such as **Title, art, text** for a card or **Number** for a token.
- **The line of the cursor in documents**: in the text of a document, a coloured band marks the line (the whole paragraph) where the cursor is, so after a click on the preview you see at once where you landed in the text.
- **The editor remembers the Data choice**: the set and card chosen in **Data** stay with each template; opening the template again shows the same card, or no data if you chose none.
- **Copies in the table**: the `amount` column of the table is headed **Copies amount**, like the field in the card form.
- **Easier editor**: in a narrow window the layers and properties panels shrink to leave room for the canvas; the buttons under the layers have names (**Group**, **Ungroup**, **Duplicate**, **Delete**) and the lock, eye and source icons are bigger; the properties follow the order you work in (name, source, value, then **Position and size** with the align buttons as its first row), the value of a column layer is labelled **default**, and text alignment is a row of icon buttons.
- **Tidier set**: **Delete** sits at the right end of the button row and is red only when cards are selected; in the card form the icons next to the fields show on the active row or under the mouse.
- **QR codes**: the image picker has **QR code…**, which turns a text or an address, such as the link to the rules or to a video, into a QR code on the component. In a column or a formula, `qr:` followed by the text does the same, with fields too (`qr:{link}`).
- **Less ink for the first tests**: printing at home, the new **Ink** choice prints the components in **Black and white** or as a **Draft**, in lighter grays (black too), to use less ink on prototypes reprinted many times. Crop marks stay black.
- **Duplex test page**: next to **Back offset** in the PDF export, **Test page** writes a two-page PDF with crosses on the front and millimetre scales on the back. Printed double-sided and held against a light, it tells the numbers to add to the offset so that the backs line up.
- **Color blindness preview**: the set's **Tools** menu has **Color blindness preview**, which shows the components as people with deuteranopia, protanopia or tritanopia see them, or in grayscale, to check that suits and factions stay distinct. It changes neither the components nor the export.
- **Search the guide from Help**: the Help window (F1) has a **Search the guide…** field. It lists the sections with all the words typed, with the words highlighted; a click opens the section in the window, with its pictures taken from GitHub, **Open in the guide** in the browser at the guide of the installed version. Searching works offline.
- **Large sets stay fast**: with hundreds of components, typing in a field of the form no longer slows down; the components out of view are not redrawn.
- **Web version starts sooner**: the browser downloads about a third less code before the start screen; the spreadsheet library and the rarely used windows load when needed.
- **Clearer guide**: the guide talks about components in general, with cards as the example, its long paragraphs are split into shorter ones, and the dice to fold have their own part, from the cross of the d6 to the tabs.
- **Small fixes**: the filter of the set and the search of the properties have the same look as the other fields; the links of the Help window use the colour of the app; saving a data file that would lose charts, after declining once, now really waits for the answer; links open in the browser only when they are web or mail addresses.
- Electron 44.9.3, with a security fix.

### Italiano

- **Chiudere con modifiche non salvate**: chiudendo la finestra o uscendo da Stella con modifiche non salvate, ora Stella chiede prima: **Salva**, **Non salvare** o **Annulla**. Prima l'app per computer si chiudeva senza dire nulla e le modifiche andavano perse.
- **Recuperare dopo una chiusura improvvisa**: Stella tiene da parte le modifiche non salvate in un file di recupero, pochi secondi dopo ogni modifica. Se l'app si chiude di colpo, riaprendo il progetto propone di recuperarle. Una schermata che va in errore ora mostra un messaggio con **Riprova** e **Copia i dettagli**, invece di una finestra vuota.
- **Disposizioni di partenza per i nuovi template**: la finestra **Nuovo template** ha la scelta **Disposizione di partenza**, con una miniatura per ciascuna: **Vuoto** (la scelta di base) o alcuni livelli già al loro posto, come **Titolo, immagine, testo** per una carta o **Numero** per un segnalino.
- **La riga del cursore nei documenti**: nel testo di un documento una fascia colorata segna la riga (tutto il paragrafo) in cui sta il cursore, così dopo un clic sull'anteprima si vede subito dove si è arrivati nel testo.
- **L'editor ricorda la scelta di Dati**: il set e la carta scelti in **Dati** restano a ogni template; riaprendo il template si rivede la stessa carta, o nessun dato se avevi scelto nessuno.
- **Copie nella tabella**: la colonna `amount` della tabella ha per titolo **Copie amount**, come il campo nella scheda della carta.
- **Editor più comodo**: in una finestra stretta i pannelli dei livelli e delle proprietà si restringono per lasciare spazio alla tela; i pulsanti sotto i livelli hanno il nome (**Raggruppa**, **Separa**, **Duplica**, **Elimina**) e le icone di lucchetto, occhio e fonte sono più grandi; le proprietà seguono l'ordine in cui si lavora (nome, fonte, valore, poi **Posizione e dimensioni** con i pulsanti di allineamento nella prima riga), il valore di un livello con fonte colonna si chiama **di base**, e l'allineamento del testo è una fila di pulsanti a icona.
- **Set più ordinato**: **Elimina** sta in fondo a destra nella riga dei pulsanti ed è rosso solo con delle carte selezionate; nel modulo della carta le icone accanto ai campi compaiono sulla riga attiva o sotto il mouse.
- **Codici QR**: la scelta delle immagini ha **Codice QR…**, che trasforma un testo o un indirizzo, come il link al regolamento o a un video, in un codice QR sul componente. In una colonna o in una formula, `qr:` seguito dal testo fa lo stesso, anche con i campi (`qr:{link}`).
- **Meno inchiostro per le prime prove**: stampando a casa, la nuova scelta **Inchiostro** stampa i componenti in **Bianco e nero** o come **Bozza**, in grigi più chiari (anche il nero), per consumare meno inchiostro sui prototipi ristampati molte volte. I segni di taglio restano neri.
- **Pagina di prova del fronte-retro**: accanto a **Spostamento retri** nell'esportazione in PDF, **Pagina di prova** crea un PDF di due pagine con croci sul fronte e scale in millimetri sul retro. Stampato fronte-retro e guardato controluce, dice i numeri da sommare allo spostamento perché i retri combacino.
- **Anteprima daltonismo**: il menu **Strumenti** del set ha **Anteprima daltonismo**, che mostra i componenti come li vede chi ha deuteranopia, protanopia o tritanopia, o in scala di grigi, per controllare che semi e fazioni restino distinti. Non cambia né i componenti né l'esportazione.
- **Cercare nella guida dall'Aiuto**: la finestra Aiuto (F1) ha il campo **Cerca nella guida…**. Elenca le sezioni con tutte le parole scritte, evidenziate; un clic apre la sezione nella finestra, con le sue immagini prese da GitHub, **Apri nella guida** nel browser sulla guida della versione installata. La ricerca funziona anche senza rete.
- **Set grandi sempre veloci**: con centinaia di componenti, scrivere in un campo del modulo non rallenta più; i componenti fuori vista non si ridisegnano.
- **La versione web parte prima**: il browser scarica circa un terzo di codice in meno prima della schermata di ingresso; la libreria dei fogli di calcolo e le finestre usate di rado si caricano quando servono.
- **Guida più chiara**: la guida parla dei componenti in generale, con le carte come esempio, i paragrafi lunghi sono divisi in paragrafi più corti, e i dadi da piegare hanno una parte loro, dalla croce del d6 alle linguette.
- **Piccole correzioni**: il filtro del set e la ricerca nelle proprietà hanno lo stesso aspetto degli altri campi; i link della finestra Aiuto hanno il colore dell'app; il salvataggio di un file dati che perderebbe dei grafici, dopo un primo rifiuto, ora aspetta davvero la risposta; i link si aprono nel browser solo se sono indirizzi web o di posta.
- Electron 44.9.3, con una correzione di sicurezza.

## 1.10.1

### English

- **One undo for the whole project**: undo and redo now cover every change of the project in a single history: cards, sets, styles, variables and templates. A change made in the template editor can be undone after opening a set or another template, and undoing takes you back to the screen where the change was made.
- **History of changes**: the clock button next to undo and redo lists the changes of the project, newest first, with what changed, where and when. A click on an entry undoes or redoes everything up to it in one go.
- **Singular and plural in variables with parameters**: in the text of a variable, `{1|card|cards}` writes the first word when parameter 1 is 1 and the second otherwise: `{draw:1}` writes "take 1 card" and `{draw:3}` "take 3 cards". An optional third word is used for zero, and a parameter that is not a number takes the plural.
- **Clearer variable preview**: in the variable window, text and value variables are previewed on their own, exactly as they write; the sample sentence "Gain 2 … this turn." is kept for icons.
- **Text check**: in **Check text…**, layers with the **Spill out of the box** fit are marked _fixed size_, with an explanation of why a number can still be reported.

### Italiano

- **Un solo annulla per tutto il progetto**: annulla e ripristina ora valgono per tutte le modifiche del progetto, in un'unica cronologia: carte, set, stili, variabili e template. Una modifica fatta nell'editor del template si può annullare anche dopo aver aperto un set o un altro template, e annullando si torna nella schermata in cui era stata fatta.
- **Cronologia delle modifiche**: il tasto con l'orologio accanto ad annulla e ripristina elenca le modifiche del progetto, le più recenti in alto, con cosa è cambiato, dove e quando. Un clic su una voce annulla o ripristina tutto fino a quella in un colpo solo.
- **Singolare e plurale nelle variabili con parametri**: nel testo di una variabile, `{1|carta|carte}` scrive la prima parola se il parametro 1 vale 1, altrimenti la seconda: `{pesca:1}` scrive «prendi 1 carta» e `{pesca:3}` «prendi 3 carte». Una terza parola, facoltativa, vale per lo zero, e un parametro che non è un numero prende il plurale.
- **Anteprima delle variabili più chiara**: nella finestra della variabile, le variabili di testo e valore si vedono da sole, così come scrivono; la frase di prova «Guadagna 2 … in questo turno.» resta per le icone.
- **Controllo dei testi**: in **Controlla testi…** i livelli con l'adattamento **Esce dal riquadro** hanno accanto _corpo fisso_, con la spiegazione del perché un numero può venire segnalato lo stesso.

## 1.10.1-beta.5

### English

- **Singular and plural in variables with parameters**: in the text of a variable, `{1|card|cards}` writes the first word when parameter 1 is 1 and the second otherwise. With `draw` = `[Draw {1}]{.keyword}: take {1} {1|card|cards}`, `{draw:1}` writes "take 1 card" and `{draw:3}` "take 3 cards". An optional third word is used for zero (`{1|card|cards|no cards}`), and a parameter that is not a number, like the X of a glossary, takes the plural.

### Italiano

- **Singolare e plurale nelle variabili con parametri**: nel testo di una variabile, `{1|carta|carte}` scrive la prima parola se il parametro 1 vale 1, altrimenti la seconda. Con `pesca` = `[Pesca {1}]{.parola_chiave}: prendi {1} {1|carta|carte}`, `{pesca:1}` scrive «prendi 1 carta» e `{pesca:3}` «prendi 3 carte». Una terza parola, facoltativa, vale per lo zero (`{1|carta|carte|nessuna carta}`), e un parametro che non è un numero, come la X di un glossario, prende il plurale.

## 1.10.1-beta.4

### English

- **One undo for the whole project**: undo and redo now cover every change of the project in a single history: cards, sets, styles, variables and templates. A change made in the template editor can be undone after opening a set or another template, and undoing takes you back to the screen where the change was made, with the editor on the same side and the same layers selected.
- **History of changes**: the clock button next to undo and redo lists the changes of the project, newest first, with what changed, where and when. Above **Now** are the undone changes, which can be redone. A click on an entry undoes or redoes everything up to it in one go.
- **Text check**: in **Check text…**, layers with the **Spill out of the box** fit are marked _fixed size_, with an explanation: their text is not shrunk, and the check measures the whole line, padding included, so a large number can look whole and still be reported. Before, the window said every text did not fit "even shrunk to the minimum size".

### Italiano

- **Un solo annulla per tutto il progetto**: annulla e ripristina ora valgono per tutte le modifiche del progetto, in un'unica cronologia: carte, set, stili, variabili e template. Una modifica fatta nell'editor del template si può annullare anche dopo aver aperto un set o un altro template, e annullando si torna nella schermata in cui era stata fatta, con l'editor sullo stesso lato e gli stessi livelli selezionati.
- **Cronologia delle modifiche**: il tasto con l'orologio accanto ad annulla e ripristina elenca le modifiche del progetto, le più recenti in alto, con cosa è cambiato, dove e quando. Sopra **Adesso** ci sono quelle annullate, che si possono ripristinare. Un clic su una voce annulla o ripristina tutto fino a quella in un colpo solo.
- **Controllo dei testi**: in **Controlla testi…** i livelli con l'adattamento **Esce dal riquadro** hanno accanto _corpo fisso_, con una spiegazione: il loro testo non viene ridotto, e il controllo misura l'intera riga, margine interno compreso, quindi un numero grande può sembrare intero e venire segnalato lo stesso. Prima la finestra diceva per ogni testo che non stava "anche ridotto alla dimensione minima".

## 1.10.0

### English

- **Dice of every shape**: a die face template now chooses its die: **d2** (a coin), **d3** (a cube with each face twice), **d4**, **d6**, **d8**, **d10**, **d12** and **d20**. The template takes the shape of the face (triangle, kite, regular pentagon, circle or square) with the right proportions, and a new set starts with one row per face, numbered from 1. The d4 template is the wedge of the top corner: each face puts three wedges together, with the data of the rows that share those corners. Dice have no back.
- **Real dice in Tabletop Simulator**: every die goes to Tabletop Simulator as a real die with rounded edges, which you roll and which shows the value of the face on top; the d2 is a coin to flip. A simpler model with sharp edges is used for collisions, so dice land flat on a face.
- **Every die to fold**: in the PDF, **Dice → To fold** prints the d4, d8, d10, d12 and d20 as flat nets with mirrored glue tabs, picking the most compact net; with **Dice → Faces** triangle faces interlock, one up and one down, using half the paper.
- **Text variables with parameters**: `{1}`, `{2}` in the text of a variable take the values written after its name, separated by colons. With `draw` = `[Draw {1}]{.keyword}: take {1} cards`, `{draw:2}` writes "Draw 2: take 2 cards"; `{trade:3:1}` passes two values, a parameter can be a field (`{draw:{strength}}`), and a variable like `coin` = `[{1}]{bg=gold}` puts a number on an icon.
- **Images from the internet**: **From the internet…** in the image chooser downloads an image into the project (the address goes into the credits, and **Download again** refreshes it) or uses the link, an `https://...` address in place of the file name. Each computer keeps a copy of linked images, used offline too.
- **Open set from the template editor**: next to the **Data** menu, **Open set** opens the set that uses the template, to see a change on all its cards. If more than one set uses the template, it asks which one.
- **Token backs same as the front**: new tokens have their back the same as the front; open the lock next to **Back** in the template properties to draw the back on its own.
- **Linux**: the .deb package is now `stella-game-center` and the command `stella-gc`, because `stella` is the Atari 2600 emulator in Debian and Ubuntu (remove an earlier .deb first with `sudo apt remove stella`). AppImage and .deb are also available for arm64, for ARM Chromebooks and ARM Linux PCs.
- **PDF**: a set of rotated cards and a set of upright cards that take the same space on the page continue on the same row.
- Fixes: a text set to **Grow or shrink to fill the box** or **Shrink to fit** with inline icons could get the wrong size on the first card drawn; exports wait for images to be placed before capturing a card; an inline `bg=` box larger than its text layer stays centred; the `stella` command no longer shows an error window when the program reading its output closes early; safe areas and outlines of triangles, pentagons and hexagons keep the same distance from every side.

### Italiano

- **Dadi di ogni forma**: un template di faccia di dado ora sceglie il suo dado: **d2** (una moneta), **d3** (un cubo con ogni faccia due volte), **d4**, **d6**, **d8**, **d10**, **d12** e **d20**. Il template prende la forma della faccia (triangolo, aquilone, pentagono regolare, cerchio o quadrato) con le proporzioni giuste, e un set nuovo parte con una riga per faccia, numerata da 1. Il template del d4 è lo spicchio del vertice in alto: ogni faccia mette insieme tre spicchi, con i dati delle righe che hanno quei vertici. I dadi non hanno retro.
- **Dadi veri in Tabletop Simulator**: ogni dado va in Tabletop Simulator come un dado vero con gli spigoli arrotondati, che si lancia e mostra il valore della faccia in alto; il d2 è una moneta da lanciare. Per gli urti si usa un modello più semplice a spigoli vivi, così i dadi si fermano su una faccia.
- **Ogni dado da piegare**: nel PDF, **Dadi → Da piegare** stampa d4, d8, d10, d12 e d20 come sviluppi piani con le linguette da incollare specchiate, scegliendo lo sviluppo più compatto; con **Dadi → Facce** le facce triangolari si incastrano, una in su e una in giù, usando metà carta.
- **Variabili di testo con parametri**: `{1}`, `{2}` nel testo di una variabile prendono i valori scritti dopo il suo nome, separati da due punti. Con `raccogli` = `[Raccogli {1}]{.keyword}: pesca {1} carte`, `{raccogli:2}` scrive "Raccogli 2: pesca 2 carte"; `{scambio:3:1}` passa due valori, un parametro può essere un campo (`{raccogli:{forza}}`), e una variabile come `moneta` = `[{1}]{bg=oro}` mette un numero su un'icona.
- **Immagini da internet**: **Da internet…** nella scelta delle immagini scarica un'immagine nel progetto (l'indirizzo va nei crediti, e **Riscarica** la aggiorna) oppure usa il collegamento, un indirizzo `https://...` al posto del nome del file. Ogni computer tiene una copia delle immagini collegate, usata anche senza rete.
- **Aprire il set dall'editor del template**: accanto al menu **Dati**, **Apri set** apre il set che usa il template, per vedere una modifica su tutte le sue carte. Se il template è usato da più set, chiede quale.
- **Retro delle pedine uguale al fronte**: le pedine nuove hanno il retro uguale al fronte; si apre il lucchetto accanto a **Retro** nelle proprietà del template per disegnare il retro a parte.
- **Linux**: il pacchetto .deb ora si chiama `stella-game-center` e il comando `stella-gc`, perché `stella` è l'emulatore Atari 2600 in Debian e Ubuntu (un .deb precedente va rimosso prima con `sudo apt remove stella`). AppImage e .deb ci sono anche per arm64, per i Chromebook ARM e i PC Linux ARM.
- **PDF**: un set di carte ruotate e uno di carte dritte che sulla pagina occupano lo stesso spazio continuano sulla stessa riga.
- Correzioni: un testo con **Ingrandisci o riduci per riempire il riquadro** o **Riduci per stare nel riquadro** e icone nel testo poteva avere il corpo sbagliato nella prima carta disegnata; le esportazioni aspettano che le immagini siano sistemate prima di catturare una carta; un riquadro `bg=` più grande del suo livello di testo resta centrato; il comando `stella` non mostra più una finestra di errore quando il programma che legge la sua uscita si chiude prima; area sicura e contorni di triangoli, pentagoni ed esagoni restano alla stessa distanza da ogni lato.

## 1.10.1-beta.3

### English

- **Open set from the template editor**: next to the **Data** menu, **Open set** opens the set that uses the template, to see a change on all its cards. If more than one set uses the template, it asks which one. The set shown in **Data** opens with the same card selected.
- **Linux on ARM**: AppImage and .deb packages also for arm64, for ARM Chromebooks (through the Linux environment) and ARM Linux PCs.

### Italiano

- **Aprire il set dall'editor del template**: accanto al menu **Dati**, **Apri set** apre il set che usa il template, per vedere una modifica su tutte le sue carte. Se il template è usato da più set, chiede quale. Il set mostrato in **Dati** si apre con la stessa carta selezionata.
- **Linux su ARM**: pacchetti AppImage e .deb anche per arm64, per i Chromebook ARM (attraverso l'ambiente Linux) e i PC Linux ARM.

## 1.10.1-beta.2

### English

- **Text that fits its box, first card**: the first card drawn after opening a project, rendering or exporting could get a text set to **Grow or shrink to fill the box** or **Shrink to fit** at the wrong size, when the text has inline icons: the size was measured before the icons and the font had loaded, so the icons counted as zero width. Now the text waits for icons and fonts, and the first card comes out like the others.
- **Export**: before capturing a card, the export also waits until image layers have their size, so an image set to **Fit inside** or **Fill (crop)** is never captured before it is placed.

### Italiano

- **Testo adattato al riquadro, prima carta**: la prima carta disegnata dopo aver aperto un progetto, in un render o in un'esportazione poteva avere un testo con **Ingrandisci o riduci per riempire il riquadro** o **Riduci per stare nel riquadro** del corpo sbagliato, se il testo contiene icone: il corpo veniva misurato prima che icone e font fossero caricati, e le icone valevano larghezza zero. Ora il testo aspetta icone e font, e la prima carta esce come le altre.
- **Esportazione**: prima di catturare una carta, l'esportazione aspetta anche che i livelli immagine abbiano le loro dimensioni, così un'immagine **Adatta dentro** o **Riempi (ritaglia)** non viene mai catturata prima di essere sistemata.

## 1.10.1-beta.1

### English

- **PDF, sets one after another**: a set of rotated cards and a set of upright cards that take the same space on the page (for example 88×63 turned and 63×88) now continue on the same row, without a new row and without the extra space for cut marks. Each card keeps its own rotation, also on the backs.

### Italiano

- **PDF, set uno dopo l'altro**: un set di carte ruotate e uno di carte dritte che sulla pagina occupano lo stesso spazio (per esempio 88×63 girate e 63×88) ora continuano sulla stessa riga, senza andare a capo e senza lo spazio in più per i segni di taglio. Ogni carta mantiene la sua rotazione, anche sui retri.

## 1.10.0-beta.4

### English

- **Linux .deb package renamed**: the package is now `stella-game-center` and the command `stella-gc`, because `stella` is the Atari 2600 emulator in Debian and Ubuntu. With the old name, installing Stella clashed with the emulator, and `apt upgrade` offered the emulator as a newer version of Stella. In the applications menu it is called Stella Game Center. If you installed an earlier .deb, remove it first with `sudo apt remove stella`. The AppImage is unchanged.
- **Command line**: the `stella` command no longer shows an error window when the program reading its output closes early.

### Italiano

- **Pacchetto .deb per Linux rinominato**: il pacchetto ora è `stella-game-center` e il comando `stella-gc`, perché `stella` è l'emulatore Atari 2600 di Debian e Ubuntu. Con il vecchio nome l'installazione di Stella andava in conflitto con l'emulatore, e `apt upgrade` proponeva l'emulatore come versione nuova di Stella. Nel menu delle applicazioni si chiama Stella Game Center. Chi ha installato un .deb precedente prima lo toglie con `sudo apt remove stella`. L'AppImage non cambia.
- **Riga di comando**: il comando `stella` non mostra più una finestra di errore quando il programma che legge il suo risultato si chiude prima.

## 1.10.0-beta.3

### English

- **Text variables with parameters**: `{1}`, `{2}` in the text of a variable take the values written after its name, separated by colons. With `draw` = `[Draw {1}]{.keyword}: take {1} cards`, `{draw:2}` writes "Draw 2: take 2 cards"; `{trade:3:1}` passes two values. A parameter can be a field (`{draw:{strength}}`), the same variable can be used many times in a text, and a variable like `coin` = `[{1}]{bg=gold}` puts a number on an icon. Suggestions, colours in the field, renaming and the variable window (**Try with**) know them; a missing parameter is reported on the card.
- **Images from the internet**: **From the internet…** in the image chooser downloads an image into the project (the address goes into the credits, and **Download again** refreshes it) or uses the link: an `https://...` address in place of the file name, also in columns and icon variables. Each computer keeps a copy of linked images, used offline too; a link that does not work shows as a missing image and is reported on export.
- **Inline backgrounds stay centred**: a `bg=` box larger than its text layer now grows evenly on every side instead of spilling to the right and down.

### Italiano

- **Variabili di testo con parametri**: `{1}`, `{2}` nel testo di una variabile prendono i valori scritti dopo il nome, divisi da due punti. Con `pesca` = `[Pesca {1}]{.keyword}: prendi {1} carte`, `{pesca:2}` scrive «Pesca 2: prendi 2 carte»; `{scambia:3:1}` passa due valori. Un parametro può essere un campo (`{pesca:{forza}}`), la stessa variabile si può usare più volte in un testo, e una variabile come `moneta` = `[{1}]{bg=oro}` mette un numero su un'icona. Suggerimenti, colori del campo, rinomina e finestra della variabile (**Prova con**) le conoscono; un parametro mancante è segnalato sulla carta.
- **Immagini da internet**: **Da internet…** nella scelta delle immagini scarica un'immagine nel progetto (l'indirizzo va nei crediti e **Riscarica** la aggiorna) oppure usa il collegamento: un indirizzo `https://...` al posto del nome del file, anche nelle colonne e nelle variabili icona. Ogni computer tiene una copia delle immagini collegate, che usa anche senza rete; un collegamento che non funziona si vede come un'immagine mancante ed è segnalato all'esportazione.
- **Sfondi nel testo centrati**: un riquadro `bg=` più grande del suo livello di testo ora cresce in ugual misura su tutti i lati invece di uscire a destra e in basso.

## 1.10.0-beta.2

### English

- **Real dice in Tabletop Simulator**: every die goes to Tabletop Simulator as a real die with rounded edges (d6 too), which you roll and which shows the value of the face on top: d4 (the value of the top corner), d8, d10, d12, d20, the d3 as a cube, and the d2 as a coin to flip. Opposite faces add up to N + 1. Stella writes the model of each die next to the image of its faces, with a simpler model with sharp edges for collisions, so dice land flat on a face.
- **Dice have no back**: a die face has only a front. The editor and the set preview no longer show **Back** for die templates, new die templates have no back layers, and PDF and image exports do not print the back of dice (with duplex, a blank page keeps the following sets aligned).
- **Token backs same as the front**: new tokens have their back the same as the front, with the same layers (not mirrored), in print too. **Back** in the template properties shows a closed lock; open it to draw the back on its own.
- **d4 drawn as a wedge**: the d4 template is now the wedge of the top corner (dashed outline), with width and height of the whole face. Each face puts three wedges together, the bottom ones turned and with the data of the rows that share those corners, so every column of a row (images, colors, texts) goes to its corner. `{die.corner1..3}` from beta 1 are gone.
- **d3 in print**: with **Dice → Faces** each row of a d3 is printed twice, since it goes on two faces of the cube.
- **Every die to fold**: with **Dice → To fold** the d4, d8, d10, d12 and d20 come out as flat nets, face joined to face, with a tab on every edge to glue (the neighbouring face seen in a mirror, as on the cube). Stella picks the most compact net; the d2 coin comes out as faces to glue back to back. With **One after another on the same page** the nets of the following sets continue on the same page.
- **Triangles interlock**: with **Dice → Faces** the faces of the d4, d8 and d20 alternate one up and one down, using half the paper, with room for the bleed between them.

### Italiano

- **Dadi veri in Tabletop Simulator**: ogni dado va in Tabletop Simulator come un dado vero con gli spigoli arrotondati (anche il d6), che si tira e mostra il valore della faccia in alto: d4 (il valore del vertice in alto), d8, d10, d12, d20, il d3 come cubo e il d2 come moneta da lanciare. Le facce opposte fanno N + 1. Stella scrive il modello di ogni dado accanto all'immagine delle sue facce, con un modello più semplice a spigoli vivi per gli urti, così i dadi si posano su una faccia.
- **I dadi non hanno retro**: una faccia di dado ha solo il fronte. L'editor e l'anteprima del set non mostrano più **Retro** per i template di dado, i template di dado nuovi nascono senza livelli sul retro, e le esportazioni PDF e immagini non stampano il retro dei dadi (in fronte-retro una pagina vuota tiene allineati i set che seguono).
- **Retro dei segnalini uguale al fronte**: i segnalini nuovi hanno il retro uguale al fronte, con gli stessi livelli (non specchiati), anche in stampa. **Retro** nelle proprietà del template mostra il lucchetto chiuso; aprendolo il retro si disegna a parte.
- **d4 disegnato come spicchio**: il template del d4 ora è lo spicchio del vertice in alto (il contorno tratteggiato), con larghezza e altezza della faccia intera. Ogni faccia mette insieme tre spicchi, quelli in basso girati e con i dati delle righe che hanno quei vertici, così ogni colonna di una riga (immagini, colori, testi) va al suo vertice. `{die.corner1..3}` della beta 1 non ci sono più.
- **d3 in stampa**: con **Dadi → Facce** ogni riga di un d3 si stampa due volte, perché va su due facce del cubo.
- **Ogni dado da piegare**: con **Dadi → Da piegare** il d4, il d8, il d10, il d12 e il d20 escono aperti su un piano, faccia attaccata a faccia, con una linguetta su ogni lato da incollare (la faccia vicina vista allo specchio, come nel cubo). Stella sceglie lo sviluppo più compatto; il d2, la moneta, esce come facce da incollare schiena contro schiena. Con **Uno dopo l'altro sulla stessa pagina** gli sviluppi dei set che seguono continuano sulla stessa pagina.
- **Triangoli incastrati**: con **Dadi → Facce** le facce del d4, del d8 e del d20 si alternano una in su e una in giù, con metà della carta e lo spazio per l'abbondanza tra l'una e l'altra.

## 1.10.0-beta.1

### English

- **Dice of every shape**: a die face template now chooses its die: **d2** (a coin), **d3** (a cube with each face twice), **d4**, **d6**, **d8**, **d10**, **d12** and **d20**. The template takes the shape of the face (triangle, kite, regular pentagon, circle or square) with the right proportions, starts with a centered value layer, and a new set starts with one row per face, numbered from 1. **Die** in the template properties changes it later.
- **d4**: each face shows three numbers, one per corner. Each row holds only its top number; Stella fills the two bottom ones from the faces that share those corners, through `{die.corner1}`, `{die.corner2}` and `{die.corner3}`. The d4 template starts with the three numbers already turned towards the corners, and the template properties explain it with a drawing.
- **Exports**: in the PDF, triangle, pentagon and kite faces get their outline as a cut line; the d3 folds as a cube. The d3 also goes to Tabletop Simulator as a cube; the other new dice go there as tokens for now, one per face, with a notice. Real dice for Tabletop Simulator and nets to fold for every die will come in the next betas.
- The safe area and the outlines of triangles, pentagons and hexagons keep the same distance from every side.

### Italiano

- **Dadi di ogni forma**: un template di faccia di dado ora sceglie il suo dado: **d2** (una moneta), **d3** (un cubo con ogni faccia in due copie), **d4**, **d6**, **d8**, **d10**, **d12** e **d20**. Il template prende la forma della faccia (triangolo, aquilone, pentagono regolare, cerchio o quadrato) con le proporzioni giuste, nasce con un livello del valore al centro, e un set nuovo nasce con una riga per faccia, numerate da 1. **Dado** nelle proprietà del template lo cambia dopo.
- **d4**: ogni faccia mostra tre numeri, uno per vertice. Ogni riga scrive solo il suo numero in alto; i due in basso li riempie Stella, dalle facce che condividono quei vertici, con `{die.corner1}`, `{die.corner2}` e `{die.corner3}`. Il template del d4 nasce con i tre numeri già girati verso i vertici, e le proprietà del template lo spiegano con un disegno.
- **Esportazioni**: nel PDF le facce a triangolo, pentagono e aquilone hanno il loro contorno come linea di taglio; il d3 si piega come un cubo. Anche in Tabletop Simulator il d3 va come cubo; gli altri dadi nuovi per ora diventano segnalini, uno per faccia, con un avviso. I dadi veri per Tabletop Simulator e gli sviluppi da piegare per ogni dado arriveranno nelle prossime beta.
- L'area sicura e i contorni di triangoli, pentagoni ed esagoni restano alla stessa distanza da ogni lato.

## 1.9.0

### English

- **Set statistics**: the **Statistics** button opens a panel beside the table or the grid, which can be detached as a floating window. It counts the values each card really shows, also those that come from the template or from formula and fixed layers. Tabs: **Values** (copies per value, mean, median, mode, standard deviation, missing numbers), **Cross table** (a field against another, with count, sum or mean), **Scatter** (two numeric fields, with the cards' thumbnails), **Draw** (odds of drawing a value in the opening hand and turn by turn, also with other sets mixed in, and a sample hand), **Dice** (probabilities of the results), **Texts** (icons, variables and bold words) and **Overview**. A click on a value shows only those cards; **Copy** puts the table in the clipboard for Excel or as Markdown. On the command line, `stats` uses the values the cards show and adds `--pivot` and `--draw`.
- **Table colors and template values**: the **Colors** menu colors the cells of one or more fields by value (numbers in bands), or the whole row, and the colors are saved with the project. An empty cell shows, in grey italics, the value the card takes from the template.
- **Text beside images and boxes in documents**: images, cards, anatomies, table setups and boxes can sit on the left or on the right, with the text that follows (headings included) flowing beside them. Choose **Text beside** in their window; **Start below** writes a `<!-- clear -->` line that makes the text start again below. A box can also be narrower than the line (`<!-- box width=40% -->`). PDF and HTML exports keep the layout.
- **Documents, more**: the **Index** button lists the headings on the left of the text and jumps to them; images, components, anatomies and table setups can show the caption above (**Caption position**), and anatomies and table setups now have a caption too; an anatomy can point at the elements inside a grid, in one or more cells; `<br>` starts a new line in table cells, anatomy labels and table setup texts (Shift+Enter or Alt+Enter in the window fields); **Export document… → PDF** now works in the web version too, through the browser's print window.
- **Project info**: a new item at the top of the **Project** menu gathers the name, author and version of the game, with the variables `{project.name}`, `{project.author}` and `{project.version}`, and the cover of the project on the start screen: the first card, a component chosen in the card window, or an image (also added from the computer or from the icon libraries). In the desktop app it also opens and renames the project folder, which keeps its backups and its place among the recent projects. New projects use `_` instead of spaces in the folder name.
- **Dice to fold**: in the PDF export, **Dice → To fold** prints each six-sided die as a cross to cut out, fold and glue, with opposite faces adding up to 7 and glue tabs in the color of their face, at least 5 mm deep (**Tabs** sets another depth). Cut and fold lines appear with the crop marks.
- **Generate**: **In sequence** writes the values in the order you type them, one component after the other, for the whole set or for a number of rounds, keeping the order, shuffling each round, using a different order each round or shuffling everything. `gold*3` counts a value three times, also in random mode. In **All combinations**, **How many** repeats the combinations for a number of **Rounds**.
- **Finding Google fonts**: **Genre** (Fantasy, Horror, Western, Sci-fi…), **Style** (medieval, brush, pixel…), a search that finds styles in English and Italian, **Similar fonts**, **Favorites** and **Recent**, filters for bold and italic and for the alphabet, and a denser **Grid**.
- **Notes**: the preview shows Markdown tables; the panel can be widened, or detached into a floating window moved by its dotted handle.
- **Editor**: the new text fit **Grow or shrink to fill the box**, with a **Maximum size**; **Lock guides** in the template properties; a grid layer can have a different gap for rows and columns, also negative so the cells overlap; the canvas grid has separate steps across and down, as a size or as **parts** of the component, and snaps sides and center like snapping to objects.
- **Duplicated and pasted layers read their own column**: a copy of a layer that takes a new name (`image_2`, `image_3`, ...) now reads the column with that name, with **Duplicate** (⌘D / Ctrl+D) and with copy and paste. To read the same column as the original, write its name in the column field.
- **Deal at random**: an extra argument at the end of `DEAL` sets how many items the whole grid has (**+ Total** in the formula assistant). Fixed: a maximum such as `"-2"` was read as −2, so the item never appeared; a range now gives a random number of copies between its two ends.
- **Table setup**: texts are centered in their box by default, and can be aligned left or right.
- **AI tools**: the skill is no longer inside the app; **Copy** and **Save** download it from GitHub in the version that matches the app.
- **PDF**: sets placed one after another on the same page start from the top, so the cutting lines stay in the same place.
- Fixes: a table column left without a width was written as `0` and reported as an error; clicking in the document text with a zoomed preview scrolled to the wrong place.

### Italiano

- **Statistiche del set**: il tasto **Statistiche** apre un pannello accanto alla tabella o alla griglia, che si può staccare come finestra mobile. Conta i valori che ogni carta mostra davvero, anche quelli che vengono dal modello o da livelli con formula e fissi. Schede: **Valori** (copie per valore, media, mediana, moda, deviazione standard, numeri mancanti), **Incrocio** (un campo contro un altro, con conteggio, somma o media), **Dispersione** (due campi numerici, con le miniature delle carte), **Pesca** (probabilità di pescare un valore nella mano iniziale e turno per turno, anche con altri set mescolati, e una mano di prova), **Dadi** (probabilità dei risultati), **Testi** (icone, variabili e grassetti) e **Panoramica**. Un clic su un valore mostra solo quelle carte; **Copia** mette la tabella negli appunti per Excel o in Markdown. Dalla riga di comando, `stats` usa i valori che le carte mostrano e aggiunge `--pivot` e `--draw`.
- **Colori della tabella e valori del modello**: il menu **Colori** colora le celle di uno o più campi secondo il valore (i numeri per fasce), o tutta la riga, e i colori si salvano con il progetto. Una cella vuota mostra, in grigio corsivo, il valore che la carta prende dal modello.
- **Testo accanto a immagini e riquadri nei documenti**: immagini, carte, anatomie, schemi del tavolo e riquadri possono stare a sinistra o a destra, con il testo che segue (titoli compresi) che scorre loro accanto. Si sceglie **Testo accanto** nella loro finestra; **Riparti sotto** scrive una riga `<!-- clear -->` che fa ripartire il testo sotto. Un riquadro può anche essere più stretto della riga (`<!-- box width=40% -->`). Le esportazioni PDF e HTML mantengono la disposizione.
- **Documenti, altro**: il tasto **Indice** elenca i titoli a sinistra del testo e porta a ognuno; immagini, componenti, anatomie e schemi del tavolo possono mostrare la didascalia sopra (**Posizione della didascalia**), e anatomie e schemi ora hanno anche una didascalia; un'anatomia può indicare gli elementi dentro una griglia, in una o più caselle; `<br>` va a capo nelle celle delle tabelle, nelle etichette dell'anatomia e nei testi dello schema del tavolo (Maiusc+Invio o Alt+Invio nei campi delle finestre); **Esporta documento… → PDF** ora funziona anche nella versione web, con la finestra di stampa del browser.
- **Informazioni progetto**: una voce nuova in cima al menu **Progetto** raccoglie nome, autore e versione del gioco, con le variabili `{project.name}`, `{project.author}` e `{project.version}`, e la copertina del progetto nella schermata di ingresso: la prima carta, un componente scelto nella finestra delle carte o un'immagine (aggiunta anche dal computer o dalle librerie di icone). Nell'app per computer apre e rinomina anche la cartella del progetto, che tiene i suoi backup e il suo posto tra i recenti. I progetti nuovi usano `_` al posto degli spazi nel nome della cartella.
- **Dadi da piegare**: nell'esportazione in PDF, **Dadi → Da piegare** stampa ogni dado a sei facce come una croce da ritagliare, piegare e incollare, con le facce opposte che fanno 7 e le linguette nel colore della loro faccia, profonde almeno 5 mm (**Linguette** ne sceglie un'altra misura). Linee di taglio e pieghe compaiono con i segni di taglio.
- **Genera**: **In sequenza** scrive i valori nell'ordine in cui li scrivi, un componente dopo l'altro, per tutto il set o per un numero di giri, tenendo l'ordine, mescolando ogni giro, usando un ordine diverso a ogni giro o mescolando tutto. `oro*3` vale un valore tre volte, anche a caso. In **Tutte le combinazioni**, **Quanti** ripete le combinazioni per un numero di **Giri**.
- **Trovare i font Google**: **Genere** (Fantasy, Horror, Western, Fantascienza…), **Stile** (medievale, pennello, pixel…), una ricerca che trova gli stili in italiano e in inglese, **Font simili**, **Preferiti** e **Recenti**, filtri per grassetto e corsivo e per alfabeto, e una **Griglia** più fitta.
- **Note**: l'anteprima mostra le tabelle Markdown; il pannello si allarga, oppure si stacca in una finestra mobile che si sposta con la maniglia puntinata.
- **Editor**: il nuovo adattamento del testo **Ingrandisci o riduci per riempire il riquadro**, con una **Dimensione massima**; **Blocca le guide** nelle proprietà del template; un livello griglia può avere una spaziatura diversa per righe e colonne, anche negativa così le caselle si sovrappongono; la griglia della tela ha passi separati in orizzontale e in verticale, come misura o come **parti** del componente, e aggancia lati e centro come l'aggancio agli oggetti.
- **I livelli duplicati e incollati leggono la loro colonna**: la copia di un livello che prende un nome nuovo (`immagine_2`, `immagine_3`, ...) ora legge la colonna con quel nome, con **Duplica** (⌘D / Ctrl+D) e con copia e incolla. Per leggere la stessa colonna dell'originale si scrive il suo nome nel campo della colonna.
- **Distribuisci a caso**: un argomento in più alla fine di `DEAL` dice quante voci ha tutta la griglia (**+ Totale** nell'assistente formule). Corretto: un massimo come `"-2"` era letto come −2, e la voce non compariva mai; ora un intervallo dà un numero di copie a caso tra i due estremi.
- **Schema del tavolo**: i testi sono centrati nel loro riquadro e si possono allineare a sinistra o a destra.
- **Strumenti IA**: la skill non è più dentro l'app; **Copia** e **Salva** la scaricano da GitHub nella versione adatta all'app.
- **PDF**: i set messi uno dopo l'altro sulla stessa pagina partono dall'alto, così le linee di taglio restano nello stesso punto.
- Correzioni: una colonna di tabella lasciata senza larghezza veniva scritta come `0` e segnalata come errore; un clic nel testo del documento con l'anteprima ingrandita portava al punto sbagliato.

## 1.9.0-beta.11

### English

- **Duplicated and pasted layers read their own column**: a copy of a layer that takes a new name (`image_2`, `image_3`, ...) now reads the column with that name, both with **Duplicate** (⌘D / Ctrl+D) and with copy and paste. Before, a duplicated layer already did this only when the original read the column with its own name, and a pasted one kept reading the original's column. To read the same column as the original, write its name in the column field, or use a formula.

### Italiano

- **I livelli duplicati e incollati leggono la loro colonna**: la copia di un livello che prende un nome nuovo (`immagine_2`, `immagine_3`, ...) ora legge la colonna con quel nome, sia con **Duplica** (⌘D / Ctrl+D) sia con copia e incolla. Prima un livello duplicato lo faceva solo se l'originale leggeva la colonna con il suo nome, e uno incollato continuava a leggere la colonna dell'originale. Per leggere la stessa colonna dell'originale si scrive il suo nome nel campo della colonna, o si usa una formula.

## 1.9.0-beta.10

### English

- **Dice to fold**: the PDF export has a new **Dice** choice for sets of die faces. **To fold** prints each six-sided die as a cross to cut out, fold and glue, with tabs on the seven edges to glue and opposite faces adding up to 7. Each tab takes the color of the face it starts from, so no white shows along the edges of the die. The tabs are at least 5 mm deep, also on small dice, and **Tabs** sets another depth. The die is as large as the face of the template. Cut and dashed fold lines appear only with crop marks, in their color; with bleed the color of each face also runs past its outer edges.

### Italiano

- **Dadi da piegare**: l'esportazione in PDF ha una scelta nuova, **Dadi**, per i set di facce di dado. **Da piegare** stampa ogni dado a sei facce come una croce da ritagliare, piegare e incollare, con le linguette sui sette lati da incollare e le facce opposte che fanno 7. Ogni linguetta prende il colore della faccia da cui parte, così lungo gli spigoli del dado non si vede il bianco. Le linguette sono profonde almeno 5 mm, anche sui dadi piccoli, e **Linguette** ne sceglie un'altra misura. Il dado è grande quanto la faccia del template. Le linee di taglio e le pieghe tratteggiate compaiono solo con i segni di taglio, nel loro colore; con l'abbondanza il colore di ogni faccia continua anche oltre i lati esterni.

## 1.9.0-beta.9

### English

- **Project cover, choosing it**: **Choose a component…** opens the same card window as the anatomy, with sets, search, thumbnails and side; **Choose an image…** opens the image thumbnails, where you can also add images from your computer or icons from the libraries.

### Italiano

- **Copertina del progetto, la scelta**: **Scegli un componente…** apre la stessa finestra delle carte dell'anatomia, con set, ricerca, miniature e faccia; **Scegli un'immagine…** apre le miniature delle immagini, da cui si aggiungono anche immagini dal computer o icone dalle librerie.

## 1.9.0-beta.8

### English

- **Project info**: a new item at the top of the **Project** menu gathers the name, author and version of the game, each with the variable that writes it on cards and documents: `{project.name}`, and the new `{project.author}` and `{project.version}`. A footer like `{project.name} v{project.version}` tells which print a prototype card comes from.
- **Project cover**: in the same window you choose the picture of the project on the start screen: the first card of the first set (as before), a component of your choice (set, row and side) or an image of the project, such as the box or the logo.
- **Rename the project folder**: in the desktop app, Project info shows the folder, opens it and renames it. The project reopens from the new folder, with its backups and its place among the recent projects. The folder name is independent of the project name.
- **New projects**: the folder uses `_` instead of spaces (`My game` becomes `My_game`); the project name stays as you wrote it.
- **Backups**: a project whose name changes keeps its backup folder.

### Italiano

- **Informazioni progetto**: una voce nuova in cima al menu **Progetto** raccoglie nome, autore e versione del gioco, ognuno con la variabile che lo scrive su carte e documenti: `{project.name}` e le nuove `{project.author}` e `{project.version}`. Un piè di pagina come `{project.name} v{project.version}` dice da quale stampa viene una carta del prototipo.
- **Copertina del progetto**: nella stessa finestra si sceglie l'immagine del progetto nella schermata di ingresso: la prima carta del primo set (come prima), un componente a scelta (set, riga e faccia) o un'immagine del progetto, per esempio la scatola o il logo.
- **Rinominare la cartella del progetto**: nell'app per computer, Informazioni progetto mostra la cartella, la apre e la rinomina. Il progetto si riapre dalla cartella nuova, con i suoi backup e il suo posto tra i recenti. Il nome della cartella è indipendente da quello del progetto.
- **Progetti nuovi**: la cartella usa `_` al posto degli spazi (`Il mio gioco` diventa `Il_mio_gioco`); il nome del progetto resta quello scritto.
- **Backup**: un progetto che cambia nome tiene la sua cartella dei backup.

## 1.9.0-beta.7

### English

- **Line break with `<br>`**: in the cells of document tables, in anatomy labels and in table setup texts and captions, `<br>` starts a new line. In the window fields, Shift+Enter or Alt+Enter writes it. It is the only piece of HTML Stella reads; `\<br>` writes it as it is. The Markdown export writes line breaks as `<br>` too, so they also work inside tables.
- **Text beside, image window**: the choice now has its own row and its buttons stay on one line, so the alignment buttons are no longer cut off.

### Italiano

- **A capo con `<br>`**: nelle celle delle tabelle dei documenti, nelle etichette dell'anatomia e nei testi e nelle didascalie dello schema del tavolo, `<br>` va a capo. Nei campi delle finestre lo scrivono Maiusc+Invio o Alt+Invio. È l'unico pezzo di HTML che Stella legge; `\<br>` lo scrive com'è. Anche l'esportazione in Markdown scrive gli a capo come `<br>`, così funzionano anche nelle tabelle.
- **Testo accanto, finestra dell'immagine**: la scelta ha una riga tutta sua e i tasti restano su una riga, così anche quelli dell'allineamento non sono più tagliati.

## 1.9.0-beta.5

### English

- **Document PDF in the web version, fix**: the print window did not open and the export reported "Blocked a frame … from accessing a cross-origin frame".

### Italiano

- **PDF dei documenti nella versione web, correzione**: la finestra di stampa non si apriva e l'esportazione segnalava "Blocked a frame … from accessing a cross-origin frame".

## 1.9.0-beta.4

### English

- **Document PDF in the web version**: **Export document… → PDF** now works in the browser too. It opens the print window with the page size and margins of the document: choose **Save as PDF**, keep the scale on **Default** (100%) and turn off **Headers and footers**. Sizes stay in millimeters, as in the desktop app.

### Italiano

- **PDF dei documenti nella versione web**: **Esporta documento… → PDF** ora funziona anche nel browser. Apre la finestra di stampa con il formato e i margini del documento: scegli **Salva come PDF**, lascia la scala su **Predefinita** (100%) e togli **Intestazioni e piè di pagina**. Le misure restano in millimetri, come nell'app desktop.

## 1.9.0-beta.3

### English

- **Table column widths, fix**: a column left without a width in the table window was written as `0` (`<!-- table columns=0,10,10 -->`) and then reported as an option the table does not know. `0`, or an empty value, now means a column that follows its content.
- **AI skill**: it explains when and how to put a block beside the text, not only how to write it.

### Italiano

- **Larghezza delle colonne delle tabelle, correzione**: una colonna lasciata senza larghezza nella finestra della tabella veniva scritta come `0` (`<!-- table columns=0,10,10 -->`) e poi segnalata come un'opzione che la tabella non conosce. Ora `0`, o un valore vuoto, è una colonna che segue il suo contenuto.
- **Skill per l'IA**: spiega quando e come mettere un blocco accanto al testo, non solo come scriverlo.

## 1.9.0-beta.2

### English

- **Text beside images and boxes in documents**: images, cards, anatomies, table setups and boxes can sit on the left or on the right, with the text that follows (headings included) flowing beside them, instead of taking the whole line. Choose **Text beside** in their window; the **Start below** button writes a `<!-- clear -->` line that makes the text start again below. In the text: `wrap=left` or `wrap=right` after the `?` of an image or a card, a `wrap: left` line in anatomies and setups, `wrap=left` in the box line. PDF and HTML exports keep the layout.
- **Box width**: a box can be narrower than the line (`<!-- box width=40% -->`).
- **PDF, one set after another on the same page**: the cards now start from the top of the page instead of being centered, so the cutting lines of the pages are in the same place.

### Italiano

- **Testo accanto a immagini e riquadri nei documenti**: immagini, carte, anatomie, schemi del tavolo e riquadri possono stare a sinistra o a destra, con il testo che segue (titoli compresi) che scorre loro accanto, invece di prendere tutta la riga. Si sceglie **Testo accanto** nella loro finestra; il tasto **Riparti sotto** scrive una riga `<!-- clear -->` che fa ripartire il testo sotto. Nel testo: `wrap=left` o `wrap=right` dopo il `?` di un'immagine o di una carta, una riga `wrap: left` nelle anatomie e negli schemi, `wrap=left` nella riga del riquadro. Le esportazioni PDF e HTML mantengono la disposizione.
- **Larghezza dei riquadri**: un riquadro può essere più stretto della riga (`<!-- box width=40% -->`).
- **PDF, set uno dopo l'altro sulla stessa pagina**: le carte ora partono dall'alto della pagina invece di essere centrate, così le linee di taglio delle pagine stanno nello stesso punto.

## 1.9.0-beta.1

### English

- **Set statistics**: the **Statistics** button opens a panel beside the table or the grid, which can be detached as a floating window. It counts the values each card really shows, also those that come from the template or from formula and fixed layers. Tabs: **Values** (copies per value, mean, median, mode, standard deviation, missing numbers), **Cross table** (a field against another, with count, sum or mean), **Scatter** (two numeric fields, with the cards' thumbnails), **Draw** (odds of drawing a value in the opening hand and turn by turn, also with other sets mixed in, and a sample hand), **Dice** for dice sets (probabilities of the results), **Texts** (icons, variables and bold words in the texts) and **Overview**. A click on a value shows only those cards. **Copy** puts the table in the clipboard for Excel or as Markdown.
- **Table colors**: the **Colors** menu colors the cells of one or more fields by value (numbers in bands), or the whole row; colors can be changed and are saved with the project.
- **Template values in the table**: an empty cell shows, in grey italics, the value the card takes from the template.
- **Command line**: `stats` uses the values the cards show and adds `--pivot` and `--draw`.
- **Deal at random, fix**: a maximum such as `"-2"` in `DEAL` was read as the number −2, so the item never appeared. A range with a maximum (`"-2"`, `"0-2"`, `"3-5"`) now gives a random number of copies between its two ends, different from component to component: with `"0-2"` an item can appear 0, 1 or 2 times, not always 2. Items with no maximum (empty or `"2-"`) fill the cells that are left, otherwise those cells stay empty.
- **Deal at random, total**: an extra argument at the end of `DEAL` says how many items the whole grid has: `=DEAL("{wheat}"; "-2"; "{wood}"; "-2"; "{stone}"; "-2"; "2-")` deals at least 2 icons in all, `"0-"` also allows empty grids, `"3-5"` from three to five. In the formula assistant it is **+ Total**.
- **Generate, more rounds**: in **All combinations**, **How many** repeats the combinations for a number of **Rounds**, or until all the components of the set are filled.

### Italiano

- **Statistiche del set**: il tasto **Statistiche** apre un pannello accanto alla tabella o alla griglia, che si può staccare come finestra mobile. Conta i valori che ogni carta mostra davvero, anche quelli che vengono dal modello o da livelli con formula e fissi. Schede: **Valori** (copie per valore, media, mediana, moda, deviazione standard, numeri mancanti), **Incrocio** (un campo contro un altro, con conteggio, somma o media), **Dispersione** (due campi numerici, con le miniature delle carte), **Pesca** (probabilità di pescare un valore nella mano iniziale e turno per turno, anche con altri set mescolati, e una mano di prova), **Dadi** per i set di dadi (probabilità dei risultati), **Testi** (icone, variabili e grassetti nei testi) e **Panoramica**. Un clic su un valore mostra solo quelle carte. **Copia** mette la tabella negli appunti per Excel o in Markdown.
- **Colori della tabella**: il menu **Colori** colora le celle di uno o più campi secondo il valore (i numeri per fasce), o tutta la riga; i colori si cambiano e si salvano con il progetto.
- **Valori del modello nella tabella**: una cella vuota mostra, in grigio corsivo, il valore che la carta prende dal modello.
- **Riga di comando**: `stats` usa i valori che le carte mostrano e aggiunge `--pivot` e `--draw`.
- **Distribuisci a caso, correzione**: in `DEAL` un massimo come `"-2"` era letto come il numero −2, e la voce non compariva mai. Un intervallo con un massimo (`"-2"`, `"0-2"`, `"3-5"`) ora dà un numero di copie a caso tra i due estremi, diverso da componente a componente: con `"0-2"` una voce può comparire 0, 1 o 2 volte, non sempre 2. Le voci senza massimo (vuote o `"2-"`) riempiono le caselle che restano, altrimenti quelle caselle restano vuote.
- **Distribuisci a caso, totale**: un argomento in più alla fine di `DEAL` dice quante voci ha tutta la griglia: `=DEAL("{grano}"; "-2"; "{legno}"; "-2"; "{pietra}"; "-2"; "2-")` mette almeno 2 icone in tutto, `"0-"` accetta anche griglie vuote, `"3-5"` da tre a cinque. Nell'assistente formule è **+ Totale**.
- **Genera, più giri**: in **Tutte le combinazioni**, **Quanti** ripete le combinazioni per un numero di **Giri**, o finché tutti i componenti del set sono riempiti.

## 1.8.5-beta.3

### English

- **Notes**: a detached note can now really be moved: drag the dotted handle at the top of the floating window. Before, the bar was almost all taken by the note name, so there was nowhere to grab it.
- **Documents, index**: the new **Index** button opens, on the left of the text, the list of the headings. Click one to jump there in the text and in the preview; the chapter you are writing in is highlighted.
- **Documents, captions above**: images, components, anatomies and table setups can show the caption above the drawing instead of below: **Caption position** in their windows (`caption=top` after the `?` of an image or card, `caption-position: top` in anatomy and setup blocks). Anatomies and table setups now have a caption too (`caption: text`).
- **Documents, anatomy of grids**: the elements inside a grid (the group repeated in the cells and its layers) can be chosen in an anatomy. **Cell** picks the cell the arrow points at, and **+ Another cell** explains the same element in several cells (`(cell 7)` in the text).
- **Documents, fix**: with the preview zoom other than 100%, clicking in the text now scrolls the preview to the right place.
- **Text that fills its box**: the new fit **Grow or shrink to fill the box** gives the text the largest size that fits, between **Minimum size** and the new **Maximum size**.
- **Locked guides**: **Lock guides**, in the template properties, stops the manual guides from being dragged on the canvas.
- **Grid layer**: **Different gap for rows and columns** sets the gap between rows apart from the gap between columns. The gap can be negative, so the cells overlap.
- **Canvas grid**: the grid spacing has separate fields across and down, and each can be a size or a number of **parts** of the component (for example 5 columns × 10 rows). Snapping to the grid now works like snapping to objects: sides and center are pulled to the lines when they come close (the center also to the middle of the sections), and elsewhere the object moves freely.

### Italiano

- **Note**: una nota staccata ora si sposta davvero: si trascina la maniglia puntinata in cima alla finestra mobile. Prima la barra era quasi tutta occupata dal nome della nota e non c'era un punto da afferrare.
- **Documenti, indice**: il nuovo tasto **Indice** apre, a sinistra del testo, l'elenco dei titoli. Un clic porta a quel titolo nel testo e nell'anteprima; il capitolo in cui si scrive è evidenziato.
- **Documenti, didascalie sopra**: immagini, componenti, anatomie e schemi del tavolo possono mostrare la didascalia sopra il disegno invece che sotto: **Posizione della didascalia** nelle loro finestre (`caption=top` dopo il `?` di un'immagine o di una carta, `caption-position: top` nei blocchi anatomia e schema). Anatomie e schemi del tavolo ora hanno anche una didascalia (`caption: testo`).
- **Documenti, anatomia delle griglie**: nell'anatomia si possono scegliere gli elementi dentro una griglia (il gruppo che si ripete nelle caselle e i suoi livelli). **Casella** sceglie la casella a cui punta la freccia, e **+ Un'altra casella** spiega lo stesso elemento in più caselle (`(cell 7)` nel testo).
- **Documenti, correzione**: con lo zoom dell'anteprima diverso dal 100%, un clic nel testo ora porta l'anteprima al punto giusto.
- **Testo che riempie il riquadro**: il nuovo adattamento **Ingrandisci o riduci per riempire il riquadro** dà al testo la dimensione più grande che ci sta, tra **Dimensione minima** e la nuova **Dimensione massima**.
- **Guide bloccate**: **Blocca le guide**, nelle proprietà del template, impedisce di trascinare le guide manuali sulla tela.
- **Livello griglia**: **Spaziatura diversa per righe e colonne** imposta lo spazio tra le righe separato da quello tra le colonne. La spaziatura può essere negativa, e le caselle si sovrappongono.
- **Griglia della tela**: il passo della griglia ha campi separati in orizzontale e in verticale, e ognuno può essere una misura o un numero di **parti** del componente (per esempio 5 colonne × 10 righe). L'aggancio alla griglia ora funziona come quello agli oggetti: lati e centro vengono attirati dalle linee quando ci arrivano vicino (il centro anche dal centro dei riquadri), altrove l'oggetto si muove libero.

## 1.8.5-beta.2

### English

- **Finding Google fonts**: the Google Fonts tab of the font window has new ways to find a font without scrolling through all 1900. **Genre** shows the fonts that suit a kind of game (Fantasy, Horror, Western, Sci-fi, Retro and arcade, Military, Kids, Elegant). **Style** picks one of the styles Google gives its fonts, such as medieval, brush, distressed, pixel, calm or vintage. The search finds these styles too, in English and Italian. **Similar fonts**, in an open font, lists the fonts closest in feeling. The ☆ adds a font to the **Favorites**, and **Recent** shows the fonts you downloaded last. **With bold and italic** and **Alphabet** narrow the list, and **Grid** shows more fonts at once.
- **Notes**: the preview shows Markdown tables. The notes panel can be widened by dragging its edge, or detached into a floating window you can move and resize.
- **Table setup**: texts are centered in their box by default. The panel on the right can align them left or right (`align=left` or `align=right` in the text).
- **AI tools**: the skill for AI agents is no longer inside the app. **Copy** and **Save** in the AI tools window download it from GitHub, in the version that matches the installed app; offline, the window gives the link to download it by hand.

### Italiano

- **Trovare i font Google**: la scheda Google Fonts della finestra dei font ha nuovi modi per trovare un font senza scorrerne 1900. **Genere** mostra i font adatti a un tipo di gioco (Fantasy, Horror, Western, Fantascienza, Retrò e arcade, Militare, Bambini, Elegante). **Stile** sceglie uno degli stili che Google dà ai suoi font, come medievale, pennello, consumato, pixel, calmo o vintage. Anche la ricerca trova questi stili, in italiano e in inglese. **Font simili**, in un font aperto, elenca i font più vicini come sensazione. La ☆ aggiunge un font ai **Preferiti**, e **Recenti** mostra gli ultimi font scaricati. **Con grassetto e corsivo** e **Alfabeto** restringono l'elenco, e **Griglia** mostra più font insieme.
- **Note**: l'anteprima mostra le tabelle Markdown. Il pannello delle note si allarga trascinandone il bordo, oppure si stacca in una finestra mobile da spostare e ridimensionare.
- **Schema del tavolo**: i testi sono centrati nel loro riquadro. Il pannello a destra li allinea a sinistra o a destra (`align=left` o `align=right` nel testo).
- **Strumenti IA**: la skill per gli agenti IA non è più dentro l'app. **Copia** e **Salva** nella finestra Strumenti IA la scaricano da GitHub, nella versione adatta a quella installata; senza rete la finestra dà il link per scaricarla a mano.

## 1.8.5-beta.1

### English

- **Generate in sequence**: in **Generate…**, **How** has a third choice, **In sequence**. Each set writes its values in the order you type them, one component after the other, and starts over when they run out: a, b, c gives a b c a b c… You can fill all the components of the set or choose a number of rounds. **Order** keeps the sequence as written, shuffles each round, uses a different order in every round until all orders are used, or shuffles everything like a deck.
- **Amounts in value lists**: in the generator, `gold*3` counts gold three times. In a sequence it puts gold three times in each round; in random mode gold comes out three times as often.

### Italiano

- **Genera in sequenza**: in **Genera…**, **Come** ha una terza scelta, **In sequenza**. Ogni insieme scrive i suoi valori nell'ordine in cui li scrivi, un componente dopo l'altro, e ricomincia quando finiscono: a, b, c dà a b c a b c… Si possono riempire tutti i componenti del set o scegliere un numero di giri. **Ordine** tiene la sequenza come scritta, mescola ogni giro, usa un ordine diverso a ogni giro finché ce ne sono, oppure mescola tutto come un mazzo.
- **Quantità negli elenchi di valori**: nel generatore `oro*3` vale oro tre volte. In sequenza mette oro tre volte in ogni giro; a caso oro esce tre volte più spesso.

## 1.8.4

### English

- **Image stroke follows the silhouette**: the stroke of an image layer is now drawn around what you see, like the stroke of a text: around the drawing of a PNG or SVG with transparency (an icon gets an outline that follows its shape), and around the picture itself on an image without transparency, such as a JPG photo, which is enclosed in a box. Before, it was always a rectangle around the layer's frame. The image stroke no longer has dashed or dotted lines.

### Italiano

- **Il contorno dell'immagine segue la sagoma**: il contorno di un livello immagine ora si disegna attorno a ciò che si vede, come quello del testo: attorno al disegno di una PNG o SVG con trasparenza (un'icona prende un contorno che ne segue la forma) e attorno all'immagine stessa se non ha trasparenza, come una foto JPG, che resta racchiusa in un riquadro. Prima era sempre un rettangolo attorno al riquadro del livello. Il contorno dell'immagine non ha più le linee tratteggiate o a punti.

## 1.8.3

### English

- **Group masks follow what you see**: when the bottom layer of a group with the mask is an image with transparent parts (PNG or SVG) or a text, the rest of the group now shows only inside what is visible of that layer, not inside its whole box. A dog silhouette in PNG gives a dog-shaped mask, a text gives letter-shaped windows. Shapes work as before. It works in the editor, in previews and in every export (PDF, images, SVG, Tabletop Simulator).
- **Shift no longer drops the selection when you drag**: on the canvas, pressing Shift and then pressing on a layer that is already selected used to remove it from the selection; now, if you drag, the selection moves and Shift keeps the direction horizontal, vertical or at 45°. Shift+click without dragging still removes the layer from the selection. The same applies in the table schema with Shift or ⌘ / Ctrl.

### Italiano

- **La maschera del gruppo segue quello che si vede**: quando il livello in fondo a un gruppo con la maschera è un'immagine con parti trasparenti (PNG o SVG) o un testo, il resto del gruppo ora si vede solo dentro la parte visibile di quel livello, non in tutto il suo riquadro. La sagoma di un cane in PNG dà una maschera a forma di cane, un testo dà finestre a forma di lettere. Le forme funzionano come prima. Vale nell'editor, nelle anteprime e in tutte le esportazioni (PDF, immagini, SVG, Tabletop Simulator).
- **Maiuscolo non toglie più la selezione quando si trascina**: sulla tela, premendo Maiuscolo e poi premendo su un livello già selezionato, il livello veniva tolto dalla selezione; ora, se si trascina, la selezione si sposta e Maiuscolo tiene la direzione orizzontale, verticale o a 45°. Maiuscolo + clic senza trascinare toglie ancora il livello dalla selezione. Lo stesso vale nello schema del tavolo con Maiuscolo o ⌘ / Ctrl.

## 1.8.2

### English

- **Documents: preview zoom**: − and + at the top right of the preview change the zoom, also with ⌘ / Ctrl and the scroll wheel; the percentage goes back to the whole page. The zoom is remembered.
- **Documents: resizable text and preview**: drag the border between the text and the preview to give more room to either; the width is remembered.
- **Documents: comments**: text between `%%` and `%%`, on one line or several, stays in the document but is hidden in the preview and not exported. The new **%%** button (or ⌘/ / Ctrl+/) comments the selected text, and comments are shown in grey.
- **Windows without the dark veil**: windows no longer darken the screen behind them, so the component stays visible while you change it.
- In **Split image**, the Columns, Rows and From number fields no longer go beyond the window's border.

### Italiano

- **Documenti: zoom dell'anteprima**: − e + in alto a destra nell'anteprima cambiano lo zoom, anche con ⌘ / Ctrl e la rotella; la percentuale torna alla pagina intera. Lo zoom si ricorda.
- **Documenti: testo e anteprima ridimensionabili**: si trascina il bordo tra il testo e l'anteprima per dare più spazio all'uno o all'altra; la larghezza si ricorda.
- **Documenti: commenti**: il testo tra `%%` e `%%`, su una riga o su più righe, resta nel documento ma non si vede nell'anteprima e non si esporta. Il nuovo tasto **%%** (o ⌘/ / Ctrl+/) mette in commento il testo selezionato, e i commenti si vedono in grigio.
- **Finestre senza velo scuro**: le finestre non scuriscono più lo schermo dietro, così il componente resta visibile mentre lo si cambia.
- In **Dividi immagine** i campi Colonne, Righe e Dal numero non escono più dal bordo della finestra.

## 1.8.1

### English

- **Empty cells stay empty**: an image layer whose formula gives nothing now shows no image, instead of the template's image. With `DEAL`, the cells left over (or an empty item with its quantity) were showing the template's icon; now they are really empty. Colors and other properties still go back to the template's value.

### Italiano

- **Le caselle vuote restano vuote**: un livello immagine la cui formula non dà nulla ora non mostra immagini, invece dell'immagine del template. Con `DEAL` le caselle che restavano (o una voce vuota con la sua quantità) mostravano l'icona del template; ora sono vuote davvero. Colori e altre proprietà tornano ancora al valore del template.

## 1.8.0

### English

- **Grids, much more powerful**:
  - **Cell rules**: each rule has a condition and, where it is true, changes the fill, the outline or the corner radius of the cell, hides it (with its content and its snap point), gives a value to the layers of the cell content or uses a content of its own. Conditions are formulas with `{cell.index}`, `{cell.row}`, `{cell.column}`, the component fields and the content layers by name, or ready sentences of the formula assistant: **In cells 3, 8, 11**, **Every N cells** (also **counting** the written number), **Checkerboard**. **Choose the cells…** shows the grid as in the first component: click the cells and the condition is written for you. Rules open and close, and closed they sum up what they do.
  - **Insert content in all cells**: one window to put a **Value**, a **Shape or image** or an existing **Group** in every cell. The content now lives in the grid, moves with it, stays centred on the cells and can be cut at the cell edge. Older files are converted when opened.
  - **Fixed cell size**: turn off **Automatic size** and type the size of the cell; the grid follows.
  - **Running number** (`CELLNUMBER`): numbers the cells by row or by column, in sequence, snaking or **along a path** around rings, spirals and roads drawn by hiding cells.
  - **Deal at random** (`DEAL`): shuffles items in the cells, each exactly, at least or at most N times.
- **INLIST**: a new formula function, true when a value is in a list (`=INLIST({type}; "dragon, orc")`, `1-5` for a range). The formula assistant offers it as ready sentences instead of a chain of OR.
- **Numbers in each language's style**: **Project › Languages…** chooses the number format of each language (1 234.5, 1.234,5, 1,234.5, 1 234,5), and the cards follow the language they are shown or exported in. When the main language uses the decimal comma, formulas accept `2,5` as in Excel.
- **Components, not only cards**: the interface says "components" where it means every kind, and the sidebar and set page show the icon of each kind.
- **Eyedropper without the dark veil**: the background of the open window disappears while you pick a color.
- **Wider labels** in the properties panel.
- Fixes: rule values such as `+2` stay text; `=MIN(2,5; 3)` without the decimal comma is now an error instead of a silent 2; renaming a grid group no longer detaches it from the grid.

### Italiano

- **Griglie molto più potenti**:
  - **Regole delle caselle**: ogni regola ha una condizione e, dove è vera, cambia il riempimento, il contorno o il raggio degli angoli della casella, la nasconde (con il suo contenuto e il suo snap point), dà un valore ai livelli del contenuto o usa un contenuto suo. Le condizioni sono formule con `{cell.index}`, `{cell.row}`, `{cell.column}`, i campi del componente e i livelli del contenuto per nome, oppure frasi pronte dell'assistente formule: **Nelle caselle 3, 8, 11**, **Ogni N caselle** (anche **contando** il numero scritto), **Scacchiera**. **Scegli le caselle…** mostra la griglia com'è nel primo componente: fai clic sulle caselle e la condizione si scrive da sola. Le regole si aprono e si chiudono, e chiuse riassumono cosa fanno.
  - **Inserisci un contenuto in tutte le caselle**: una sola finestra per mettere in ogni casella un **Valore**, una **Forma o immagine** o un **Gruppo** che c'è già. Il contenuto ora sta nella griglia, si muove con lei, resta centrato sulle caselle e si può tagliare al bordo della casella. I file precedenti si convertono all'apertura.
  - **Casella a misura fissa**: spegni **Dimensioni automatiche** e scrivi la misura della casella; la griglia si adegua.
  - **Numero continuo** (`CELLNUMBER`): numera le caselle per riga o per colonna, in sequenza, a serpentina o **a percorso** lungo anelli, spirali e strade disegnate nascondendo caselle.
  - **Distribuisci a caso** (`DEAL`): mescola le voci nelle caselle, ognuna esattamente, almeno o al massimo N volte.
- **INLIST**: una nuova funzione delle formule, vera quando un valore è in un elenco (`=INLIST({tipo}; "drago, orco")`, `1-5` per un intervallo). L'assistente formule la propone come frasi pronte al posto di una catena di OR.
- **Numeri nello stile di ogni lingua**: **Progetto › Lingue…** sceglie il formato dei numeri di ogni lingua (1 234.5, 1.234,5, 1,234.5, 1 234,5), e le carte seguono la lingua in cui si mostrano o si esportano. Se la lingua principale usa la virgola, nelle formule `2,5` è un numero, come in Excel.
- **Componenti, non solo carte**: l'interfaccia dice «componenti» dove intende tutti i tipi, e la barra laterale e la pagina del set mostrano l'icona di ogni tipo.
- **Contagocce senza velo scuro**: lo sfondo della finestra aperta sparisce mentre scegli un colore.
- **Etichette più larghe** nel pannello delle proprietà.
- Correzioni: valori delle regole come `+2` restano testo; `=MIN(2,5; 3)` senza la virgola decimale ora è un errore invece di un 2 silenzioso; rinominare un gruppo della griglia non lo stacca più dalla griglia.

## 1.8.0-beta.4

### English

- **Running number along a path**: the formula assistant's **Running number** card and `CELLNUMBER` have a third choice, **along a path** (`"path"`): the number always steps to the next uncounted cell, so it goes around a ring of border cells, spirals on a full grid or follows a road drawn by hiding cells.

### Italiano

- **Numero continuo a percorso**: la scheda **Numero continuo** dell'assistente formule e `CELLNUMBER` hanno una terza scelta, **a percorso** (`"path"`): il numero passa sempre alla casella accanto non ancora contata, quindi fa il giro di un anello di caselle sul bordo, una spirale su una griglia piena o segue una strada disegnata nascondendo caselle.

## 1.8.0-beta.3

### English

- **Grids with a fixed cell size**: turn off **Automatic size** (Advanced) and type the size of the cell; the grid takes the size that results and keeps its top-left corner in place when rows, columns or cells change.
- **Insert content in all cells**: one window to put a **Value** (a text, with the formula assistant), a **Shape or image** or an existing **Group** in every cell. New layers added to it take the size of the cell.
- **Content inside the grid**: the content groups now live in the grid and the layer list shows them under it ("content", "rule 1"…). They move with the grid and stay centred on the cells (**Centered on the cells**). Older files are converted when opened.
- **Custom content per rule**: a cell rule can have its own content, which replaces the common one in its cells.
- **Collapsible rules**: each cell rule opens and closes; closed, it shows its colour, whether it hides cells and how many cells it applies to.
- **Running number**: a new card of the formula assistant and the function `CELLNUMBER` number the cells by row or by column, ascending or descending, in sequence or snaking, skipping hidden cells if you want.
- **Wider labels** in the properties panel: long labels no longer wrap on several lines.
- **Rules that count the written number**: a cell rule condition can read the content layers by name, so `=MOD({grid_text}; 10) = 0` follows a running number; the assistant's **Every N cells** has a **counting** choice.
- **Deal at random, with quantities**: a new card of the formula assistant and the function `DEAL` shuffle items in the cells, each appearing exactly, at least or at most N times (`DEAL("sword"; 4; "shield"; "3-5")`).
- **Choose the cells** shows the grid as in the first component, with hidden cells dashed and the position in a corner.
- Renaming a grid group or a content layer no longer detaches it from the grid.
- **Cut at the cell edge**: the content of each cell can be cut to the cell shape.
- The snaking running number follows a path: each row starts from the side closest to where the previous one ended.
- "Text in each cell", "Shape in each cell" and "Move to the first cell" are replaced by the new window.

### Italiano

- **Griglie con la casella a misura fissa**: spegni **Dimensioni automatiche** (Avanzate) e scrivi la misura della casella; la griglia prende la misura che ne risulta e tiene fermo l'angolo in alto a sinistra quando cambiano righe, colonne o caselle.
- **Inserisci un contenuto in tutte le caselle**: una sola finestra per mettere in ogni casella un **Valore** (un testo, con l'assistente formule), una **Forma o immagine** o un **Gruppo** che c'è già. I livelli nuovi aggiunti dentro prendono la misura della casella.
- **Il contenuto dentro la griglia**: i gruppi del contenuto ora stanno nella griglia e la lista dei livelli li mostra sotto di essa («contenuto», «regola 1»…). Si muovono con la griglia e restano centrati sulle caselle (**Centrato con le caselle**). I file precedenti si convertono all'apertura.
- **Contenuto proprio per regola**: una regola delle caselle può avere un contenuto suo, che nelle sue caselle prende il posto di quello comune.
- **Regole richiudibili**: ogni regola si apre e si chiude; chiusa, mostra il colore, se nasconde caselle e per quante caselle vale.
- **Numero continuo**: una nuova scheda dell'assistente formule e la funzione `CELLNUMBER` numerano le caselle per riga o per colonna, in ordine crescente o decrescente, in sequenza o a serpentina, saltando se vuoi le caselle nascoste.
- **Etichette più larghe** nel pannello delle proprietà: le etichette lunghe non vanno più a capo su più righe.
- **Regole che contano il numero scritto**: la condizione di una regola delle caselle legge i livelli del contenuto per nome, così `=MOD({griglia_text}; 10) = 0` segue un numero continuo; **Ogni N caselle** dell'assistente ha la scelta **contando**.
- **Distribuisci a caso, con le quantità**: una nuova scheda dell'assistente formule e la funzione `DEAL` mescolano le voci nelle caselle, ognuna esattamente, almeno o al massimo N volte (`DEAL("spada"; 4; "scudo"; "3-5")`).
- **Scegli le caselle** mostra la griglia com'è nel primo componente, con le caselle nascoste tratteggiate e la posizione in un angolo.
- Rinominare un gruppo della griglia o un livello del contenuto non lo stacca più dalla griglia.
- **Taglia al bordo della casella**: il contenuto di ogni casella si può tagliare alla forma della casella.
- Il numero continuo a serpentina segue il percorso: ogni riga riparte dal lato più vicino a dove è finita la precedente.
- «Testo in ogni casella», «Forma in ogni casella» e «Porta nella prima casella» sono sostituiti dalla nuova finestra.

## 1.8.0-beta.2

### English

- **More ready sentences for conditions**: in the formula assistant, cell rules and filters also offer **Every N cells** (or **Every N components**) and **Checkerboard**, so the most common rules need no formula.
- **Rule values stay text**: a value such as `+2` or `1-3` given by a cell rule was calculated as a formula and showed `2`; it now shows as written.

### Italiano

- **Più frasi pronte per le condizioni**: nell'assistente formule le regole delle caselle e i filtri propongono anche **Ogni N caselle** (o **Ogni N componenti**) e **Scacchiera**, così le regole più comuni non chiedono formule.
- **I valori delle regole restano testo**: un valore come `+2` o `1-3` dato da una regola delle caselle veniva calcolato come una formula e mostrava `2`; ora si vede come è scritto.

## 1.8.0-beta.1

### English

- **New version number**: the betas 1.7.1-beta.1, beta.2 and beta.3 add new features (number format per language, cell rules for grids, INLIST), so they become the 1.8 series. This beta has the same content as 1.7.1-beta.3; the next stable release will be 1.8.0.

### Italiano

- **Nuovo numero di versione**: le beta 1.7.1-beta.1, beta.2 e beta.3 aggiungono funzionalità nuove (formato dei numeri per lingua, regole delle caselle nelle griglie, INLIST), quindi diventano la serie 1.8. Questa beta ha lo stesso contenuto della 1.7.1-beta.3; la prossima versione stabile sarà la 1.8.0.

## 1.7.1-beta.3

### English

- **Cell rules for grids**: a grid has a new **Cell rules** section. Each rule has a condition and changes, where it is true, the fill, the outline or the corner radius of the cell, or hides it (with its content and its snap point). Conditions are formulas with `{cell.index}`, `{cell.row}`, `{cell.column}` and the component fields, built with the formula assistant if you like: `=MOD({cell.index}; 5) = 0` colours one cell in five, `={cell.row} = {row}` highlights a row chosen in the sheet, hidden cells make irregular boards. A rule can also give a value to the layers of the cell content, so “the sword icon in cells 3, 8 and 11, the text xyz in 5, 6 and 13” is two rules with no formulas. **Choose the cells…** opens the grid drawn large: click the cells and the rule's condition is written for you. Rules work with every cell shape, hexagons and outlines from images included. Projects without rules do not change.
- **INLIST**: a new formula function, true when a value is in a list: `=INLIST({cell.index}; "3, 8, 11")`, `=INLIST({type}; "dragon, orc")`; `1-5` covers the numbers from 1 to 5. The formula assistant offers it as ready sentences (“If type is one of dragon, orc show…”, “In cells 3, 8, 11 show…”), instead of a chain of OR.

### Italiano

- **Regole delle caselle nelle griglie**: una griglia ha la nuova sezione **Regole delle caselle**. Ogni regola ha una condizione e, dove è vera, cambia il riempimento, il contorno o il raggio degli angoli della casella, oppure la nasconde (con il suo contenuto e il suo snap point). Le condizioni sono formule con `{cell.index}`, `{cell.row}`, `{cell.column}` e i campi del componente, da costruire anche con l'assistente formule: `=MOD({cell.index}; 5) = 0` colora una casella ogni cinque, `={cell.row} = {riga}` mette in evidenza una riga scelta nel foglio, le caselle nascoste fanno plance irregolari. Una regola può anche dare un valore ai livelli del contenuto delle caselle, così «l'icona della spada nelle caselle 3, 8 e 11, il testo xyz nelle 5, 6 e 13» sono due regole senza formule. **Scegli le caselle…** apre la griglia disegnata in grande: fai clic sulle caselle e la condizione della regola si scrive da sola. Le regole valgono con tutte le forme di casella, compresi esagoni e contorni presi da un'immagine. I progetti senza regole non cambiano.
- **INLIST**: una nuova funzione delle formule, vera quando un valore è in un elenco: `=INLIST({cell.index}; "3, 8, 11")`, `=INLIST({tipo}; "drago, orco")`; `1-5` vale per i numeri da 1 a 5. L'assistente formule la propone come frasi pronte («Se tipo è uno di drago, orco mostra…», «Nelle caselle 3, 8, 11 mostra…»), al posto di una catena di OR.

## 1.7.1-beta.2

### English

- **Components, not only cards**: buttons, tooltips, messages and windows say "components" wherever they mean every kind (cards, tokens, tiles, boards, dice and standees), for example **Value on components**, **Component name**, **Insert component** and **Anatomy** in documents, **Generate components**. Where the set is known, the words follow its kind, as in **+ Token** or "8 tokens". The guide uses the new names.
- **Kind icons**: the sidebar shows the icon of the component kind (the same one used in Export and in the new template window) next to every template and set, and the set page shows it next to the set's name.
- **Eyedropper without the dark veil**: while you pick a color with the eyedropper, the dark background of the open window (for example the formula window) disappears, so the color you pick is the real one.

### Italiano

- **Componenti, non solo carte**: pulsanti, suggerimenti, messaggi e finestre dicono «componenti» dove si intendono tutti i tipi (carte, segnalini, tessere, plance, dadi e pedine), per esempio **Valore sui componenti**, **Nome dei componenti**, **Inserisci componente** e **Anatomia** nei documenti, **Genera componenti**. Dove il set è noto le parole seguono il suo tipo, come in **+ Segnalino** o «8 segnalini». La guida usa i nomi nuovi.
- **Icone dei tipi**: nella barra laterale ogni template e ogni set ha accanto l'icona del tipo di componente (la stessa dell'esportazione e della finestra del nuovo template), e la pagina del set la mostra accanto al nome.
- **Contagocce senza velo scuro**: mentre scegli un colore con il contagocce, lo sfondo scuro della finestra aperta (per esempio quella delle formule) sparisce, così il colore preso è quello vero.

## 1.7.1-beta.1

### English

- **Numbers in each language's style**: **Project › Languages…** has a **Numbers** menu on each language's row: 1 234.5 (as before), 1.234,5, 1,234.5 or 1 234,5. The numbers on the cards follow the language they are shown or exported in, both the sheet's values and formula results: with an Italian main language and an English translation, Italian cards say 2,5 and English cards 2.5. Other languages start from their usual style. The thousands separator appears only where the sheet cell's format has one, never in formula results, so a year stays 2026. File names, colors and sizes computed by formulas do not change.
- **Decimal comma in formulas**: when the main language uses the comma, formulas take `2,5` as a number, as in Italian Excel; arguments are separated with `;`. The formula assistant writes numbers the same way.
- **A clearer error**: without the decimal comma, `=MIN(2,5; 3)` used to give 2 without warning, reading 2 and 5 as two arguments. Now it is an error that says to write 2.5. A field such as 1,5 passed through a formula (for example by an `IF`) stays 1,5 instead of becoming 1.5.

### Italiano

- **Numeri nello stile di ogni lingua**: in **Progetto › Lingue…** ogni lingua ha il menu **Numeri**: 1 234.5 (come prima), 1.234,5, 1,234.5 o 1 234,5. I numeri sulle carte seguono la lingua in cui si mostrano o si esportano, sia i valori del foglio sia i risultati delle formule: con l'italiano come lingua principale e una traduzione inglese, le carte italiane scrivono 2,5 e quelle inglesi 2.5. Le altre lingue partono dal loro stile abituale. Il separatore delle migliaia compare solo dove il formato della cella del foglio lo prevede, mai nei risultati delle formule, così un anno resta 2026. Nomi di file, colori e misure calcolati dalle formule non cambiano.
- **La virgola nelle formule**: se la lingua principale usa la virgola, nelle formule `2,5` è un numero, come in Excel in italiano; gli argomenti si separano con `;`. Anche l'assistente formule scrive così i numeri.
- **Un errore più chiaro**: senza la virgola per i decimali, `=MIN(2,5; 3)` dava 2 senza avvisare, leggendo 2 e 5 come due argomenti. Ora è un errore che dice di scrivere 2.5. Un campo come 1,5 passato da una formula (per esempio da un `IF`) resta 1,5 invece di diventare 1.5.

## 1.7.0

### English

- **A simpler Export window**: it still starts from the goal (print at home, print shop, Tabletop Simulator, images), then shows the choices that matter as buttons with a picture (duplex, crop marks, bleed, where to save for Tabletop Simulator, who the images are for), puts the other options in closed sections whose title sums up their values, and ends with a sentence that says what will be written, for example "22 components in 3 sets → 6 A4 pages, one PDF in export". Options that do not apply stay visible but disabled, with the reason.
- **Live preview in the window**: next to the options there is the real preview of the first page, image or sheet, browsed with ‹ ›. Only the page shown is drawn, with **Please wait…** while it gets ready, and the window stays usable meanwhile. **Enlarge** opens the large preview.
- **Repeat the last export**: the ▾ next to **Export…** exports again with the last options without opening the window (⇧⌘E / Ctrl+Shift+E), with a notice showing progress and a link to the folder. The same menu lists the project profiles. **Export…** now also opens with ⌘E / Ctrl+E.
- **Icons for component types**: cards, tokens, tiles, boards, dice and standees (a meeple) have an icon in the Tabletop Simulator object menu and in the new template window.
- **Profiles** move to a **Profile ▾** menu at the bottom of the window; print shop and home printing presets are now part of the goals and of the **For** choice for images.
- **Tabletop Simulator**: card nickname and description are empty by default.
- Pressing Esc in a menu inside a window now closes only the menu.
- **Generate cards at random**: **Generate…** has a new **Random** mode next to **Every combination**. You choose how many cards; each value set can fill several columns (**+ Column**) and each column gets a value drawn at random from the list, for example the numbers 1-4 on text1, text2, text3 and text4. **With repetition** off works like dealing from a deck: the same value never comes back in the set's columns. **Limits per value** counts across all the set's columns (for example 4 from 1 to 3 times per card), the filter still applies, **All different** avoids duplicate cards and the **Seed** makes the draw repeatable (**Shuffle** picks a new one). The column of each value set is chosen from a list with every column of the template and the sheet, plus **Other column…** to type a new one.
- **Documents follow renames**: when you rename a set or a column, or change the value that identifies a card (the name `BARRACKS` becomes `BARRACKS2`), the cards called in the documents follow: in images, tables, table setups and anatomies. A card's value is followed only when no other card in the set still has the old one. A layer renamed in the template changes in the anatomy labels, and renamed variables and styles change in the documents' text. A bar says how many references were updated. `stella rename-set` updates the documents too.
- **Find and replace in a document**: ⌘F / Ctrl+F opens a find bar above the text, with match case and whole word; ⌥⌘F / Ctrl+H also shows replace. Enter and ⇧Enter move between matches, and ⌘Z / Ctrl+Z undoes a replacement in one step.
- **Find and replace in the project**: **Project › Find and replace…** (⇧⌘F / Ctrl+Shift+F) searches documents, notes, sheet cells, template texts, values and formulas, and variables. You choose where to replace, and Stella makes a named backup first. Names are left alone: Rename takes care of those.
- **Variables with the name of a field**: a variable called like a layer or a column is hidden by it, because `{name}` shows the field. The variable window and the card's problems now point it out.
- **Formula assistant**: an image variable picked for a text is written as `"{name}"`, so it shows as an icon instead of its name.
- **Snap points in grid cells**: a snap point on a layer of the group that a grid repeats in its cells now reaches Tabletop Simulator in every cell.
- **Formulas with an empty result**: a text or value layer whose formula returns nothing stays empty instead of showing the template's text (for example `=IF({cell.index} <= 16; "…"; "")` in a grid no longer shows 1 from cell 17 on). Colors, images and other properties still go back to the template's value.
- **Discord**: Stella Game Center has a support server, in English and Italian. The link is in the Help window, at the bottom of the start screen, on the website, in the README and in the guide. New stable versions are announced in the server's #announcements channel.

### Italiano

- **Finestra Esporta più semplice**: comincia sempre dall'obiettivo (stampare a casa, tipografia, Tabletop Simulator, immagini), poi mostra le scelte che contano come pulsanti con un disegno (fronte-retro, segni di taglio, abbondanza, dove salvare per Tabletop Simulator, per chi sono le immagini), mette le altre opzioni in sezioni chiuse con il riassunto dei valori nel titolo e finisce con una frase che dice cosa verrà scritto, per esempio «22 componenti in 3 set → 6 pagine A4, un PDF in export». Le opzioni che non si applicano restano visibili ma spente, con il motivo.
- **Anteprima nella finestra**: accanto alle opzioni c'è l'anteprima vera della prima pagina, immagine o foglio, da scorrere con ‹ ›. Si disegna solo la pagina mostrata, con **Attendere…** mentre si prepara, e intanto la finestra resta usabile. **Ingrandisci** apre l'anteprima grande.
- **Ripeti l'ultima esportazione**: il ▾ accanto a **Esporta…** esporta di nuovo con le ultime opzioni senza aprire la finestra (⇧⌘E / Ctrl+Maiusc+E), con un avviso che mostra l'avanzamento e il collegamento alla cartella. Lo stesso menu elenca i profili del progetto. **Esporta…** ora si apre anche con ⌘E / Ctrl+E.
- **Icone dei tipi di componente**: carte, segnalini, tessere, plance, dadi e pedine (un meeple) hanno un'icona nel menu degli oggetti di Tabletop Simulator e nella finestra del nuovo template.
- I **profili** passano a un menu **Profilo ▾** in basso nella finestra; i preset per tipografie e stampa in casa ora fanno parte degli obiettivi e della scelta **Per chi** delle immagini.
- **Tabletop Simulator**: nickname e descrizione delle carte sono vuoti di base.
- Esc in un menu dentro una finestra ora chiude solo il menu.
- **Generare carte a caso**: **Genera…** ha una nuova modalità **A caso** accanto a **Tutte le combinazioni**. Si sceglie quante carte; ogni insieme può riempire più colonne (**+ Colonna**) e in ogni colonna si estrae un valore a caso dall'elenco, per esempio i numeri 1-4 su text1, text2, text3 e text4. Con **Con ripetizioni** spento è come distribuire da un mazzo: lo stesso valore non torna nelle colonne dell'insieme. **Limiti per valore** conta le presenze in tutte le colonne dell'insieme (per esempio il 4 da 1 a 3 volte per carta), il filtro resta valido, **Tutte diverse** evita carte uguali e il **Seme** rende l'estrazione ripetibile (**Rimescola** ne sceglie uno nuovo). La colonna di ogni insieme si sceglie da un elenco con tutte le colonne del template e del foglio, più **Altra colonna…** per scriverne una nuova.
- **I documenti seguono le rinomine**: se rinomini un set o una colonna, o cambi il valore che identifica una carta (il nome `CASERMA` diventa `CASERMA2`), le carte richiamate nei documenti seguono: nelle immagini, nelle tabelle, negli schemi del tavolo e nelle anatomie. Il valore di una carta si segue solo se nessun'altra carta del set ha ancora quello vecchio. Un livello rinominato nel template cambia nelle etichette delle anatomie, e variabili e stili rinominati cambiano nel testo dei documenti. Una barra dice quanti riferimenti sono stati aggiornati. Anche `stella rename-set` aggiorna i documenti.
- **Cerca e sostituisci nel documento**: ⌘F / Ctrl+F apre sopra il testo una barra di ricerca, con maiuscole e parola intera; ⌥⌘F / Ctrl+H mostra anche la sostituzione. Invio e ⇧Invio passano da un'occorrenza all'altra, e ⌘Z / Ctrl+Z annulla una sostituzione in un passo.
- **Cerca e sostituisci nel progetto**: **Progetto › Cerca e sostituisci…** (⇧⌘F / Ctrl+Maiusc+F) cerca in documenti, note, celle dei fogli, testi, valori e formule dei template e variabili. Scegli dove sostituire, e prima Stella fa un backup con un nome. I nomi non si toccano: per quelli c'è Rinomina.
- **Variabili con il nome di un campo**: una variabile che si chiama come un livello o una colonna resta nascosta, perché `{nome}` mostra il campo. Ora lo segnalano la finestra della variabile e i problemi della carta.
- **Assistente formule**: una variabile immagine scelta per un testo si scrive `"{nome}"`, così compare come icona invece del suo nome.
- **Snap point nelle caselle della griglia**: uno snap point su un livello del gruppo che una griglia ripete nelle caselle ora arriva in Tabletop Simulator in ogni casella.
- **Formule con risultato vuoto**: un livello di testo o valore la cui formula non restituisce nulla resta vuoto invece di mostrare il testo del template (per esempio `=IF({cell.index} <= 16; "…"; "")` in una griglia non mostra più 1 dalla casella 17 in poi). Colori, immagini e le altre proprietà tornano ancora al valore del template.
- **Discord**: Stella Game Center ha un server di supporto, in italiano e in inglese. Il link è nella finestra Aiuto, in fondo alla schermata di ingresso, sul sito, nel README e nella guida. Le nuove versioni stabili vengono annunciate nel canale #announcements del server.

## 1.7.0-beta.5

### English

- **A simpler Export window**: it still starts from the goal (print at home, print shop, Tabletop Simulator, images), then shows the choices that matter as buttons with a picture (duplex, crop marks, bleed, where to save for Tabletop Simulator, who the images are for), puts the other options in closed sections whose title sums up their values, and ends with a sentence that says what will be written, for example "22 components in 3 sets → 6 A4 pages, one PDF in export". Options that do not apply stay visible but disabled, with the reason.
- **Live preview in the window**: next to the options there is the real preview of the first page, image or sheet, browsed with ‹ ›. Only the page shown is drawn, with **Please wait…** while it gets ready, and the window stays usable meanwhile. **Enlarge** opens the large preview.
- **Repeat the last export**: the ▾ next to **Export…** exports again with the last options without opening the window (⇧⌘E / Ctrl+Shift+E), with a notice showing progress and a link to the folder. The same menu lists the project profiles. **Export…** now also opens with ⌘E / Ctrl+E.
- **Icons for component types**: cards, tokens, tiles, boards, dice and standees (a meeple) have an icon in the Tabletop Simulator object menu and in the new template window.
- **Profiles** move to a **Profile ▾** menu at the bottom of the window; print shop and home printing presets are now part of the goals and of the **For** choice for images.
- **Tabletop Simulator**: card nickname and description are empty by default.
- Pressing Esc in a menu inside a window now closes only the menu.

### Italiano

- **Finestra Esporta più semplice**: comincia sempre dall'obiettivo (stampare a casa, tipografia, Tabletop Simulator, immagini), poi mostra le scelte che contano come pulsanti con un disegno (fronte-retro, segni di taglio, abbondanza, dove salvare per Tabletop Simulator, per chi sono le immagini), mette le altre opzioni in sezioni chiuse con il riassunto dei valori nel titolo e finisce con una frase che dice cosa verrà scritto, per esempio «22 componenti in 3 set → 6 pagine A4, un PDF in export». Le opzioni che non si applicano restano visibili ma spente, con il motivo.
- **Anteprima nella finestra**: accanto alle opzioni c'è l'anteprima vera della prima pagina, immagine o foglio, da scorrere con ‹ ›. Si disegna solo la pagina mostrata, con **Attendere…** mentre si prepara, e intanto la finestra resta usabile. **Ingrandisci** apre l'anteprima grande.
- **Ripeti l'ultima esportazione**: il ▾ accanto a **Esporta…** esporta di nuovo con le ultime opzioni senza aprire la finestra (⇧⌘E / Ctrl+Maiusc+E), con un avviso che mostra l'avanzamento e il collegamento alla cartella. Lo stesso menu elenca i profili del progetto. **Esporta…** ora si apre anche con ⌘E / Ctrl+E.
- **Icone dei tipi di componente**: carte, segnalini, tessere, plance, dadi e pedine (un meeple) hanno un'icona nel menu degli oggetti di Tabletop Simulator e nella finestra del nuovo template.
- I **profili** passano a un menu **Profilo ▾** in basso nella finestra; i preset per tipografie e stampa in casa ora fanno parte degli obiettivi e della scelta **Per chi** delle immagini.
- **Tabletop Simulator**: nickname e descrizione delle carte sono vuoti di base.
- Esc in un menu dentro una finestra ora chiude solo il menu.

## 1.7.0-beta.4

### English

- **Generate cards at random**: **Generate…** has a new **Random** mode next to **Every combination**. You choose how many cards; each value set can fill several columns (**+ Column**) and each column gets a value drawn at random from the list, for example the numbers 1-4 on text1, text2, text3 and text4. **With repetition** off works like dealing from a deck: the same value never comes back in the set's columns. **Limits per value** counts across all the set's columns (for example 4 from 1 to 3 times per card), the filter still applies, **All different** avoids duplicate cards and the **Seed** makes the draw repeatable (**Shuffle** picks a new one).

### Italiano

- **Generare carte a caso**: **Genera…** ha una nuova modalità **A caso** accanto a **Tutte le combinazioni**. Si sceglie quante carte; ogni insieme può riempire più colonne (**+ Colonna**) e in ogni colonna si estrae un valore a caso dall'elenco, per esempio i numeri 1-4 su text1, text2, text3 e text4. Con **Con ripetizioni** spento è come distribuire da un mazzo: lo stesso valore non torna nelle colonne dell'insieme. **Limiti per valore** conta le presenze in tutte le colonne dell'insieme (per esempio il 4 da 1 a 3 volte per carta), il filtro resta valido, **Tutte diverse** evita carte uguali e il **Seme** rende l'estrazione ripetibile (**Rimescola** ne sceglie uno nuovo).

## 1.7.0-beta.3

### English

- **Generate cards, column menu**: the column of each set is now chosen from a list with every column of the template and the sheet, plus **Other column…** to type a new one. Before, the suggestions showed only the columns containing what was already written, so with `text1` in the field `text2` and `text3` were missing.

### Italiano

- **Genera carte, menu delle colonne**: la colonna di ogni insieme ora si sceglie da un elenco con tutte le colonne del template e del foglio, più **Altra colonna…** per scriverne una nuova. Prima i suggerimenti mostravano solo le colonne che contenevano quanto già scritto, così con `text1` nel campo mancavano `text2` e `text3`.

## 1.7.0-beta.2

### English

- **Discord**: Stella Game Center has a support server, in English and Italian. The link is in the Help window, at the bottom of the start screen, on the website, in the README and in the guide. New stable versions are announced in the server's #announcements channel.

### Italiano

- **Discord**: Stella Game Center ha un server di supporto, in italiano e in inglese. Il link è nella finestra Aiuto, in fondo alla schermata di ingresso, sul sito, nel README e nella guida. Le nuove versioni stabili vengono annunciate nel canale #announcements del server.

## 1.7.0-beta.1

### English

- **Documents follow renames**: when you rename a set or a column, or change the value that identifies a card (the name `BARRACKS` becomes `BARRACKS2`), the cards called in the documents follow: in images, tables, table setups and anatomies. A card's value is followed only when no other card in the set still has the old one. A layer renamed in the template changes in the anatomy labels, and renamed variables and styles change in the documents' text. A bar says how many references were updated. `stella rename-set` updates the documents too.
- **Find and replace in a document**: ⌘F / Ctrl+F opens a find bar above the text, with match case and whole word; ⌥⌘F / Ctrl+H also shows replace. Enter and ⇧Enter move between matches, and ⌘Z / Ctrl+Z undoes a replacement in one step.
- **Find and replace in the project**: **Project › Find and replace…** (⇧⌘F / Ctrl+Shift+F) searches documents, notes, sheet cells, template texts, values and formulas, and variables. You choose where to replace, and Stella makes a named backup first. Names are left alone: Rename takes care of those.
- **Variables with the name of a field**: a variable called like a layer or a column is hidden by it, because `{name}` shows the field. The variable window and the card's problems now point it out.
- **Formula assistant**: an image variable picked for a text is written as `"{name}"`, so it shows as an icon instead of its name.
- **Snap points in grid cells**: a snap point on a layer of the group that a grid repeats in its cells now reaches Tabletop Simulator in every cell.
- **Formulas with an empty result**: a text or value layer whose formula returns nothing stays empty instead of showing the template's text (for example `=IF({cell.index} <= 16; "…"; "")` in a grid no longer shows 1 from cell 17 on). Colors, images and other properties still go back to the template's value.

### Italiano

- **I documenti seguono le rinomine**: se rinomini un set o una colonna, o cambi il valore che identifica una carta (il nome `CASERMA` diventa `CASERMA2`), le carte richiamate nei documenti seguono: nelle immagini, nelle tabelle, negli schemi del tavolo e nelle anatomie. Il valore di una carta si segue solo se nessun'altra carta del set ha ancora quello vecchio. Un livello rinominato nel template cambia nelle etichette delle anatomie, e variabili e stili rinominati cambiano nel testo dei documenti. Una barra dice quanti riferimenti sono stati aggiornati. Anche `stella rename-set` aggiorna i documenti.
- **Cerca e sostituisci nel documento**: ⌘F / Ctrl+F apre sopra il testo una barra di ricerca, con maiuscole e parola intera; ⌥⌘F / Ctrl+H mostra anche la sostituzione. Invio e ⇧Invio passano da un'occorrenza all'altra, e ⌘Z / Ctrl+Z annulla una sostituzione in un passo.
- **Cerca e sostituisci nel progetto**: **Progetto › Cerca e sostituisci…** (⇧⌘F / Ctrl+Maiusc+F) cerca in documenti, note, celle dei fogli, testi, valori e formule dei template e variabili. Scegli dove sostituire, e prima Stella fa un backup con un nome. I nomi non si toccano: per quelli c'è Rinomina.
- **Variabili con il nome di un campo**: una variabile che si chiama come un livello o una colonna resta nascosta, perché `{nome}` mostra il campo. Ora lo segnalano la finestra della variabile e i problemi della carta.
- **Assistente formule**: una variabile immagine scelta per un testo si scrive `"{nome}"`, così compare come icona invece del suo nome.
- **Snap point nelle caselle della griglia**: uno snap point su un livello del gruppo che una griglia ripete nelle caselle ora arriva in Tabletop Simulator in ogni casella.
- **Formule con risultato vuoto**: un livello di testo o valore la cui formula non restituisce nulla resta vuoto invece di mostrare il testo del template (per esempio `=IF({cell.index} <= 16; "…"; "")` in una griglia non mostra più 1 dalla casella 17 in poi). Colori, immagini e le altre proprietà tornano ancora al valore del template.

## 1.6.0

### English

- **Units**: in ⚙ you can choose millimeters, centimeters or inches for positions, sizes and margins everywhere in the app. Files stay in millimeters.
- **Shape orientation**: in the template properties the card shape can be turned a quarter (width and height swap, so a flat-top hexagon becomes pointy-top), turned upside down or mirrored. Only the outline turns, not the content.
- **Grid cells**: a new **Cell rotation** turns the shape of every cell, whatever its kind, and cells can take their shape from an image. The cells and their content stay in place.
- **Tint**: a semi-transparent tint is laid over the image instead of making it transparent. Black at 20% darkens a picture that stays opaque; a solid tint still recolors icons.
- **Backup names**: a manual backup can get a name, and the name of any backup can be changed from the list. Named automatic backups are no longer deleted.
- **Standees**: new component for upright figures on a transparent background. The back is the front mirrored, drawn by Stella, to print, cut and glue; in Tabletop Simulator they become standing tokens with the chosen thickness.
- **Number fields**: in the windows (export, generator, crop, table setup, backup) numbers can be typed freely. The value is checked when you leave the field or press Enter, and Esc cancels the edit.
- **Table setup**: stacked components follow the template shape and each has a thin outline.
- **Search in the properties panel**: a field at the top of the panel (⌘F / Ctrl+F) keeps only the properties whose name contains the text, or the whole section when the text is in its title.
- **Shortcuts**: I, G and V add an image, a grid and a value layer, like T, R and E. ⌘O / Ctrl+O and ⌘W / Ctrl+W open and close the project in the desktop app.
- **Tabletop Simulator proportions**: tokens and standees are sized on their width, so a tall standee no longer comes out about twice as large, and standees keep the thickness on their own axis instead of being stretched in height. Cards are sized on their height, so tall cards (two poker cards on top of each other) are no longer half size, and landscape cards (a board as wide as two cards) are placed sideways at their true size instead of four times larger. Tiles and boards keep the proportions of the card instead of arriving square, are sized on their height, and boards are rounded tiles. A single card and a deck from one sheet are exported as custom card/deck, so their menu in TTS has the Custom entry to change images and settings.
- **Standee thickness**: 10 mm by default, so the figure stands up.
- **Copy and move the project**: the Project menu has **Save a copy…** and **Move…** (desktop app). Moving keeps the project's backups.
- **Pinned properties**: in the card fields of a set, the pin next to a layer property keeps it under its field even with the properties closed and when you change card.
- **Text outline**: drawn around the letters with rounded corners. A thick outline no longer gets cut at the edge of the box and no longer makes spikes on sharp curves.
- **Tabletop Simulator export**: files go to both the project folder and Tabletop Simulator's saved objects by default.
- **Outline from an image**: works with semi-transparent images too, and if the image cannot be read the message says why.
- **Tabletop Simulator tags and snap points**: templates can give their components TTS tags, also from fields (`{type}`), and decks take the tags of their cards; in the export, each set can have tags of its own instead of the template's. The new **Snap** tool (P) places a snap point, a crosshair in the editor that is never printed, and any layer can have one at its centre; a grid can have one in every cell. Snap points can have tags, so only matching objects snap there, and can rotate the snapped object, following the layer's rotation or a chosen angle.
- **Cards without data**: a card added to a set without filling any field is saved with 1 copy, so it is still there when the project is reopened (before, the empty row was skipped and the set came back with 0 components). A CSV file no longer adds a line break to its last cell when saved.
- **Size from the properties panel**: changing width or height keeps the layer's anchor point still. With the anchor in the centre (the default) the layer grows on every side; with the anchor top left it grows right and down as before.

### Italiano

- **Unità di misura**: in ⚙ si sceglie tra millimetri, centimetri e pollici per posizioni, misure e margini in tutta l'app. I file restano in millimetri.
- **Orientamento della forma**: nelle proprietà del template la forma della carta si gira di un quarto (larghezza e altezza si scambiano, così un esagono con un lato in alto diventa con la punta in alto), si capovolge o si specchia. Gira solo il contorno, non il contenuto.
- **Caselle della griglia**: la nuova **Rotazione della casella** gira la forma di ogni casella, di qualsiasi tipo, e le caselle possono prendere la forma da un'immagine. Le caselle e il loro contenuto restano al loro posto.
- **Colorazione**: una colorazione semitrasparente si stende sopra l'immagine invece di renderla trasparente. Il nero al 20% scurisce un'immagine che resta opaca; una colorazione piena ricolora le icone come prima.
- **Nome dei backup**: a un backup fatto a mano si può dare un nome, e il nome di ogni backup si cambia dall'elenco. I backup automatici con un nome non si cancellano più.
- **Pedine**: nuovo componente per le figure in piedi su fondo trasparente. Il retro è il fronte specchiato, disegnato da Stella, da stampare, ritagliare e incollare; in Tabletop Simulator diventano segnalini in piedi con lo spessore scelto.
- **Campi numerici**: nelle finestre (esportazione, generatore, ritaglio, schema del tavolo, backup) i numeri si scrivono liberamente. Il valore si controlla uscendo dal campo o con Invio, ed Esc annulla la modifica.
- **Schema del tavolo**: i componenti impilati seguono la forma del template e hanno un sottile contorno.
- **Ricerca nel pannello delle proprietà**: un campo in cima al pannello (⌘F / Ctrl+F) lascia solo le proprietà il cui nome contiene il testo, o l'intera sezione se il testo è nel suo titolo.
- **Scorciatoie**: I, G e V aggiungono un livello immagine, griglia e valore, come T, R ed E. ⌘O / Ctrl+O e ⌘W / Ctrl+W aprono e chiudono il progetto nell'app per computer.
- **Proporzioni in Tabletop Simulator**: segnalini e pedine si misurano sulla larghezza, quindi una pedina alta non esce più grande circa il doppio, e lo spessore delle pedine resta sul suo asse invece di allungarle in altezza. Le carte si misurano sull'altezza, quindi quelle alte (due carte da poker una sopra l'altra) non escono più a metà misura, e le carte orizzontali (una plancia larga quanto due carte) sono messe di traverso, nella misura vera invece che quattro volte più grandi. Tessere e plance mantengono le proporzioni della carta invece di arrivare quadrate, si misurano sull'altezza, e le plance sono tessere arrotondate (rounded). Una carta singola e un mazzo da un solo foglio si esportano come carta/mazzo personalizzati, quindi il loro menu in TTS ha la voce Custom per cambiare immagini e impostazioni.
- **Spessore delle pedine**: 10 mm di base, perché la figura stia in piedi.
- **Copia e sposta il progetto**: il menu Progetto ha **Salva una copia…** e **Sposta…** (app per computer). Lo spostamento mantiene i backup del progetto.
- **Proprietà fissate**: nei campi della carta di un set, la puntina accanto a una proprietà del livello la tiene sotto il suo campo anche con le proprietà chiuse e cambiando carta.
- **Contorno del testo**: si disegna attorno alle lettere con gli angoli arrotondati. Un contorno spesso non viene più tagliato dal bordo del riquadro e non fa punte nelle curve strette.
- **Esportazione per Tabletop Simulator**: di base i file vanno sia nella cartella del progetto sia negli oggetti salvati di Tabletop Simulator.
- **Contorno da un'immagine**: funziona anche con le immagini semitrasparenti, e se l'immagine non si legge il messaggio dice perché.
- **Tag e snap point di Tabletop Simulator**: i template possono dare ai componenti dei tag TTS, anche dai campi (`{tipo}`), e i mazzi prendono i tag delle loro carte; nell'esportazione ogni set può avere tag suoi al posto di quelli del template. Il nuovo strumento **Snap** (P) mette uno snap point, un mirino nell'editor che non si stampa mai, e ogni livello può averne uno al suo centro; una griglia può averne uno in ogni casella. Gli snap point possono avere dei tag, così vi si agganciano solo gli oggetti corrispondenti, e possono ruotare l'oggetto agganciato, seguendo la rotazione del livello o un angolo scelto.
- **Carte senza dati**: una carta aggiunta a un set senza riempire alcun campo si salva con 1 copia, così c'è ancora riaprendo il progetto (prima la riga vuota veniva saltata e il set tornava con 0 componenti). Un file CSV salvato non aggiunge più un a capo all'ultima cella.
- **Misure dal pannello delle proprietà**: cambiando larghezza o altezza resta fermo il punto di ancoraggio del livello. Con l'ancoraggio al centro (quello di base) il livello cresce da tutti i lati; con l'ancoraggio in alto a sinistra cresce verso destra e verso il basso come prima.

## 1.5.0

### English

#### New

- **Easier first steps**: the first time, the start screen offers **Start from scratch** and **Explore the example**, with the three steps of the work and links to the videos and the guide. A new project shows a strip with the four first steps, an empty set shows **+ Add the first component**, and Help (F1) has a **First steps** tab. The **?** next to window titles opens the matching guide section.
- **Component kind**: a new template starts from **What are you making?** (card, token, tile, board or die face). The kind suggests suitable formats, changes the words of the set (**+ Token**, "6 faces") and chooses the Tabletop Simulator object.
- **Export by goal**: the export window starts from **Print at home**, **Print shop** (new preset with bleed and crop marks), **Tabletop Simulator** or **Images**.
- **Images**: **Image** in the editor opens the image picker right away, and image files dragged from the computer become image layers or cell values.
- **Table setup**: larger window with full screen and zoom, multiple selection, align and distribute, order, copy and paste.
- **Image variables** can have a background (a shape, an image or another variable) wherever they are used.
- **Card anatomy and table setup**: width as a share of the line and caption size (`width: 60%`, `font: 90%`).
- **Formula assistant**: new **Repeat an icon** case; single fields and plain texts are chosen from the list first.
- **Set table**: cells show the text as it looks on the card, with bold, colors, icons and variables.
- **Web version**: the example project opens in the browser too.

#### Changed

- **Value on cards** is a single line with **Column**, **Fixed**, **Formula** and **fx**, at the top of the properties; it fits narrow panels.
- Editor tools have names next to the icons; shapes are in a **Shapes** menu. In the set, **+ Column**/**Columns** are now **+ Field**/**Fields**, and **Generate…**, **Split image…** and the checks are in a **Tools** menu.
- **?** help tips replace the always visible instructions.
- Confirmations appear in a Stella window, with a red button for actions that delete something.
- Shortcuts show ⌘ on the Mac and Ctrl on Windows and Linux.
- **Edit template** under the preview opens the editor with that card loaded.
- **Styles** and **Variables** in the sidebar show their count and start closed above six items.
- Clearer texts (**Copies**, **Name in TTS (Nickname)**, singular forms), new layer names in the interface language, small texts at least 12 px.
- The video tutorials linked from the start screen are the new versions recorded with 1.5.

#### Fixed

- Dark theme: captions in the table setup and card anatomy windows could not be read.
- Web version: automatic backups no longer fail with an error in the browser console.

### Italiano

#### Novità

- **Primi passi più facili**: la prima volta la schermata iniziale propone **Parti da zero** ed **Esplora l'esempio**, con i tre passi del lavoro e i link ai video e alla guida. Un progetto nuovo mostra una striscia con i quattro primi passi, un set vuoto mostra **+ Aggiungi il primo componente**, e l'Aiuto (F1) ha la scheda **Primi passi**. Il **?** accanto al titolo delle finestre apre la parte della guida che ne parla.
- **Tipo di componente**: un template nuovo parte da **Cosa stai creando?** (carta, segnalino, tessera, plancia o faccia di dado). Il tipo propone i formati adatti, cambia le parole del set (**+ Segnalino**, «6 facce») e sceglie l'oggetto di Tabletop Simulator.
- **Esportazione per obiettivo**: la finestra di esportazione parte da **Stampare a casa**, **Tipografia** (preset nuovo con abbondanza e segni di taglio), **Tabletop Simulator** o **Immagini**.
- **Immagini**: **Immagine** nell'editor apre subito la scelta dell'immagine, e i file immagine trascinati dal computer diventano livelli immagine o valori delle celle.
- **Schema del tavolo**: finestra più grande con schermo intero e zoom, scelta di più elementi, allinea e distribuisci, ordine, copia e incolla.
- **Variabili immagine**: possono avere uno sfondo (una forma, un'immagine o un'altra variabile), ovunque si usino.
- **Anatomia della carta e schema del tavolo**: larghezza come parte della riga e dimensione delle didascalie (`width: 60%`, `font: 90%`).
- **Assistente formule**: nuovo caso **Ripeti un'icona**; un solo campo o un testo semplice si scelgono prima dall'elenco.
- **Tabella del set**: le celle mostrano il testo come appare sulla carta, con grassetto, colori, icone e variabili.
- **Versione web**: anche nel browser si apre il progetto di esempio.

#### Modifiche

- **Valore sulle carte** è una riga sola con **Colonna**, **Fisso**, **Formula** e **fx**, in cima alle proprietà, e sta anche nei pannelli stretti.
- Gli strumenti dell'editor hanno il nome accanto all'icona; le forme stanno nel menu **Forme**. Nel set **+ Colonna**/**Colonne** diventano **+ Campo**/**Campi**, e **Genera…**, **Dividi immagine…** e i controlli stanno nel menu **Strumenti**.
- I **?** sostituiscono le istruzioni sempre visibili.
- Le conferme compaiono in una finestra di Stella, con il pulsante rosso per le azioni che cancellano qualcosa.
- Le scorciatoie mostrano ⌘ sul Mac e Ctrl su Windows e Linux.
- **Modifica template** sotto l'anteprima apre l'editor con quella carta già caricata.
- **Stili** e **Variabili** nella barra laterale mostrano il numero delle voci e oltre sei voci partono chiusi.
- Testi più chiari (**Copie**, **Nome in TTS (Nickname)**, singolari), nomi dei livelli nuovi nella lingua dell'interfaccia, testi piccoli di almeno 12 px.
- I video tutorial collegati dalla schermata iniziale sono le versioni nuove registrate con la 1.5.

#### Correzioni

- Tema scuro: le didascalie nelle finestre dello schema del tavolo e dell'anatomia della carta non si leggevano.
- Versione web: i backup automatici non danno più un errore nella console del browser.

## 1.5.0-beta.4

### English

- **Set table**: cells show the text as it looks on the card, with bold, colors, icons and variables; `{sword*strength}` shows as many swords as the row says. The written text shows on hover and while editing the cell.
- **Formula assistant**: in a text blank that holds a single field or a plain text, the list comes first and the text is a closed line **Text: {strength} · edit**; the text field opens by itself only for mixed or formatted texts. The text field no longer has an orange outline, which looked like an error.
- **Formula assistant**: new **Repeat an icon** case on text layers: "Show the icon sword as many times as strength". The text field of a text layer says where to find the assistant.
- **Web version**: **Open the example project** and **Explore the example** now work in the browser too. The example is copied into the storage the browser keeps for the site and is saved there.
- **Sidebar**: **Styles** and **Variables** show how many items they hold and start closed above six items; the choice is remembered for each project. Empty **Documents** and **Notes** show **+ Document** and **+ Note** buttons.
- **Value on cards** fits narrow panels: the heading and the **fx** button are on top, the three choices take the whole width below.
- Small texts are at least 12 px, and the buttons in the sidebar headings are larger.
- Web version: automatic backups no longer fail with an error in the browser console.

### Italiano

- **Tabella del set**: le celle mostrano il testo come appare sulla carta, con grassetto, colori, icone e variabili; `{spada*forza}` mostra tante spade quante dice la riga. Il testo scritto si vede passando il mouse e quando si modifica la cella.
- **Assistente formule**: in uno spazio di testo con un solo campo o un testo semplice viene prima l'elenco, e il testo è una riga chiusa **Testo: {forza} · modifica**; il campo del testo si apre da solo solo per i testi misti o formattati. Il campo non ha più il bordo arancione, che sembrava un errore.
- **Assistente formule**: nuovo caso **Ripeti un'icona** sui livelli di testo: «Mostra l'icona spada tante volte quanto forza». Il campo del testo di un livello di testo dice dove trovare l'assistente.
- **Versione web**: **Apri il progetto di esempio** ed **Esplora l'esempio** funzionano anche nel browser. L'esempio si copia nello spazio che il browser riserva al sito e si salva lì.
- **Barra laterale**: **Stili** e **Variabili** mostrano il numero delle voci e oltre sei voci partono chiusi; la scelta si ricorda per ogni progetto. **Documenti** e **Note** vuoti mostrano i pulsanti **+ Documento** e **+ Nota**.
- **Valore sulle carte** sta anche nei pannelli stretti: il titolo e il tasto **fx** sono in alto, le tre scelte occupano sotto tutta la larghezza.
- I testi piccoli sono almeno di 12 px, e i pulsanti nei titoli della barra laterale sono più grandi.
- Versione web: i backup automatici non danno più un errore nella console del browser.

## 1.5.0-beta.3

### English

- **Component kind**: a new template starts from **What are you making?**: card, token, tile, board or die face. The kind suggests suitable formats (round tokens, square and hexagonal tiles, large boards, die faces) and changes the words of the set: **+ Token**, "6 faces", "Face 3". In the Tabletop Simulator export each set starts from the object of its kind. The kind can be changed later with **Component** in the template properties; in the file it is the `kind` key.
- **Export by goal**: the export window starts from **Print at home**, **Print shop** (a new preset with bleed and crop marks), **Tabletop Simulator** or **Images**, instead of the three tabs.
- **Images**: **Image** in the editor opens the image picker right away (**No image for now** creates the layer empty). Image files dragged from the computer onto the canvas become image layers; dragged onto a cell of the table or an image field of the form they become its value. The files are copied into `assets/images`.
- **Editor tools** have their names next to the icons, and the shapes are in a **Shapes** menu.
- **Value on cards** of a layer is a single line with **Column**, **Fixed**, **Formula** and the **fx** button, always at the top of the properties.
- **Set**: **+ Column** and **Columns** are now **+ Field** and **Fields**; **Generate…**, **Split image…** and the checks are in a **Tools** menu.
- **?** help tips replace the always visible instructions in the set, in the layers panel and for the guides, and explain bleed, safe margin, card shape and component kind.

### Italiano

- **Tipo di componente**: un template nuovo parte da **Cosa stai creando?**: carta, segnalino, tessera, plancia o faccia di dado. Il tipo propone i formati adatti (segnalini tondi, tessere quadrate ed esagonali, plance grandi, facce di dado) e cambia le parole del set: **+ Segnalino**, «6 facce», «Faccia 3». Nell'esportazione per Tabletop Simulator ogni set parte dall'oggetto del suo tipo. Il tipo si cambia anche dopo, con **Componente** nelle proprietà del template; nel file è la chiave `kind`.
- **Esportazione per obiettivo**: la finestra di esportazione parte da **Stampare a casa**, **Tipografia** (un preset nuovo con abbondanza e segni di taglio), **Tabletop Simulator** o **Immagini**, al posto delle tre schede.
- **Immagini**: **Immagine** nell'editor apre subito la scelta dell'immagine (**Per ora nessuna immagine** crea il livello vuoto). I file immagine trascinati dal computer sulla tela diventano livelli immagine; trascinati su una cella della tabella o su un campo immagine del modulo ne diventano il valore. I file si copiano in `assets/images`.
- **Strumenti dell'editor**: hanno il nome accanto all'icona, e le forme stanno nel menu **Forme**.
- **Valore sulle carte** di un livello è una riga sola con **Colonna**, **Fisso**, **Formula** e il tasto **fx**, sempre in cima alle proprietà.
- **Set**: **+ Colonna** e **Colonne** diventano **+ Campo** e **Campi**; **Genera…**, **Dividi immagine…** e i controlli stanno nel menu **Strumenti**.
- I **?** sostituiscono le istruzioni sempre visibili nel set, nel pannello dei livelli e per le guide, e spiegano abbondanza, margine di sicurezza, forma della carta e tipo di componente.

## 1.5.0-beta.2

### English

- **Welcome screen**: the first time, with no recent projects, the start screen shows two big choices, **Start from scratch** and **Explore the example**, the three steps of the work (draw a template, fill a set, export) and links to the overview video, all the video tutorials and the guide. With recent projects the screen is as before, with a row of links under the list.
- **New project**: the choice of the data file format is under **Data file options**, closed by default (Excel).
- **First steps**: a new project shows a strip at the top with the four steps (draw a template, create a set, add the first component, export). Each step is ticked by itself, the button opens the next one, and the × hides the strip for good. Projects that already have components do not show it.
- **Empty set**: instead of an empty table, a set with no components shows **+ Add the first component**, and the preview says where the component will appear.
- **Edit template** under the preview opens the editor with that card already loaded, so its fields and formulas show the card's values instead of "Data: none".
- **Help** (F1): the new **First steps** tab sums up the four steps with a link to the guide for each, the first two videos and the words to know (component, template, set, layer, bleed, safe area...). It opens there when the project has no components; otherwise on the tab used last.
- The **?** next to the title of the windows New template, New set, Export, Generate and the formula assistant opens the guide section about them.
- **Shortcuts** in tooltips and messages appear in the form of the system in use: ⌘ on the Mac, Ctrl on Windows and Linux.
- **Confirmations** (delete a set, a template, a document or cards, discard changes, restore a backup...) appear in a Stella window instead of the system one, with a title, an explanation and a button that says what it does. When the action deletes something the button is red and Enter picks **Cancel**.
- **Clearer texts**: **Copies** in the card form (the `amount` column, explained in the tooltip), "1 row · 1 card" in the singular, **Name in TTS (Nickname)** and **Description in TTS** in the Tabletop Simulator export. New layers get a name in the interface language (for example `testo`, `immagine` in Italian).

### Italiano

- **Schermata di benvenuto**: la prima volta, senza progetti recenti, la schermata di ingresso mostra due scelte grandi, **Comincia da zero** ed **Esplora l'esempio**, i tre passi del lavoro (disegnare un template, compilare un set, esportare) e i collegamenti al video di panoramica, a tutti i video tutorial e alla guida. Con dei progetti recenti la schermata è quella di prima, con una riga di collegamenti sotto l'elenco.
- **Nuovo progetto**: la scelta del formato del file dei dati è sotto **Opzioni del file dei dati**, chiusa di base (Excel).
- **Primi passi**: un progetto nuovo mostra in cima una striscia con i quattro passi (disegnare un template, creare un set, aggiungere il primo componente, esportare). Ogni passo si spunta da solo, il pulsante apre quello successivo e la × nasconde la striscia per sempre. I progetti che hanno già dei componenti non la mostrano.
- **Set vuoto**: al posto della tabella vuota, un set senza componenti mostra **+ Aggiungi il primo componente**, e l'anteprima dice dove comparirà il componente.
- **Modifica template** sotto l'anteprima apre l'editor con quella carta già caricata, così campi e formule mostrano i valori della carta invece di "Dati: nessuno".
- **Aiuto** (F1): la nuova scheda **Primi passi** riassume i quattro passi con un collegamento alla guida per ciascuno, i primi due video e le parole da conoscere (componente, template, set, livello, abbondanza, area sicura...). Si apre lì quando il progetto non ha componenti; altrimenti sulla scheda usata l'ultima volta.
- Il **?** accanto al titolo delle finestre Nuovo template, Nuovo set, Esporta, Genera e dell'assistente formule apre la sezione della guida che ne parla.
- **Scorciatoie**: nei suggerimenti e nei messaggi compaiono nella forma del sistema in uso, ⌘ sul Mac e Ctrl su Windows e Linux.
- **Conferme** (eliminare un set, un template, un documento o delle carte, scartare le modifiche, ripristinare un backup...): compaiono in una finestra di Stella invece che in quella del sistema, con un titolo, una spiegazione e un pulsante che dice cosa fa. Quando l'azione cancella qualcosa il pulsante è rosso e Invio sceglie **Annulla**.
- **Testi più chiari**: **Copie** nel modulo della carta (la colonna `amount`, spiegata nel suggerimento), "1 riga · 1 carta" al singolare, **Nome in TTS (Nickname)** e **Descrizione (Description)** nell'esportazione per Tabletop Simulator. I livelli nuovi prendono un nome nella lingua dell'interfaccia (per esempio `testo`, `immagine`).

## 1.5.0-beta.1

### English

- **Table setup**: the window is much larger and has a **Full screen** button that uses the whole app window. The drawing can be zoomed with − and +, with ⌘/Ctrl + mouse wheel, by pinching the trackpad or with ⌘+ and ⌘− / Ctrl++ and Ctrl+−; **Fit** (⌘0 / Ctrl+0) shows it all again. When zoomed in, move it with the scroll bars, the wheel or by dragging with the space bar held down.
- **Table setup**: several elements can be selected with Shift or ⌘/Ctrl + click, by dragging a box on an empty spot or with ⌘A / Ctrl+A. They move together, and the panel aligns them and distributes them with equal gaps. **Order** brings an element to the front, forward, backward or to the back among the elements of the same kind.
- **Table setup**: **Image** also offers image variables, and the drawing shows their tint, rotation, flip, opacity and background.
- **Image variables** can have a **Background**: a shape (circle, square, rounded, hexagon, diamond), an image or another image variable, with its colour and the space around the image. It shows wherever the variable is used: in texts, image layers, documents (also in Word and Markdown exports) and table setups. For example a white drop in a red circle.
- **Card anatomy and table setup**: **Width (% of line)** makes the block take at most that share of the line, and **Captions (%)** changes the size of the labels. In the text they are the `width: 60%` and `font: 90%` lines.
- **Table setup**: ⌘C, ⌘X and ⌘V / Ctrl+C, Ctrl+X and Ctrl+V copy, cut and paste the selected elements, also into another table setup, and ⌘D / Ctrl+D duplicates them.
- **Dark theme**: in the table setup and card anatomy windows the captions stayed light on the white drawing and could not be read. Now they are dark, as on the page.

### Italiano

- **Schema del tavolo**: la finestra è molto più grande e ha il tasto **Schermo intero**, che usa tutta la finestra dell'app. Il disegno si ingrandisce con − e +, con ⌘/Ctrl + rotella del mouse, pizzicando il trackpad o con ⌘+ e ⌘− / Ctrl++ e Ctrl+−; **Adatta** (⌘0 / Ctrl+0) lo mostra di nuovo tutto. Ingrandito, si sposta con le barre di scorrimento, con la rotella o trascinando con la barra spaziatrice premuta.
- **Schema del tavolo**: si possono scegliere più elementi con Maiuscolo o ⌘/Ctrl + clic, trascinando un riquadro su uno spazio vuoto o con ⌘A / Ctrl+A. Si spostano insieme, e il pannello li allinea e li distribuisce con spazi uguali. **Ordine** porta un elemento in primo piano, avanti, indietro o sullo sfondo tra gli elementi dello stesso tipo.
- **Schema del tavolo**: **Immagine** propone anche le variabili immagine, e il disegno ne mostra tinta, rotazione, ribaltamento, opacità e sfondo.
- **Variabili immagine**: possono avere uno **Sfondo**, cioè una forma (circle, square, rounded, hexagon, diamond), un'immagine o un'altra variabile immagine, con il suo colore e lo spazio attorno all'immagine. Si vede ovunque si usi la variabile: nei testi, nei livelli immagine, nei documenti (anche negli export Word e Markdown) e negli schemi del tavolo. Per esempio una goccia bianca in un cerchio rosso.
- **Anatomia della carta e schema del tavolo**: **Larghezza (% riga)** fa occupare al blocco al massimo quella parte della riga, **Didascalie (%)** cambia la dimensione delle etichette. Nel testo sono le righe `width: 60%` e `font: 90%`.
- **Schema del tavolo**: ⌘C, ⌘X e ⌘V / Ctrl+C, Ctrl+X e Ctrl+V copiano, tagliano e incollano gli elementi scelti, anche in un altro schema, e ⌘D / Ctrl+D li duplica.
- **Tema scuro**: nelle finestre dello schema del tavolo e dell'anatomia della carta le didascalie restavano chiare sul disegno bianco e non si leggevano. Ora sono scure, come sulla pagina.

## 1.4.1

### English

#### Fixed

- **AI tools**: the skill given to the agent had the command and the version written in place of the placeholders everywhere, also in the sentences that talk about them. So step 1 called the real command "the placeholder", and after the automatic update of the skill the agent looked for text that is not in the file downloaded from GitHub, and could leave the command block with the placeholder. Now only the command block and the line with the version are filled in, and step 4 says exactly which two places to fill in. To fix a skill already installed, open **AI tools…** again and save or copy it.

### Italiano

#### Correzioni

- **Strumenti IA**: nella skill da dare all'agente il comando e la versione prendevano il posto dei segnaposto ovunque, anche nelle frasi che ne parlano. Così il passo 1 chiamava "segnaposto" il comando vero, e dopo l'aggiornamento automatico della skill l'agente cercava un testo che nel file scaricato da GitHub non c'è, e poteva lasciare il blocco del comando con il segnaposto. Ora si riempiono solo il blocco del comando e la riga della versione, e il passo 4 dice esattamente quali sono i due punti da riempire. Per correggere una skill già installata, riapri **Strumenti IA…** e salvala o copiala di nuovo.

## 1.4.0

### English

#### New

- **Formula assistant**: the **fx** button next to the formula of a layer, under **Value on cards** and next to the filter of the generator opens a window that builds the formula for you. It starts with **What do you want to do?** (a different value depending on a condition, every N cells, alternate, checkerboard, cycle through a list, pick at random, only if not empty, low/medium/high, calculate, join texts): the chosen case becomes a sentence to complete, with the result on the first card shown below. Blanks take a field, a variable, a cell or component number, a number, a formatted text, a colour, an image, a comparison or another formula, shown as a smaller sentence inside the sentence. Conditions can be combined with **+ and also** and **+ or**. **Advanced** shows the formula as nested boxes, and the formula text stays visible and can still be written by hand.
- **Grid**: **Text in each cell** and **Shape in each cell** create the content of the cells in one click, so its formulas can vary from cell to cell.
- **Website link** in the start screen footer and in Help (F1).

#### Changed

- **Help** (F1), **Formulas** tab, also lists `MOD` and `PICK`.
- **Grids**: **Text in each cell** and **Shape in each cell** create the layer as big as the cell, so a text background stays aligned with the cell.

#### Fixed

- **Automatic update on Windows and Linux**: installing an update stopped with _Cannot set properties of undefined (setting 'logger')_, because the updater module was loaded the wrong way. Installed versions up to 1.3.1 and 1.4.0-beta.4 cannot install this fix by themselves: download 1.4.0 once from the release page, then updates work again.

### Italiano

#### Novità

- **Assistente formule**: il tasto **fx** accanto alla formula di un livello, sotto **Valore sulle carte** e accanto al filtro del generatore apre una finestra che costruisce la formula al posto tuo. Si parte da **Cosa vuoi fare?** (un valore diverso secondo una condizione, ogni N caselle, alterna, scacchiera, scorri un elenco, scegli a caso, solo se non vuoto, basso/medio/alto, calcola, unisci testi): il caso scelto diventa una frase da completare, con sotto il risultato sulla prima carta. Gli spazi accettano un campo, una variabile, il numero della casella o del componente, un numero, un testo formattato, un colore, un'immagine, un confronto o un'altra formula, che compare come una frase più piccola dentro la frase. Le condizioni si combinano con **+ e anche** e **+ oppure**. **Avanzato** mostra la formula come caselle annidate, e il testo della formula resta visibile e si può ancora scrivere a mano.
- **Griglia**: **Testo in ogni casella** e **Forma in ogni casella** creano con un clic il contenuto delle caselle, così le sue formule possono variare da casella a casella.
- **Link al sito** nel piè di pagina della schermata iniziale e nell'Aiuto (F1).

#### Modifiche

- **Aiuto** (F1), scheda **Formule**, elenca anche `MOD` e `PICK`.
- **Griglie**: **Testo in ogni casella** e **Forma in ogni casella** creano il livello grande quanto la casella, così uno sfondo nel testo resta allineato alla casella.

#### Correzioni

- **Aggiornamento automatico su Windows e Linux**: l'installazione di un aggiornamento si fermava con _Cannot set properties of undefined (setting 'logger')_, perché il modulo degli aggiornamenti era caricato nel modo sbagliato. Le versioni installate fino alla 1.3.1 e alla 1.4.0-beta.4 non possono installare da sole questa correzione: va scaricata una volta la 1.4.0 dalla pagina della release, poi gli aggiornamenti tornano a funzionare.

## 1.4.0-beta.4

### English

- **Formula assistant**: a threshold or a number blank in a sentence opens the **Number** tab, and a number typed in the text of a comparison stays a number (`5`, not `"5"`), so comparisons with typed numbers work as expected.
- **Formula assistant**: the result of a condition reads Yes or No instead of true or false.

### Italiano

- **Assistente formule**: una soglia o uno spazio numerico di una frase apre la scheda **Numero**, e un numero scritto nel testo di un confronto resta un numero (`5`, non `"5"`): i confronti con numeri scritti a mano funzionano come ci si aspetta.
- **Assistente formule**: il risultato di una condizione si legge Sì o No invece di true o false.

## 1.4.0-beta.3

### English

- **Formula assistant, nested functions**: a function inside a blank appears as a smaller sentence inside the sentence, so the guided mode also works for nested formulas. The **Formula** tab of a blank offers the cases of **What do you want to do?** first. Conditions get **+ and also** and **+ or** (`AND`, `OR`). In **Advanced**, complete nested functions fold into one line, and **⤢** opens a nested function on its own with a path to go back.

### Italiano

- **Assistente formule, funzioni annidate**: una funzione dentro uno spazio compare come una frase più piccola dentro la frase, così il modo guidato funziona anche con le formule annidate. La scheda **Formula** di uno spazio propone per prima i casi di **Cosa vuoi fare?**. Le condizioni hanno **+ e anche** e **+ oppure** (`AND`, `OR`). In **Avanzato** le funzioni annidate complete si chiudono in una riga, e **⤢** apre una funzione annidata da sola, con il percorso per tornare indietro.

## 1.4.0-beta.2

### English

- **Website link**: the start screen footer and the Help window (F1) link to <https://stella.lucadj.eu/>, in the interface language.
- Guide: the formula assistant section shows the text box of a blank with its tabs.

### Italiano

- **Link al sito**: il piè di pagina della schermata iniziale e la finestra Aiuto (F1) rimandano a <https://stella.lucadj.eu/it/>, nella lingua dell'interfaccia.
- Guida: la sezione dell'assistente formule mostra il campo del testo di uno spazio con le sue schede.

## 1.4.0-beta.1

### English

- **Formula assistant**: the **fx** button next to the formula of a layer, under **Value on cards** and next to the filter of the generator opens a window that builds the formula box by box. You choose what kind of formula you need (a conditional result, several cases, a pick from a list, a calculation, a text operation) and fill each box with a field, a variable, a cell or component number, a number, a formatted text, a colour, an image, a comparison or another formula. **Recipes** set up common cases in one click: every N cells, alternate, checkerboard, cycle through a list, pick at random, only if not empty, by range. Each box shows its result on the first card, inside a grid you see the first cells, and the formula text stays visible and can still be written by hand.
- The assistant opens with **What do you want to do?**: a set of cards for the common cases (a different value depending on a condition, every N cells, alternate, checkerboard, cycle through a list, pick at random, only if not empty, low/medium/high, calculate, join texts). The chosen case becomes a sentence to complete, already filled in, with the result shown below; **Advanced** shows the nested boxes, **Start over** goes back to the cards. An existing formula with the shape of one of the sentences opens as that sentence. For a text box the picker keeps the text field visible: the Field, Card & cell and Variable tabs insert the value at the cursor, **Format…** formats the whole text (colour, weight…).
- **Grid**: on a grid without cell content, **Text in each cell** and **Shape in each cell** create a layer in the first cell, group it and set it as the content, so its formulas can vary from cell to cell. The assistant on a grid layer offers the same as **Vary cell by cell** instead of the cell recipes, which only work on the cell content.
- The **Help** window (F1), **Formulas** tab, now also lists `MOD` and `PICK`.

### Italiano

- **Assistente formule**: il tasto **fx** accanto alla formula di un livello, sotto **Valore sulle carte** e accanto al filtro del generatore apre una finestra che costruisce la formula casella per casella. Si sceglie che tipo di formula serve (un risultato condizionato, più casi, una scelta da un elenco, un calcolo, un'operazione sul testo) e si riempie ogni casella con un campo, una variabile, il numero della casella o del componente, un numero, un testo formattato, un colore, un'immagine, un confronto o un'altra formula. Le **ricette** impostano con un clic i casi frequenti: ogni N caselle, alterna, scacchiera, scorri un elenco, scegli a caso, solo se non vuoto, per fasce. Ogni casella mostra il suo risultato sulla prima carta, dentro una griglia si vedono le prime caselle, e il testo della formula resta visibile e si può ancora scrivere a mano.
- L'assistente si apre con **Cosa vuoi fare?**: schede per i casi frequenti (un valore diverso secondo una condizione, ogni N caselle, alterna, scacchiera, scorri un elenco, scegli a caso, solo se non vuoto, basso/medio/alto, calcola, unisci testi). Il caso scelto diventa una frase da completare, già riempita, con il risultato sotto; **Avanzato** mostra le caselle annidate, **Ricomincia** torna alle schede. Una formula esistente con la forma di una delle frasi si apre come quella frase. Per una casella di testo il selettore tiene visibile il campo del testo: le schede Campo, Componente e casella e Variabile inseriscono il valore dove c'è il cursore, **Formatta…** formatta tutto il testo (colore, peso…).
- **Griglia**: su una griglia senza contenuto delle caselle, **Testo in ogni casella** e **Forma in ogni casella** creano un livello nella prima casella, lo raggruppano e lo impostano come contenuto, così le sue formule possono variare da casella a casella. L'assistente su un livello griglia propone lo stesso come **Varia casella per casella** al posto delle ricette per le caselle, che funzionano solo sul contenuto.
- La finestra **Aiuto** (F1), scheda **Formule**, elenca anche `MOD` e `PICK`.

## 1.3.1

### English

#### Fixed

- **Template editor after a reload**: when an AI agent finishes (`stella end`) or the project is reloaded from disk, the open template now shows the layers on disk. Before, it kept showing the old layers, and saving could overwrite the agent's changes.

### Italiano

#### Correzioni

- **Editor del template dopo una ricarica**: quando un agente IA finisce (`stella end`) o il progetto si ricarica dal disco, il template aperto mostra i livelli del disco. Prima continuava a mostrare quelli vecchi, e salvando si potevano perdere le modifiche dell'agente.

## 1.3.0

### English

#### New

- **Open the example project** in the start screen: the project of the guide and the videos, in the interface language, copied into Documents/Stella/Example the first time and opened from there.
- **Website**: <https://stella.lucadj.eu/> presents Stella, with the download of the latest stable version for the visitor's system, the video tutorials and the links to the guide and the news. The web version moves to <https://stella.lucadj.eu/app/> (the beta stays in `/beta/`); the old addresses redirect.
- **Video tutorials** (overview and first component, in English and Italian), linked from the website and the guide.
- **Support Stella**: a link to free donations (PayPal) in the start screen, in Help (F1) and on the website. No reminders, no pop-ups.

#### Changed

- The app presents itself as **Stella Game Center** (start screen, window title, website); file and command names stay `Stella` and `stella`.
- **Skill for AI agents**: it explains how to add an export profile (PDF, images, Tabletop Simulator) to a project that has none, and how to take icons from Iconify, recording origin and licence in `assets/sources.json` so that the credits stay complete.

#### Fixed

- **Help (F1)** on Windows and Linux shows the shortcuts with Ctrl instead of ⌘. The user guide writes every shortcut in both forms (⌘S / Ctrl+S).

### Italiano

#### Novità

- **Apri il progetto di esempio** nella schermata iniziale: il progetto della guida e dei video, nella lingua dell'interfaccia, copiato in Documenti/Stella/Esempio la prima volta e aperto da lì.
- **Sito**: <https://stella.lucadj.eu/> presenta Stella, con il download dell'ultima versione stabile per il sistema di chi visita, i video tutorial e i rimandi alla guida e alle novità. La versione web si sposta in <https://stella.lucadj.eu/app/> (la beta resta in `/beta/`); i vecchi indirizzi rimandano a quelli nuovi.
- **Video tutorial** (panoramica e primo componente, in italiano e in inglese), collegati dal sito e dalla guida.
- **Sostieni Stella**: un collegamento per le donazioni libere (PayPal) nella schermata iniziale, nell'Aiuto (F1) e sul sito. Nessun promemoria, nessuna finestra.

#### Modifiche

- L'app si presenta come **Stella Game Center** (schermata iniziale, titolo della finestra, sito); i nomi dei file e del comando restano `Stella` e `stella`.
- **Skill per gli agenti IA**: spiega come aggiungere un profilo di esportazione (PDF, immagini, Tabletop Simulator) a un progetto che non ne ha e come prendere icone da Iconify, annotando origine e licenza in `assets/sources.json` perché i crediti restino completi.

#### Correzioni

- **Aiuto (F1)** su Windows e Linux mostra le scorciatoie con Ctrl al posto di ⌘. La guida scrive ogni scorciatoia in entrambe le forme (⌘S / Ctrl+S).

## 1.3.0-beta.1

### English

#### New

- **Website**: <https://stella.lucadj.eu/> now presents Stella, with the download of the latest stable version for the visitor's system, the tutorial videos and the links to the guide and the news. The web version moves to <https://stella.lucadj.eu/app/> (the beta stays in `/beta/`); the old addresses redirect.

- The app presents itself as **Stella Game Center** (start screen, window title, website); file and command names stay `Stella` and `stella`.
- **Open the example project** in the start screen: the project of the guide and the videos, in the interface language, copied into Documents/Stella/Example the first time and opened from there.
- **Support Stella**: a link to free donations (PayPal) in the start screen, in Help (F1) and on the website. No reminders, no pop-ups.

#### Fixed

- **Help (F1)** on Windows and Linux shows the shortcuts with Ctrl instead of ⌘. The user guide writes every shortcut in both forms (⌘S / Ctrl+S).

### Italiano

#### Novità

- **Sito**: <https://stella.lucadj.eu/> ora presenta Stella, con il download dell'ultima versione stabile per il sistema di chi visita, i video tutorial e i rimandi alla guida e alle novità. La versione web si sposta in <https://stella.lucadj.eu/app/> (la beta resta in `/beta/`); i vecchi indirizzi rimandano a quelli nuovi.

- L'app si presenta come **Stella Game Center** (schermata iniziale, titolo della finestra, sito); i nomi dei file e del comando restano `Stella` e `stella`.
- **Apri il progetto di esempio** nella schermata iniziale: il progetto della guida e dei video, nella lingua dell'interfaccia, copiato in Documenti/Stella/Esempio la prima volta e aperto da lì.
- **Sostieni Stella**: un collegamento per le donazioni libere (PayPal) nella schermata iniziale, nell'Aiuto (F1) e sul sito. Nessun promemoria, nessuna finestra.

#### Correzioni

- **Aiuto (F1)** su Windows e Linux mostra le scorciatoie con Ctrl al posto di ⌘. La guida scrive ogni scorciatoia in entrambe le forme (⌘S / Ctrl+S).

## 1.2.1

### English

A guide-only update: no change to the app or to the project files.

#### Changed

- **User guide** (`docs/guide`, Italian in `docs/guida`) brought up to date with 1.2.0: all screenshots retaken with the Stella interface, a new chapter on the web version, the grid layer with its cell content, the documents chapter split into sections with screenshots (document, insert card, tables, card anatomy, table setup), new project from an existing data file, image library and dark background, constraints table, text fitting and layer effects, duplex printing tip, formula functions with examples, CLI command table and more keyboard shortcuts.
- The scripts that take the guide screenshots are now in the repository, in `scripts/guide`.

### Italiano

Un aggiornamento della sola guida: l'app e i file di progetto non cambiano.

#### Modifiche

- **Guida utente** (`docs/guida`, inglese in `docs/guide`) allineata alla 1.2.0: tutti gli screenshot rifatti con l'interfaccia di Stella, un capitolo nuovo sulla versione web, il livello griglia con il contenuto delle caselle, il capitolo sui documenti diviso in paragrafi con screenshot (documento, inserisci carta, tabelle, anatomia della carta, schema del tavolo), nuovo progetto da un file dati esistente, libreria immagini e sfondo scuro, tabella dei vincoli, adattamento del testo ed effetti dei livelli, consiglio per la stampa fronte-retro, funzioni delle formule con esempi, tabella dei comandi della CLI e altre scorciatoie da tastiera.
- Gli script che scattano gli screenshot della guida sono ora nel repository, in `scripts/guide`.

## 1.2.0

### English

The first official version since 1.1.0, and the first with the name **Stella** (it was Naibi). It gathers the 34 betas; their details are in the 1.2.0-beta sections of CHANGELOG.md.

#### New

- **Documents**: rules, sell sheets and appendices written in Markdown with Stella's markup, with a live page preview, a formatting bar, page settings, properties, tables, boxes and images. They can contain the real cards of the game, a **card anatomy** (front and back, with labelled lines) and a **table setup** editor. Export to PDF, HTML, Word and Markdown, also with `stella export-doc`.
- **Projects in several languages**: translated columns (`name@en`), translated fixed texts and variables, a language menu to see the cards, export in one or all languages, and checks for missing translations.
- **Derived templates**, based on another template and changing only some parts.
- New **Grid** layer for boards, tracks and maps (square, round, hexagonal, triangular or diamond cells, also interlocking), with content repeated in every cell and `{cell.…}` variables.
- **Tabletop Simulator**: tokens, tiles, boards and six-sided dice besides cards, true proportions, copies drawn on the sheet if wanted, and image addresses that load on Windows and upload with the Cloud Manager.
- **Web version**, with nothing to install, at <https://lucadj77.github.io/stella/> (beta at `/beta/`).
- Data: several sets on one sheet, sheets imported from another file, **Check data file…**, a read-only option, Google Sheets, Excel number formats, and saves that change only the changed cells of an .xlsx.
- Set tools: **Statistics…**, **Check text…** (with an orange mark on cards whose text does not fit), **Compare…** with exports of only the changed cards, **Split image…**, **Generate…**, multiple selection in the grid.
- Project **Notes**, **Trash…** to restore deleted items, **Help** (F1) with markup, system variables (`{card.number}`, `{set.name}`, `{date}`…), formula functions with examples and shortcuts.
- Editing on the card (double click), image crop, a new colour picker with the project colours, Iconify and catalog updates for icons and Google Fonts, SVG export.
- Rename sets and templates; style and variable groups with **Where it is used**; new formula functions `MOD` and `PICK`.
- Tools for AI agents: `stella begin`/`end` so the app and an agent do not overwrite each other, and new commands (`stats`, `notes`, `docs`, `check-data`, `pull-sheets`, `export-doc`, `rename-set`, `rename-template`, `version`). The `stella-cli` package works without the app.
- **Update and restart** installs updates by itself (Mac, Windows setup, Linux AppImage), and in ⚙ **Updates** you choose the **Stable** or **Beta** channel. A portable version for Windows.

#### Changed

- **Naibi is now Stella**: new name, new icon, `stella` command and skill. Projects, preferences and backups made with Naibi keep working.
- The buttons are reorganized: a shorter top bar with a **Project** menu, ⋯ menus next to names, set buttons in groups, red buttons for deleting, a menu bar in the desktop app.
- Deleted templates and sets go to the project's `deleted` folder.

#### Fixed

- Many fixes from the betas and from a full code review: exports that stopped on large sheets or on Windows, data files that lost formatting, text overflow marks reported wrongly, and others listed under each beta.

### Italiano

La prima versione ufficiale dopo la 1.1.0, e la prima con il nome **Stella** (prima era Naibi). Raccoglie le 34 beta; i dettagli sono nelle sezioni 1.2.0-beta di CHANGELOG.md.

#### Nuovo

- **Documenti**: regolamenti, sell sheet e appendici scritti in Markdown con il markup di Stella, con l'anteprima della pagina sempre visibile, una barra di formattazione, impostazioni di pagina, proprietà, tabelle, riquadri e immagini. Possono contenere le carte vere del gioco, un'**anatomia della carta** (fronte e retro, con etichette e linee) e un editor della **preparazione del tavolo**. Esportazione in PDF, HTML, Word e Markdown, anche con `stella export-doc`.
- **Progetti in più lingue**: colonne tradotte (`nome@en`), testi fissi e variabili tradotti, un menu per vedere le carte in un'altra lingua, esportazione in una lingua o in tutte e controllo delle traduzioni mancanti.
- **Template derivati**, basati su un altro template e diversi solo in alcune parti.
- Nuovo livello **Griglia** per plance, tracciati e mappe (celle quadrate, tonde, esagonali, triangolari o a rombo, anche a incastro), con un contenuto ripetuto in ogni cella e le variabili `{cell.…}`.
- **Tabletop Simulator**: segnalini, tessere, plance e dadi a sei facce oltre alle carte, proporzioni vere, copie disegnate sul foglio se servono, e indirizzi delle immagini che si caricano su Windows e si caricano nel cloud con il Cloud Manager.
- **Versione web**, senza installare nulla, all'indirizzo <https://lucadj77.github.io/stella/> (la beta in `/beta/`).
- Dati: più set sullo stesso foglio, fogli importati da un altro file, **Controlla file dati…**, l'opzione di sola lettura, Google Sheets, i formati numerici di Excel e salvataggi che cambiano solo le celle modificate di un .xlsx.
- Strumenti dei set: **Statistiche…**, **Controlla testi…** (con un segno arancione sulle carte il cui testo non ci sta), **Confronta…** con l'esportazione delle sole carte cambiate, **Dividi immagine…**, **Genera…**, selezione multipla nella griglia.
- **Note** del progetto, **Cestino…** per recuperare ciò che è stato eliminato, **Aiuto** (F1) con markup, variabili di sistema (`{card.number}`, `{set.name}`, `{date}`…), funzioni delle formule con esempi e scorciatoie.
- Modifica direttamente sulla carta (doppio clic), ritaglio delle immagini, un nuovo selettore dei colori con i colori del progetto, Iconify e aggiornamento dei cataloghi di icone e Google Fonts, esportazione in SVG.
- Rinomina di set e template; gruppi di stili e variabili con **Dove si usa**; nuove funzioni `MOD` e `PICK` nelle formule.
- Strumenti per gli agenti IA: `stella begin`/`end`, così l'app e un agente non si sovrascrivono il lavoro, e nuovi comandi (`stats`, `notes`, `docs`, `check-data`, `pull-sheets`, `export-doc`, `rename-set`, `rename-template`, `version`). Il pacchetto `stella-cli` funziona anche senza l'app.
- **Aggiorna e riavvia** installa gli aggiornamenti da solo (Mac, setup di Windows, AppImage di Linux), e in ⚙ **Aggiornamenti** si sceglie il canale **Stabile** o **Beta**. Una versione portatile per Windows.

#### Cambiato

- **Naibi ora si chiama Stella**: nuovo nome, nuova icona, comando e skill `stella`. Progetti, preferenze e backup fatti con Naibi continuano a funzionare.
- I pulsanti sono riorganizzati: barra in alto più corta con il menu **Progetto**, menu ⋯ accanto ai nomi, pulsanti dei set in gruppi, pulsanti rossi per eliminare, una barra dei menu nell'app desktop.
- Template e set eliminati vanno nella cartella `deleted` del progetto.

#### Corretto

- Molte correzioni dalle beta e da una revisione completa del codice: esportazioni che si fermavano con fogli grandi o su Windows, file dati che perdevano la formattazione, segni di testo che non ci sta segnalati per errore, e le altre elencate in ogni beta.

## 1.2.0-beta.34

### English

- Tabletop Simulator export on Mac and Linux: image addresses are now written as Tabletop Creator writes them, `file:////Users/...` (four slashes) with spaces and accented letters as they are, instead of `file:///Users/...` with `%20`; "Upload all loaded files" in TTS's Cloud Manager no longer gets stuck on them. Export again to update the files.

### Italiano

- Esportazione per Tabletop Simulator su Mac e Linux: gli indirizzi delle immagini ora sono scritti come li scrive Tabletop Creator, `file:////Users/...` (quattro barre) con spazi e lettere accentate come sono, invece di `file:///Users/...` con `%20`; "Upload all loaded files" nel Cloud Manager di TTS non si blocca più. Esporta di nuovo per aggiornare i file.

## 1.2.0-beta.33

### English

- The start screen shows the new Stella icon next to the name (it still had the old green one).

### Italiano

- La schermata iniziale mostra la nuova icona di Stella accanto al nome (c'era ancora quella verde).

## 1.2.0-beta.32

### English

- **Naibi is now called Stella.** The app, the `stella` command (it replaces `naibi`), the AI skill and the web version (now at <https://lucadj77.github.io/stella/>) all take the new name. Nothing to do by hand.
- Projects with `naibi.json` (or `gamecreator.json`) open and keep saving in that file; new projects get `stella.json`.
- Recent projects, preferences and update channel are copied from Naibi at the first start; backups stay in `Documents/Naibi/Backup` if you have them there.
- On the Mac the update installs over Naibi.app and, from the next update, the app is called Stella.app (a Dock shortcut to Naibi.app may need to be added again).
- An AI agent with the old `naibi` skill is told to install the `stella` one.
- New icon: five cards forming a star, on a light pearl rounded square.
- The "What does Naibi mean?" link on the start screen is gone.

### Italiano

- **Naibi ora si chiama Stella.** L'app, il comando `stella` (al posto di `naibi`), la skill per l'IA e la versione web (ora in <https://lucadj77.github.io/stella/>) prendono il nuovo nome. Non c'è niente da fare a mano.
- I progetti con `naibi.json` (o `gamecreator.json`) si aprono e continuano a salvare in quel file; i progetti nuovi hanno `stella.json`.
- Progetti recenti, preferenze e canale degli aggiornamenti si copiano da Naibi al primo avvio; i backup restano in `Documenti/Naibi/Backup` se li hai lì.
- Sul Mac l'aggiornamento si installa al posto di Naibi.app e, dall'aggiornamento successivo, l'app si chiama Stella.app (un collegamento a Naibi.app nel Dock può andare rimesso).
- Un agente IA con la vecchia skill `naibi` viene invitato a installare quella di `stella`.
- Nuova icona: cinque carte che formano una stella, su un quadrato color perla arrotondato.
- Non c'è più il link "Cosa vuol dire Naibi?" nella schermata iniziale.

## 1.2.0-beta.31

### English

- The orange mark next to a card's name and **Check text** no longer report text layers holding only a large icon: the line was taller than the box, but the icon fit entirely.

### Italiano

- Il segno arancione vicino al nome della carta e **Controlla testi** non segnalano più i livelli di testo con solo un'icona grande: la riga era più alta del riquadro, ma l'icona ci stava tutta.

## 1.2.0-beta.30

### English

- **Update channel**: in the ⚙ menu, **Updates** chooses between **Stable** (official versions only) and **Beta** (test versions too). If you already have a beta you stay on Beta, also after the official 1.2.0. Going from Beta back to Stable does not install an older version: Naibi waits for the next official one.
- Automatic updates on Windows and Linux now install exactly the version shown in the notice.
- Web version: the official version is at the main address and the beta at `/beta/`; **Version** in the ⚙ menu switches between them.
- The AI skill installs the `naibi-cli` package from the latest official version, and from the betas only if you already have a beta or ask for it.

### Italiano

- **Canale degli aggiornamenti**: nel menu ⚙, **Aggiornamenti** sceglie tra **Stabile** (solo le versioni ufficiali) e **Beta** (anche quelle di prova). Chi ha già una beta resta su Beta, anche dopo la 1.2.0 ufficiale. Tornando da Beta a Stabile Naibi non installa una versione più vecchia: aspetta la prossima ufficiale.
- L'aggiornamento automatico su Windows e Linux installa ora esattamente la versione indicata nell'avviso.
- Versione web: la versione ufficiale sta all'indirizzo principale e la beta in `/beta/`; **Versione** nel menu ⚙ passa dall'una all'altra.
- La skill per le IA installa il pacchetto `naibi-cli` dall'ultima versione ufficiale, e dalle beta solo se ne hai già una o lo chiedi.

## 1.2.0-beta.29

### English

- Documents: **Box** puts a colored background, and if you want a border, behind any part of a document, from where it starts to where it ends: to make a piece of text stand out, or to set white images without a border apart from the page. It keeps text, lists, tables, cards and images inside; the HTML, PDF and Word exports keep it.
- ⌘Z / Ctrl+Z (and ⇧⌘Z / Ctrl+Y to redo) now work inside the table setup, card anatomy, table and box windows. What these windows write into the document can be undone with ⌘Z / Ctrl+Z in the text.
- Card details: the color picker swatch also appears for outline, border and shadow columns of the sheet (for example `rect.stroke`), even when the cell is empty.
- When an automatic update fails, the banner now says why, and every update attempt is written to `update.log` in Naibi's data folder (on Windows `%APPDATA%\Naibi\update.log`).
- Languages: fixed text layers, fixed value layers and text and value variables have a field for each other language of the project (`texts` / `values` in the files). An empty field uses the main language. Formulas with `=` still compare main-language values, but a result that is a variable, such as `"{attack}"`, is translated.
- Documents in other languages: `language: en` (or `lang: en`) at the top of a document, or **Card language** in **Page**, draws its cards and variables in that language; without it a document uses the main language. `naibi export-doc --lang en` exports in another language without changing the file.
- Missing translations: `naibi check` lists fixed texts, variables and empty `@language` cells still to translate, as warnings that do not change the exit code; `--lang en` checks one language and binds the cards in it. The **Languages** window shows how many texts are left in each language.
- Card anatomy and table setup: leader lines, points and arrows have a thin light halo, so they stay visible over dark parts of the cards.
- Card anatomy and table setup: labels are no longer cut off or drawn larger than set when the page preview is small.

### Italiano

- Documenti: **Riquadro** mette uno sfondo colorato, e se si vuole un bordo, dietro qualunque parte di un documento, da dove comincia a dove finisce: per dare risalto a un pezzo di testo o staccare dal foglio immagini bianche senza bordo. Dentro possono stare testo, elenchi, tabelle, carte e immagini; le esportazioni HTML, PDF e Word lo mantengono.
- ⌘Z / Ctrl+Z (e ⇧⌘Z / Ctrl+Y per rifare) funzionano ora nelle finestre dello schema del tavolo, dell'anatomia della carta, della tabella e del riquadro. Quello che queste finestre scrivono nel documento si annulla con ⌘Z / Ctrl+Z nel testo.
- Dettaglio della carta: il quadratino del selettore del colore compare anche per le colonne del foglio con contorno, bordo e ombra (per esempio `rect.stroke`), anche con la cella vuota.
- Quando l'aggiornamento automatico non riesce, l'avviso ora dice il motivo, e ogni tentativo viene scritto in `update.log` nella cartella dei dati di Naibi (su Windows `%APPDATA%\Naibi\update.log`).
- Lingue: livelli di testo fissi, livelli valore fissi e variabili di testo e valore hanno un campo per ogni altra lingua del progetto (`texts` / `values` nei file). Un campo vuoto usa la lingua principale. Le formule con `=` confrontano sempre i valori della lingua principale, ma un risultato che è una variabile, come `"{attacco}"`, si traduce.
- Documenti in altre lingue: `language: en` (o `lang: en`) in testa a un documento, o **Lingua delle carte** in **Pagina**, disegna carte e variabili del documento in quella lingua; senza, il documento usa la lingua principale. `naibi export-doc --lang en` esporta in un'altra lingua senza cambiare il file.
- Traduzioni mancanti: `naibi check` elenca testi fissi, variabili e celle `@lingua` vuote ancora da tradurre, come avvisi che non cambiano il codice di uscita; `--lang en` controlla una lingua sola e lega le carte in quella lingua. La finestra **Lingue** mostra quanti testi restano in ogni lingua.
- Anatomia della carta e schema del tavolo: linee, punti e frecce hanno un sottile alone chiaro, così restano visibili sopra le parti scure delle carte.
- Anatomia della carta e schema del tavolo: le etichette non sono più tagliate né più grandi del corpo scelto quando l'anteprima della pagina è piccola.

## 1.2.0-beta.28

### English

- Grid **cell content**: a group of the same side can be repeated in every cell of a grid. Draw it in the first cell (**Move to the first cell** puts it there); the other cells get a moved copy. Inside the group `{cell.index}`, `{cell.row}`, `{cell.column}`, `{cell.count}` and `{cell.random}` (fixed for each card) change from cell to cell, for score tracks, numbered boards or icons in sequence.
- New formula functions `MOD` (remainder) and `PICK` (the n-th item of a list, starting again after the last).
- Document tables: cells can hold images and cards next to formatted text, and the table window has the formatting bar, **Image** and **Insert card** for the cell being edited. Under **Look**: table and column widths, which lines to draw (all, between rows, outline, none), line color and thickness, heading and row backgrounds and alternate rows. The look is kept in the HTML, PDF and Word exports.
- The style menu of the small formatting bar (card anatomy, table setup) has **Format…**, which opens the formatting window on the selected text or, with nothing selected, on the whole text.
- Table setup: cards, decks and images rotate freely, with a round handle above them (Shift for 15° steps) or by typing the degrees; **+90°** still turns by a quarter.
- Card anatomy can show **front and back** side by side, with the front labels on the left and the back labels on the right.
- AI agents with the web version only: **AI tools…** is now in the web version too. The skill finds the naibi command by itself (the desktop app if installed), and if there is none it offers to install the `naibi-cli` package, published with every release (`npm install -g`, needs Node.js). It keeps the package and itself up to date with the installed version; the desktop app keeps updating itself. New `naibi version` command.
- In the web version, **Open file** is no longer shown for exported files the browser cannot display (Word, archives): it downloaded a second copy of a file already saved in the project folder.

### Italiano

- **Contenuto delle caselle** della griglia: un gruppo dello stesso lato si può ripetere in ogni casella di una griglia. Si disegna nella prima casella (**Porta nella prima casella** ce lo sposta); le altre ne ricevono una copia spostata. Dentro il gruppo `{cell.index}`, `{cell.row}`, `{cell.column}`, `{cell.count}` e `{cell.random}` (fisso per ogni carta) cambiano da casella a casella, per tracciati del punteggio, plance numerate o icone in sequenza.
- Nuove funzioni delle formule `MOD` (resto della divisione) e `PICK` (l'elemento n-esimo di una lista, che ricomincia dopo l'ultimo).
- Tabelle dei documenti: nelle celle si possono mettere immagini e carte accanto al testo formattato, e la finestra della tabella ha la barra di formattazione, **Immagine** e **Inserisci carta** per la cella che si sta scrivendo. In **Aspetto**: larghezza della tabella e delle colonne, quali linee disegnare (tutte, tra le righe, il contorno, nessuna), colore e spessore delle linee, sfondo dell'intestazione e delle righe e righe alternate. L'aspetto resta nelle esportazioni HTML, PDF e Word.
- Il menu Stile della barra di formattazione piccola (anatomia della carta, schema del tavolo) ha **Formatta…**, che apre la scheda di formattazione sul testo selezionato o, senza selezione, su tutto il testo.
- Schema del tavolo: carte, mazzi e immagini ruotano liberamente, con una maniglia tonda sopra (Maiuscolo per scatti di 15°) o scrivendo i gradi; **+90°** gira ancora di un quarto.
- L'anatomia della carta può mostrare **fronte e retro** affiancati, con le etichette del fronte a sinistra e quelle del retro a destra.
- Agenti IA con la sola versione web: **Strumenti IA…** c'è ora anche nella versione web. La skill trova da sola il comando naibi (l'app desktop, se c'è) e, se non c'è, propone di installare il pacchetto `naibi-cli`, pubblicato con ogni release (`npm install -g`, serve Node.js). Tiene aggiornati il pacchetto e sé stessa alla versione installata; l'app desktop continua ad aggiornarsi da sola. Nuovo comando `naibi version`.
- Nella versione web **Apri il file** non compare più per i file esportati che il browser non sa mostrare (Word, archivi): scaricava una seconda copia di un file già salvato nella cartella del progetto.

## 1.2.0-beta.27

### English

- Every color field has the button that opens the color picker: in the card details, the stroke, border and shadow properties now have it too (it changes the color and keeps width and the rest), and so does editing a shape's color directly on the card.

### Italiano

- Ogni campo colore ha il tasto che apre il selettore: nel dettaglio della carta ora ce l'hanno anche contorno, bordo e ombra (cambia il colore e lascia spessore e il resto), e anche la modifica del colore di una forma direttamente sulla carta.

## 1.2.0-beta.26

### English

- New **Grid** layer in the template editor, for boards, tracks and maps: square, round, hexagonal, triangular or diamond cells in rows and columns, with gap, cell fill and outline and corner radius. **Interlocking** makes a honeycomb of hexagons (point or side up), alternating triangles, diamonds and circles fitting between each other, or brick-like squares. The grid has its own background, behind and between the cells, and a border. At 100% zoom the grid fills the frame without stretching the cells; position in the frame and clipping are under Advanced.
- The color picker shows the project's colors: the color variables (a dot marks them, and hovering shows the variable name) and then the color codes used in templates, styles, variables and sheets, most used first.
- Images in documents: **Image** in the formatting bar opens a window to choose the file, the width in mm, the alignment (left, center, right) and the caption; with the cursor on an image it edits it. In the text: `![Map](icons/map.png?width=40&align=right)`. Cards accept `align` too.
- In the web version, **Open file** after an export opens the exported document directly: PDF, HTML and Markdown in a new tab, other files are downloaded.
- Card anatomy and table setup have a small formatting bar for labels and texts: bold, italic, underline, strikethrough and the project styles, on the selected text.
- Buttons that delete or remove something are red.
- In the editor a selected layer can be dragged even where another layer covers it (for example after choosing it with Alt+click or in the layer list); a click without dragging still selects the layer on top.
- Fixed: in the web version, editing a paragraph could change the text a few characters after the cursor, because the colored overlay of the text wrapped lines in different places than the text box.

### Italiano

- Nuovo livello **Griglia** nell'editor dei template, per plance, tracciati e mappe: caselle quadrate, tonde, esagonali, triangolari o a rombo, in righe e colonne, con spaziatura, riempimento e contorno delle caselle e raggio degli angoli. **A incastro** dispone gli esagoni ad alveare (con la punta o il lato in alto), alterna i triangoli, incastra rombi e cerchi tra loro e mette i quadrati a mattoncino. La griglia ha un suo sfondo, dietro e tra le caselle, e un bordo. A zoom 100% riempie il riquadro senza deformare le caselle; posizione nel riquadro e taglio sono in Avanzate.
- La scelta del colore mostra i colori del progetto: le variabili colore (segnate da un punto, e passandoci sopra si vede il nome della variabile) e poi i codici usati in template, stili, variabili e fogli, dal più usato.
- Immagini nei documenti: **Immagine** nella barra di formattazione apre una finestra per scegliere il file, la larghezza in mm, l'allineamento (a sinistra, al centro, a destra) e la didascalia; con il cursore su un'immagine la modifica. Nel testo: `![Mappa](icone/mappa.png?width=40&align=right)`. Anche le carte accettano `align`.
- Nella versione web, **Apri il file** dopo un'esportazione apre direttamente il documento esportato: PDF, HTML e Markdown in una nuova scheda, gli altri file si scaricano.
- Anatomia carta e schema del tavolo hanno una piccola barra di formattazione per etichette e testi: grassetto, corsivo, sottolineato, barrato e gli stili del progetto, sul testo selezionato.
- I tasti che eliminano o tolgono qualcosa sono rossi.
- Nell'editor un livello selezionato si trascina anche dove un altro livello lo copre (per esempio dopo averlo scelto con Alt+clic o nell'elenco dei livelli); un clic senza trascinare seleziona sempre il livello in cima.
- Corretto: nella versione web, modificando un paragrafo il testo poteva cambiare qualche carattere dopo il cursore, perché la copia colorata del testo andava a capo in punti diversi dalla casella di testo.

## 1.2.0-beta.25

### English

- Projects in several languages: **Languages…** in the **Project** menu sets the languages of the project (the first is the main one), the names of the project and of the sets in the other languages, and adds the columns to translate to the sheets. The translation of a column goes in a column such as `name@en`; an empty translated cell uses the main language.
- A menu next to the project name shows the cards in another language: grid, preview, editor and documents. Double-clicking the card edits the translated text.
- Only what is read is translated: image names, colours and formulas starting with `=` keep the values of the main language, so formulas work unchanged in every language. `{project.name}` and `{set.name}` use the translated names.
- **Export…** has a **Language** choice, also **All languages**: other languages go to a subfolder named after their code (`export/en`), with the same file names. On the command line: `naibi render --lang en`, `naibi export --profile NAME --lang en|all`.
- Documents have a formatting bar above the text: heading level, bold, italic, underline, strikethrough, bulleted and numbered lists, quote, a **Style** menu with the project styles and the advanced formatting, and the buttons to insert an image, a table, a card, a card anatomy or a table setup. The bar writes ordinary markup, and Undo works on it.
- Document properties, as in Obsidian: the YAML front matter at the top of a document (title, tags, author…) is kept and shown in a **Properties** panel where you edit, add and remove entries. They are not printed unless you tick **Show in the document**, which adds them as a table at the top of the page and of the exports.
- Documents can be duplicated, from the ⋯ menu or with a right click in the sidebar, where they can also be deleted.
- **Card anatomy** fits the screen: two columns, the cards to choose on the left, a live preview of the anatomy and the layers on the right.
- After an export, buttons open the exported files directly (for up to 6 files), besides the folder.
- New projects have all their folders from the start, `docs` included, and opening an older project adds the missing ones.

### Italiano

- Progetti in più lingue: **Lingue…** nel menu **Progetto** sceglie le lingue del progetto (la prima è la principale), i nomi del progetto e dei set nelle altre lingue, e aggiunge ai fogli le colonne da tradurre. La traduzione di una colonna va in una colonna come `nome@en`; una cella tradotta vuota usa la lingua principale.
- Un menu accanto al nome del progetto mostra le carte in un'altra lingua: griglia, anteprima, editor e documenti. Il doppio clic sulla carta modifica il testo tradotto.
- Si traduce solo ciò che si legge: nomi delle immagini, colori e formule che cominciano con `=` tengono i valori della lingua principale, così le formule funzionano in ogni lingua senza cambiarle. `{project.name}` e `{set.name}` usano i nomi tradotti.
- **Esporta…** ha la scelta **Lingua**, anche **Tutte le lingue**: le altre lingue vanno in una sottocartella con il loro codice (`export/en`), con gli stessi nomi di file. Da riga di comando: `naibi render --lang en`, `naibi export --profile NOME --lang en|all`.
- I documenti hanno una barra di formattazione sopra il testo: livello del titolo, grassetto, corsivo, sottolineato, barrato, elenchi puntati e numerati, citazione, un menu **Stile** con gli stili del progetto e la formattazione avanzata, e i tasti per inserire un'immagine, una tabella, una carta, un'anatomia o uno schema del tavolo. La barra scrive il markup normale, e Annulla funziona anche su questo.
- Proprietà del documento, come in Obsidian: il frontmatter YAML in testa al documento (titolo, tag, autore…) si conserva e si vede nel pannello **Proprietà**, dove si modificano, aggiungono e tolgono le voci. Non si stampano, a meno di spuntare **Mostra nel documento**, che le aggiunge come tabella in testa alla pagina e alle esportazioni.
- I documenti si possono duplicare, dal menu ⋯ o con il clic destro nella barra laterale, dove si possono anche eliminare.
- **Anatomia carta** sta nello schermo: due colonne, a sinistra le carte da scegliere, a destra l'anteprima dal vivo dell'anatomia e i livelli.
- Dopo un'esportazione, dei tasti aprono direttamente i file esportati (fino a 6), oltre alla cartella.
- I progetti nuovi hanno da subito tutte le loro cartelle, `docs` compresa, e aprire un progetto creato prima aggiunge quelle che mancano.

## 1.2.0-beta.24

### English

- Documents export to Word: **Export document…** has a new **Word** choice that saves a `.docx` file to edit in Word or LibreOffice. Headings, lists, tables and quotes become Word styles; page size, margins, fonts, line spacing and colors come from the document's page settings; cards, card anatomies, table setups and images are pictures at 300 dpi; bold, italic, colors and icons in the text are kept.
- New command `naibi export-doc <project> [<name>] [--format pdf|html|docx|md] [--out folder]`: it exports the documents, all or one, without opening the app, the same way as **Export document…**. An AI agent can now write a rulebook and check the PDF by itself.

### Italiano

- I documenti si esportano in Word: **Esporta documento…** ha la nuova scelta **Word**, che salva un file `.docx` da modificare in Word o LibreOffice. Titoli, elenchi, tabelle e citazioni diventano stili di Word; formato pagina, margini, caratteri, interlinea e colori vengono dalle impostazioni della pagina del documento; carte, anatomie, schemi del tavolo e immagini sono figure a 300 dpi; grassetto, corsivo, colori e icone nel testo restano.
- Nuovo comando `naibi export-doc <progetto> [<nome>] [--format pdf|html|docx|md] [--out cartella]`: esporta i documenti, tutti o uno, senza aprire l'app, come **Esporta documento…**. Un agente IA ora può scrivere un regolamento e controllarne il PDF da solo.

## 1.2.0-beta.23

### English

- Documents can show how to set up the table: **Table setup** opens an editor where you add zones, cards, decks, texts, arrows and images and drag them into place. Cards and decks are the real cards of the project, drawn as they are now; a deck is a small stack, and cards can be turned by 90°. Labels and texts can use markup and variables.
- In the text the drawing is a ` ```setup ` block, one element per line in millimetres, which you can also write by hand or have an AI agent write (see the guide and `docs/formato.md`). With the cursor inside it, the same button opens it again. `naibi check` reports lines that are not understood and cards that are not found.
- The drawing shrinks to fit the page and is exported like the rest of the document: in the PDF and HTML as a drawing, in Markdown as a PNG.
- Fixed: in exports, the text of a card drawn rotated inside another drawing came out one letter per line.

### Italiano

- I documenti possono mostrare come preparare il tavolo: **Schema tavolo** apre un editor in cui si aggiungono zone, carte, mazzi, testi, frecce e immagini e si trascinano al loro posto. Carte e mazzi sono le carte vere del progetto, disegnate come sono ora; un mazzo è una piccola pila, e le carte si possono girare di 90°. Etichette e testi accettano il markup e le variabili.
- Nel testo lo schema è un blocco ` ```setup `, un elemento per riga in millimetri, che si può anche scrivere a mano o far scrivere a un agente IA (vedi la guida e `docs/formato.md`). Con il cursore dentro, lo stesso tasto lo riapre. `naibi check` segnala le righe che non si capiscono e le carte che non si trovano.
- Lo schema si riduce per stare nella pagina e si esporta con il resto del documento: nel PDF e nell'HTML come disegno, nel Markdown come PNG.
- Corretto: nelle esportazioni, il testo di una carta disegnata ruotata dentro un altro disegno usciva con una lettera per riga.

## 1.2.0-beta.22

### English

- The buttons are reorganized so that the top bar fits in the window again (before, at 1440 pixels the language choice was cut off). The top bar now has undo and redo, **Save**, **Export…**, a **Project** menu with the commands used less often (**Backup…**, **Trash…**, **Google Sheets…**, **Reload from disk**, **Close project**), **Help** and ⚙.
- ⚙, on every screen including the start screen, holds the interface size, theme, language and **AI tools…**.
- Rename, duplicate, delete and, for templates, derive are in a ⋯ menu next to the name of the open set or template. The same menu opens from the ⋯ of an item in the sidebar and with a right click on it.
- The buttons of a set are in groups: cards (**+ Card**, **Duplicate**, **Generate…**, **Split image…**), columns (**+ Column**, **Columns**), a **Checks** menu (**Statistics…**, **Compare…**, **Check texts…**) and **Delete** last, away from **+ Card**. Filter and sort have their own row.
- In a document, **Rename** and **Delete** are in the ⋯ next to the title; the export button is now **Export document…**, to tell it from the export of the cards.
- The desktop app has its own menu (File, Edit, View, Help) with the same commands and their shortcuts; on Windows and Linux it appears with the Alt key. ⌘+, ⌘− and ⌘0 change the interface size.

### Italiano

- I pulsanti sono riordinati perché la barra in alto stia di nuovo nella finestra (prima, a 1440 pixel la scelta della lingua era tagliata). La barra in alto ora ha annulla e ripristina, **Salva**, **Esporta…**, un menu **Progetto** con i comandi usati di rado (**Backup…**, **Cestino…**, **Google Sheets…**, **Ricarica dal disco**, **Chiudi progetto**), **Aiuto** e ⚙.
- ⚙, in ogni schermata compresa quella di ingresso, contiene dimensione dell'interfaccia, tema, lingua e **Strumenti IA…**.
- Rinomina, duplica, elimina e, per i template, deriva stanno in un menu ⋯ accanto al nome del set o del template aperto. Lo stesso menu si apre dal ⋯ di una voce della barra laterale e con il tasto destro sulla voce.
- I pulsanti di un set sono in gruppi: carte (**+ Carta**, **Duplica**, **Genera…**, **Dividi immagine…**), colonne (**+ Colonna**, **Colonne**), un menu **Controlli** (**Statistiche…**, **Confronta…**, **Controlla testi…**) ed **Elimina** per ultimo, lontano da **+ Carta**. Filtro e ordinamento hanno una riga propria.
- In un documento **Rinomina** ed **Elimina** stanno nel ⋯ accanto al titolo; il pulsante di esportazione ora è **Esporta documento…**, per distinguerlo dall'esportazione delle carte.
- L'app per computer ha un suo menu (File, Modifica, Vista, Aiuto) con gli stessi comandi e le loro scorciatoie; su Windows e Linux compare con il tasto Alt. ⌘+, ⌘− e ⌘0 cambiano la dimensione dell'interfaccia.

## 1.2.0-beta.21

### English

- New **Documents** section in the sidebar, for the rules, a sell sheet, an appendix: Markdown text on the left, the page preview always visible on the right, saved as you type in `docs/<name>.md`. The text uses Naibi's markup, so `{heart}` draws the icon and `[text]{.keyword}` a style, as on the cards. **Insert card** chooses a card of the game and writes `![Wizard](card:Characters/name=Wizard)`: the document draws the card from the project, so it changes when the card changes. Problems (cards or images not found) are listed under the text and by `naibi check`; `naibi docs` shows the documents to an AI agent. **Card anatomy** draws a card with labels joined by lines to its parts (layers of the template), chosen in a window or written as an ` ```anatomy ` block; it is exported like the cards. **Table** fills in a table in a grid (also pasting from a spreadsheet) and edits the table where the cursor is. **Page** sets the page size, margins, text and heading fonts, text size, line spacing, space after paragraphs, alignment and colors; the preview shows the page at its real width. The settings are written at the top of the file, between two `---` lines, so an AI agent can change them too. **Export** saves the document in `export/docs/` as PDF (desktop only), as a single HTML file with cards, images and fonts inside, or as plain Markdown with the cards as PNG files.

### Italiano

- Nuova sezione **Documenti** nella barra laterale, per il regolamento, una sell sheet, un'appendice: a sinistra il testo in Markdown, a destra l'anteprima della pagina sempre visibile, con salvataggio mentre si scrive in `docs/<nome>.md`. Il testo usa il markup di Naibi, quindi `{cuore}` disegna l'icona e `[testo]{.keyword}` uno stile, come sulle carte. **Inserisci carta** sceglie una carta del gioco e scrive `![Mago](card:Personaggi/nome=Mago)`: il documento disegna la carta dal progetto, quindi cambia quando cambia la carta. I problemi (carte o immagini che non si trovano) compaiono sotto il testo e in `naibi check`; `naibi docs` mostra i documenti a un agente IA. **Anatomia carta** disegna una carta con le etichette collegate da una linea alle sue parti (i livelli del template), scelte in una finestra o scritte come blocco ` ```anatomy `; si esporta come le carte. **Tabella** compila una tabella in una griglia (anche incollando da un foglio di calcolo) e modifica quella dove si trova il cursore. **Pagina** imposta formato, margini, carattere del testo e dei titoli, dimensione del testo, interlinea, spazio dopo i paragrafi, allineamento e colori; l'anteprima mostra la pagina alla sua larghezza vera. Le impostazioni sono scritte in testa al file, tra due righe `---`, così le può cambiare anche un agente IA. **Esporta** salva il documento in `export/docs/` in PDF (solo nell'app per computer), in un unico file HTML con carte, immagini e font dentro, oppure in Markdown semplice con le carte come file PNG.

## 1.2.0-beta.20

### English

- **Check data file…**, at the bottom of the sidebar, shows how Naibi reads each sheet of the data file: the sets that use it, the columns their templates read and the sheet lacks, and problems: a title above the headings, repeated headings, columns without a heading, merged cells, Excel errors, formulas without a saved result, empty rows between the data, and charts that a save would remove. It does not change the file. The `naibi check-data` command does the same.
- From the same window, **Import a sheet from another file…** puts the rows of a sheet of another .xlsx, .ods or .csv file in place of those of a set. It first shows the new, removed and changed rows, matched by a column with all different values such as the name, and can keep the columns the file does not have; then it makes a backup of the project. The change can be undone with ⌘Z. Not in the web version yet.
- Numbers in .xlsx files are read with the cell's number format, as Excel shows them: 0.5 formatted as a percentage arrives as `50%`, 1234.5 formatted as currency as `1 234.50 €` (always with a decimal point, and a space for thousands). Formulas in templates read these values as numbers (`{chance}*2`, `=IF({cost}>1000; …)`); typing `60%` or `3.50 €` in Naibi writes the number back to the cell, keeping its format, in .ods files too.
- Saving the data of a set in an .xlsx file now changes only the changed cells and leaves the rest of the file as it was, so charts, pivot tables and anything else Naibi does not know stay, in every sheet. Naibi still rewrites the whole file, and asks first if it would lose something, when a set is added, renamed or deleted. After a save Excel recalculates the formulas when it opens the file.

### Italiano

- **Controlla file dati…**, in fondo alla barra laterale, mostra come Naibi legge ogni foglio del file dei dati: i set che lo usano, le colonne che i loro template leggono e il foglio non ha, e le anomalie: un titolo sopra le intestazioni, intestazioni ripetute, colonne senza intestazione, celle unite, errori di Excel, formule senza risultato salvato, righe vuote tra i dati e i grafici che un salvataggio toglierebbe. Non modifica il file. Il comando `naibi check-data` fa lo stesso.
- Dalla stessa finestra, **Importa un foglio da un altro file…** mette le righe di un foglio di un altro file .xlsx, .ods o .csv al posto di quelle di un set. Prima mostra le righe nuove, tolte e cambiate, riconosciute da una colonna con valori tutti diversi come il nome, e può tenere le colonne che il file non ha; poi fa un backup del progetto. La modifica si annulla con ⌘Z. Non ancora nella versione web.
- I numeri dei file .xlsx si leggono con il formato della cella, come li mostra Excel: 0,5 in percentuale arriva come `50%`, 1234,5 in valuta come `1 234.50 €` (sempre con il punto per i decimali e lo spazio per le migliaia). Le formule dei template leggono questi valori come numeri (`{probabilità}*2`, `=IF({costo}>1000; …)`); scrivendo `60%` o `3,50 €` in Naibi nella cella torna il numero, con il suo formato, anche nei file .ods.
- Salvando i dati di un set in un file .xlsx Naibi ora cambia solo le celle modificate e lascia il resto del file com'era: grafici, tabelle pivot e tutto ciò che Naibi non conosce restano, in tutti i fogli. Il file viene ancora riscritto tutto, con una domanda prima se si perderebbe qualcosa, quando si aggiunge, rinomina o elimina un set. Dopo un salvataggio Excel ricalcola le formule quando apre il file.

## 1.2.0-beta.19

### English

- Several sets can use the same sheet, each with its own template: for example "Red troops" and "Yellow troops" drawn from one "Troops" sheet. In **New set**, under **Sheet**, the sheets already in use are listed as "Troops (data of Red troops)". A change to the data in one set applies to all the sets on the sheet; renaming one of them does not rename the sheet, and deleting one leaves the sheet in the file while another set uses it. The `naibi rename-set` command behaves the same way.
- When the data file is changed outside Naibi (Excel, LibreOffice, the `naibi` command), Naibi reads it again by itself. If Naibi has unsaved changes to the data, a notice offers **Reload** or **Ignore** instead.
- The data file can be set to **read-only**, with the checkbox at the bottom of the sidebar: Naibi then never writes to it. Changes to the data are refused, renaming a set keeps the sheet name, deleting a set leaves its sheet in the file, and `naibi set-rows` and `naibi pull-sheets` refuse too. This suits a data file that you edit in Excel, with formulas and charts that a save from Naibi would lose.

### Italiano

- Più set possono usare lo stesso foglio, ognuno col suo template: per esempio "Truppe rosse" e "Truppe gialle" dallo stesso foglio "Truppe". In **Nuovo set**, alla voce **Foglio**, i fogli già usati compaiono come "Truppe (dati di Truppe rosse)". Una modifica ai dati in un set vale per tutti i set del foglio; rinominarne uno non rinomina il foglio, ed eliminarne uno lascia il foglio nel file finché lo usa un altro set. Il comando `naibi rename-set` si comporta allo stesso modo.
- Quando il file dei dati viene modificato fuori da Naibi (Excel, LibreOffice, il comando `naibi`), Naibi lo rilegge da solo. Se in Naibi ci sono modifiche ai dati non salvate, compare invece un avviso con **Ricarica** e **Ignora**.
- Il file dei dati si può mettere **in sola lettura**, con la casella in fondo alla barra laterale: Naibi non ci scrive mai. Le modifiche ai dati vengono rifiutate, rinominare un set non rinomina il foglio, eliminare un set lascia il foglio nel file, e anche `naibi set-rows` e `naibi pull-sheets` rifiutano. È pensato per un file dei dati che modifichi in Excel, con formule e grafici che un salvataggio di Naibi perderebbe.

## 1.2.0-beta.18

### English

- Saving a set whose sheet has empty rows between the cards no longer moves the cards up: each card goes back to its row, the empty rows stay where they are, and the columns Naibi does not use (notes, formulas) stay next to the right card. The same holds for .ods files. If the headings are not in row 1 (for example row 1 is empty), Naibi now also writes them back to the right row.
- Help (F1), Formulas tab: every function has an example with its result.
- **New project** can start from a data file you already have (.xlsx, .ods, .csv): Naibi works on a copy in the project's `data` folder and its sheets become sets with **New set**. The guide has a new page on using an existing Excel file.
- If the Excel data file contains charts, pivot tables, slicers or links to other files, Naibi warns before saving set data, because saving removes them from the whole file.
- Renaming a set whose sheet is already in the data file asks whether to rename the sheet too: formulas in other sheets that refer to it would break.
- Cells with an Excel error now read as the error (`#DIV/0!`, `#N/A`) instead of `[object Object]`, and FALSE reads as `false` instead of an empty cell.
- A note that is already written opens in Preview; a new one opens ready for writing.
- The colour picker has a **None** button: it writes `none` (no colour) without typing it.

### Italiano

- Salvando un set il cui foglio ha righe vuote tra le carte, le carte non salgono più: ognuna torna nella sua riga, le righe vuote restano dove sono e le colonne che Naibi non usa (note, formule) restano accanto alla carta giusta. Vale anche per i file .ods. Se le intestazioni non sono nella riga 1 (per esempio la riga 1 è vuota), Naibi ora le riscrive anche nella riga giusta.
- Aiuto (F1), scheda Formule: ogni funzione ha un esempio con il suo risultato.
- **Nuovo progetto** può partire da un file di dati che hai già (.xlsx, .ods, .csv): Naibi lavora su una copia nella cartella `data` del progetto e i suoi fogli diventano set con **Nuovo set**. La guida ha una pagina nuova su come usare un file Excel che hai già.
- Se il file dei dati Excel contiene grafici, tabelle pivot, filtri dati o collegamenti ad altri file, Naibi avvisa prima di salvare i dati dei set, perché il salvataggio li toglie da tutto il file.
- Rinominando un set il cui foglio è già nel file dei dati, Naibi chiede se rinominare anche il foglio: le formule di altri fogli che lo citano si romperebbero.
- Le celle con un errore di Excel ora si leggono come l'errore (`#DIV/0!`, `#N/D`) invece di `[object Object]`, e FALSO si legge `false` invece di una cella vuota.
- Una nota già scritta si apre in Anteprima; una nuova si apre pronta per scrivere.
- Il selettore del colore ha il pulsante **Nessuno**: scrive `none` (nessun colore) senza doverlo digitare.

## 1.2.0-beta.17

### English

- **Statistics…** in the set header: how many cards have each value of a column (formula layers too), with sum, average, minimum and maximum of numbers, counting the copies in `amount`. With a filter, only the filtered cards count. The new `naibi stats` command gives the same numbers to an AI.
- **Check text…** in the set header lists the cards (front and back) whose text does not fit in its box, even shrunk to the minimum size; in the grid those cards have an orange mark.
- **Trash…** in the toolbar: deleted templates, sets and notes, with **Restore** to put them back in the project (a set gets the template you choose).
- **Compare…** marks the cards that are new or changed since the last export or a backup (blue dot), and the export can include only those: reprint just what changed.
- **Split image…** in the set header spreads one big image across the cards (columns × rows, by rows or by columns, with or without the outer bleed in the image): the cards make up the image again when placed in a grid.
- Tabletop Simulator: two new objects per set. **Boards**: like tiles but not stackable, each one on the table next to the others. **Dice (6 faces)**: every six cards of the set make a die (card 1 on face 1 and so on, opposite faces adding up to 7), with the value shown when you roll it.
- **Google Sheets…** in the top bar: set data from a Google sheet shared by link, one tab per set (usually with the same name). The link stays in the project to refresh the data with one click; also from the command line with `naibi pull-sheets`.
- Automatic update: **Update and restart** in the new version notice downloads it, installs it and reopens Naibi (Windows setup, Linux AppImage, Mac). It works from the version after this one; the Windows portable version and the .deb are still downloaded by hand.

### Italiano

- **Statistiche…** nell'intestazione del set: quante carte hanno ogni valore di una colonna (anche dei livelli con formula), con somma, media, minimo e massimo dei numeri, contando le copie di `amount`. Con un filtro contano solo le carte filtrate. Il nuovo comando `naibi stats` dà gli stessi numeri a un'IA.
- **Controlla testi…** nell'intestazione del set elenca le carte (fronte e retro) con un testo che non sta nel riquadro, anche ridotto alla dimensione minima; nella griglia quelle carte hanno un segno arancione.
- **Cestino…** nella barra in alto: template, set e note eliminati, con **Ripristina** per rimetterli nel progetto (un set prende il template scelto).
- **Confronta…** segna le carte nuove o cambiate dall'ultima esportazione o da un backup (punto blu), e l'esportazione può includere solo quelle: si ristampa solo ciò che è cambiato.
- **Dividi immagine…** nell'intestazione del set distribuisce un'immagine grande tra le carte (colonne × righe, per righe o per colonne, con o senza l'abbondanza esterna nell'immagine): messe in griglia, le carte ricompongono l'immagine.
- Tabletop Simulator: due nuovi oggetti per set. **Plance**: come le tessere ma non impilabili, ognuna sul tavolo accanto alle altre. **Dadi (6 facce)**: ogni sei carte del set fanno un dado (la carta 1 sulla faccia 1 e così via, facce opposte che fanno 7), con il valore mostrato quando lo tiri.
- **Google Sheets…** nella barra in alto: i dati dei set da un foglio Google condiviso con il link, una scheda per set (di solito con lo stesso nome). Il link resta nel progetto per aggiornare i dati con un clic; anche da riga di comando con `naibi pull-sheets`.
- Aggiornamento automatico: **Aggiorna e riavvia** nell'avviso di una versione nuova la scarica, la installa e riapre Naibi (setup di Windows, AppImage di Linux, Mac). Vale dalla versione successiva a questa; la versione portatile di Windows e il .deb restano da scaricare a mano.

## 1.2.0-beta.16

### English

- New box attribute `text-raise=`: moves only the text inside a box (`bg=`, `fill=`, `border=`) up by the given pt, or down with a negative value, without moving the box. It also works in a style, for example `.heart = bg=heart color=white text-raise=1`, and appears in the Format dialog under the box settings.

### Italiano

- Nuovo attributo dei riquadri `text-raise=`: sposta in su dei pt indicati, o in giù con un valore negativo, solo il testo dentro un riquadro (`bg=`, `fill=`, `border=`) senza spostare il riquadro. Vale anche in uno stile, per esempio `.cuore = bg=cuore color=white text-raise=1`, e compare nella finestra Formato tra le impostazioni del riquadro.

## 1.2.0-beta.15

### English

- Project notes: a new **Notes** section at the bottom of the sidebar. The + creates a note, a click opens it in a panel beside any screen (sets, templates). Notes are written in Markdown, with a **Preview**, are renamed from their title and save themselves as you type, as `notes/<name>.md` files in the project. Deleted notes go to the `deleted` folder.
- An AI working on the project reads the notes with the new `naibi notes` command (also listed by `naibi info`); the skill asks it to read them before working.

### Italiano

- Note del progetto: una nuova sezione **Note** in fondo alla barra laterale. Il + crea una nota, un clic la apre in un pannello accanto a qualsiasi schermata (set, template). Le note si scrivono in Markdown, con un'**Anteprima**, si rinominano dal titolo e si salvano da sole mentre si scrive, come file `notes/<nome>.md` del progetto. Le note eliminate vanno nella cartella `deleted`.
- Un'IA che lavora sul progetto legge le note con il nuovo comando `naibi notes` (le elenca anche `naibi info`); la skill le chiede di leggerle prima di lavorare.

## 1.2.0-beta.14

### English

- Set view: **Reset** in the **Columns** menu goes back to the basic view. Only the columns read by layers linked to a column stay visible, with their properties in the field details, which close. Sheet columns no layer reads, for example left over from an imported TTC project, are hidden; nothing is deleted.

### Italiano

- Vista del set: **Ripristina** nel menu **Colonne** torna alla vista di base. Restano visibili solo le colonne lette dai livelli collegati a una colonna, con le loro proprietà nei dettagli dei campi, che si chiudono. Le colonne del foglio che nessun livello legge, per esempio rimaste da un progetto TTC importato, si nascondono; non si cancella niente.

## 1.2.0-beta.13

### English

- Editor, like Affinity: holding Shift while moving a layer keeps it horizontal, vertical or at 45°. While resizing, Shift switches the proportion lock (before, it could only turn it on) and ⌘ (Ctrl on Windows) resizes from the center.
- The hexagon is now regular (all sides and angles equal): as card shape, where it is the largest that fits in the card (**Fit the card to the hexagon** adjusts the short side so it fills the card), and as text background (`bg=hexagon`). Before, it was stretched to the card size. Polygon and star layers get a **Make regular** button.
- Text: underscores keep a piece of text on one line, so a number and its icon never get separated: `_4{coin}_`. The same as the new `nowrap` attribute: `[4{coin}]{nowrap}`.
- Styles and variables can be split into groups (**Group** field in their window, or by dragging an item onto a group heading or next to an item of another group). In the sidebar each group has a heading that closes with a click; with more than 12 items a field filters them by name.
- Sidebar: the Sets, Templates, Styles and Variables headings stand out as colored bands, with larger icons and buttons.
- The style and variable windows show **Where it is used**: templates with their layers, sets with card numbers, other variables and styles. Clicking a template or set opens it.
- PDF export: new **One after another on the same page** option. A set starts right after the previous one instead of on a new page, so 10 + 8 cards with 9 per page take 2 pages, not 3. A set with cards of another size starts on a new row of the same page, if there is room.

### Italiano

- Editor, come in Affinity: tenendo premuto Maiuscolo mentre si sposta un livello, questo resta in orizzontale, in verticale o a 45°. Ridimensionando, Maiuscolo inverte il blocco delle proporzioni (prima poteva solo attivarlo) e ⌘ (Ctrl su Windows) ridimensiona dal centro.
- L'esagono ora è regolare (lati e angoli tutti uguali): come forma della carta, dove è il più grande che sta nella carta (**Adatta la carta all'esagono** cambia il lato corto perché la riempia), e come sfondo nel testo (`bg=hexagon`). Prima si allungava sulle misure della carta. I livelli poligono e stella hanno un pulsante **Rendi regolare**.
- Testo: i trattini bassi tengono un pezzo di testo sulla stessa riga, così un numero e la sua icona non si separano: `_4{moneta}_`. È lo stesso del nuovo attributo `nowrap`: `[4{moneta}]{nowrap}`.
- Stili e variabili si possono dividere in gruppi (campo **Gruppo** nella loro finestra, oppure trascinando una voce sul titolo di un gruppo o accanto a una voce di un altro gruppo). Nella barra laterale ogni gruppo ha un titolo che si chiude con un clic; con più di 12 voci un campo le filtra per nome.
- Barra laterale: i titoli Set, Template, Stili e Variabili risaltano come fasce colorate, con icone e pulsanti più grandi.
- Le finestre di stili e variabili mostrano **Dove si usa**: template con i livelli, set con i numeri delle carte, altre variabili e stili. Un clic su un template o su un set lo apre.
- Esportazione in PDF: nuova opzione **Uno dopo l'altro sulla stessa pagina**. Un set comincia subito dopo il precedente invece che su una pagina nuova, quindi 10 + 8 carte con 9 per pagina occupano 2 pagine e non 3. Un set con carte di un'altra misura comincia su una riga nuova della stessa pagina, se c'è posto.

## 1.2.0-beta.12

### English

- Tabletop Simulator export: new **Objects** option, set by set. Besides **Cards** (the deck, as before), a set can become **Tokens** or **Tiles**.
  - A token is the card cut out along its shape, with a thickness; underneath, Tabletop Simulator shows the front mirrored.
  - A tile has the card front and back, the card shape (square, rounded, hexagonal or round), a thickness and an **Edge** color.
  - Thickness is in mm. The pieces of a set go into a bag, copies included.
  - Cards, tokens and tiles keep their true proportions in Tabletop Simulator: a 63 mm card keeps the usual size, smaller or larger cards and pieces are scaled to match.

### Italiano

- Esportazione per Tabletop Simulator: nuova opzione **Oggetti**, set per set. Oltre a **Carte** (il mazzo, come prima), un set può diventare **Segnalini** o **Tessere**.
  - Un segnalino è la carta ritagliata sulla sua forma, con uno spessore; sotto, Tabletop Simulator mostra il fronte specchiato.
  - Una tessera ha fronte e retro della carta, la forma della carta (quadrata, arrotondata, esagonale o rotonda), uno spessore e un colore del **Bordo**.
  - Lo spessore è in mm. I pezzi di un set vanno in un sacchetto, copie comprese.
  - Carte, segnalini e tessere mantengono in Tabletop Simulator le proporzioni vere: una carta da 63 mm resta della misura solita, carte e pezzi più piccoli o più grandi si scalano di conseguenza.

## 1.2.0-beta.11

### English

- Web version: most of what was desktop-only now works in the browser too.
  - **Icon libraries** (game-icons.net, Kenney, Iconify) and **Google Fonts** (the Latin alphabet, accented letters included).
  - **Fonts installed on the computer**, in Chrome and Edge after you allow it.
  - **Backups**. Without a chosen folder they stay in the browser, and clearing the site data deletes them.
  - **Tabletop Creator import**.
  - **Tabletop Simulator export**. Choose the Tabletop Simulator folder, then paste its full path the first time. The browser does not give the path, and the deck needs it to find the images; the site remembers it. On macOS the browser cannot open the Saved Objects folder: docs/web.md explains how to work around it.
- New **Add images…** button in the image picker, in the desktop app and in the web version. It copies images from the computer into `assets/images` of the project. A file with the same name is not overwritten: the copy gets a number.
- The **Help** window has a link to the complete user guide at the top.
- Image picker: new **Dark background** button, to see white icons. The choice is remembered.

### Italiano

- Versione web: gran parte di ciò che c'era solo nell'app desktop ora funziona anche nel browser.
  - **Librerie di icone** (game-icons.net, Kenney, Iconify) e **Google Fonts** (alfabeto latino, lettere accentate comprese).
  - **Font installati sul computer**, in Chrome ed Edge dopo averlo consentito.
  - **Backup**. Senza una cartella scelta restano nel browser, e cancellando i dati del sito si perdono.
  - **Importazione da Tabletop Creator**.
  - **Esportazione per Tabletop Simulator**. Si sceglie la cartella di Tabletop Simulator e la prima volta si incolla il suo percorso completo. Il browser non lo fornisce, e al mazzo serve per trovare le immagini; il sito lo ricorda. Su macOS il browser non può aprire la cartella Saved Objects: docs/web.md spiega come aggirarlo.
- Nuovo pulsante **Aggiungi immagini…** nella scelta delle immagini, nell'app desktop e nella versione web. Copia immagini dal computer in `assets/images` del progetto. Un file con lo stesso nome non si sovrascrive: la copia prende un numero.
- La finestra **Aiuto** ha in cima un link alla guida completa.
- Scelta delle immagini: nuovo pulsante **Sfondo scuro**, per vedere le icone bianche. La scelta viene ricordata.

## 1.2.0-beta.10

### English

- New **web version**: Naibi in the browser, with nothing to install, at https://lucadj77.github.io/naibi/. It is meant for computers where the app cannot be installed or started, for example office PCs that block unsigned programs. It works on the project folders of your computer and the projects are the same files as in the desktop app. It needs Chrome, Edge or Opera (Brave only after turning on brave://flags/#file-system-access-api), and the browser asks for permission on the project folder each time. Editing, data, templates, image export and PDF export (through the browser print window) are there; Tabletop Simulator, icon libraries, Google Fonts, backups, Tabletop Creator import and the tools for AI agents stay in the desktop app. **What the desktop app adds**, at the bottom of the start screen, lists the differences.

### Italiano

- Nuova **versione web**: Naibi nel browser, senza installare nulla, all'indirizzo https://lucadj77.github.io/naibi/. Serve sui computer dove l'app non si può installare o avviare, per esempio i PC aziendali che bloccano i programmi non firmati. Lavora sulle cartelle dei progetti del tuo computer e i progetti sono gli stessi file dell'app desktop. Richiede Chrome, Edge o Opera (Brave solo dopo aver attivato brave://flags/#file-system-access-api), e il browser chiede ogni volta il permesso sulla cartella del progetto. Ci sono modifica, dati, template, esportazione delle immagini ed esportazione PDF (dalla finestra di stampa del browser); Tabletop Simulator, librerie di icone, Google Fonts, backup, importazione da Tabletop Creator e strumenti per gli agenti IA restano nell'app desktop. **Cosa ha in più la versione desktop**, in fondo alla schermata iniziale, elenca le differenze.

## 1.2.0-beta.9

### English

- Tabletop Simulator export: new **Copies on the sheet** option, shown when Copies is on. "Once" works as before: each card appears once on the sheet and the deck file multiplies it. "Repeated on the sheet" draws each copy in its own slot, as many times as `amount` says, so the sheets can be loaded into Tabletop Simulator by hand without the deck file. With this choice `{card.copy}` numbers the copies on the sheet too.
- `naibi` command on Windows: the installed app now has `naibi-cli.cmd` next to `naibi.exe`, and **AI tools…** gives that command. Launched directly, `naibi.exe` returned to the prompt before finishing, without its exit code, and inside the sandbox of some AI agents (Codex) it closed at once. The `.cmd` waits for the end, returns the exit code and starts without Chromium's sandbox. The installer also lets sandboxed agents (Codex) read and run Naibi's folder, read-only, so no permission needs changing by hand. Copy the skill again into your agent to update it.

### Italiano

- Esportazione per Tabletop Simulator: nuova opzione **Copie nel foglio**, visibile quando Copie è attivo. "Una volta" funziona come prima: ogni carta compare una volta nel foglio e il file del mazzo la moltiplica. "Ripetute nel foglio" disegna ogni copia in una sua posizione, quante volte dice `amount`, così i fogli si possono caricare a mano in Tabletop Simulator senza il file del mazzo. Con questa scelta anche `{card.copy}` numera le copie nel foglio.
- Comando `naibi` su Windows: l'app installata ha ora `naibi-cli.cmd` accanto a `naibi.exe`, e **Strumenti IA…** indica questo comando. Lanciato direttamente, `naibi.exe` tornava al prompt prima di finire, senza codice di uscita, e dentro la sandbox di alcuni agenti IA (Codex) si chiudeva subito. Il `.cmd` aspetta la fine, restituisce il codice di uscita e parte senza la sandbox di Chromium. L'installer inoltre permette agli agenti in sandbox (Codex) di leggere ed eseguire la cartella di Naibi, senza poterla modificare, così non serve cambiare permessi a mano. Copia di nuovo la skill nel tuo agente per aggiornarla.

## 1.2.0-beta.8

### English

- Export dialog: many warnings (for example images not found and replaced with a placeholder) no longer push the buttons off the bottom of the screen. The warnings scroll in their own box, the dialog scrolls if the screen is low, and the buttons stay visible at the bottom.

### Italiano

- Finestra Esporta: molti avvisi (per esempio immagini non trovate e sostituite con un segnaposto) non spingono più i pulsanti fuori dallo schermo. Gli avvisi scorrono in un riquadro a sé, la finestra scorre se lo schermo è basso e i pulsanti restano visibili in fondo.

## 1.2.0-beta.7

### English

- Tabletop Simulator export on Windows: the saved objects now load in TTS. The image addresses in the JSON were written as standard file URLs (`/` and `%20`), which TTS on Windows does not read; they are now written as TTS writes them itself, `file:///C:\...` with backslashes. Export again to update the files.

### Italiano

- Esportazione per Tabletop Simulator su Windows: gli oggetti salvati ora si caricano in TTS. Gli indirizzi delle immagini nel JSON erano scritti come URL di file standard (`/` e `%20`), che TTS su Windows non legge; ora sono scritti come li scrive TTS stesso, `file:///C:\...` con le barre rovesciate. Esporta di nuovo per aggiornare i file.

## 1.2.0-beta.6

### English

- Tabletop Simulator export on Windows: card images could stay "still waiting" until the export stopped, even if they show in the app. The export no longer waits for Chromium to pre-decode each image, which in the hidden export window may never answer; it waits for the image to load and then draws it.

### Italiano

- Esportazione per Tabletop Simulator su Windows: le immagini delle carte potevano restare "in attesa" fino all'arresto dell'esportazione, anche se nell'app si vedono. L'esportazione non aspetta più che Chromium decodifichi in anticipo ogni immagine, cosa che nella finestra nascosta di esportazione può non rispondere mai; aspetta che l'immagine sia caricata e poi la disegna.

## 1.2.0-beta.5

### English

- Exports to Tabletop Simulator with large sheets (many cards, big images, 4096 px or more) no longer stop with "the export page did not answer within 60 s". The 60 s limit introduced in 1.2.0-beta.4 counted the whole sheet; now an export can take as long as it needs while it keeps working, and stops only when nothing moves for 60 s.
- When an export does get stuck, the error now says what it was waiting for: the names of the images or fonts that did not load, a page that stopped drawing, or a page that closed.

### Italiano

- Le esportazioni per Tabletop Simulator con fogli grandi (molte carte, immagini pesanti, 4096 px o più) non si fermano più con "the export page did not answer within 60 s". Il limite di 60 s introdotto nella 1.2.0-beta.4 contava tutto il foglio; ora un'esportazione può durare quanto serve finché procede, e si ferma solo se per 60 s non succede niente.
- Quando un'esportazione si blocca davvero, l'errore dice cosa stava aspettando: i nomi delle immagini o dei font che non si sono caricati, una pagina che ha smesso di disegnare o una pagina che si è chiusa.

## 1.2.0-beta.4

### English

- **Rename set**, next to Duplicate set: the set's sheet in the data file takes the new name when you save, with its formatting and formulas, and the export profiles that pick the set follow the new name.
- **Rename** in the template editor: the new name also goes into the sets, the derived templates and the `template` column of the cards that use it, and the template's file is renamed when you save.
- A deleted template now always goes to the project's `deleted` folder, with date and time in its name, instead of the system trash, which some folders (synced or on network drives) do not allow. To get it back, put the file back in `templates`.
- The sheet of a deleted set now leaves the data file when you save and goes to the `deleted` folder as a file of its own, with its formatting. Its name is free again for another set.
- New `naibi rename-set` and `naibi rename-template` commands, so that an AI agent renames sets and templates the same way as the app. Copy the skill again into your agent to update it.
- **System variables** for text and formulas: `{project.name}`, `{set.name}`, `{template.name}`, `{card.number}`, `{set.rows}`, `{set.cards}`, `{card.copies}`, `{card.copy}`, `{card.side}` and `{date}`. They are suggested while you type a field name, after the project's variables. `{card.copy}` gives each copy of a card its own number in PDF and image exports.
- **Help** (button in the top bar and on the start screen, or F1): the text markup, the system variables, the formula functions and the keyboard shortcuts in one window.
- Fixes from a code review: undoing all the changes of a template now reaches the app too (before, saving wrote the modified version); deleting a derived template after renaming its base no longer moves the base's file to `deleted`; saving the data file leaves untouched cells as they are (dates, formatted text, numbers with more than 15 digits), and only numbers that read back the same are written as numbers; formula syntax errors are reported on the cards and by `naibi check`; image export names are unique across sets even without `%set`; a poster margin wider than half the page no longer freezes the app; a new set with the name of a set just deleted sends the old sheet to `deleted` instead of overwriting it.
- More fixes from the same review: an export that never answers now stops with an error after 60 s instead of hanging; `naibi set-rows`, `rename-set` and `rename-template` make their backup in the app's backup folder, with the app's settings, and refuse when the app is open on the project without `begin`; an app on another computer (project on a shared disk) is noticed only if its state file is recent; the new-template dialog checks the template names, not the file names; undo after saving a renamed set no longer recreates the old sheet; two template files with the same name inside are reported instead of both loading; a renamed template no longer overwrites an existing file with the new name; two projects with the same name get separate backup folders; `MIN()` and `MAX()` without arguments are errors instead of ±Infinity; image names reserved by Windows (CON, PRN, AUX, NUL, COM1…) get a leading underscore; TTS sets with the same name no longer overwrite each other's images; `to top left` and the other two-word gradient directions work; auto-fit of a text layer is recomputed when its italic, letter spacing, text transform, alignment or stroke change; a custom DPI in the export dialog no longer snaps back to a preset; the row selection follows the duplicated rows; the built-in text styles cannot be deleted; switching set resets the grid state; the icon library files are written safely.

### Italiano

- **Rinomina set**, accanto a Duplica set: al salvataggio il foglio del set nel file dati prende il nome nuovo, con formattazione e formule, e i profili di esportazione che scelgono il set seguono il nome nuovo.
- **Rinomina** nell'editor dei template: il nome nuovo va anche nei set, nei template derivati e nella colonna `template` delle carte che lo usano, e il file del template cambia nome al salvataggio.
- Un template eliminato ora va sempre nella cartella `deleted` del progetto, con data e ora nel nome, invece che nel cestino del sistema, che in alcune cartelle (sincronizzate o su dischi di rete) non si può usare. Per recuperarlo si rimette il file in `templates`.
- Anche il foglio di un set eliminato ora, al salvataggio, esce dal file dei dati e va nella cartella `deleted` come file a sé, con la sua formattazione. Il suo nome torna libero per un altro set.
- Nuovi comandi `naibi rename-set` e `naibi rename-template`, così un agente IA rinomina set e template come fa l'app. Copia di nuovo la skill nel tuo agente per aggiornarla.
- **Variabili di sistema** per testi e formule: `{project.name}`, `{set.name}`, `{template.name}`, `{card.number}`, `{set.rows}`, `{set.cards}`, `{card.copies}`, `{card.copy}`, `{card.side}` e `{date}`. Vengono suggerite mentre scrivi il nome di un campo, dopo le variabili del progetto. `{card.copy}` dà a ogni copia di una carta il suo numero nelle esportazioni PDF e immagini.
- **Aiuto** (pulsante nella barra in alto e nella schermata iniziale, oppure F1): i marcatori del testo, le variabili di sistema, le funzioni delle formule e le scorciatoie da tastiera in una sola finestra.
- Correzioni da una revisione del codice: annullare tutte le modifiche di un template ora arriva anche all'app (prima il salvataggio scriveva la versione modificata); eliminare un template derivato dopo aver rinominato il suo base non sposta più in `deleted` il file del base; il salvataggio del file dati lascia come sono le celle non toccate (date, testo formattato, numeri con più di 15 cifre) e scrive come numeri solo quelli che si rileggono uguali; gli errori di sintassi delle formule vengono segnalati sulle carte e da `naibi check`; i nomi delle immagini esportate sono unici tra i set anche senza `%set`; un margine del poster oltre metà pagina non blocca più l'app; un set nuovo con il nome di un set appena eliminato manda il vecchio foglio in `deleted` invece di sovrascriverlo.
- Altre correzioni dalla stessa revisione: un'esportazione che non risponde ora si ferma con un errore dopo 60 s invece di restare appesa; `naibi set-rows`, `rename-set` e `rename-template` fanno il backup nella cartella dei backup dell'app, con le sue impostazioni, e rifiutano se l'app è aperta sul progetto senza `begin`; un'app su un altro computer (progetto su un disco condiviso) viene considerata solo se il suo file di stato è recente; la finestra del nuovo template controlla i nomi dei template, non quelli dei file; annullare dopo aver salvato un set rinominato non ricrea più il vecchio foglio; due file di template con lo stesso nome dentro vengono segnalati invece di caricarsi entrambi; un template rinominato non sovrascrive più un file esistente con il nome nuovo; due progetti con lo stesso nome hanno cartelle di backup separate; `MIN()` e `MAX()` senza argomenti sono errori invece di ±Infinito; i nomi di immagine riservati da Windows (CON, PRN, AUX, NUL, COM1…) prendono un trattino basso davanti; set TTS con lo stesso nome non si sovrascrivono più le immagini; `to top left` e le altre direzioni a due parole delle sfumature funzionano; l'adattamento automatico di un testo si ricalcola quando cambiano corsivo, spaziatura, trasformazione, allineamento o contorno; un DPI personalizzato nella finestra di esportazione non torna più a un valore predefinito; la selezione segue le righe duplicate; gli stili di testo predefiniti non si possono eliminare; cambiando set la griglia riparte pulita; i file della libreria di icone vengono scritti in modo sicuro.

## 1.2.0-beta.3

### English

- Naibi and an AI agent no longer overwrite each other's work. Before changing a project, the agent asks the app with the new `naibi begin` command: if the project has unsaved changes the agent stops and asks you to save; otherwise Naibi shows that an AI is working and stays locked until the agent runs `naibi end`, then reloads the project by itself. **Unlock now** frees the app if the agent stops without unlocking it. The skill in **AI tools…** explains this to the agent: copy it again into your agent to update it.

### Italiano

- Naibi e un agente IA non si sovrascrivono più il lavoro. Prima di modificare un progetto l'agente lo chiede all'app con il nuovo comando `naibi begin`: se il progetto ha modifiche non salvate l'agente si ferma e ti chiede di salvare; altrimenti Naibi mostra che un'IA sta lavorando e resta bloccato finché l'agente non esegue `naibi end`, poi ricarica il progetto da solo. **Sblocca ora** libera l'app se l'agente si ferma senza sbloccarla. La skill in **Strumenti IA…** lo spiega all'agente: copiala di nuovo nel tuo agente per aggiornarla.

## 1.2.0-beta.2

### English

- The start screen has **What's new**, which shows the news of the version in use even without a connection, and **Check for updates**, which asks GitHub right away and says so when you already have the latest version. Clicking the version next to the name also opens what's new.
- **Iconify** tab in the icon window: searches over 200 more icon collections online (Material Design, Tabler, Phosphor, emoji and many others). Each collection shows its license with a colored dot: green free, blue the author must be credited, orange restrictive (share-alike, non-commercial or GPL), which you can also hide. Imported icons go to the project with their license, like the others, and appear in the credits. Needs the network.
- **Update catalog**: the game-icons.net catalog (in the icon window) and the Google Fonts list (in the font window) can be updated from the app, to get icons and fonts published after this version.
- New color picker everywhere a color is chosen: saturation area, hue and transparency sliders, hex code, RGB or HSL fields, eyedropper to pick a color from the screen, project colors and the last colors used.
- Set grid: drag on the empty space around the cards to select several at once (⇧ or ⌘ add to the selection), ⌘A selects all the cards shown and Esc goes back to one. A bar shows how many cards are selected. Dragging one of the selected cards moves all of them.
- Image **crop**: the **Crop…** button in the image properties opens the whole image with a rectangle to drag and resize, free or with the proportions of the layer's frame, to use only part of the picture. The file is not changed. Each card can have its own crop from the card form or with the `layer.crop` column (`x y width height` in percent of the image, for example `10 0 50 50`).
- Card form: changing a layer property for a card, for example with the arrows of a number field, no longer moves that property to the top of the list while you are editing it.
- Set grid: a card can also be dropped on the empty space between or after the cards, for example to move it to the end.
- Portable version for Windows (`Naibi-…-windows-portable.exe`): it runs without installing, also from a USB stick, and keeps its data (recent projects, preferences) in a `Naibi data` folder next to the file.

### Italiano

- Nella schermata di ingresso ci sono **Novità**, che mostra le novità della versione in uso anche senza rete, e **Controlla aggiornamenti**, che chiede subito a GitHub e dice anche quando hai già l'ultima versione. Anche un clic sulla versione accanto al nome apre le novità.
- Scheda **Iconify** nella finestra delle icone: cerca online in oltre 200 altre collezioni di icone (Material Design, Tabler, Phosphor, emoji e molte altre). Ogni collezione mostra la licenza con un pallino colorato: verde libera, blu va citato l'autore, arancione restrittiva (condivisione allo stesso modo, uso non commerciale o GPL), che si può anche nascondere. Le icone importate vanno nel progetto con la loro licenza, come le altre, e compaiono nei crediti. Serve la rete.
- **Aggiorna catalogo**: il catalogo di game-icons.net (nella finestra delle icone) e l'elenco dei font Google (nella finestra dei font) si aggiornano dall'app, per avere icone e font pubblicati dopo questa versione.
- Nuovo selettore colore dovunque si sceglie un colore: area della saturazione, cursori per tonalità e trasparenza, codice esadecimale, campi RGB o HSL, contagocce per prendere un colore dallo schermo, colori del progetto e ultimi colori usati.
- Griglia del set: trascinando sullo spazio vuoto intorno alle carte se ne selezionano più insieme (⇧ o ⌘ aggiungono alla selezione), ⌘A seleziona tutte le carte mostrate ed Esc torna a una sola. Una barra dice quante carte sono selezionate. Trascinando una delle carte selezionate si spostano tutte.
- **Ritaglio** delle immagini: il pulsante **Ritaglia…** nelle proprietà dell'immagine mostra l'immagine intera con un rettangolo da spostare e ridimensionare, libero o con le proporzioni del riquadro del livello, per usare solo una parte della figura. Il file non viene modificato. Ogni carta può avere il suo ritaglio dal modulo della carta o con la colonna `livello.crop` (`x y larghezza altezza` in percentuale dell'immagine, per esempio `10 0 50 50`).
- Modulo della carta: cambiando una proprietà di un livello per una carta, per esempio con le frecce di un campo numerico, la proprietà non salta più in cima all'elenco mentre la stai modificando.
- Griglia del set: una carta si può lasciare anche sullo spazio vuoto tra le carte o dopo l'ultima, per esempio per spostarla in fondo.
- Versione portable per Windows (`Naibi-…-windows-portable.exe`): si avvia senza installarla, anche da una chiavetta, e tiene i suoi dati (progetti recenti, preferenze) nella cartella `Naibi data` accanto al file.

## 1.2.0-beta.1

### English

- Derived templates: a template can be based on another one and change only some of its parts; everything else follows the base, even when the base changes later. In the editor, a chain marks the values that come from the base and an arrow the changed ones, which a click reverts. The ↳ button in the sidebar creates one, **Make independent** turns it into a normal template. Earlier versions of Naibi cannot read derived templates.
- The **Template** field in the card form picks the template of a single card (`template` column in the sheet).
- The table and the card form show every column you can edit, including the ones the template reads but the sheet does not have yet: typing a value creates the column. The **Columns** button hides the ones you do not need and can also show fixed and formula layers, read only.
- True/false columns, such as `crest.visible`, show a checkbox.
- In the card form, the eye next to a layer's field shows or hides that layer on the card, and the sliders icon opens the layer's properties for that card without adding fields to the form. Property names are translated, and properties with a fixed set of values (shape, alignment, blend...) are menus, numbers have number fields, colors a color picker.
- Cards can be exported as SVG, with project images and fonts inside the file and texts as editable SVG text.
- Double-clicking a layer in the card preview edits it right on the card: text in a box over the layer, images from the thumbnails, shapes with a color picker. A single click still goes to the field. Alt+click on the preview moves to the field of the layer underneath; in the editor Alt+click selects the layer underneath. Thin lines and the children of arranged or repeated groups are easier to click.
- The ⤢ button enlarges the card preview in a window, with the card form next to it and the same clicks and on-card editing. Double-clicking a fixed or formula layer tells where its value comes from.
- Undo and redo are always in the top bar, for sets, templates, styles and variables. Sets and templates have Duplicate, Derive and Delete buttons next to their name, and panels are wider by default.
- **Edit template** under the card preview opens the card's own template.
- Sets open in the grid view; the table is one click away.
- A click on the canvas scrollbars no longer clears the selection (Windows).
- The window title shows the installed version of Naibi.
- Beta versions are marked as such: the start screen shows the version with a "beta" label, and GitHub lists them as pre-releases.
- If you are using a beta, Naibi also tells you about newer betas; with an official version you are only told about official versions.

### Italiano

- Template derivati: un template può partire da un altro e cambiarne solo alcune parti; il resto segue il base, anche quando il base cambia dopo. Nell'editor una catena segna i valori che vengono dal base e una freccia quelli cambiati, che un clic riporta come nel base. Il pulsante ↳ nella barra laterale ne crea uno, **Rendi indipendente** lo trasforma in un template normale. Le versioni precedenti di Naibi non leggono i template derivati.
- Il campo **Template** nel modulo della carta sceglie il template di una singola carta (colonna `template` nel foglio).
- La tabella e il modulo della carta mostrano tutte le colonne modificabili, anche quelle che il template legge ma il foglio non ha ancora: scrivendo un valore la colonna si crea. Il pulsante **Colonne** nasconde quelle che non servono e può mostrare anche i livelli fissi e con formula, in sola lettura.
- Le colonne vero/falso, come `stemma.visible`, hanno una casella da spuntare.
- Nel modulo della carta l'occhio accanto al campo di un livello mostra o nasconde quel livello sulla carta, e l'icona con i cursori apre le proprietà del livello per quella carta senza aggiungere campi al modulo. I nomi delle proprietà sono tradotti, e le proprietà con valori prestabiliti (forma, allineamento, fusione...) sono menu, i numeri hanno campi numerici, i colori il selettore.
- Le carte si esportano anche in SVG, con immagini e font del progetto dentro il file e i testi come testo SVG modificabile.
- Il doppio clic su un livello nell'anteprima della carta lo modifica direttamente sulla carta: il testo in un riquadro sopra il livello, le immagini dalle miniature, le forme con il selettore del colore. Il clic singolo porta ancora al campo. Alt+clic sull'anteprima passa al campo del livello sotto; nell'editor Alt+clic seleziona il livello sotto. Le linee sottili e i figli dei gruppi disposti o ripetuti si prendono più facilmente.
- Il pulsante ⤢ ingrandisce l'anteprima della carta in una finestra, con il modulo della carta accanto e gli stessi clic e la modifica sulla carta. Il doppio clic su un livello fisso o con formula dice da dove arriva il valore.
- Annulla e ripristina sono sempre nella barra in alto, per set, template, stili e variabili. Set e template hanno i pulsanti Duplica, Deriva ed Elimina accanto al nome, e i pannelli sono più larghi di base.
- **Modifica template** sotto l'anteprima apre il template della carta.
- I set si aprono nella vista griglia; la tabella è a un clic.
- Un clic sulle barre di scorrimento della tela non toglie più la selezione (Windows).
- Il titolo della finestra mostra la versione di Naibi installata.
- Le versioni beta sono riconoscibili: la schermata di ingresso mostra la versione con l'etichetta "beta", e su GitHub compaiono come pre-release.
- Chi usa una beta riceve gli avvisi anche delle beta più recenti; chi ha una versione ufficiale riceve solo quelli delle versioni ufficiali.

## 1.1.0

### English

- At startup Naibi checks for a new version and shows it at the top, with what's new and a button to download it. You can skip a version or be reminded at the next start.

### Italiano

- Naibi controlla all'avvio se c'è una versione nuova e la segnala in alto, con le novità e il pulsante per scaricarla. Si può saltare una versione o rimandare al prossimo avvio.

## 1.0.0

### English

- First public release, with packages for Mac (Apple silicon and Intel), Windows and Linux.
- Copy and paste layers between templates, even across projects (⌘C, ⌘X, ⌘V in the editor).

### Italiano

- Prima versione pubblica, con i pacchetti per Mac (chip Apple e Intel), Windows e Linux.
- Copia e incolla dei livelli tra template, anche di progetti diversi (⌘C, ⌘X, ⌘V nell'editor).
