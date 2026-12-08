# Project format

This is the English version of [formato.md](formato.md). When the two differ, the Italian file is the reference.

A Stella project is a folder:

```
project/
  stella.json           # name, data file, list of sets
  data/cards.xlsx       # one sheet per set (or a .csv for a single set)
  templates/<name>.json # the card templates
  notes/<name>.md       # project notes in Markdown, written in the app or with any editor
  docs/<name>.md        # project documents (rulebook, sell sheet…) in Markdown
  assets/               # images and icons
  assets/icons/         # icons imported from game-icons.net
  assets/fonts/         # project fonts (ttf, otf, woff, woff2)
  assets/sources.json   # origin and license of the files imported from the app
```

The notes in `notes/` are free notes: the app shows them in the **Notes** section of the sidebar and saves them while you write; an AI reads them with `stella notes` (see [cli.en.md](cli.en.md)). A deleted note goes to `deleted/`.

The documents in `docs/` are the texts that go with the game (rulebook, sell sheet, appendices): the app shows them in the **Documents** section with the preview beside them and saves them while you write. They are Markdown (`#`, `##` and `###` headings, paragraphs separated by a blank line, lists, `>` quotes, tables with `|`, `---` rules, code blocks), with Stella's markup inside the lines (see [specifica.md](specifica.md), 2.1, in Italian), text and value variables, and `{project.name}` and `{date}`. An image `![caption](source)` alone on a line (several images on the same line sit side by side) shows a file from the assets or, with a `card:` source, a card of the project drawn as it is now: `card:<set>/<n>` is the card of row n (from 1), `card:<set>/<column>=<value>` the first card with that value in the column (exact match first, then ignoring case). After `?`, joined by `&`, the options `side=front|back`, `width=<mm>` (by default the real width of the card) `align=left|center|right` and `caption=top|bottom` (caption above or below, below by default). An asset file also accepts after `?` the options `width=<mm>` (by default the size of the image, reduced to the page), `align` and `caption`, as in `icons/map.png?width=40&align=right`; an `http(s)` address stays whole. The alignment applies to the whole row of images: the first one that sets it counts, centred by default. In the set name and in the value, `%29`, `%3F` and `%26` stand for `)`, `?` and `&`. At the top of the file, between two `---` lines, the page settings can appear, one per line as `key: value`: `page` (`A4`, `A5`, `Letter`), `margin` (mm), `font` and `headingFont` (family, also `{variable}`; empty for the default one and for the body one), `size` (body size in points), `lineHeight` (multiples of the body size), `paragraphSpacing` (points after each paragraph), `align` (`left`, `justify`), `color` and `headingColor` (code or project colour), `language` (or `lang`: the language in which the document draws the cards and translates the variables, a code from `languages`; without it, the main language). Settings that are not written have the default value (A4, 18 mm, 11 pt, 1.4, 6 pt, left); the **Page** panel of the app writes them and removes those back at the default. The other entries at the top are the document's properties (as in Obsidian: `title`, `tags`, `author`…): simple YAML, with text values, quoted, on several lines or as lists (`[a, b]` or `- item` lines). They are not printed, unless `showProperties: true`, which shows them in a two-column table at the top of the document and in the exports. The app rewrites only the properties that changed; a name that differs by one letter from a setting (`colour`) is reported as a wrong setting. A ` ```anatomy ` code block is the anatomy of a card: a line `card: <set>/<n or column=value>[?side=…&width=…]` and a line `- <layer>[ (left|right)]: <label>` for each layer to explain; the app draws the card with the labels linked to the layers. In an anatomy and in a table setup, `width: <n>%` makes the block take at most that share of the line width (10-100%) and `font: <n>%` sets the size of the labels relative to the base size (30-300%); the colon is optional; `caption: <text>` gives the block a caption, below the drawing or above it with `caption-position: top`. Anatomy labels can also point at the elements of a grid's content: `(cell <n>)` (also with `left`/`right`, as in `(left, cell 3)`) chooses the cell, from 1 row by row; without it, the first one. `(at <x>% <y>%)` moves the point where the line ends, as a position in the layer's area (`0% 0%` top left); `(label <n>%)` sets the height of the label as a share of the card's height (`0%` top): labels without it move apart to avoid overlapping each other, labels with it stay put and do not move the others. A ` ```setup ` block is the table setup diagram, one element per line with measures in mm from the top-left corner: `size <W>x<H>` (table size, optional), `margin <mm>` (without `size`, the margin around the elements and their texts, 3 by default), `zone <x>,<y> <W>x<H> ["label"]`, `card <card> <x>,<y> [rotate=0|90|180|270] ["label"]`, `deck <card> <x>,<y> [count=<n>] [rotate=…] ["label"]`, `text <x>,<y> [width=<mm>] "text"`, `arrow <x>,<y> -> <x2>,<y2> [bend=<mm>] [shift=<mm>] [heads=end|start|both|none] [size=<n>%] [thickness=<mm>] ["label"]` (`bend` curves the arrow: its middle moves that many mm to the right of the direction from tail to tip, to the left if negative; with `bend`, `shift` moves the middle of the curve along the arrow, towards the tip if positive; `heads` says where the tips go, `end` by default; `size` scales line and tips, 100% by default; `thickness` sets only the line, 0.5 mm × `size` by default), `image <file or {variable}> <x>,<y> [width=<mm>] [rotate=…]`, plus the optional `width <n>%` and `font <n>%` lines. `<card>` is a reference as after `card:` (prefix optional), with `%20` for spaces; in quoted texts `\"` is a quote; blank lines and lines starting with `#` are ignored. A rotated card takes the rotated box, with `x,y` at its top-left corner. Other elements: `shape rect|ellipse|polygon|star <x>,<y> <W>x<H> [sides=<n>] [inner=<n>%]`, `row <cards> <x>,<y> [gap=<mm>] [direction=right|down]` and `hand <cards> <x>,<y> [spread=<degrees>]`, where `<cards>` is a comma-separated list of references (an item without `<set>/`, a number or a range `1-3`, uses the set of the item before it; at most 60 cards). Zones and shapes take `fill=` and `stroke=` (color, `{variable}` or `none`), `thickness=<mm>`, `line=solid|dash|dot`, `radius=<mm>` and `opacity=<n>%`; texts and arrows `color=`, arrows also `line=`, texts also `stroke=` (outline of the letters) and `thickness=<mm>` (0.4 by default); `card`, `deck`, `row` and `hand` take `scale=<n>%` and `label=top|bottom|left|right`; `rotate=` works on every element except arrows. Every element except arrows can have `name=<name>` (letters, digits, `-` and `_`) and every element `lock` (in the app a click on the drawing does not select it). An arrow end written `@<name>` starts from the edge of that element and follows it; `on=@<name> cell=<row>,<column>` in place of the coordinates, on every element except arrows, puts the element's center at the center of that space (from 1) of the first grid of the named element's template. Without an `order: free` line, zones and shapes are below cards, decks, rows, hands and images, and texts and arrows above, whatever the order of the lines; with `order: free` the line order counts, later lines on top. The export (from the app or with `stella export-doc`) writes in `export/docs/` `<name>.pdf`, `<name>.html` (self-contained), `<name>.docx` (Word) or `<name>.md` with the folder `<name> images/`. A deleted document goes to `deleted/` with the extension `.doc.md`. `stella docs` shows them to an AI, `stella check` reports the references that cannot be found.

A game table (experimental, shown by the app behind its lab switch, in the **Game tables** section) is a file `tables/<name>.table` that prepares a game to play, one line per element, the same lines that a document's ` ```setup ` block uses (old ` ```table ` blocks in documents are no longer read): it takes the lines of a setup block, with measures in mm from the top-left corner of each area, and adds: a line that starts with `#` or `//` is a comment, and so is ` // <text>` (or ` # <text>`) at the end of a line, outside quotes: the table ignores them and **Prepare the table** keeps them in place when it saves; `players <n>` or `<min>-<max>` (1-12, 1-4 by default); `color <code or name>` (the table top); `turns [order=clockwise|counterclockwise] [first=random|choose|<n>] [pass=yes]`, `round ["<name>"] [max=<n>]`, `phase "<name>" [mode=turn|simultaneous|auto]` and `step "<name>"` give the game turns: a turn bar above the table shows the round, the phase, the player whose turn it is (in their color) and the step, with **Start the game** (choosing the first player with `first=choose`), **Next step** (⏎), **End turn** (⇧⏎), **Pass** (with `pass=yes`, skips the player until the round ends), **Done** for each player in a simultaneous phase and, for the administrator, **Correct…** (round, phase, player, step, or end the game); every step is a move in the log (an `auto` phase is passed at once, after its automations); steps belong to the last turn-based phase, or to the whole turn without `phase` lines; after `max` rounds the game ends; `automation "<name>"` followed by indented lines is a rule that the table runs by itself: `on <moment> ["<phase or step>"]` says when (`game.start`, `game.end`, `round.start`, `round.end`, `phase.start`, `phase.end`, `turn.start`, `turn.end`, `step.start`, `step.end`; the name limits it to that phase or step; several `on` lines for several moments; `on enter @<place>` and `on leave @<place>` run it when a piece enters or leaves a grid, zone or named piece, after any move, `on counter @<name>` when that counter changes, `on deck.empty @<deck>` when the last card of that deck is taken; they act for the player whose place it is, otherwise for the player whose turn it is or who moved), `ask` asks for a confirmation first, `if <what> <comparison>` lines are conditions that must all hold (`empty @<place>`, `count @<place> > 2`, `placed @<place> < 1` (the cards that entered that place since the current step began, the player's own in a player area: with `block` on `step.end` it checks that a card was played there), `round > 1`, `hand > 5`, the cards in the hand of the player whose turn it is, `counter @<name> >= 10`, `players = 2`, `score >= 20` (the total of the player whose turn it is, or `score "<row>" > 3` one row of the score sheet); comparisons `<`, `<=`, `>`, `>=`, `=`, `!=`; after the comparison a number or a calculation, such as `count @grid < 6 + {round}`, with the fields `{round}`, `{players}`, `{seat}`, `{score}`, `{@<name>}` and the variables of the project, or a Stella formula after `=`, such as `>= =MAX(2; {players})`), and the other lines are the actions, in order: `refill @<grid> from=@<deck> [face=up|down] [reshuffle=@<zone>]` fills the empty cells (when the deck runs out the cards of the zone are shuffled into a new one), `deal <n> from=@<deck> ["<hand>"] [each] [reshuffle=@<zone>]` gives cards to the hand of the player whose turn it is (to everyone with `each`), `move @<from> to=@<to> [count=<n>] [face=up|down]`, `flip @<place> [face=up|down]`, `shuffle @<deck>`, `counter @<name> +<n>|-<n>|=<n>`, `roll @<name>`, `log "<text>"` (a line in the log), `message "<text>"` (shown to everyone; in the texts of `message`, `log` and `block` `{player}` is the player whose turn it is, `{round}` the round number, `{players}` how many play, `{phase}` and `{step}` the current phase and step, `{score}` that player's total, `{@<name>}` the number of a counter or the face of a die, and `{<name>}` the text or value of a variable of the project; an unknown field stays as written), `block "<text>"` (on a `….end` moment: while the conditions hold the game cannot leave that step, turn, phase or round, and the text is shown; the administrator's **Correct…** still goes on; elsewhere it is a message), `next step`, `end turn`, `end game`; a place is a grid, a zone or a piece (deck, counter, die) given `name=`, the seat's own in a player area; the moves of an automation go in the log as one move, signed ⚙ with its name, and are undone together with the step that started it (⌘Z / Ctrl+Z); a chain of automations stops after 20; `score "<label>" =<formula>` or `score "<label>" manual` are the rows of the score sheet (the **Scores** button above the table, which opens by itself when the game ends, one column per player with the total; the sheet goes into the summary of **End test**): a formula is a Stella formula (IF, MAX, ROUND…, the rows above as `{<label>}`, `{round}`, `{players}`, `{seat}`) with table terms computed for each player: `COUNT(<place>[, <filter>…])` counts the pieces (each card of a deck, the pieces of a supply), `SUM(<place>.<column>[, <filter>…])` adds up a column of the sheet of the cards there (a cell with text or icons, such as `{pt:2}`, counts as the first number in it; `value` for counters and dice), `@<name>` is the number of a counter or the face of a die (the seat's own first); the place is `area` (the player's areas), `hand` (their hidden areas), `common` (the common areas), `table` (everything on the table) or the name of a grid, zone or piece; the filters are `tag=`, `set=`, `face=up|down`, `shape=`, `color=` and `<column>=<value>`; a `manual` row is written in the sheet by the administrator or by that player (a move in the log); `counter <x>,<y> score` in a player area shows that player's total instead of its number; **Prepare the table** has a **Scores** section; `button <x>,<y> ["<label>"] run "<automation>" [size=<W>x<H>] [who=active|admin|<n>] [key=<key>] [when "<phase or step>"] [color=<color>]` puts on the table a button (30×10 mm by default, in the player's color in a player area) that runs that automation when pressed (an automation run only by buttons needs no `on` line): anyone can press it unless `who` limits it to the player whose turn it is, the administrator or a seat (from 1); `key` is a letter, a digit or F1-F12 that presses it, before the other keys of the table; with `when` it works only during that phase or step; in a player area it acts for that player, otherwise for the player whose turn it is; **Prepare the table** adds it (**Add… → Button**), moves it by dragging and sets its options; it is undone on its own with ⌘Z / Ctrl+Z; in a player area `{seat}` in a line becomes the number of the seat (from 1) and `{color}` its color, so `card Boards/{seat} 0,0` gives each player the row of the set with their number and `piece cube:{color} 0,0` a cube in their color (in **Prepare the table** the menus of an element in a player area offer **Player's color** and **Player's number**, and new pieces there take the player's color); `area common|player|private ["label"] [size=<W>x<H>] [grow]`, which starts an area (`size` is its smallest size in mm, from its corner, even if it holds less; with `grow` it widens around the pieces dropped on its edge or just outside it, and the areas beside, above or below move away with their pieces, so that tiles can be laid without knowing the space beforehand; ⌘Z / Ctrl+Z undoes it with the move; **Prepare the table** sets both for the area chosen with ●; common areas one under the other and centred, a player area repeated for every seat, side by side below them; lines before the first `area` go in a common area; a `private` area is repeated like a player area, but the other players see it covered, with nothing that lies inside it, until its owner shows it with the button **Show … to the others**); `grid <name> <x>,<y> <R>x<C> cell=<set>|<W>x<H> [gap=<mm>] [snap]`, a grid of cells as large as the cards of the set (or in mm), which by default accept only that set, with `snap` to centre what is dropped on them; `cell <grid> all|<r>,<c>|<r>,<c>-<r>,<c> [accepts=any|none|<set>,<set>] [face=up|down|any] [rotate=locked|free] [tag=<tag>,<tag>] [write]`, which changes the rules of those cells (from 1; `accepts=none` removes them, `rotate=locked` gives the piece the rotation of the cell; `face=up` or `face=down` turns a card dropped there to that face; `write` lets the players write a short text in them with a double-click, to take notes); `fill <grid> <cells> from=@<name> [face=up|down|any]`, a card per cell at the start from the deck with that name; `supply <card> <x>,<y> [count=<n>] ["label"]` or `supply <card> on=@<grid> each [count=<n>]`, a pile of identical pieces taken one at a time (endless without `count`), one per cell with `on`; `snap <x>,<y> [rotate=<degrees>] [accepts=…] [face=…]`, a point where pieces snap (the snap points of the templates, made for Tabletop Simulator, work on the table too: a piece dropped near one on a face-up component snaps there, with the rotation of the point when it has one, and the point moves with the component; a point with tags takes only the pieces with one of them, as in Tabletop Simulator: the `ttsTags` of their template, and for a generic piece its shape, such as `cube`; `tag=` on a cell, zone or snap works the same way; in **Prepare the table** too, an element dragged near a snap point is centred on it); `snapgrid <W>[x<H>] [hex] [flat] [offset=<x>,<y>] [snap=center|lines|both] [hide] [color=<color>]`, the grid of the area, as in Tabletop Simulator (each area its own, a player area for every seat): a piece dropped in the area goes to the centre of the nearest cell, to the nearest corner with `snap=lines` or to the nearest of the two with `both`, unless a grid cell, a snap point or a zone takes it first; squares W×H mm (one number = square), or hexagons with `hex` (point up, side up with `flat`; W between two sides, the height follows unless given); `offset` moves the grid from the corner of the area; the lines are drawn unless `hide`; ⌘ / Ctrl held while dropping places the piece freely; **Prepare the table** sets it for the area chosen with ●; `piece pawn|meeple|cube|disc[:<color>] <x>,<y>`, a generic piece; `die d4|d6|d8|d10|d12|d20[:<color>] <x>,<y> ["label"]`, a numbered die, or `die <set>[/<n>] <x>,<y>`, the n-th die of a die-face set (from 1); `counter <x>,<y> [value=<n>] [color=<color>] [score] ["label"]`, a counter with a number (R rolls dice, + and − change counters); `note <x>,<y> [size=<W>x<H>] [color=<color>] ["text"] [label "<label>"]`, a text marker on which the players write with a double-click (36×14 mm by default; on the table it is resized from the handle in its corner when chosen; the text wraps and shrinks to fit; `label` writes a caption above it); a `supply` also takes a generic piece, such as `supply cube:red 0,0 count=20`; `bag <x>,<y> <piece>[*<n>] … [color=<color>] [shuffle=no] ["label"]`, a bag like in Tabletop Simulator with pieces of different kinds (generic or cards of the project), each as many times as `*n`, from which one is drawn at random (in the written order with `shuffle=no`), such as `bag 0,0 cube:red*10 cube:blue*5 tiles/3*2 "Bag"`; pieces dropped on a bag go inside; `hand ["name"] [others=none|back|front|flip] [from=@<name> count=<n>]…`, in a player area, a hidden area of the player (hand, objectives), with what the other players see of it: only how many cards, the backs (by default), the fronts or the face opposite to the one its owner sees; a card enters it with the face it had; with `from` every player starts with `count` cards from the deck with that name (several `from` for several decks) (the seat's own, if there is one, else the common one), dealt after the fills; a card dropped on another player's hand is given to them. A `deck` holds all the copies of the set not already on the table; `name=<name>` gives it the name for `fill` (in a player area every seat has its own); `hidden` or `leftover=box` takes it off the table after the fills; it is shuffled at the start, unless `shuffle=no` keeps the sheet order with the first row on top; `where=<column>=<value>` makes it take only the cards with that value in the column (another deck of the same set then takes the rest; a set without that column, mixed in with `with`, gives all its cards); `with=<set>,<set>` shuffles the cards of those sets into it; `stack=yes` (also on a `card` or `supply` line) makes it a pile that takes what is dropped on it (otherwise a card dropped on a deck, a card of the same size or its supply just lies on it, unless G, or B for the bottom, is held while dropping; on the table the **Pile** checkbox of the chosen deck, card or supply changes it); `split=<n>` divides it, after the fills and the starting hands, into n nearly equal piles side by side; `accepts=`, `face=`, `tag=` and `snap` on a `zone` or `card` line make it a place where pieces snap. **Prepare the table** in the table changes this file on the table itself (areas, grids and cell rules, fills, decks, supplies, bags, pieces, hidden areas, buttons, and in the **Turns** and **Automations** sections of its panel the turns, rounds, phases and steps and every line of the automations, chosen from menus; ⌘C / Ctrl+C and ⌘V / Ctrl+V copy the chosen element under the pointer) and saves it; **Code** shows the text of the file to read and change it (⌘S / Ctrl+S saves it, the lines not understood are listed, Esc goes back to the table, which restarts with the new text); **Save as new table**, on the free table or on a document's setup, writes the pieces as they are in a new game table. **Save game** writes `games/<name>.json` (the starting state and every move, and for each set used the name and a hash of the data of every row, so that a game reopened after the sheet changed finds each card where it is now: same data, then the same name, unique; a card that is not found keeps its old row and is reported; after the first save it saves itself after each move) and **Open game…** goes on with it. **End test** writes the summary and the full log of the game in `playtest/` (`<name>.md` and `<name>.jsonl`, as a recording on Tabletop Simulator does, with `table` set to `Stella: <table>` in the first line of the log); the **Notes** panel adds a note, private or shared with the table, to the log at that moment (in the summary they are listed with their move); **Replay** goes through the game with a slider (a click on a move of the log goes to that moment) and **Resume from here** goes on from that moment, keeping the notes. **Names and colors** gives each player a name and a color, used by the area buttons, the log and the notes and kept in the saved game (`seats`). In the sidebar a playtest can be renamed (summary, log and raw events together) or deleted (to `deleted/`).

`assets/sources.json` is written when icons are imported or fonts downloaded from the app: for each file (path relative to `assets/`) it gives the kind (`icon` or `font`), source, identifier, author, license in SPDX form (`CC-BY-3.0`, `OFL-1.1`…), address and import date. It is used to compose the credits; entries for files that no longer exist are removed at the next write. Files added by hand do not appear.

```json
{
  "icons/sword.svg": {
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

Projects created when the app was called Naibi have `naibi.json`, older ones (GameCreator) `gamecreator.json`: they open like the others and keep saving to that file. If a folder has more than one, `stella.json` wins, then `naibi.json`.

```json
{
  "formatVersion": 1,
  "name": "Demo",
  "dataFile": "data/cards.xlsx",
  "sets": [{ "name": "Characters", "template": "character", "sheet": "Characters" }]
}
```

`sheet` is optional: when missing, the sheet with the same name as the set is used. `hiddenColumns` (optional) lists the columns hidden in the table and in the card fields; `showComputed: true` also shows the fixed and formula layers, read-only. `pinnedProperties` (optional) lists the properties pinned in the card fields, as `layer.property` columns. They are view preferences only: they do not change the cards.

`seed` (optional, a whole number) is the seed of the set's random numbers: `RAND()`, `RANDBETWEEN()`, `{cell.random}` and `DEAL` in formulas. When missing the numbers are the default ones, always the same; the same seed always gives the same cards. `generator` (optional) keeps the settings of the last random generation (Tools > Generate) and the first row it wrote (`from`), so that Regenerate can write the cards again with another seed. `generations` (optional) is the list of generations saved with a name in Generate: each one has `name`, `spec` (the generator settings), `mode` (`append`, `update` or `replace`) and, if needed, `wholeSet`, `rounds` and `allSet`; calling one back in Generate fills the window with it.

`styles` (optional) holds the project's text styles, written with the same attributes as the markup (docs/specifica.md, 2.1). The styles `heading1`, `heading2` and `note` always exist and can be redefined here. Until there is a style editor they are edited by hand.

```json
"styles": {
  "keyword": "weight=800 color=#7A3FA0 smallcaps",
  "flavor": "italic size=90% color=#6B6255 center"
}
```

`variables` (optional) holds the project variables (docs/specifica.md, 6.1), one per name, with a `type` field:

```json
"variables": {
  "sword": { "type": "image", "src": "sword", "tint": "red", "scale": 1.2, "raise": 10 },
  "pine": { "type": "text", "text": "[pine]{color=green weight=700}" },
  "red": { "type": "color", "color": "#A33A2A" },
  "hand": { "type": "value", "value": "7" }
}
```

- `image`: `src` is the name of a file in `assets/`; `tint` (optional) recolours the icon; `scale` is the height relative to normal icons in the text (1 = normal); `raise` moves the icon up, in % of the line; `rotate` (degrees, clockwise), `flip` (`h`, `v`, `hv`) and `opacity` (0-1) are optional. `stroke` (optional) is an outline that follows the shape of the image, `{ "color": "white", "width": 0.3 }`, with `width` in mm or as a string in % of the image height (`"8%"`); an image layer that uses the variable takes it unless it has its own. `bg` (optional) puts a background behind the image wherever the variable is used: a built-in shape (`circle`, `square`, `rounded`, `hexagon`, `diamond`), a file in `assets/` or another image variable; `bgColor` colours it (without it a shape takes the text colour and an image keeps its colours, or the tint of its variable) and `bgPad` is the space between the image and the edge of the background, as a fraction of the side on each side (0-0.45, default 0.18). Example: `"acqua": { "type": "image", "src": "goccia", "tint": "white", "bg": "circle", "bgColor": "#C0392B" }`.
- `text`: text with markup that takes the place of `{name}`. `texts` (optional) gives the text in the other project languages, by code: `"texts": { "it": "[pino]{color=green}" }`; a missing language or an empty text uses `text`.
- `color`: a colour usable by name in every colour property; a standard name (`red`) redefined here changes in the whole project.
- `value`: constant text or number, usable in texts and formulas. `values` (optional) gives the value in the other languages, like `texts`: texts and formulas without `=` use it, formulas with `=` always use `value`.

A card field with the same name as a variable wins over the variable.

`export` (optional) remembers the options of the last export, with one key per kind: `images`, `pdf`, `tts`, `cut` (cutting plotters). The app writes it when exporting; the option names are in `src/shared/export.ts` and their meaning in docs/specifica.md, section 9. Under `named` are the named profiles, each with `name`, `kind` and `options`. The project's `export/` folder holds the exported files and can be regenerated.

`languages` (optional) lists the project languages as two- or three-letter codes, with an optional variant (`pt-BR`); the first is the main one, that of the columns without `@`. With fewer than two languages the project has a single language. `names` (optional, in the project and in each set) gives the name in the other languages, by code; a missing name is the one of the main language. See docs/specifica.md, 7.1.

```json
"languages": ["en", "it"],
"names": { "it": "Assedio" },
"sets": [{ "name": "Heroes", "template": "hero", "names": { "it": "Eroi" } }]
```

`imagesFolder` (optional) is the folder under `assets/` where the app puts new images: added, dragged from the computer or downloaded. It can be nested (`images/heroes`); without the field it is `images`. Imported icons do not follow it.

```json
"imagesFolder": "images/heroes"
```

`order` (optional) remembers the order chosen by hand by dragging the sidebar entries, with one key per list: `templates`, `styles`, `variables`. Without the key the list is alphabetical; names that do not appear go to the end, alphabetically. The order of the sets is that of `sets`. Under `groups` are the groups of styles and variables in the sidebar, by name: `"groups": { "variables": { "gold": "Resources" } }`; a missing entry has no group.

```json
"order": { "variables": ["sword", "shield", "red"] }
```

## Data sheets

- The first row holds the headers; every following row is a card.
- `amount` is the number of copies (1 when empty or missing).
- A header with the name of a template layer replaces its value; `layer.property` replaces another property (for example `name.color`). The column wins over a property written with a field in the template (see below).
- Empty cells keep the template value.
- `field@language` (for example `name@it`, `name.size@it`) is the translation of `field` into one of the project languages: it applies only when the cards are shown in that language, and an empty cell keeps the value of the main language.

### Why xlsx

The reference data file stays `.xlsx`. It is a public standard (ECMA-376, ISO/IEC 29500) and the format best read and written by Excel, Numbers, LibreOffice and Google Sheets. It also keeps several sets in one file, preserves formulas and has no encoding or separator problems.

- `.csv` is supported for a single set, but cannot hold several sheets and gives trouble in Excel with accents and the separator (comma or semicolon depending on the system language).
- `.ods` (OpenDocument, ISO/IEC 26300) is as open as xlsx and is read and written like xlsx: several sets in one file, and when saving only the cells of the columns with a header are rewritten (cells with the same text stay as they were, with formulas, formatting and notes). Excel handles it worse, though, which is why the recommended format stays xlsx. It is chosen when the project is created, or by changing `dataFile` in `stella.json`.

## Templates

One JSON file per template in `templates/`. Units are millimetres, text size is in points. Each layer lists only the properties that differ from the defaults: the full list is in `src/shared/model/template.ts` and the defaults in `src/shared/model/normalize.ts`.

```json
{
  "name": "character",
  "width": 63,
  "height": 88,
  "bleed": 3,
  "cornerRadius": 3,
  "front": [
    {
      "type": "text",
      "name": "name",
      "x": 6,
      "y": 4.5,
      "w": 51,
      "h": 9.5,
      "size": 14,
      "weight": 800,
      "fit": "shrink"
    },
    { "type": "image", "name": "cover", "x": 4, "y": 15.5, "w": 55, "h": 31, "src": "{name}" },
    {
      "type": "shape",
      "name": "band",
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

- A derived template has a format of its own: see below.
- Optional: `kind`, the kind of component (`card` by default, `token`, `tile`, `board`, `die` for a die face, front only, `back` is not used (with `die`: `d2` coin, `d3`, `d4`, `d6` by default, `d8`, `d10`, `d12`, `d20`; the template takes the shape of the face: triangle for d4, d8 and d20, kite for d10, regular pentagon for d12, circle for d2, square for d3 and d6; one row of the set per face, two per face on the d3), `standee` for an upright figure on a transparent background whose back is the front mirrored: `back` is not used): it changes the words in the app ("+ Token", "6 faces") and the object proposed in the Tabletop Simulator export when `objects` does not name the set. `backFromFront` (`true`: the back is drawn with the front layers, not mirrored, and `back` is kept aside; new tokens start with it, the lock of **Back** in the template properties turns it off), `shape` (`rect` by default, `ellipse`, `hexagon`, `path` with `shapePath`, an SVG path in 0–1 coordinates of the card), `shapeRotation` (0, 90, 180, 270: turns only the outline; with 90 and 270 the shape is drawn with the sides swapped, so `width` and `height` are usually swapped too), `shapeFlipH` and `shapeFlipV` (mirror the outline) and `guides` (`{ "x": [mm...], "y": [mm...] }`, the editor's manual guides; `"locked": true` locks them on the canvas).
- The first layer of the list is the one on top.
- Types: `text`, `image`, `shape` (`rect`, `ellipse`, `polygon`, `star`, `line`, `path`), `grid`, `group` (with `children`), `value`, `snap`. A `line` goes from the centre of the left side to the centre of the right side of its box, rotated by `rotation`: `w` is the length; `bend` (0 by default) curves it, in mm: how far the middle of the line moves from the straight line, towards the bottom of the box (upwards if negative); `bendShift` (0) moves the middle of the curve along the line, towards the end if positive. A `path` has in `path` the outline in 0–1 coordinates of the box, taken from the silhouette of an image or written by editing the points; `radius` rounds all its corners, and `corners` (optional, `{ "2": 3 }`) rounds single points: segment index of the point → radius in mm, only for a point between two straight segments.
- A `grid` draws in its box `rows` × `columns` equal cells: `cell` (`square`, `circle`, `hex`, `triangle`, `diamond`, `path` with `cellPath`, an SVG path in 0–1 coordinates of the cell), `cellRotation` (degrees: turns the shape of each cell around its center, not the content), `interlock` (honeycomb, alternating triangles, diamonds and circles in the gaps between the others, brick-laid squares), `orientation` of the hexagons (`pointy`, `flat`), `cellRatio` (width/height of squares, circles and diamonds), `gap` (negative too: the cells overlap) and `padding` in mm, `rowGap` (null by default: the gap between rows is `gap`; a number in mm makes it different, and `gap` then applies only between columns), `zoom` (1 = the largest grid that fits the box without distorting the cells), `alignX` and `alignY` (`start`, `center`, `end`), `clip`, `radius` of the cells; `fill` and `stroke` of the cells, `background`, `border` and `backgroundRadius` of the background; `content` is the name of a group on the same side repeated in every cell (drawn in the first, moved in the others), with the fields `cell.index`, `cell.row`, `cell.column`, `cell.count`, `cell.random`; `cellRules` is a list of cell rules, applied in order (a later one wins): `when` is the condition, a formula with the card fields and the `cell.*` fields (the leading `=` can be left out), and where it is true the cell takes `fill` (null: none), `stroke` (null: none), `radius` or `hidden` (true: the cell, its content and its snap point are not drawn), and `values` gives a value to content layers by name (`{ "icon": "sword" }`: the main value, written as a formula with the fields and `{cell.*}`); missing properties stay those of the grid, for example `{ "when": "=MOD({cell.index}; 5) = 0", "fill": "#C62828" }`. `writable` (true) on the grid lets the players write a short note in its cells on the game table (double-click); a rule with `writable` true or false makes only its cells writable or not. Geometry in `src/shared/model/grid.ts`.
- The column with the layer's name replaces its main value: the text for `text`, the file for `image`, the fill for `shape` and `grid`, the visibility for `group` and `snap`.
- Tabletop Simulator: the template can have `ttsTags`, the tags of each component separated by commas (`{field}` allowed, for example `"{type}, card"`). Any layer can have `snap`, a snap point exported at the centre of the layer (at the centre of every cell for a `grid`): `{ "tags": "building", "rotated": true, "angle": null }`. `tags` are separated by commas and accept `{field}`: the point attracts only objects with one of those tags. With `rotated` the object that snaps also takes a rotation, `angle` in degrees clockwise, or the layer's own rotation when `angle` is `null`. A `snap` layer is only a snap point at the centre of its box (6 × 6 mm by default): the editor shows it as a crosshair and it is never printed. Snap points come from the front.
- A `group` with `layout` (`row`, `column`, `grid`) or with `repeat` other than 1 saves its own box (`x`, `y`, `w`, `h`): the children are laid out inside it with `gap`, `columns`, `justify` and `alignItems` (`start`, `center`, `end`). `repeat` is a number or a field, such as `"{strength}"`; the copies are not saved.
- A `group` with `combine` (`union`, `intersect`, `subtract`, `exclude`; `none` by default) draws its visible shapes (all kinds except `line`, and nested combined groups) as one shape: union, intersection, the bottom child (last in the list) minus the others, or the areas covered by an odd number of shapes. The result has the look of the bottom shape (fill, stroke, shadow, opacity, blend, fade); the other children are drawn on top. With `combine`, `clip` is ignored and `radius` (0 mm) rounds every corner of the result. Curves are turned into segments within 0.01 mm. Geometry in `src/shared/model/combine.ts`.
- In texts and file names, `{field}` takes the value of that column of the same row.
- In a project with several languages a `text` layer with a fixed source can have `texts` and a `value` layer with a fixed source `values`: the text or value in the other languages, by code (`"texts": { "it": "forza" }`). A missing or empty language uses `text` or `value`. In a derived template, a layer that changes `text` without also giving `texts` loses the translations of the base.

### Properties from fields

A number or true/false property of a layer can be written as a text with a field, or as a formula, instead of its value: `"rotation": "{orientation}"`, `"opacity": "=IF({rare}; 1; 0.5)"`, `"visible": "{shown}"`. On each card it takes the value of the field, read as in a `layer.property` column (so `50%` works for the opacity); an empty result keeps the default of the property, which is also what the template shows without data. Colours and texts already accept fields. A `layer.property` column wins over the field. In the app, the number fields of position, size, rotation and opacity accept `{field}` or `=formula`; typing a number removes it. In memory the texts are in `bound` (`{ "rotation": "{orientation}" }`) and the property keeps its default.

### Derived templates

A derived template has `extends` with the name of the base template and in `changes` only the differences. It inherits the rest: a change to the base reaches the derived templates, except for the properties the derived one changed. A derived template can in turn be a base.

```json
{
  "extends": "character",
  "changes": {
    "template": { "cornerRadius": 5 },
    "layers": {
      "band": { "fill": "#B3261E" },
      "name": { "color": "#FFD27A", "y": 70 },
      "crest": { "visible": false }
    },
    "added": [
      {
        "side": "front",
        "after": "name",
        "layer": { "type": "image", "name": "flame", "x": 4, "y": 4, "w": 8, "h": 8 }
      }
    ]
  }
}
```

- `changes.template`: the template properties that change, among `kind`, `bleed`, `safeMargin`, `cornerRadius`, `shape`, `shapePath`, `shapeRotation`, `shapeFlipH`, `shapeFlipV`, `guides`, `labelField`, `ttsTags`. The card size (`width`, `height`) is always that of the base.
- `changes.layers`: by name of the base layer, the changed properties. A compound property (stroke, shadow, value source) is written in full.
- `changes.added`: layers that exist only in the derived template, in the order they are inserted. `side` is `front` or `back`; `parent` the name of the inherited group that contains them (missing: top level of the side); `after` the layer after which they come in the list, that is right below it (missing: on top).
- Inherited layers cannot be deleted or reordered: to remove them from the card write `"visible": false`. Their names are those of the base, and so are the columns.
- When a layer is renamed in the base, Stella updates the differences of the derived templates. A difference for a layer the base no longer has is ignored and Stella reports it.
- Stella 1.1 and earlier do not read derived templates.

### Template per card

An optional `template` column in the sheet chooses the template of a single card; empty means the template of the set. The chosen template must have the size of the set's one, because the cards of a set are printed together; otherwise the card uses the set's template and Stella reports it.

