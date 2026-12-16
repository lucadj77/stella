# Poker deck: how it's made

**What it shows.** One template draws all 54 cards: the suit and the rank decide everything else. Variants for the ace, the court cards and the jokers; a grid that places the suit symbols; a saved generation that rebuilds the whole deck.

## How it's made

1. **Two fields.** The template `card` has two Value layers, `suit` (spades, hearts, diamonds, clubs) and `rank` (1-13). They are the only columns of the sheet, with `template` and `amount`.
2. **Calculated fields.** More Value layers with a formula: `label` writes A, 2…10, J, Q, K with `PICK({rank}; "A"; "2"; …)`; `ink` picks the color with `=IF(INLIST({suit}; "hearts, diamonds"); "suit_red"; "suit_black")`, the names of two color variables; `pip` is the icon of the suit; `figure` is the image of the court card.
3. **Colors as variables.** `paper`, `rule`, `suit_red`, `suit_black` and the three colors of the back are project variables: change one in **Variables** and every card follows.
4. **The suit symbols.** The grid `pips` has 3 columns and 13 rows. Its content is one symbol; a cell rule hides the cells the rank does not use (`=NOT(INLIST({cell.index}; PICK({rank}; …)))`), a second rule gives the lower half its own content, the symbol upside down.
5. **Variants.** In the ⋯ menu of the template, **Variants…**: `ace` shows one large symbol, `court` the picture in its frame, `joker` the jester and the word JOKER. Each variant only switches layers on and off.
6. **The pictures.** The court cards are the English pattern by Dmitry Fomin (CC0), with the corner indices removed: Stella draws its own indices and the large suit symbols.
7. **The back.** A diamond grid with interlocking cells, a frame and a medallion with the crown.
8. **The generator.** **Generate…** → **Saved generations** → *Mazzo standard*: every combination of suit, rank and template, with a filter that keeps the right template for each rank (`=OR(AND({rank} = 1; {template} = "ace"); …)`). It rebuilds the 52 cards; the two jokers are separate rows.
9. **Two languages.** Italian is the main language, English the translation: the names of the project and of the set, and the word JOKER (JOLLY), written under the fixed text of the layer.
10. **The game table.** **Play** opens `Poker`: a shuffled deck, a discard pile and five cards in each player's hand.

## Try this

- Change `suit_red` in **Variables** to a deep blue: all hearts and diamonds change.
- Add a variant `big ace` for the ace of spades only, with a larger symbol, and pick it in the card form.
- Change the back: try `cell: circle` in the `lattice` grid, or another icon in the medallion.

## Learn more

- Guide: [Variants](https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#variants), [The grid](https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#48-the-grid), [Generating components](https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#10-generating-components), [Components in several languages](https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#57-components-in-several-languages), [The game table](https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#13-the-game-table)
- Videos: [Lists and variants](https://www.youtube.com/watch?v=O0851xdtCok), [Grids: cells, numbers and rules](https://www.youtube.com/watch?v=TtTKJ9p3pxA), [Generating components](https://www.youtube.com/watch?v=NH1moTH0Y6o), [A game in several languages](https://www.youtube.com/watch?v=gszofbPThzU), [The game table in five minutes](https://www.youtube.com/watch?v=UIuzR_BHuVs)

## Credits

Court cards: Dmitry Fomin, CC0 (Wikimedia Commons). Suit icons: Skoll; jester and crown: Delapouite and Lorc (game-icons.net, CC BY 3.0). Font: Playfair Display (OFL).
