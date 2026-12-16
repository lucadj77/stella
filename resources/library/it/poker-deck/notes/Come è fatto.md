# Mazzo da poker: come è fatto

**Cosa mostra.** Un solo template disegna tutte le 54 carte: il seme e il valore decidono il resto. Varianti per l'asso, le figure e i jolly; una griglia che dispone i semi; una generazione salvata che ricrea tutto il mazzo.

## Come è fatto

1. **Due campi.** Il template `card` ha due livelli Value, `suit` (spades, hearts, diamonds, clubs) e `rank` (1-13). Sono le sole colonne del foglio, con `template` e `amount`.
2. **Campi calcolati.** Altri livelli Value con una formula: `label` scrive A, 2…10, J, Q, K con `PICK({rank}; "A"; "2"; …)`; `ink` sceglie il colore con `=IF(INLIST({suit}; "hearts, diamonds"); "suit_red"; "suit_black")`, i nomi di due variabili colore; `pip` è l'icona del seme; `figure` è l'immagine della figura.
3. **Colori come variabili.** `paper`, `rule`, `suit_red`, `suit_black` e i tre colori del retro sono variabili del progetto: cambiandone una in **Variabili** cambiano tutte le carte.
4. **I semi.** La griglia `pips` ha 3 colonne e 13 righe. Il contenuto è un seme; una regola delle caselle nasconde quelle che il valore non usa (`=NOT(INLIST({cell.index}; PICK({rank}; …)))`), una seconda regola dà alla metà bassa un contenuto proprio, il seme capovolto.
5. **Varianti.** Nel menu ⋯ del template, **Varianti…**: `ace` mostra un seme grande, `court` il disegno nella cornice, `joker` il giullare e la scritta JOLLY. Ogni variante accende e spegne solo dei livelli.
6. **Le figure.** Sono le carte di modello inglese di Dmitry Fomin (CC0), senza gli indici agli angoli: indici e semi grandi li disegna Stella.
7. **Il retro.** Una griglia di rombi a incastro, una cornice e un medaglione con la corona.
8. **Il generatore.** **Genera…** → **Generazioni salvate** → *Mazzo standard*: tutte le combinazioni di seme, valore e template, con un filtro che tiene il template giusto per ogni valore (`=OR(AND({rank} = 1; {template} = "ace"); …)`). Ricrea le 52 carte; i due jolly sono righe a parte.
9. **Due lingue.** L'italiano è la lingua principale, l'inglese la traduzione: i nomi del progetto e del set, e la scritta JOKER (JOLLY), scritta sotto il testo fisso del livello. Gli indici restano A, J, Q, K come nei mazzi francesi venduti in Italia.
10. **Il tavolo di gioco.** **Gioca** apre `Poker`: un mazzo mescolato, una pila degli scarti e cinque carte in mano a ogni giocatore.

## Prova così

- In **Variabili** cambia `suit_red` in un blu scuro: cambiano tutti i cuori e i quadri.
- Aggiungi una variante `big ace` solo per l'asso di picche, con il seme più grande, e sceglila nella scheda della carta.
- Cambia il retro: prova le caselle tonde nella griglia `lattice`, o un'altra icona nel medaglione.

## Per saperne di più

- Guida: [Varianti](https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#varianti), [La griglia](https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#48-la-griglia), [Generare i componenti](https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#10-generare-i-componenti), [Componenti in più lingue](https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#57-componenti-in-più-lingue), [Il tavolo di gioco](https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#13-il-tavolo-di-gioco)
- Video: [Elenchi e varianti](https://www.youtube.com/watch?v=MKPHaSY_oE8), [Le griglie: caselle, numeri e regole](https://www.youtube.com/watch?v=uJCO9J_bdLI), [Generare i componenti](https://www.youtube.com/watch?v=rS9THc4awyM), [Un gioco in più lingue](https://www.youtube.com/watch?v=1eV4QzH_3XI), [Il tavolo di gioco in cinque minuti](https://www.youtube.com/watch?v=o04-FyQCcHo)

## Crediti

Figure: Dmitry Fomin, CC0 (Wikimedia Commons). Icone dei semi: Skoll; giullare e corona: Delapouite e Lorc (game-icons.net, CC BY 3.0). Font: Playfair Display (OFL).
