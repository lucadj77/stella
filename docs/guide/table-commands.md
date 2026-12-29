# Programming the game table

This manual teaches how to write the files of the Stella game table by hand: the table (`.table`) and the bots (`.bot`). It is meant for people who have never programmed and want to understand what each line does, instead of relying on **Prepare the table** or on an AI agent.

The first part is a set of **lessons**: line by line, you build the table of *Marvels*, the Stella example game. The second part is the **reference**: every command, grouped by topic, to look up when you need it.

You don't need to know anything about programming. You only need some patience with quotes and spaces.

## Before you start

### What you need

- Stella, with the **Marvels, complete** project: on the start screen, **Explore the example › Marvels, complete**. The project already has a finished table, `Marvels`: keep it for comparison and write yours in a new table.
- A place to write. There are two:
  - in Stella: open the table, **Prepare the table**, then **Code**. ⌘S / Ctrl+S saves, Esc goes back to the table, which restarts with the new text;
  - in any text editor (Notepad, TextEdit in plain text mode, Visual Studio Code): the file is `tables/<name>.table` in the project folder. Stella reads it again when you reopen the table.

To create the empty file: **Playtest** area, **New game table**, give it a name (for example `Test`), then **Prepare the table › Code** and delete what is there.

### How to read a line

A table file is a list of lines. Each line is a **command**: the first word says what it does, the others complete it.

```table
deck Specimens/1?side=back 440,0 name=specimens "Specimens"
```

- `deck` is the command: a deck;
- `Specimens/1?side=back` is the card to show: the `Specimens` set, row 1, from the back;
- `440,0` is the position, in millimetres, from the top left corner of the area: 440 mm to the right, 0 mm down;
- `name=specimens` is an **option**: a word, a `=` and a value, with no spaces around the equals sign. Options can be written in any order;
- `"Specimens"` in quotes is a **text**: here the label the table writes under the deck. A text can contain spaces, the other words can't.

Capital letters matter in set and column names (`Specimens`, not `specimens`), not in commands.

### Comments

A line that starts with `//` (or `#`) is a **comment**: the table ignores it. It is there for you, to remember what the line below does. A comment can also go at the end of a line, after a space:

```table
// The exhibition in the middle of the table
players 2-4   // from two to four players
```

**Prepare the table** keeps comments where they are when it saves. Comment a lot: in a month you won't remember why you wrote `gap=6`.

### Indented lines

Some commands open a **block**: the lines below, written further to the right (with two spaces in front), belong to it. This happens with automations, variants (`when`) and bots:

```table
automation "Refill the market"
  on step.end "Buy or trade"
  refill @market from=@specimens face=up
```

The block ends at the first line that goes back to the margin. Always use the same number of spaces; tabs work, but mixing them with spaces is confusing.

### When something goes wrong

If the table doesn't understand a line, it doesn't stop: it skips it. In **Code** the lines it doesn't understand are listed, and the bar above the table says how many there are, with a button that opens the code. In the same way the bar warns about cards it cannot place (`card Set/5` when the set has only three rows, `card Set/Name=X` when no row has that value) and about cards placed more times than the copies of the set, with the number of players of the game: the **⚠ N cards to fix** button opens the code, which lists them at the top and colors their lines. Check first of all:

- quotes: every `"` needs its partner;
- spaces: `name=specimens` is fine, `name = specimens` is not;
- names: `@market` must match a grid or a piece with `name=market`;
- indentation: the lines of an automation must be further right than the `automation` line.

[Chapter 12](#12-finding-mistakes) also explains `stella check`, which checks the file from the terminal and finds mistakes the table can't see, such as a misspelt set.

## Part 1 — Lessons

### 1. The first table

Write this in the empty file:

```table
// My Marvels table
players 2-4
color #2E3B40

area common "Exhibition"
card Board/1 0,0
```

Save and go back to the table. You see the board on a dark blue surface.

Line by line:

- `players 2-4`: 2 to 4 people play. With a single number (`players 2`) the number is fixed. Without this line it is 1-4;
- `color #2E3B40`: the colour of the table surface, as a code or as the name of a project colour;
- `area common "Exhibition"`: starts a **common area**, the one in the middle, called Exhibition. Everything you write below is in this area, until you start another one;
- `card Board/1 0,0`: a single card, row 1 of the `Board` set, in the top left corner of the area.

Measurements are always **millimetres from the top left corner of the area**, not of the table. Stella lays out the areas: the common ones one below the other, the players' ones below them.

A card reference can be written in several ways:

| Written as | What it means |
| --- | --- |
| `Specimens/1` | row 1 of the Specimens set |
| `Specimens/name=Golden jellyfish` | the first card with that value in the `name` column (in the table, spaces are written `%20`: `Specimens/name=Golden%20jellyfish`) |
| `Specimens/1?side=back` | the same card seen from the back |
| `Specimens/1-4` | rows 1 to 4 (where more than one is needed, as in `row` and `hand`) |

### 2. A deck, a grid, a zone

The Marvels market has four face-up specimens taken from the deck. Add below the board line:

```table
deck Specimens/1?side=back 440,0 name=specimens "Specimens"
grid market 74.8,97.9 1x4 cell=Specimens gap=6 snap
fill market all from=@specimens face=up
zone 510,0 63x88 name=discards "Discards"
```

- `deck` creates a deck with **all the cards of the set** that are not already on the table, shuffled. The card written there only says which set and which face to show. `name=specimens` gives it a name, so you can refer to it as `@specimens`;
- `grid market 74.8,97.9 1x4 cell=Specimens gap=6 snap` creates a **grid** called `market`: 1 row by 4 columns, cells as big as the Specimens cards, 6 mm apart; `snap` centres in the cell the card you drop there. By default a cell only accepts the cards of its set. Decimals are written with a point;
- `fill market all from=@specimens face=up` fills **at the start of the game** all the cells (`all`) with cards from `@specimens`, face up;
- `zone 510,0 63x88 name=discards "Discards"` draws a 63 × 88 mm rectangle, a place to leave discarded cards.

The `@` sign in front of a name means "the place called this". You will use it a lot: a **place** is a grid, a zone or a piece with a name.

Try changing `1x4` into `2x4` or `gap=6` into `gap=20` and see what happens. Changing the numbers is the fastest way to learn a command.

### 3. The players' areas

Each player has a hall with a cabinet of 3 × 3 specimens. Add at the end of the file:

```table
area player "Hall"
card Halls/{seat} 0,0
grid cabinet 110,0 3x3 cell=Specimens gap=4 snap
counter 0,110 value=8 name=purse "Florins"
hand "Hand" others=back
```

`area player` starts the **player area**: Stella repeats it for every seat, side by side. Each copy has its own `cabinet` grid and its own `purse` counter: when an automation writes `@purse`, it means the purse of the player it is talking about.

- `{seat}` becomes the seat number: player 1 gets `Halls/1`, player 2 `Halls/2` and so on. `{color}` becomes their colour;
- `counter 0,110 value=8 name=purse "Florins"` is a **counter**: a number that starts at 8 and that players change with + and −;
- `hand "Hand" others=back` is a **hidden area**: the hand. `others=back` says the other players see the backs. With `none` they only see how many cards there are, with `front` they see them face up. During the game its owner can show it to everyone with the button **Show Hand to the others**, above the table.

A hand does not need a player area: `hand "Hand"` written in a common area, or before any `area`, still gives every player a hand. If the game only uses the cards in hand that line is enough, and no empty box appears on the table.

The secret patron is dealt from a hidden deck. Add **in the common area** (below the discard zone):

```table
deck Patrons/1?side=back 580,0 name=patrons hidden "Patrons"
```

and **in the player area**, below the hand:

```table
hand "Patron" others=back from=@patrons count=1
```

`hidden` takes the deck off the table: it exists, but nobody sees it. `from=@patrons count=1` gives each player one card from that deck at the start.

There is also `area private`: an area repeated like the player's one, which the other players see covered until its owner shows it: with the eye in the top right corner of the area (crossed out only you see it, open everyone does) or with the button **Show … to the others** above the table. With `area private "Gang" hide=owner` it is the other way round: everyone sees it except its owner (in **Prepare the table**: **Private: everyone but the player sees it**). Moves made in a private area show in the **Moves** panel only to those who see it; the admin sees everything.

### 4. Pieces, dice and supplies

In the common area add the die and the tokens:

```table
die Die 450,110 name=expedition "Expedition die"
supply Tokens/1 510,110 name=florins "Florins"
supply Tokens/2 550,110 name=florins3 "Florins worth 3"
supply Tokens/3 590,110 name=seals "Seals"
```

- `die Die …` is a die whose faces are the cards of the `Die` set. For a normal die you write the type: `die d6 0,0`, `die d20:red 0,0`;
- `supply` is a **supply**: a pile of identical pieces you take one at a time. Without `count=` it never runs out; with `count=20` there are 20.

Other useful pieces:

```table
piece pawn:{color} 60,110
bag 0,0 cube:red*10 cube:blue*5 "Bag"
note 0,140 "Notes"
```

- `piece` is a generic piece: `pawn`, `meeple`, `cube`, `disc`, with a colour after the colon;
- `bag` is a bag you draw from at random; `*10` means ten such pieces;
- `note` is a card players write on with a double click.

For these examples the coordinates don't matter much: if two pieces overlap, change the numbers.

### 5. Turns

So far the table is a free table: everyone moves whenever they like. To give the game an order, add, outside the areas (at the end of the file is fine):

```table
turns first=1
round "Round"
step "Expedition"
step "Buy or trade"
```

- `turns first=1`: players take turns and player 1 starts (`first=random` picks at random, `first=choose` lets someone choose);
- `round "Round"`: the rounds are called Round. With `max=10` the game ends after the tenth;
- `step`: the **steps** of each player's turn, in order.

The turn bar appears above the table: **Start the game**, then the round, the player whose turn it is in their colour, the current step, **Next step** and **End turn**.

A more complex game splits the round into **phases** with `phase "<name>"`: a phase can be in turns (`mode=turn`, the default), simultaneous (`mode=simultaneous`, everyone plays together and presses **Done**) or automatic (`mode=auto`, the automations play it and it passes by itself). The steps written after a `phase` belong to that phase.

```table
round "Year" max=4
phase "Income" mode=auto
phase "Actions"
step "Choose"
step "Play"
phase "Market" mode=simultaneous
```

A phase can also go around the players more than once, with `laps=<n>`, and have its own order, with `order=reverse` (from the last player to the first), `clockwise` or `counterclockwise`. For example, a game where everyone places a pawn for three laps, takes one back for three laps the other way round, then plays cards all together:

```table
phase "Place" laps=3
phase "Take back" laps=3 order=reverse
phase "Market" mode=simultaneous
```

The turn bar shows the lap («Lap 2/3»), and each lap is a new turn for `on turn.start` and `on turn.end`.

### 6. The first automation

An **automation** is a rule the table applies by itself. It has three parts:

1. **when** it starts: one or more `on` lines;
2. **whether** it really runs: zero or more `if` lines;
3. **what it does**: the actions, in order.

In Marvels whoever puts a specimen in their cabinet pays its cost. Write it like this:

```table
automation "Pay for the specimen"
  on enter @cabinet
  counter @purse -{card.cost}
  log "{player} buys {card.name} for {card.cost} florins"
```

- `on enter @cabinet`: when a piece **enters** the cabinet;
- `counter @purse -{card.cost}`: takes from the purse the `cost` value of the card that just entered. `{card.cost}` reads the `cost` field of the Specimen template, a Value layer. You can read any sheet column or template field this way;
- `log "…"`: writes a line in the game log. `{player}` is the player's name.

Try it: start the game, drag a specimen from the market to your cabinet and watch the purse go down. Everything the automation does goes into the log as a single move, signed ⚙ with its name, and ⌘Z / Ctrl+Z undoes it together with your move.

Now the second rule: at the end of the buying step the market is refilled.

```table
automation "Refill the market"
  on step.end "Buy or trade"
  refill @market from=@specimens face=up reshuffle=@discards
```

`on step.end "<step>"` starts at the end of that step. `refill` puts a card in every empty cell; `reshuffle=@discards` says that, when the deck runs out, the discarded cards become a new deck.

The most used moments are `game.start`, `round.start`, `turn.start`, `turn.end`, `step.start`, `step.end` and their versions for the game, the round and the phase (full list in the [reference](#automations-when-they-start)).

### 7. Conditions

`if` lines say when an automation should do something. **All** of them must hold.

A warning when a player can't buy anything any more:

```table
automation "Empty purse"
  on turn.start
  if counter @purse < 2
  message "{player} has only {@purse} florins: better to trade"
```

- `if counter @purse < 2`: the counter is less than 2. The comparisons are `<`, `<=`, `>`, `>=`, `=` and `!=` (different);
- `message` shows the text to all players; `{@purse}` writes the number of the counter.

With `else` you write what to do when the conditions **don't** hold, and with `else if` you add another case. The first branch whose conditions hold is the one that runs:

```table
automation "How is the purse"
  on turn.start
  if counter @purse < 2
  message "{player}'s purse is almost empty"
  else if counter @purse >= 10
  message "{player} is rich: {@purse} florins"
  else
  log "{player} has {@purse} florins"
```

After the comparison you can write a calculation instead of a number: `if count @cabinet >= 2 + {round}`, or a Stella formula after a second `=`, such as `if counter @purse >= =MAX(2; {players})`.

What you can check:

| Condition | True when |
| --- | --- |
| `if count @cabinet > 3` | there are more than 3 pieces in the place |
| `if empty @market` | the grid has at least one empty cell (`empty @market >= 2`: at least two) |
| `if placed @cabinet < 1` | no card has entered there in the current step |
| `if counter @purse >= 10` | the counter is at least 10 |
| `if hand > 5` | the player whose turn it is has more than 5 cards in hand |
| `if round = 9` | it is the ninth round |
| `if players = 2` | two people are playing |
| `if score >= 20` | the player has at least 20 points |
| `if calc rare >= 2` | a calculation ([lesson 9](#9-scores-and-calculations)) is at least 2 |
| `if variant "Expeditions"` | that variant is chosen ([lesson 10](#10-variants)) |

### 8. Blocking, asking, choosing

**Blocking a step.** In Marvels you buy only one specimen per turn. With `block` the table doesn't let the step end while the condition holds:

```table
automation "One specimen per turn"
  on step.end "Buy or trade"
  if placed @cabinet > 1
  block "You can put only one specimen in your cabinet per turn"
```

`block` works on the moments ending in `.end`: while the conditions hold the game stays there and the message appears. The administrator can always move on with **Correct…**.

**A button.** The *Trade* action gives 2 florins. Instead of changing the purse by hand, let's put a button in each player's hall. The automation has no `on` lines, because only the button starts it:

```table
automation "Trade"
  counter @purse +2
  log "{player} trades and takes 2 florins"
  next step
```

and, **in the player area**:

```table
button 0,170 "Trade" run "Trade" who=active when "Buy or trade"
```

- `run "Trade"` is the automation to run;
- `who=active`: only the player whose turn it is can press it (`who=admin` only the administrator, `who=2` only player 2);
- `when "Buy or trade"`: it works only during that step;
- `next step` moves to the next step (`end turn` ends the turn, `end game` the game).

With `key=T` the button is also pressed with the T key.

**Asking for confirmation.** An `ask` line in the automation asks "Are you sure?" before doing anything.

**Choosing a piece.** With `pick` whoever starts the automation chooses a piece with a click. The chosen piece becomes `@this` for the following lines. For example, a seal on a specimen in your own cabinet:

```table
automation "Place a seal"
  pick @cabinet "Which specimen gets the seal?"
  take 1 from=@seals to=@this
```

`take 1 from=@seals to=@this` takes a token from the seal supply and puts it on the chosen card. An automation can have only one `pick` line; if only one piece is possible, it takes it straight away.

`pick` accepts filters to narrow the choice. Only rare specimens, with two stars or more:

```table
  pick @cabinet if="{card.rarity} >= 2" "Which rare specimen?"
```

`if=` runs a formula for each candidate: those for which it is true remain. The quotes are needed because the formula contains spaces. Other filters: `set=Specimens`, `face=up`, a column such as `family=Sea`, and `near=@<piece> dist=2` (only the pieces at most 2 cells from that piece, in the same grid).

Mind one detail: `move @this to=…` moves the pieces lying **on** the card, not the card. `@this` is mostly used as a destination (`to=@this`) or as a place to count (`if count @this > 0`).

### 9. Scores and calculations

The score sheet opens with the **Scores** button above the table, and by itself at the end of the game. Each `score` line is a row of the sheet, calculated for each player:

```table
score "Specimens" =SUM(cabinet.points)
score "Rare specimens" =COUNT(cabinet, rarity=3) * 2
score "Patron" manual
```

- `SUM(cabinet.points)` adds up the `points` field of the cards in the player's cabinet;
- `COUNT(cabinet, rarity=3)` counts the cabinet cards with `rarity` equal to 3;
- `manual`: the row is written by hand by the player or the administrator.

After the `=` there is a Stella formula: you can use `IF`, `MAX`, `ROUND` and the others, with a semicolon between arguments. In scores a place is written **without** `@` (`cabinet`, not `@cabinet`), while a counter's number is written with `@`: `@purse`. Special places: `area` (the player's areas), `hand` (their hand), `common`, `table`.

A counter with `score` shows the player's total instead of its number:

```table
counter 0,140 score "Points"
```

A **calculation** (`calc`) is like a score, but it doesn't go into the sheet: it is there for automations.

```table
calc rare = COUNT(cabinet, rarity=3)

automation "Rare collection"
  on turn.end
  if calc rare >= 3
  message "{player} has {calc.rare} rare specimens!"
```

`score` and `calc` lines go outside the areas, like turns.

### 10. Variants

The same table can serve several variants. Marvels has an expansion, the expedition map:

```table
variant "Expeditions"
```

This line creates a **switch**, off by default, chosen at the start of the game in the **Game** menu. The lines that apply only with the switch on go into a `when` block:

```table
area common "Exhibition"
// …the usual lines…
when "Expeditions"
  card Map/1 0,310
```

A variant can have several options: `variant "Length" "Normal" "Short"` (the first is the default), and the `when "Short"` block applies only with that option. `when` also checks the number of players:

```table
when players = 2
  cell market 1,4 accepts=none
```

With two players the fourth market cell accepts no cards. With `when not "Expeditions"` the block applies when the switch is off.

In automations you use `if variant "Expeditions"`. Where a number is needed you can write a calculation in braces, such as `count={players * 3}`.

### 11. The first bot

A **bot** plays a seat of the table by itself. It is written in a separate file, `tables/bot/<name>.bot`, or in **Prepare the table › Bots**. Here is the Marvels *Collector* bot:

```bot
bot "Collector" table="Marvels" wait=1

rule "Roll the die" step "Expedition"
  roll @expedition

rule "Buy the most valuable specimen" step "Buy or trade"
  if counter @purse >= 2
  move 1 from=@market where=cost<=4 best=points least=cost to=@cabinet cell=empty
```

- `bot "Collector" table="Marvels" wait=1`: the bot's name, the table it is for and one second of pause between moves;
- `rule "…" step "Expedition"`: a **rule**, valid only in that step. It takes the same `if` lines as automations;
- `move 1 from=@market … to=@cabinet cell=empty`: moves one card from the market to an empty cell of the cabinet.

The words between `from=` and `to=` say **which** card: `where=cost<=4` keeps only those costing at most 4, `best=points` picks the one with most points and, on a tie, `least=cost` the cheapest. If several cards are still tied, chance decides. The words after `to=` say **where** it goes.

The bot plays the first valid rule in the file (with `pick=random` a random one, with `pick=score` the one that raises its score the most). After the rule it moves to the next step or ends the turn.

To let it play: **Game › Names and colors** (or **Players and bots…** next to **Start the game**) and choose the bot for a seat. **Pause bots** and **One move**, in the turn bar, let you follow its moves one at a time.

### 12. Finding mistakes

When a line doesn't work:

1. see whether the table lists it among the lines it doesn't understand (bar above the table or **Code** panel): if so, it is a writing mistake. Compare it with the [reference](#part-2--reference);
2. if the line is understood but does nothing, check the names: does `@cabinet` exist? Is the step `"Buy or trade"` written exactly like that?
3. for an automation, add a `log "got here"` line at the top: if it doesn't appear in the log, the problem is in `on` or `if`;
4. narrow it down: comment out half of the lines with `//` and see which half causes the problem.

From the terminal, `stella check <project folder>` checks the whole project, tables and bots included: lines it doesn't understand (in every variant and player count), sets the project doesn't have, cards the set doesn't have or placed more times than its copies, missing calculations, wrong formulas, places the table doesn't have and, in bots, steps and buttons that don't exist. How to run it is explained in [cli.en.md](../cli.en.md).

## Part 2 — Reference

In the descriptions: `<name>` is a value to write in place of the word in angle brackets, `[…]` is an optional part, `a|b` means "a or b". Measurements are in millimetres, `x,y` coordinates start from the top left corner of the area.

### General lines

| Line | What it does |
| --- | --- |
| `// text` or `# text` | comment, ignored; also at the end of a line, outside quotes |
| `players <n>` or `players <min>-<max>` | how many play, 1 to 12; 1-4 by default |
| `color <colour>` | colour of the table surface (code or project colour) |
| `rotation <degrees>` | how far Q, E and the Rotate commands turn (1-180, 90 by default; 60 for hexagonal tiles) |
| `question "<text>" scale [<min>-<max>]` | question of the end-of-game form, with a scale (1-5 by default, at most 21 values) |
| `question "<text>" choice "<a>" "<b>"…` | question with a choice between at least two answers |
| `question "<text>" text` | question with a free answer |

### Areas

| Line | What it does |
| --- | --- |
| `area common ["<label>"]` | a common area; common areas sit one below the other, centred |
| `area player ["<label>"]` | the player area, repeated for every seat |
| `area private ["<label>"] [hide=owner]` | like `player`, but the others see it covered until the owner shows it; with `hide=owner` everyone sees it except the owner |

`area` options: `size=<W>x<H>` (minimum size), `grow` (the area grows when a piece is left on its edge, and the areas around it move). Lines written before the first `area` go into a common area.

Inside a player area:

- `{seat}` becomes the seat number (from 1), `{color}` its colour;
- `{seat:<a>|<b>|<c>}` becomes the seat's entry: the first for player 1, the second for player 2 and so on (`deck {seat:Red|Green|Blue} 0,0` gives each player their own set).

### Setup elements

These are the same lines as the ` ```setup ` diagram of documents.

| Line | What it does |
| --- | --- |
| `card <card> <x>,<y>` | a single card |
| `deck <card> <x>,<y>` | a deck with all the copies of the set not yet on the table |
| `row <cards> <x>,<y> [gap=<mm>] [direction=right\|down]` | a row of cards (comma-separated list, ranges such as `1-3`) |
| `hand <cards> <x>,<y> [spread=<degrees>]` | cards fanned out (in a common area) |
| `zone <x>,<y> <W>x<H> ["<label>"]` | a rectangle, a place to leave pieces |
| `shape rect\|ellipse\|polygon\|star <x>,<y> <W>x<H> [sides=<n>] [inner=<n>%]` | a drawn shape |
| `text <x>,<y> [width=<mm>] "<text>"` | a text |
| `arrow <x>,<y> -> <x2>,<y2> ["<label>"]` | an arrow (options `bend=`, `shift=`, `heads=end\|start\|both\|none`, `size=`, `thickness=`) |
| `image <file> <x>,<y> [width=<mm>]` | an image from the assets |

Common options:

- `name=<name>`: the name to refer to it as `@<name>` (letters, digits, `-` and `_`);
- `rotate=0|90|180|270`; `scale=<n>%` (cards); `label=top|bottom|left|right` (where the label goes);
- `lock`: it can't be moved by hand;
- zones and shapes: `fill=`, `stroke=`, `thickness=`, `line=solid|dash|dot`, `radius=`, `opacity=`;
- zones: `hidden` takes it off the table, like a `counter … hidden`: during the game the zone and the pieces on it are not shown and do not widen the area, while setting up the table they are. Automations move pieces there and take them back with `@<name>` (for example discards, with `name=discards`);
- texts: `size=200%` (the size compared with the default), `bold`, `italic`, `color=`, `stroke=`; `visible` keeps it on the table during the game, under the pieces (without it, texts show only with **Show texts**);
- `"<label>"` in quotes at the end.

Deck options:

| Option | What it does |
| --- | --- |
| `count=<n>` | how many cards |
| `hidden` or `leftover=box` | the deck is not shown on the table (after the `fill` lines) |
| `shuffle=no` | not shuffled: sheet order, first row on top |
| `where=<column><comparison><value>` | only the cards that pass the comparison (`=`, `!=`, `<`, `<=`, `>`, `>=`); another deck of the same set takes the others |
| `with=<set>,<set>` | shuffles in the cards of other sets |
| `each` | each player gets a full copy of the set (deck-building starting decks) |
| `stack=yes` | a pile that takes what you drop on it (also on `card` and `supply`) |
| `split=<n>` | splits it into n nearly equal piles, side by side |

### Grids, cells, snapping

| Line | What it does |
| --- | --- |
| `grid <name> <x>,<y> <R>x<C> cell=<set>\|<W>x<H> [gap=<mm>] [snap] [on=@<name>]` | a grid of R rows and C columns; cells as big as the set's cards (which by default accept only that set) or in mm; with `on=@<name>` it sits on that component (`x,y` from its corner), which stays locked |
| `cell <grid> all\|<r>,<c>\|<r>,<c>-<r>,<c> [options]` | changes the rules of some cells (counted from 1) |
| `fill <grid> <cells> from=@<deck> [face=up\|down\|any]` | at the start, one card per cell from that deck |
| `snap <x>,<y> [rotate=<degrees>] [accepts=…] [face=…]` | a point where pieces snap |
| `snapgrid <W>[x<H>] [hex] [flat] [offset=<x>,<y>] [snap=center\|lines\|both] [hide] [color=<colour>]` | the snapping grid of the area, square or hexagonal |

`cell` options: `accepts=any|none|<set>,<set>` (what it accepts), `face=up|down|any` (turns the card to that face), `rotate=locked|free`, `tag=<tag>,<tag>`, `write` (players write a note in it with a double click).

`accepts=`, `face=`, `tag=` and `snap` also work on `zone` and `card`.

### Pieces

| Line | What it does |
| --- | --- |
| `piece pawn\|meeple\|cube\|disc[:<colour>] <x>,<y> [scale=<n>%]` | a generic piece; `scale=150%` makes it half as big again (also for `die` and `counter`) |
| `die d4\|d6\|d8\|d10\|d12\|d20[:<colour>] <x>,<y> [scale=<n>%] ["<label>"]` | a die with numbers |
| `die <set>[/<n>] <x>,<y>` | a die with the faces of a set |
| `counter <x>,<y> [scale=<n>%] [value=<n>] [color=<colour>] [score] [hidden] ["<label>"]` | a counter; `score` shows the points total; `hidden` hides it (only automations use it) |
| `supply <card or piece> <x>,<y> [count=<n>] [name=<name>] ["<label>"]` | a supply of identical pieces (endless without `count`) |
| `supply <card> on=@<grid> each [count=<n>]` | a supply in every cell of the grid |
| `bag <x>,<y> <piece>[*<n>] … [color=<colour>] [shuffle=no] ["<label>"]` | a bag you draw from at random |
| `note <x>,<y> [size=<W>x<H>] [color=<colour>] ["<text>"] [label "<label>"]` | a card to write on |
| `hand ["<name>"] [others=none\|back\|front\|flip] [from=@<deck> count=<n>]` | a hidden area of every player (hand, goals) with the starting cards, in any area |
| `button <x>,<y> ["<label>"] run "<automation>" [options]` | a button (see [Buttons](#buttons)) |

### Turns

| Line | What it does |
| --- | --- |
| `turns [order=…] [first=…] [pass=yes] [rotatefirst=yes] [marker=@<name>]` | players take turns |
| `round ["<name>"] [max=<n>]` | the name of the rounds; after `max` rounds the game ends |
| `phase "<name>" [mode=turn\|simultaneous\|auto] [laps=<n>] [order=reverse\|clockwise\|counterclockwise]` | a phase of the round; `laps` = how many times it goes around the players, `order` = its own order (turn-based phases only) |
| `step "<name>"` | a step of the turn (of the last turn-based phase, or of the whole turn) |

`turns` options:

- `order=clockwise` (default), `counterclockwise`, `choose` (at the end of a turn someone chooses who is next among those who haven't played yet), `free` (the choice is among all those who haven't passed, the same player included; **End of the round** closes it);
- `first=random|choose|<n>`: who starts;
- `pass=yes`: there is a **Pass** button, which skips the player until the end of the round;
- `rotatefirst=yes`: every round the first player is the next one;
- `marker=@<name>`: a named piece is the first-player marker and the table moves it by itself.

### Automations: structure

```table
automation "<name>"
  on <moment>                // when (more lines allowed)
  ask                        // optional: asks for confirmation
  pick @<place> …            // optional: lets someone choose a piece
  if <condition>             // optional: all must hold
  <action>                   // in order
  else if <condition>        // optional: another case
  <action>
  else                       // optional: when nothing holds
  <action>
```

An automation with no `on` lines is started only by a button. The moves of an automation go into the log as a single move and are undone together with the move that started it. A chain of automations (one starting another) stops after 20.

### Automations: when they start

| Line | Starts when |
| --- | --- |
| `on game.start` / `on game.end` | the game starts / ends |
| `on round.start` / `on round.end` | a round starts / ends |
| `on phase.start ["<phase>"]` / `on phase.end ["<phase>"]` | a phase (or that phase) starts / ends |
| `on turn.start ["<phase>"]` / `on turn.end ["<phase>"]` | a player's turn (or one in that phase) starts / ends |
| `on step.start ["<step>"]` / `on step.end ["<step>"]` | a step (or that step) starts / ends |
| `on enter @<place>` | a piece enters a grid, a zone or a named piece; `@common` and `@area` are the common areas and the player's ones |
| `on leave @<place>` | a piece leaves it |
| `on flip @<place>` | a card already there is turned over (once per card) |
| `on counter @<name>` | that counter changes |
| `on deck.empty @<deck>` | the last card of that deck is taken |

`on enter`, `on leave` and `on flip` accept the piece filters (`set=`, `face=`, `<column>=<value>`) and `step "<step>"` or `phase "<phase>"` to apply only in that step or phase: `on flip @grid set=productions face=down step "Stage"`, `on enter @common phase "Place"`. In these automations `@this` is the card that entered, left or was flipped, and `{card.<field>}` one of its fields, also in place names: `@supply-{card.type}`.

### Automations: conditions

Form: `if <what> [<comparison> <value>]`. With no comparison it means `> 0`. Comparisons: `<`, `<=`, `>`, `>=`, `=`, `!=`.

| What | What it measures |
| --- | --- |
| `count @<place> [filters]` | the pieces in the place (each card of a deck, the pieces of a supply; not counters, dice and notes) |
| `empty @<grid> [filters]` | the cells of the grid with no piece (with filters, with no such piece) |
| `placed @<place> [since=turn\|phase\|round\|game] [filters]` | the cards that entered it since the start of the step (or of the turn, the phase…) |
| `counter @<name>` | the counter's number |
| `hand` | the cards in hand of the player whose turn it is |
| `round` | the round number |
| `players` | how many are playing |
| `score ["<row>"]` | the player's total, or a row of the score sheet |
| `calc <name>` | a table calculation, for the player |
| `variant "<option>"` | the option or switch is chosen (`= 0` when it isn't) |

The place can also be `@table` (the whole table), `@common` (the common areas), `@area` (the player's areas) or `@hand` (their hand). The value after the comparison can be a number, a calculation with [fields](#fields-in-braces) (`< 6 + {round}`) or a Stella formula after `=` (`>= =MAX(2; {players})`).

### Automations: actions

| Action | What it does |
| --- | --- |
| `move @<from> to=@<to> [count=<n>\|all] [face=up\|down] [filters]` | moves pieces; from a deck or a supply it takes those on top (one from a supply, unless `count` says more); `to=@<named piece>` or `to=@this` puts them on that piece |
| `take <n> from=@<from> to=@<to>` | same as `move @<from> to=@<to> count=<n>` |
| `deal <n> from=@<deck> ["<hand>"] [each] [reshuffle=@<zone>]` | deals cards to the hand of the player whose turn it is (to everyone with `each`) |
| `refill @<grid> from=@<deck> [face=up\|down] [reshuffle=@<zone>]` | fills the empty cells; when the deck is empty, reshuffles the zone |
| `flip @<place> [face=up\|down]` | turns cards over |
| `rotate @<place> [90\|-90\|180] [each]` | rotates (degrees clockwise, 90 if missing) |
| `lock @<place> [each]` / `unlock @<place> [each]` | locks / unlocks the pieces |
| `raise @<place> [each]` / `lower @<place> [each]` | brings above / below the other pieces |
| `shuffle @<deck> [reshuffle=@<zone>]` | shuffles; with `reshuffle`, when the deck has run out it rebuilds it from the zone's cards |
| `counter @<name> +<n>\|-<n>\|=<n>` | changes the counter; the number can be a field: `-{card.cost}`, `={calc.total}` |
| `roll @<die>` | rolls the die |
| `log "<text>"` | a line in the log |
| `message "<text>"` | a message to everyone |
| `block "<text>"` | on an `.end` moment: the game doesn't go on while the conditions hold |
| `next step` / `end turn` / `end game` | next step / end of turn / end of game |

`each` means "every player's place", not only the one of the player whose turn it is. Filters keep only some pieces: `set="<name>"`, `tag=`, `face=up|down`, `shape=`, `color=`, `<column>=<value>`. For example `lock @table set="Sponsor"`.

Who an automation acts for: the player the place belongs to, otherwise the player whose turn it is or whoever moved. A button in a player area acts for that player.

### Ask and pick

- `ask` asks for confirmation before running the automation.
- `pick @<place> [filters] ["<question>"]` lets someone choose a piece of the place (also `@table`, `@common`, `@area`); the chosen piece becomes `@this`. Only one `pick` line per automation. Esc cancels. A bot chooses at random. Online, whoever made the move chooses, on their own screen.

`pick` filters, besides the usual ones:

| Filter | Keeps the pieces |
| --- | --- |
| `if=<formula>` | for which the formula is true (TRUE or a non-zero number); in quotes if it has spaces |
| `near=@<piece> [dist=<n>\|<from>..<to>] [diag=yes]` | in the same grid as that piece, at most n cells away (horizontally and vertically; also diagonally with `diag=yes`; 1 if `dist` is missing) |

In the `if=` formula: `{card.<field>}` of the candidate card, `{cell.grid}` (the grid's name), `{cell.num}` (the number at the end of the grid's name: 7 for `p7`), `{cell.row}`, `{cell.col}`, `{@<counter>}` and `{calc.<name>}` (calculated for that piece). If no piece passes the filters, the table says so and the automation doesn't run. After the choice, `{cell.num}` and the other fields are those of the chosen piece.

### Buttons

`button <x>,<y> ["<label>"] run "<automation>" [options]`

| Option | What it does |
| --- | --- |
| `size=<W>x<H>` | the size (30 × 10 mm by default) |
| `who=active\|admin\|<n>` | who can press it: the player whose turn it is, the administrator, player n |
| `key=<key>` | a letter, a digit or F1-F12 that presses it |
| `when "<phase or step>"` | it works only in that phase or step |
| `color=<colour>` | the colour (in a player area, the player's by default) |

### Scores and calculations

| Line | What it does |
| --- | --- |
| `score "<label>" =<formula>` | a calculated row of the score sheet |
| `score "<label>" manual` | a row written by hand |
| `calc <name> = <formula>` | a per-player calculation, outside the sheet, for automations (`{calc.<name>}`, `if calc <name>`) |
| `card score "<row>" [set=…] [template=…] [in=<place>,…] [line=row\|col] [self=yes] [filters] =<formula>` | points given to each single component, added up in that row of the sheet |

Terms in formulas (calculated for each player):

| Term | What it is worth |
| --- | --- |
| `COUNT(<place>[, <filter>…])` | how many pieces |
| `SUM(<place>.<field>[, <filter>…])` | the sum of a field of the cards (`value` for counters and dice); a cell with icons such as `{pt:2}` is worth its first number |
| `DISTINCT(<place>.<field>)` | how many different values (in `card score`) |
| `@<name>` | the number of a counter or the face of a die |
| `{<label>}` | a row of the sheet written above; `{<name>}` a calculation written before |
| `{round}`, `{players}`, `{seat}` | the round, how many play, the player's number |

The place is written without `@`: `area`, `hand`, `common`, `table` or the name of a grid, zone or piece. `<name>[<from>..<to>]` means all the numbered places `<name><n>` between the two numbers, such as `COUNT(p[@pos + 1..@goal], goods=water)` (write `@pos - 1` with spaces: `@pos-1` would be a name).

In `card score`, `{card.<field>}` is the component itself, and the terms also accept the groups around it in its grid: `line` (its line, if it is on the edge), `row`, `col`, `adjacent` (the 4 cells next to it), `around` (the 8 around it), `on` (the pieces on it), `grid`. The component itself doesn't count, unless `self=yes` or `+self` (`row+self`). `<group>[<n>].<field>` is the field of the n-th component of the group.

### Variants

| Line | What it does |
| --- | --- |
| `variant "<name>"` | a yes/no switch, off by default |
| `variant "<name>" "<option>" "<option>"…` | a choice between several options; the first is the default |
| `… when players <comparison> <n>` | at the end of `variant`: it exists only with those player counts |
| `when <conditions>` | opens a block of indented lines that apply only if the conditions are true |

`when` conditions: `players = 2` (also `!=`, `<`, `<=`, `>`, `>=`), `"<option>"` (chosen, or switch on), `not "<name>"`. Any line can go in a block, from an element to a whole area.

Where a number is needed: `count={players * 3}`, or a formula after `==`: `count==IF({players} = 2; 4; 3)`. `{variant "<name>"}` gives the chosen option (1 or 0 for a switch). In automations: `if variant "<option>"`.

### Fields in braces

| Field | Where | What it is worth |
| --- | --- | --- |
| `{seat}`, `{color}` | lines in a player area | the seat's number and colour |
| `{player}` | texts of `message`, `log`, `block` | the player whose turn it is |
| `{round}`, `{players}` | texts, conditions, formulas | the round, how many play |
| `{phase}`, `{step}` | texts | the current phase and step |
| `{score}` | texts, conditions | the player's total |
| `{@<name>}` | texts, conditions | the number of a counter or the face of a die |
| `{calc.<name>}` | texts, `counter`, conditions | a calculation for the player |
| `{card.<field>}` | automations with `on enter`, `on leave`, `on flip`, after `pick` | a field of the card (column or template field) |
| `{<variable>}` | texts, conditions | a project variable |

A field that doesn't exist stays written as it is: if a message shows `{card.cost}` instead of a number, the name is wrong or the card doesn't have that field.

### Special places

| Place | What it means |
| --- | --- |
| `@<name>` | the grid, zone or piece with that name (in a player area, the one of their seat) |
| `@table` | the whole table |
| `@common` | the common areas |
| `@area` | the player's areas |
| `@hand` | their hand (the hidden areas) |
| `@this` | the card that started the automation, or the one chosen with `pick` |

### Bots

A file `tables/bot/<name>.bot`, one bot per file.

```bot
bot "<Name>" [table="<table>", "<table>"] [pick=order|random|score|choose] [confirm] [wait=<seconds>]

calc <name> = <formula>

rule ["<label>"] [step "<step>"] [weight=<n>] [again]
  if <condition>
  <move>
```

| Header | What it does |
| --- | --- |
| `table=` | the tables it is for (without it, all) |
| `pick=order` | plays the first valid rule (default) |
| `pick=random` | a random valid rule, according to `weight` |
| `pick=score` | the one that raises its score the most |
| `pick=choose` | lets the person at the table choose among the possible moves |
| `confirm` | shows the chosen move and waits for **Confirm** |
| `wait=<seconds>` | pause between two moves (1 by default) |

A rule applies in its step (without `step`, in all of them) when all its `if` lines hold. `again` repeats it as long as it can. Moves run in order; a move that finds nothing to do stops the rule.

| Move | What it does |
| --- | --- |
| `take <n\|all\|line> from=@<place> to=…` | takes pieces (`line`: a whole row or column of the grid) |
| `play <n> from=hand to=…` | plays cards from the hand |
| `move <n\|all\|each> from=@<place> to=…` | moves pieces |
| `flip <n> @<place> face=up\|down` | turns cards over |
| `discard <n\|all\|=formula> from=hand [keep=<n>] to=…` | discards from the hand |
| `press "<button>"` | presses a table button |
| `pass` / `done` | passes / is done |
| an automation action | for example `roll @die`, `counter @purse +2` |

Before `to=`: where from, the filters (`set=`, `face=`, `<column>=<value>`) and the criteria. After `to=`: the destination (`to=hand` for the hand). `else to=…` is the fallback.

Criteria, applied in order (ties go on to the next criterion, in the end chance decides): `best=<field or formula>` (the highest), `least=` (the lowest), `median=`, `first`, `random`, `where=<expression><comparison><value>` (keeps only some).

Destination in a grid: `cell=first|random|empty|best=score|best=<formula>` (`best=score` tries every cell and keeps the one that raises the bot's total the most). On the destination side `{card.<field>}` is the card lying there and `{piece.<field>}` the piece being moved. `@this` is the last card played or flipped by the rule.

`either` and `cycle` open an indented group of alternative moves: `either` makes a random one (`weight=` for the odds), `cycle` one after the other.

A bot only sees what its seat sees: it picks hidden cards at random.

## The complete table of the lessons

```table
// The Marvels table, as built in the lessons
players 2-4
color #2E3B40

variant "Expeditions"

area common "Exhibition"
card Board/1 0,0
grid market 74.8,97.9 1x4 cell=Specimens gap=6 snap
fill market all from=@specimens face=up
deck Specimens/1?side=back 440,0 name=specimens "Specimens"
zone 510,0 63x88 name=discards "Discards"
deck Patrons/1?side=back 580,0 name=patrons hidden "Patrons"
die Die 450,110 name=expedition "Expedition die"
supply Tokens/1 510,110 name=florins "Florins"
supply Tokens/2 550,110 name=florins3 "Florins worth 3"
supply Tokens/3 590,110 name=seals "Seals"
when "Expeditions"
  card Map/1 0,310

area player "Hall"
card Halls/{seat} 0,0
grid cabinet 110,0 3x3 cell=Specimens gap=4 snap
counter 0,110 value=8 name=purse "Florins"
counter 0,140 score "Points"
hand "Hand" others=back
hand "Patron" others=back from=@patrons count=1
button 0,170 "Trade" run "Trade" who=active when "Buy or trade"
button 40,170 "Seal" run "Place a seal" who=active
when "Expeditions"
  piece pawn:{color} 60,110

turns first=1
round "Round"
step "Expedition"
step "Buy or trade"

score "Specimens" =SUM(cabinet.points)
score "Rare specimens" =COUNT(cabinet, rarity=3) * 2
score "Patron" manual
calc rare = COUNT(cabinet, rarity=3)

automation "Pay for the specimen"
  on enter @cabinet
  counter @purse -{card.cost}
  log "{player} buys {card.name} for {card.cost} florins"

automation "Refill the market"
  on step.end "Buy or trade"
  refill @market from=@specimens face=up reshuffle=@discards

automation "One specimen per turn"
  on step.end "Buy or trade"
  if placed @cabinet > 1
  block "You can put only one specimen in your cabinet per turn"

automation "Trade"
  counter @purse +2
  log "{player} trades and takes 2 florins"
  next step

automation "Place a seal"
  pick @cabinet if="{card.rarity} >= 2" "Which rare specimen gets the seal?"
  take 1 from=@seals to=@this

automation "Rare collection"
  on turn.end
  if calc rare >= 3
  message "{player} has {calc.rare} rare specimens!"
```
