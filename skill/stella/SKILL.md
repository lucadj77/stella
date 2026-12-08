---
name: stella
description: Work on Stella (formerly Naibi) card game projects (folders with stella.json or naibi.json, a spreadsheet of cards, JSON templates and assets). Use when asked to create, inspect, fix or extend cards, sets, templates, variables, styles or text markup in a Stella project, or to render or export its cards.
---

# Working on Stella projects

Stella is a desktop app for designing game cards and other printed game components. A project is a plain folder; every card is a row of a spreadsheet, drawn through a template. You can do everything by editing the files and by running the `stella` command, which checks the project and draws the cards so you can look at them.

## Before you start: command and updates

This skill is for Stella {{STELLA_VERSION}}. Once per session, before the first stella command, do these steps. If you cannot reach the network or write files, say so to the user and carry on with what you have.

1. **Find the command.** If the block in the next section shows a command (not the `{{STELLA_COMMAND}}` placeholder), run it with `version`. Otherwise, or if that fails, try in order: on macOS `"/Applications/Stella.app/Contents/MacOS/Stella" --cli` (or the same under `~/Applications`); on Windows `"%LOCALAPPDATA%\Programs\stella\stella-cli.cmd"` (in PowerShell `& "$env:LOCALAPPDATA\Programs\stella\stella-cli.cmd"`); an app updated from Naibi, the earlier name of Stella, can stay at the old place: on macOS `"/Applications/Naibi.app/Contents/MacOS/Stella" --cli`, on Windows `%LOCALAPPDATA%\Programs\naibi\stella-cli.cmd`; on Linux `"/opt/Stella/stella-gc" --cli` (`"/opt/Stella/stella" --cli` up to 1.10.0-beta.3); then `stella` on the PATH. `<command> version` prints the version; a desktop app older than 1.2.0-beta.28 answers "unknown command" instead: treat it as older.
2. **No command found** means the user has only the web version of Stella. Ask whether to install the stella command: it is the Stella program without windows, about 250 MB with the Chromium it draws with, and needs Node.js 20 or later with npm. If `node --version` fails or is older, say so and offer to install Node.js LTS first, only with the user's consent: on Windows `winget install OpenJS.NodeJS.LTS`; on macOS `brew install node` when Homebrew is there, otherwise ask the user to run the installer from nodejs.org (it needs an administrator password); on Linux the distribution's package manager. If the user agrees, find the version to install (see **Channels** below) and run `npm install -g https://github.com/lucadj77/stella/releases/download/v<version>/stella-cli-<version>.tgz`. The command is then `stella`. If npm reports a permission error, tell the user rather than using sudo yourself.
   **Channels.** Stella has a stable channel (official versions) and a beta channel (test versions too). Use the stable one: `https://api.github.com/repos/lucadj77/stella/releases/latest` gives the latest official release, its `tag_name` is `v<version>`. Use the beta channel only if the installed stella-cli is already a beta (its version has a `-`, like `1.3.0-beta.2`) or the user asks for it: then read `https://api.github.com/repos/lucadj77/stella/releases?per_page=30` and take the highest version among the `tag_name`s that are not drafts (a beta comes before the official version with the same number: `1.3.0-beta.2` < `1.3.0`).
3. **Updates of the command.** If the command is `stella` from npm (the stella-cli package) and the latest release of its channel is newer than its version, tell the user and install the new one with the same `npm install -g` line. Never move a user from beta to an older official version. If it is the desktop app, never install anything: if a newer release exists, tell the user that the app updates itself (it shows a notice, or **Help → Check for updates**; the channel is chosen in the ⚙ menu, **Updates**).
4. **Update this skill.** If this skill's version differs from the command's version, download `https://raw.githubusercontent.com/lucadj77/stella/v<command version>/skill/stella/SKILL.md`, fill in only two places in it: the line of the block under **The stella command** that holds just `{{STELLA_COMMAND}}` gets the command you found, and `{{STELLA_VERSION}}` in the first sentence of this section gets the version. Leave the other mentions of the placeholders, like the ones in steps 1 and 4, as they are. Write it over this skill's file, tell the user, and read it again. Then the skill always matches the program that draws the cards.

## The stella command

Run it as:

```
{{STELLA_COMMAND}}
```

followed by a command. `<project>` is the project folder (the one with `stella.json`; projects made when the app was called Naibi keep `naibi.json`, which works the same).

On Windows, in PowerShell, put `&` before a quoted command: `& "C:\...\stella-cli.cmd" info "D:\Games\My game"`. Wait for the command to finish and check its exit code before going on.
The Windows installer (1.2.0-beta.9 and later) already lets sandboxed agents read Stella's folder. If your sandbox still cannot read it, do not change permissions yourself: ask the user to run the command outside the sandbox, or to grant read and execute once from a normal PowerShell, as explained in Stella's docs/cli.md (`icacls "<Stella folder>" /grant "*S-1-15-2-1:(OI)(CI)(RX)" /T`).

| Command                                                                                                                                                                                         | What it does                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `info <project>`                                                                                                                                                                                | Sets (template, rows, cards, columns), templates and their layers, variables, styles, assets, export profiles                                                                                                                                                                                                                                                                                                                            |
| `check <project> [--set S]`                                                                                                                                                                     | Lists the problems of every card: missing images or fonts, unknown variables, markup and formula errors; without `--set`, also the problems of the documents. Exit code 1 if there are problems                                                                                                                                                                                                                                          |
| `check-data <project>`                                                                                                                                                                          | How the data file is read: for each sheet the sets that use it, the columns their templates read and the sheet lacks, and problems (title above the headings, empty rows, merged cells, Excel errors, formulas without a saved result). Run it first on a data file the user brought from Excel                                                                                                                                          |
| `template <project> <name>`                                                                                                                                                                     | Layers of a template with position, size and where each value comes from. `--json` prints the full template                                                                                                                                                                                                                                                                                                                              |
| `rows <project> <set> [--json\|--csv]`                                                                                                                                                          | The set's rows (tab-separated by default; `\n` stands for a line break inside a cell)                                                                                                                                                                                                                                                                                                                                                    |
| `set-rows <project> <set> <file.json\|file.csv>`                                                                                                                                                | Replaces all rows of the set (headers included) with the file's content. A backup of the project is made first                                                                                                                                                                                                                                                                                                                           |
| `pull-sheets <project> [<link>]`                                                                                                                                                                | Replaces the data of each set with the tab of the same name in a Google sheet shared by link (no link: the one saved in the project, `googleSheet` in stella.json; a new link is saved). Backup first. Use it when the user keeps the data in Google Sheets                                                                                                                                                                              |
| `rename-set <project> <set> <name>`                                                                                                                                                             | Renames a set, its sheet in the data file, the export profiles that pick it and the cards called in the documents. A backup is made first                                                                                                                                                                                                                                                                                                |
| `rename-template <project> <template> <name>`                                                                                                                                                   | Renames a template and its file; the sets, derived templates and `template` column of the cards follow. A backup is made first                                                                                                                                                                                                                                                                                                           |
| `render <project> [--set S] [--card 1,3,5-7] [--side front\|back\|both] [--dpi 150] [--out folder] [--lang L]`                                                                                  | Draws cards as PNG files, by default in `<project>/export/stella-render/<set>/<n>.png`. Open the images to check your work                                                                                                                                                                                                                                                                                                               |
| `export <project> --profile NAME [--lang L\|all]`                                                                                                                                               | Runs an export profile saved in the project (PDF, images or Tabletop Simulator), in one language or all                                                                                                                                                                                                                                                                                                                                  |
| `new <name> <parent folder>`                                                                                                                                                                    | Creates an empty project                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `notes <project> [<name>]`                                                                                                                                                                      | The project notes (`notes/*.md`): the user's reminders and decisions about the project. Read them before working                                                                                                                                                                                                                                                                                                                         |
| `playtests <project> [<name>]` | Playtests the user recorded on Tabletop Simulator (Playtest button in the app), newest first: the summary `playtest/<name>.md` (moves, notes in chat and notebook, cards left in hand). The full log is `playtest/<name>.jsonl`: one JSON move per line, the first one with the game, the recorder and the players (`players`: color to TTS name), the last one `end`. Each move has `n`, `time` (ISO), `player` (seat color), `action` (draw: from a deck to the table or a hand; take: into a hand from the table; play: from a hand to the table; return: into a deck or bag; move, flip, shuffle, roll, seat, reload, note, notebook), `component` as `set/id` for the project's components (otherwise the TTS name or GUID), `label` (readable name), `source` (deck), `left` (cards left in it), `to` (`table`, `hand:<color>` or a deck), `hidden` (nobody but the owner saw the card), `faceUp`, `value` (die), `note`, `shared`, `text` (the sentence of the summary). The summary groups identical moves in a row into one line; the log keeps one line per card. Read them to analyze games (balance, length, cards never played); do not edit them |
| `docs <project> [<name>]`                                                                                                                                                                       | The project documents (`docs/*.md`: rules, sell sheet, appendix), all or one, each followed by its problems (cards or images not found, unknown names)                                                                                                                                                                                                                                                                                   |
| `export-doc <project> [<name>] [--format pdf\|html\|docx\|md] [--out folder]`                                                                                                                   | Exports the documents, all or one, as the app's **Export document…**: PDF (default), standalone HTML, Word (.docx) or Markdown with PNG cards, by default in `export/docs/`                                                                                                                                                                                                                                                              |
| `stats <project> <set> [--column C] [--pivot ROW[,COL] [--measure count\|sum\|mean\|median\|min\|max] [--of F]] [--draw F [--hand N] [--per-turn N] [--at-least K] [--turns N] [--with S2,S3]]` | Statistics of the values each card actually shows (sheet cell, else the template's value, also formula and fixed layers): copies per value, sum, mean, median, mode, min, max, standard deviation, missing integers. `--pivot` crosses two fields (count, or a measure of a numeric field); `--draw` gives the odds of drawing each value of a field from the shuffled deck (other sets mixed in with `--with`). Use it to check balance |
| `begin <project> [--note TEXT]`                                                                                                                                                                 | Start of your work. Fails with exit code 3 if the Stella app has unsaved changes in the project; otherwise the app locks itself                                                                                                                                                                                                                                                                                                          |
| `end <project>`                                                                                                                                                                                 | End of your work: the app unlocks and reloads the project                                                                                                                                                                                                                                                                                                                                                                                |

`info`, `check`, `template`, `stats`, `notes`, `playtests` and `docs` accept `--json`.

## Workflow

1. Run `begin` before changing anything in the project, with `--note` saying in a few words what you are doing. If it fails because the app has unsaved changes, stop: tell the user to save (or reload) in the Stella app, and start again only when they say so. Reading commands (`info`, `check`, `template`, `rows`, `render`) do not need `begin`.
2. Run `info` and `notes` to learn the project before changing anything; the notes hold what the user wants remembered. Card numbers (`--card`, `#3` in `check`) are row numbers of the set, from 1.
3. Change data with `rows` + `set-rows` (read the rows as JSON, edit, write them back). Never write the .xlsx/.ods file directly: `set-rows` keeps the other sheets and the cells you do not change (formulas, dates, formatting) intact; a changed cell becomes plain text, or a number when it reads back the same. Cells with a number format in Excel are read as Excel shows them (`50%`, `1 234.50 €`, decimal point, non-breaking space for thousands); writing `60%` or `3.50 €` back into such a cell stores the number and keeps the format. Changing cells of existing sheets leaves the rest of an .xlsx untouched (charts included); adding, renaming or deleting a set rewrites the whole file and drops charts and pivot tables.
4. Rename sets and templates only with `rename-set` and `rename-template`: renaming files by hand breaks the references to them. Change templates, variables and styles by editing the JSON files. Keep the existing formatting style; keep unknown keys as they are. `set-rows`, `rename-set` and `rename-template` also refuse on their own (exit code 2) when the app has unsaved changes, or when the app is open on the project and you did not run `begin`.
5. After every change run `check`, then `render` the cards you touched and look at the images. Fix what is wrong before reporting.
6. Always run `end` when you have finished, also when you stop because of an error or a question for the user: until then the app stays locked. The app reloads the project by itself.

To leave a note for the user or for your next session, write a Markdown file in `notes/` (between `begin` and `end`, so the open app picks it up); change an existing note only when asked.

Ask before deleting sets, templates, layers or assets, and before replacing many rows the user did not ask to change.

## Project folder

```
project/
  stella.json             # name, data file, sets, styles, variables, export profiles
  data/cards.xlsx        # one sheet per set (.xlsx, .ods, or .csv for a single set)
  templates/<name>.json  # one file per template
  notes/<name>.md        # project notes in Markdown, written by the user in the app
  playtest/<name>.md     # summary of a playtest recorded on Tabletop Simulator or played on Stella's game table (End test) (+ .jsonl full log)
  docs/<name>.md         # documents of the game (rules, sell sheet…) in Markdown, see below
  tables/<name>.table    # game tables (experimental): table schema lines, see below
  games/<name>.json      # games saved on the game table (written by the app; `rows` = name + data hash of each row, to find cards again if the sheet changes)
  assets/                # images (svg, png, webp, jpg), any subfolder
  assets/fonts/          # project fonts (ttf, otf, woff, woff2)
  assets/sources.json    # origin and license of imported icons and fonts (written by the app)
  export/                # exported files, can be regenerated
  deleted/               # templates and set sheets deleted in the app; not part of the project
```

Older projects have `naibi.json` or `gamecreator.json` instead of `stella.json`; the format is the same.

### stella.json

```json
{
  "formatVersion": 1,
  "name": "Demo",
  "dataFile": "data/cards.xlsx",
  "sets": [{ "name": "Characters", "template": "character", "sheet": "Characters" }],
  "styles": { "keyword": "weight=800 color=#7A3FA0 smallcaps" },
  "variables": {
    "sword": { "type": "image", "src": "sword", "tint": "red", "scale": 1.2 },
    "quick": { "type": "text", "text": "[Quick]{border=#7A3FA0/0.3 radius=round}" },
    "red": { "type": "color", "color": "#A33A2A" },
    "hand": { "type": "value", "value": "7" }
  }
}
```

- `author` and `version` (optional) are the game's author and version, for `{project.author}` and `{project.version}`. `cover` (optional) is the picture on the start screen: `{ "image": "box" }` (an image under `assets/`, named as in image layers) or `{ "card": "Heroes/name=Witch?side=back" }` (a component written as in documents, without `card:`); missing: the first card of the first set. The user sets them in **Project info…**.
- `dataReadOnly: true` means the user edits the data only in the data file itself (e.g. in Excel): `set-rows` and `pull-sheets` refuse, and you must not write the data file; change templates instead, or ask the user to edit the spreadsheet.
- `sets[].sheet` is optional (default: the set's name). Several sets may name the same sheet: they share its rows and each draws them with its own template; `rename-set` then keeps the sheet's name. `sets[].hiddenColumns` (columns hidden in the app's table) and `sets[].showComputed` (also show fixed and formula layers, read only) and `sets[].pinnedProperties` (`layer.property` columns pinned in the card form) and `sets[].colors` (table colors: `{ "columns": [{ "column": "faction", "colors": { "Red": "#fbe0e0" } }], "wholeRow": true }`; number keys are `=n` or bands `b0`-`b2`) are view preferences only; they never change the cards. `sets[].seed` (whole number) is the seed of the set's random numbers (see formulas); `sets[].generator` is written by the app (last random Generate settings, for Regenerate): leave it alone. `sets[].generations` is also written by the app (generations saved with a name in Generate, called back to fill the window): leave it alone unless the user asks to rename or remove one. A set's template is `templates/<template>.json`.
- `styles`: name → markup attributes. `heading1`, `heading2` and `note` always exist and can be redefined. `heading1`…`heading6` defined here also style the `#`…`######` headings of documents (`size=` in % of the document text).
- `variables`: `image` (`src` file name; optional `tint`, `scale` (height relative to the line, 1 = normal), `raise` (% of the line), `rotate` (degrees), `flip` (`h`, `v`, `hv`), `opacity` 0-1, `stroke` (outline following the image's shape: `{ "color": "white", "width": 0.3 }`, width in mm or `"8%"` of the image height; image layers using the variable take it unless they have their own), `bg` (a background behind the image everywhere the variable is used: `circle`, `square`, `rounded`, `hexagon`, `diamond`, a file or another image variable), `bgColor`, `bgPad` (space around the image, fraction of the side, default 0.18); e.g. `"water": { "type": "image", "src": "drop", "tint": "white", "bg": "circle", "bgColor": "#C0392B" }` is a white drop in a red circle), `text` (markup that replaces `{name}`; it can take parameters, see below), `color` (usable by name in every colour property, which also accepts `{field}` to take a card field such as a value layer; redefining a CSS colour name such as `red` changes it everywhere), `value` (constant text or number, also usable in formulas).
- `export` holds the options of the last export of each kind the named profiles (`export.named`) and the kind of the last export (`export.last`, used by Repeat the last export), written by the app; `order` holds the sidebar order. Leave existing ones alone unless asked; when the user asks for an export and the project has no fitting profile (`info` lists them), add one to `export.named` and run it with `export --profile`. A profile is `{ "name": "Print", "kind": "pdf" | "images" | "tts" | "cut", "options": { ... } }`; options left out take the app's defaults, so `{}` is a valid start. Useful options: all kinds `sets` (set names, empty = all), `copies` (true = repeat cards by `amount`; default true for PDF and TTS, false for images); PDF `page` (`A4`, `A3`, `Letter`), `landscape`, `margin` (mm, 10), `bleed` (false), `marks` (`corners`, `lines`, `none`), `sides` (`front`, `back`, `both`), `duplex` (`none`, `long`, `short`: backs on alternate pages, mirrored), `split` (`single`, `set`, `side`), `dice` (`faces` or `net`: die sets as a foldable net with glue tabs, every die except the d2 coin; d6/d3 need square faces; with `faces` triangle faces interlock; cut and fold lines only with `marks`; `tabDepth` mm, 0 = automatic); images `format` (`png`, `jpg`, `webp`, `svg`), `dpi` (300), `bleed`, `sides`, `pattern` (file names, `%set/%n`); cut (cutting plotters: one PNG per sheet cropped to the components, plus cut/fold files and `instructions.txt` in `export/<project>_plotter/`) `machine` (`cricut`: PNG for Print Then Cut, fold SVG; `other`: also cut SVG and DXF), `paper` (`A4`, `Letter`, `A3`, `custom`), `areaWidth`/`areaHeight` (mm usable area, Cricut A4 182 × 205 = the wide band; with Cricut and a preset paper Stella also tries the taller bands 166 × 252 and 120 × 268 and keeps the one with fewer sheets), `spacing` (mm, 4), `fold` (front and back side by side as one piece), `dpi`; TTS `destination` (`project` = `export/tts/`, `tts` = Tabletop Simulator's Saved Objects folder, `both`, the default), `objects` (below). PDF and image files go to `export/` unless `folder` is set. In Tabletop Simulator options (`export.tts` or a named profile of kind `tts`), `objects` maps a set name to what it becomes: `{ "type": "card" | "token" | "standee" | "tile" | "board" | "die", "thickness": 2, "edgeColor": "#FFFFFF", "tags": "enemy, card" }` (`tags`: Tabletop Simulator tags of the set's components, `{field}` allowed, replacing the template's `ttsTags`; leave it out to use the template's; thickness in mm, default 2, 10 for standees; edge color for tiles and boards; `die` makes a real die (rounded edges, shape from the template's `die`) from every N cards, one per face, card 1 on face 1, opposite faces add up to N+1; the d3 is a cube 1-2-3-3-2-1, the d4 reads the top corner, the d2 is a coin; wants a die face template); a set not listed takes the `kind` of its template (no `kind`: a deck of cards).

## Data sheets

- The first row holds the headers, each following row is a card.
- `amount` is the number of copies (1 when empty or missing).
- A column named like a template layer replaces that layer's main value: the text of a `text` layer, the file of an `image` layer, the fill of a `shape` or `grid`, the visibility of a `group`, the value of a `value` layer.
- A column `layer.property` replaces another property for that card: `name.color`, `cover.zoom`, `badge.visible`, `title.size`. Values are written as in the template (numbers, `true`/`false`, colours); a stroke is `colour/width/dashed`, for example `red/0.3/dotted`.
- In the template, a number or true/false property can be a field or a formula instead of a value: `"rotation": "{orientation}"`, `"opacity": "=IF({rare}; 1; 0.5)"`, `"visible": "{shown}"`. Each card reads it like a `layer.property` column; an empty result keeps the default. Prefer it to a `layer.property` column that would only copy another column. A `layer.property` column wins over it. The field needs a value layer, like any field.
- An empty cell keeps the template's value. A cell with only spaces empties the main value.
- Other columns are free fields, usable as `{column}` in texts and formulas.
- Write line breaks inside a cell as real newlines in JSON (`"\n"`).
- `column@lang` (for example `name@en`, `name.size@en`) is the translation of `column` into one of the project's languages (see below).

## Templates

Units: millimetres for positions and sizes, points for text size, degrees for rotation. The card's trim edge is at 0,0; `bleed` extends beyond it (background layers usually start at `-bleed`). A layer only lists the properties that differ from the defaults; the first layer in `front`/`back` is the one on top.

```json
{
  "name": "character",
  "width": 63,
  "height": 88,
  "bleed": 3,
  "safeMargin": 3,
  "cornerRadius": 3,
  "labelField": "name",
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
    },
    {
      "type": "shape",
      "name": "background",
      "x": -3,
      "y": -3,
      "w": 69,
      "h": 94,
      "fill": "#F4EFE4",
      "source": { "kind": "fixed" }
    }
  ],
  "back": []
}
```

Template keys: `name`, optional `kind` (`card` default, `token`, `tile`, `board`, `die` = one die face per row, front only (leave `back` empty: dice have no back in the app or in exports), with optional `die` (`d2` coin, `d3` = cube with each row on two opposite faces, `d4`, `d6` default, `d8`, `d10`, `d12`, `d20`; keep `shape`/`shapePath` as the app writes them: triangle `M0.5 0L1 1L0 1Z` for d4/d8/d20 with height = width x 0.866, regular pentagon for d12 with height = width x 0.951, kite for d10 with height between 1 and 2 widths, ellipse for d2; prefer creating dice in the app; a d4 template is the wedge of the top corner (kite from the top vertex to the midpoints of the two upper sides and the centroid, in the coordinates of the whole triangle face): the app draws each face as three wedges turned by 120°, the top one with the row's data and the other two with the rows sharing those corners (`D4` rows k=1..4: bottom-left/bottom-right come from rows 3,4 | 4,3 | 1,2 | 2,1 of the same die), so keep content inside the top wedge), `standee` = an upright figure on a transparent background, no bleed, whose back is drawn as the front mirrored (leave `back` empty; TTS makes a standing token from the front); the TTS export uses it as the object type when `objects` does not list the set, so set it instead of `objects` for new templates), `width`, `height`, `bleed` (default 3), `safeMargin`, `cornerRadius`, optional `shape` (`rect`, `ellipse`, `hexagon`, `path` with `shapePath`, an SVG path in 0-1 card coordinates), `shapeRotation` (0/90/180/270, turns only the outline; for 90/270 also swap `width` and `height`), `shapeFlipH`, `shapeFlipV` (mirror the outline), `labelField` (field that names the cards in the app), `backFromFront` (true = the back is the front, same layers not mirrored, `back` ignored; new tokens have it), `ttsTags` (Tabletop Simulator tags, see snap), `guides` (`{ "x": [...], "y": [...] }`, optional `"locked": true`). A component is transparent where no layer draws (images with a transparent background, TTS tokens cut on that shape); the app gives new templates a locked white shape named `background` (and `back_background` on the back) as the bottom layer: add one when you write a template that needs a white base, since PDF, JPG, TTS decks, tiles and dice are drawn on white but PNG/WebP images with a transparent background are not.

Layer names are unique in a template and are also column names: use short names without dots, braces or brackets.

### Derived templates

A template can be based on another one and store only its differences. The app and `stella template` show the resolved layers; the file looks like this:

```json
{
  "extends": "character",
  "changes": {
    "template": { "cornerRadius": 5 },
    "layers": { "band": { "fill": "#B3261E" }, "badge": { "visible": false } },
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

- `changes.template` may change `kind`, `bleed`, `safeMargin`, `cornerRadius`, `shape`, `shapePath`, `guides`, `labelField`, `ttsTags`; the card size always comes from the base.
- `changes.layers` maps a base layer name to the properties that differ; compound values (stroke, shadow, source) are written whole.
- `changes.added` lists layers that exist only in the derived template: `side`, optional `parent` (an inherited group) and `after` (the layer just above it in the list; missing means on top).
- Inherited layers cannot be deleted or reordered: hide them with `"visible": false`. Do not write `front`/`back` in a derived template.
- When you rename a layer of a base template by hand, rename it in the `changes` of its derived templates too (the app does this itself).
- A sheet column `template` picks the template of a single card (empty: the set's template). It must have the same size as the set's template.
- `"variant": true` next to `extends` makes the derived template a **variant** of its base ("Variants" in the app): it is hidden in the sidebar under its base, cards pick it in the `template` column with thumbnails, and it travels in the base's package. Use variants when several layers change together (frame + band color); use a `List` source when each layer is picked on its own. Variants of a variant are not supported: derive variants from the base. Optional `"variantOrder": 1, 2, …` sets their order (thumbnails, editor); without it they follow the others.

### Properties of every layer (defaults)

`name`, `visible` (true), `locked` (false), `x`, `y` (0; top-left corner), `w` (20), `h` (10), `rotation` (0, degrees, around `anchor`), `anchor` (`center`; one of `top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left`, `bottom`, `bottom-right`), `opacity` (1), `blend` (`normal`, `multiply`, `screen`, `overlay`), `shadow` (null or `{ "color", "blur", "dx", "dy" }` in mm), `fade` (null or `{ "kind": "linear"|"radial", "angle", "from", "to", "start", "end" }`, values 0-1, angle 180 = top to bottom), `constraints` (`{ "h": "left", "v": "top" }`, used when the template is resized), `source`.

`source` decides where the layer's main value comes from on each card:

- `{ "kind": "column", "column": null }` (default): the column with the layer's name (or `column` if set); without a cell, the template value.
- `{ "kind": "column", "column": null, "options": ["gold", "silver", "copper"] }` ("List" in the app; text, image, shape and value layers): the same column, but each card should pick one of `options` (image names for images, colours for shapes, texts for text and value layers); the app offers only these in the card form and table. Keep the template value (`src`, `fill`, `text`, `value`) equal to one of the options: it is the value of empty cells. A cell outside the list is still drawn but `check` reports it. Use it when a template has several variants of a piece (frames, borders, band colours) chosen per card, instead of one derived template per combination; the option images belong to the template and travel in its package.
- `{ "kind": "fixed" }`: always the template value; columns are ignored.
- `{ "kind": "formula", "expr": "..." }`: computed (see Formulas).

### text

`text` (markup), `style` (null or a style name for the whole layer), `font` ("Nunito"), `weight` (400), `italic` (false), `size` (10 pt), `color` ("#000000"), `align` (`left`, `center`, `right`, `justify`), `valign` (`top`, `middle`, `bottom`), `lineHeight` (1.2), `letterSpacing` (0, ‰), `paragraphSpacing` (0 mm), `indent` (0 mm, first line), `padding` (0 mm) or `paddingSides` ([top, right, bottom, left]), `transform` (`none`, `upper`, `lower`, `capitalize`), `underline`, `strike` (false), `wrap` (true), `balance` (false when missing; layers made in the app start true: wrapped lines of similar length, 4 icons in a box 3 icons wide go 2+2; set it true on icon rows), `stroke` (null or `{ "color", "width" }`, width in mm or `"8%"` of the text size), `fit` (`none`, `shrink`, `grow` = the largest size that fits the box, between `minSize` and `maxSize`, `truncate`), `minSize` (6 pt, for `shrink` and `grow`), `maxSize` (72 pt, for `grow`).

`font` is a family name: a font in `assets/fonts/`, Nunito (bundled), or a font installed on the computer (installed fonts make the project look different elsewhere; prefer copying them into `assets/fonts/` when the licence allows). It can be a text variable: `"{titles}"`.

### image

`src` (file name or image variable; may contain fields: `"{name}"`), `fit` (`cover`, `overflow` = like cover but the part outside the frame stays visible, `contain`, `stretch`, `original`, `tile`), `crop` (null, or `{ "x", "y", "w", "h" }` as fractions 0-1 of the image file: only that part is used, then fitted; in a cell `layer.crop` is written as four percentages `x y w h`, e.g. `10 0 50 50`, or `none`), `align` (anchor inside the frame, `center`), `zoom` (1), `imageRotation` (0, rotates the picture inside the frame), `offsetX`, `offsetY` (0 mm), `flipH`, `flipV` (false), `tint` (null or a colour; recolours monochrome icons), `grayscale` (false), `brightness`, `contrast`, `saturation` (1), `radius` (0 mm), `stroke` (null or `{ "color", "width" }`: drawn around the visible silhouette, i.e. the drawing of a transparent PNG/SVG or the whole picture of an opaque one; no dash), `missing` (`placeholder` or `hide`).

Getting icons: a new project has no images. Look in `assets/` first; otherwise, with the user's consent, take monochrome icons from Iconify, which the app's **Import icons** dialog also uses: search with `https://api.iconify.design/search?query=sword&prefix=game-icons` (the result's `icons` are `prefix:name`; game-icons.net, CC BY 3.0, has thousands of game icons; `prefixes=game-icons,mdi` searches several collections), download `https://api.iconify.design/<prefix>/<name>.svg`, replace `currentColor` with `#000` (then `tint` recolours it) and save it as `assets/icons/<short name>.svg`. Record each file in `assets/sources.json`, which the app uses for the credits (keep the entries already there): `{ "icons/sword.svg": { "kind": "icon", "source": "Iconify: Game Icons", "id": "game-icons:broadsword", "title": "broadsword", "author": "GameIcons", "license": "CC-BY-3.0", "url": "https://icon-sets.iconify.design/game-icons/?icon-filter=broadsword", "imported": "2026-10-24" } }`; the collection's name, author and licence (SPDX id) are in `https://api.iconify.design/collections?prefix=<prefix>`. Tell the user when a licence asks for credit (CC BY) or has conditions (SA, NC, GPL). Without network, ask the user to import icons in the app.

Image names: file name without path or extension is enough (`sword` finds `assets/icons/sword.svg`). Extensions tried: .svg, .png, .webp, .jpg, .jpeg. If two files match (`sword.png` and `sword.svg`, or the same name in two folders) the name is ambiguous: add the extension or part of the path (`icons/sword`). An image variable with the same name wins over a file. An `https://...` address works as a linked image (layer `src`, a column, an image variable, `bg=`; not inside `{}` in text): the app downloads it and keeps a copy on each computer. A QR code is `qr:` followed by the text (`qr:https://example.com/rules`, or `qr:{link}` in a template to use a field): it works in a layer `src`, a column or a formula, and is drawn black on white whatever the layer's tint. To make the project self-contained, download the file into `assets/images/` (or the folder in `imagesFolder` of stella.json, where the app puts new images) instead and record it in `assets/sources.json` as `{ "images/map.png": { "kind": "image", "source": "<host>", "id": "<url>", "title": "map", "license": "", "url": "<url>", "imported": "<date>" } }`, so the credits cite it and the app can download it again.

### shape

`shape` (`rect`, `ellipse`, `polygon`, `star`, `line`, `path`), `fill` ("#CCCCCC"; a colour, a colour variable, `none`/null, or a CSS gradient such as `linear-gradient(90deg, #A33A2A, #FFD27A 70%)` or `radial-gradient(white, red)`), `stroke` (null or `{ "color", "width", "dash"?: "dashed"|"dotted" }`), `radius` (0 mm, rect/polygon/star/path corners; on a path it rounds every corner), `sides` (6, polygon sides or star points), `innerRatio` (0.5, star), `path` (SVG path in 0-1 coordinates of the box, for `path`). A `line` goes from the middle of the left side to the middle of the right side of its box, rotated by `rotation`; `w` is its length; `bend` (0) curves it: mm the middle of the line moves away from the straight line, towards the bottom of the box (negative: upwards); `bendShift` (0) moves the middle of the curve along the line (positive: towards the end). A `path` may have `corners` (`{ "2": 3 }`: segment index of a point → radius in mm, only for points between straight segments); prefer letting the app write it.

### grid

Equal cells drawn inside the box: `cell` (`square`, `circle`, `hex`, `triangle`, `diamond`, `path` with `cellPath` = an SVG path in 0-1 cell coordinates; default `square`), `cellRotation` (0 degrees; turns each cell outline around its center, not the content), `rows` and `columns` (4), `interlock` (false; true = honeycomb hexagons, triangles alternating up/down, diamonds and circles in the gaps of the row above, squares as bricks), `orientation` (`pointy` or `flat`, hexagons), `cellRatio` (1, width/height of squares, circles, diamonds), `cellSize` (null = cells fit the box; `{ "w": mm, "h": mm }` = fixed cell size, the box takes the resulting size with its top-left corner fixed; hexagons: `w` side to side, triangles: `w` is the side), `gap` (1 mm between cells; negative overlaps them), `rowGap` (null = same as `gap`; a number in mm sets the gap between rows, and `gap` is then only between columns), `padding` (0 mm between cells and the grid border), `zoom` (1 = the largest grid that fits the box without stretching cells; 0.5 half size), `alignX`/`alignY` (`start`, `center`, `end`), `clip` (false), `radius` (0 mm, cell corners, ignored for circles), `fill` ("#FFFFFF", cells; colour, variable, gradient or null), `stroke` (cells, `{ "color": "#333333", "width": 0.3 }`), `background` (null; fills behind and between the cells), `border` (null; stroke of the background), `backgroundRadius` (0 mm), `groups` (`[]`; the grid's own group layers, in card coordinates like group children, NOT in the main `layers` list and never drawn by themselves), `content` (""; the name of a group in `groups` repeated in every cell: drawn at its own position as the content of the first cell and moved by the cell distance into the others), `centered` (true; keeps the content group centred on the first cell), `clipCells` (false; cuts each cell's content to the cell shape). Old files with the content group in `layers` are converted on open. Inside the content group these fields change per cell: `{cell.index}` (1-based, by rows), `{cell.row}`, `{cell.column}`, `{cell.count}`, `{cell.rows}`, `{cell.columns}`, `{cell.hidden}` (comma-separated hidden cells), `{cell.random}` (1..999999, fixed per card and cell); `CELLNUMBER` numbers cells in other orders; combine with `MOD` and `PICK` in formulas, e.g. a text layer with source formula `=IF(MOD({cell.index}; 10) = 0; "[" & {cell.index} & "]{color=red}"; {cell.index})`. The column with the layer's name sets the cell fill. `cellRules` (default `[]`) changes the look of some cells: a list of `{ "when": "=MOD({cell.index}; 5) = 0", "fill": "#C62828" }`, applied in order (a later rule wins); `when` is a formula with the card fields, `{cell.*}` and, by name, the value of the content layers that have a formula (before the rules: `=MOD({numbers}; 10) = 0` counts the numbers written by a CELLNUMBER text); each rule may set `fill` (null = none), `stroke` (null = none), `radius`, `hidden` (true: no cell, no content, no snap point there) and `values` (main value of layers inside the content group, by layer name, written like a formula: `{ "when": "=INLIST({cell.index}; \"3, 8, 11\")", "values": { "icon": "sword", "label": "Cell {cell.index}" } }`), e.g. `{ "when": "=AND({cell.row} = 1; {cell.column} = 1)", "hidden": true }` for an irregular board. A rule may also have `content` (the name of another group in `groups` that replaces the common content in its cells, drawn in the first cell where the rule is true) and `centered`. `writable: true` on the grid lets players write short notes in its cells on Stella's game table (double-click on a face-up card); a rule with `writable` true/false narrows that to its cells (e.g. a note sheet card).

### group

`children` (layers), `clip` (false; when true the bottom child, last in the list, is the mask), `combine` (`none`; `union`, `intersect`, `subtract`, `exclude`: the visible shapes of the group, except lines, are drawn as one shape with the look of the bottom shape, last in the list; `subtract` is the bottom shape minus the others; other children are drawn on top; `clip` is ignored; `radius` (0 mm) rounds every corner of the result. Use it for badges with holes, cut corners, crescent moons, frames), `layout` (`none`, `row`, `column`, `grid`), `gap` (2 mm), `columns` (3), `justify`, `alignItems` (`start`, `center`, `end`), `repeat` ("1"; a number or a field such as `"{strength}"`: the children are repeated that many times). A group with a layout or a repeat keeps its own `x`, `y`, `w`, `h`; otherwise its box is the extent of its children. The column with the group's name sets its visibility.

### value

`value`: a hidden per-card value, usable as `{name}` in texts and formulas of other layers. A column with the same name changes it per card; it can have a formula. Value layers are computed in order. A text layer can be referenced as `{name}` too: another text repeats it as it is on that card, with its variables (also with parameters) and fields, up to five levels deep (e.g. the front of a fold-out rulebook repeating a back text with `{page2}`).

### snap and Tabletop Simulator tags

Any layer (not `value`) can have `snap`: a Tabletop Simulator snap point exported at the centre of the layer, or at the centre of every cell of a `grid`: `{ "tags": "", "rotated": false, "angle": null }`. `tags` (comma-separated, `{field}` allowed) make the point attract only objects with one of those tags; `rotated: true` also gives the snapped object a rotation, `angle` in degrees clockwise or `null` for the layer's own rotation. A `snap` layer (default 6 × 6 mm, `snap` always present) is just a snap point at the centre of its box: never printed, a crosshair in the editor; its column switches it on and off per card. Only the front gives snap points. Tags of the component itself go in the template key `ttsTags` (comma-separated, `{field}` allowed, e.g. `"{type}, card"`); a deck takes the tags of all its cards.

## Text markup

Markdown for basics plus `[text]{attributes}`. No HTML. Every line break starts a new paragraph (a cell written with Alt+Enter); `\` at the end of a line breaks without a new paragraph. Where text must stay on one line (document table cells, anatomy labels, setup `text` and labels) write `<br>` for a line break; it is the only HTML read (`\<br>` is literal). `_4{coin}_` keeps its content on one line (same as `[4{coin}]{nowrap}`; not italic, unlike Markdown); text and icons otherwise wrap freely. An underscore inside a word stays literal; escape a lone one as `\_`.

| Write                                                                  | Get                                                                                            |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `**bold**`, `*italic*`, `++underline++`, `~~strike~~`, `==highlight==` | inline formatting                                                                              |
| `^sup^`, `~sub~`                                                       | superscript, subscript                                                                         |
| `# Title`, `## Subtitle`, `> note`                                     | paragraph with style heading1, heading2, note                                                  |
| `- item`, `1. item`                                                    | lists                                                                                          |
| `---`                                                                  | separator line                                                                                 |
| `[text]{.keyword}`                                                     | apply a style                                                                                  |
| `[text]{color=red size=+2 weight=800}`                                 | attributes, combined with spaces                                                               |
| `{.flavor center} text`                                                | style or attributes for a whole paragraph (at the start of the line)                           |
| `{field}`, `{variable}`                                                | value of a card field, or a project variable                                                   |
| `{sword}`                                                              | an image inline (image variable, or any image in assets), as tall as the line                  |
| `{sword*3}`, `{sword*strength}`                                        | repeated 3 times, or as many times as the field says                                           |
| `{sword tint=red size=150% raise=10 rotate=90 flip=h opacity=50%}`     | inline image with options (also with repeats: `{sword*2 tint=red}`)                            |
| `{sword stroke=white/0.3}` · `{sword stroke=white/8%}` · `stroke=none` | outline of an inline image: colour/width in mm or % of its height; none removes the variable's |
| `{cover}`, `{cover*3}`                                                 | the picture that image layer `cover` shows on this card                                        |
| `{draw:2}`, `{trade:3:1}`, `{draw:{strength}}`                         | text variable with parameters: `{1}`, `{2}` in its text take the values                        |
| `\{`, `\*`, `\[`                                                       | literal characters                                                                             |

Character attributes: `.style`, `color=`, `highlight=`, `size=` (14, +2, -1, 80%), `font=` (`Open_Sans`, underscores for spaces, or `{variable}`), `weight=`, `stroke=colour/width`, `spacing=` (‰), `raise=` (pt), `upper`, `lower`, `smallcaps`, `nowrap` (the span never breaks across lines), `balance` (paragraph only, `{balance} text` or `{center balance} text`: wrapped lines of similar length; document headings, anatomy labels and setup texts are always balanced), `bold`, `italic`, `underline`, `strike`, `left`, `center`, `right`, `justify`.

Box attributes turn the text into an inline box: `border=colour/width`, `fill=`, `radius=` (mm or `round`), `pad=` (mm, or vertical/horizontal `0.3/1`), `bg=` (a background image: `circle`, `square`, `rounded`, `hexagon`, `diamond`, an image variable or file), `bg-color=`, `bg-size=` (% of the line or mm), `text-raise=` (pt; moves only the text inside the box, while `raise=` moves the whole box). Example: `[{strength}]{bg=circle bg-color=red color=white weight=800}`.

Colours: hex (`#A33A2A`), the 148 CSS colour names, colour variables (`red` or `{red}`). A field and a variable with the same name: the field wins. An unknown `{name}` that is neither a field, a variable nor an image is reported by `check`.

### Text variables with parameters

A text variable whose text contains `{1}`, `{2}`... takes parameters: write them after the name, separated by colons. Definition in `stella.json`:

```json
"variables": {
  "draw": { "type": "text", "text": "[Draw {1}]{.keyword}: take {1} {1|card|cards} from the deck" },
  "trade": { "type": "text", "text": "Give {1} {gold}, get {2} {wood}" },
  "coin": { "type": "text", "text": "[{1}]{bg=circle bg-color=#D4A017 color=white weight=800}" }
}
```

Use in a cell, a template text or a document: `{draw:2}` → "Draw 2: take 2 cards from the deck"; `{trade:3:1}`; `{coin:5}` draws 5 on a gold circle (a number on an icon: no special variable type needed, use `bg=` with a shape, a file or an image variable). Rules:

- `{1}` is the first parameter, `{2}` the second; the same placeholder can appear several times. Up to 9 is fine; keep to 1-3 in practice.
- Singular and plural: `{1|card|cards}` writes the first word when parameter 1 is exactly 1, otherwise the second; an optional third word is for 0 (`{1|card|cards|no cards}`); a parameter that is not a number (the X of a glossary) takes the plural. The words can contain parameters (`{1|a card|{1} cards}`). Always use it when a number precedes a noun: `take {1} {1|card|cards}`, `[Draw {1}]{.keyword}: take {1} {1|card|cards}`.
- A parameter can be a card field: `{draw:{strength}}`. Plain text works too, spaces included (`{search:fire sword}`); a colon inside a parameter is written `\:`.
- The same variable can be used several times in one text, and a variable's text can call other variables, also with parameters (`{draw:{1}}` inside another variable), up to 5 levels.
- Inside a variable's text `{1}` is always a parameter. Never name a variable or column with digits only (`1`, `2`): the app refuses new ones.
- A missing parameter becomes empty and `check` reports it (`{trade:3}` → "{trade} needs parameter 2"); an unknown name stays as written and is reported too. Run `check` after adding them.
- Translations: put the translated text with the same placeholders in `texts` (`"texts": { "it": "[Pesca {1}]{.keyword}: prendi {1} carte" }`); the parameters come from the card.
- When to use them: a keyword or rule phrase repeated across many cards with a different number or word (Draw N, Gain N gold, Deal N damage to X). Prefer them to copying the same formatted sentence into every cell; then changing the wording or the style once changes every card.

### System variables

Stella fills these by itself; write them like fields, in text and in formulas: `{project.name}`, `{project.author}`, `{project.version}` (`author` and `version` in stella.json; empty if missing), `{set.name}`, `{set.seed}` (the set's `seed`, empty if missing), `{template.name}`, `{card.number}` (row in the set, from 1), `{set.rows}`, `{set.cards}` (cards with copies, sum of `amount`), `{card.copies}` (the card's `amount`), `{card.copy}` (copy being drawn, from 1; different per copy only in PDF and image exports with copies, and in TTS exports with `copiesIn: "sheet"`), `{card.side}` (`front` or `back`), `{date}` (today, `YYYY-MM-DD`). A field or project variable with the same name wins. Example footer: `{set.name} {card.number}/{set.rows}`.

## Documents

`docs/<name>.md` files are the documents of the game: rules, sell sheet, appendix, FAQ. The user writes them in the app's **Documents** section, with a live preview; you write them as files (between `begin` and `end`). They are Markdown: `#` to `######` headings (a project style `heading1`…`heading6`, if defined in `styles`, sets the look of that level; otherwise the document settings do), paragraphs separated by an empty line (a single line break joins the lines), `-` and `1.` lists (indent two spaces for a sub-item), `>` boxes, `|` tables with a `|---|` line under the header (cells take markup and images or cards written as `![](icons/sword.svg?width=8)` / `![](card:Set/1?width=20)`; an optional comment line right under the last row sets the look: `<!-- table width=90% columns=25,55,20 border=#c8c8c2 borderWidth=0.25 lines=all|rows|outer|none header=#f3f3f0 fill=none stripes=#fafaf7 align=left|center|right -->`, widths in % (table of the text width, columns of the table), colors also as variables, `none` for no background), `---` lines and fenced code. Text between `%%` and `%%` (inline or over several lines) is a comment: it stays in the file but is not shown or exported; use it for notes to the author. A colored box around any blocks: a line `<!-- box fill=#fff3c4 border=#e0b000 borderWidth=0.3 padding=3 radius=2 -->` before them and `<!-- /box -->` after (all options optional; `fill=none`, sizes in mm; no nested boxes; `width=40%` narrows it, `align=center|right` places a narrowed box without text beside). Text beside: `wrap=left|right` after `?` of an image or `card:` image, a `wrap: left|right` line in anatomy and setup blocks, `wrap=left|right` in the box line, puts that block on that side and the following blocks (headings too) flow beside it; a line `<!-- clear -->` makes the next block start below. Without a width, a wrapped anatomy, setup or box takes 50% of the line. Use it well: always give the side block a width (a card 35-45 mm, a box or anatomy 40-50%); wrap only when enough text follows to fill the space beside it (a paragraph or two, not a single line); put `<!-- clear -->` before the heading of a section that should not flow beside the block, and before a wide table or a full-width figure. Inside the lines the card markup above works: styles, attributes, image variables and assets (`{sword}`), text and value variables, `{project.name}` and `{date}`; card fields do not. As on cards, `{center}` (or `right`, `left`, `justify`) at the start of a paragraph, heading text (`## {center} Setup`) or `>` note aligns that block; styles in the same braces apply to the whole block (`{.flavor center} Text`).

An image alone on a line shows a card of the project, drawn as it is now, so it follows changes to data and templates: `![Caption](card:Set/name=Wizard)` is the first card of the set whose `name` column is `Wizard` (exact, then ignoring case), `![](card:Set/3)` the card on row 3. Prefer a column with unique values to the row number, which changes when rows move. Options after `?`, joined by `&`: `side=back`, `width=40` (mm; default the real card size), `align=left|center|right`. Write `%29`, `%3F`, `%26` for `)`, `?`, `&` in the set name or value. Several images on one line sit side by side; `![](icons/map.png)` shows an image from assets; it takes `?width=40&align=right` too (width in mm, default the image size reduced to the page). The alignment applies to the whole line of images: the first one that sets it wins, default center. The same image or `card:` written inside a paragraph, heading, `>` note or list item, with text around it, sits in the line like an icon: by default as tall as an icon of the text, `height=8` (mm) or `height=150%` (of an icon) after `?` changes it, `width=` in mm if there is no height; caption, `align` and `wrap` do not apply there (`Pay ![](card:Resources/name=Gold?height=8) to build`). Page settings go at the very top, between two `---` lines, one `key: value` per line (omit those you keep at the default): `page` (`A4` default, `A5`, `Letter`), `margin` (mm, 18), `font` and `headingFont` (family name or `{variable}`; empty = default / same as text), `size` (pt, 11), `lineHeight` (1.4), `paragraphSpacing` (pt after each paragraph, 6), `align` (`left` or `justify`), `color` and `headingColor` (hex or project color name), `language` (project language code for the cards and variables; default the main language). Any other key in that block is a document property, as in Obsidian (`title`, `tags: [a, b]`, `author`…): keep the user's properties when you rewrite the file; they are not printed unless `showProperties: true`. Example:

References by name follow the app's renames: when the user renames a set, a column, a layer, a variable or a style, or changes the value that identifies a card, the app rewrites the references in the documents, and `rename-set` does the same. When you change those names or values yourself (editing JSON files or with `set-rows`), update the `card:Set/column=value` references, the `card`, `deck`, `row` and `hand` lines of setup blocks, the `card:` line and layer names of anatomy blocks, and `{variable}` / `{.style}` in `docs/*.md` too; `check` lists the ones left broken.

```
---
page: A5
size: 10
headingFont: Alegreya
headingColor: red
---
```

Documents export to `export/docs/` as PDF, standalone HTML, Word (.docx) or plain Markdown with PNG cards: in the app with **Export document…**, from the command line with `export-doc` (for example `export-doc <project> Rules --format pdf`). Open the PDF to check the layout.

An anatomy (a component with labels pointing at its parts) is a fenced block:

````
```anatomy
card: Characters/name=Wizard?width=50
- name: Name of the character
- strength (left): Strength, added to the die roll
```
````

`card:` takes the same reference as `card:` images (prefix optional). Each `- layer: label` line names a layer of the card's template (the column-like layer name) and its label; markup works in labels; `(left)`/`(right)` forces the side, otherwise the nearest side is used. A `sides: both` line draws front and back side by side: front labels go left, back labels right, and back layers are marked `(back)`, e.g. `- logo (back): Game logo`. Optional `width: 60%` (at most that share of the line width) and `font: 90%` (label size relative to the base) lines make it smaller or change the labels. A label can also name an element inside a grid's content group: it points at that element in the first cell, or in cell n (from 1, row by row) with `(cell n)`, e.g. `- token (cell 7): Treasure`; several labels can name the same element in different cells. `(at 30% 80%)` moves the point the line ends on: a position in the layer's box, x then y (`0% 0%` top left, `100% 100%` bottom right, −50% to 150% allowed); without it the point sits inside the layer near the label's side, halfway up. `(label 30%)` sets the height of the label's centre as a share of the card's height (`0%` top, `100%` bottom, −20% to 120%); without it the label sits level with its point. Labels without `label` move apart to avoid overlapping each other; labels with it stay put and do not move the others. Options combine: `- text (left, at 30% 80%, label 25%): Ability`. `check` reports unknown layers.

A table setup diagram (how to lay out the game) is a fenced block, one element per line, sizes in mm from the top left corner:

````
```setup
size 300x230
zone 0,0 300x112 "Player 1"
deck Characters/1?side=back 10,10 count=6 "Characters"
card Characters/name=Wizard 165,10 rotate=90 "The wizard"
text 165,85 width=80 "In the middle: **3** face-up cards"
arrow 260,40 -> 290,40 "draw"
image icons/coin.png 270,75 width=12
```
````

`size WxH` is optional (without it the drawing fits its elements and their captions, texts and arrow labels, plus a margin: `margin 10` sets it in mm, 3 by default). `width 60%` makes the drawing take at most 60% of the line width, `font 90%` sets the caption size relative to the base, `labels: 60` (anatomy only) sets the width of all its labels in mm, 42 by default; in a setup `labelwidth=60` on a card, deck, row, hand or arrow sets the width of that caption in mm. In both anatomy and setup blocks, `caption: text` adds a caption under the drawing, and `caption-position: top` puts it above; images and `card:` images take `caption=top` after `?` for the same. `image` also takes an image variable: `image {coin} 270,75 width=12`. `arrow` takes `bend=<mm>` to curve it: its middle moves that many mm to the right of the direction from tail to tip (negative: to the left), e.g. `arrow 40,50 -> 90,50 bend=-10 "draw"` arcs upwards; with `bend`, `shift=<mm>` moves the middle of the curve along the arrow (positive: towards the tip). `heads=end|start|both|none` places the tips (`end` by default) and `size=150%` scales line and tips; `thickness=<mm>` sets only the line (0.5 mm × size by default). Card references are as in `card:` images (prefix optional), with `%20` for spaces; `rotate` is in degrees, clockwise (any angle; 90 and 270 turn the card sideways), and a rotated card takes the upright box that contains it, with `x,y` at its top left; a deck is drawn as a small stack (`count` defaults to 5). Text and labels go in double quotes (`\"` for a quote) and can use markup; a `text` is centered in its `width` unless it has `align=left` or `align=right`. Cards are usually 63x88 mm: leave room for labels (about 5 mm under a card). `check` reports bad lines and missing cards.

More elements and options:

- `shape rect|ellipse|polygon|star x,y WxH` draws a shape; zones and shapes take `fill=` and `stroke=` (hex, color name, `{variable}` or `none`), `thickness=<mm>`, `line=solid|dash|dot`, `radius=<mm>`, `opacity=60%`; polygons and stars `sides=N`, stars `inner=40%` (depth of the points).
- `row <cards> x,y` lays several cards side by side (`gap=<mm>`, 3 by default; `direction=down` stacks them in a column); `hand <cards> x,y` fans them out (`spread=<degrees>`, 30 by default). `<cards>` is a comma-separated list of card references; an item without `Set/` (a row number or a range such as `1-3`) uses the set of the item before it: `Market/1-3,7,Heroes/name=Wizard` (at most 60 cards).
- `text` and `arrow` take `color=`; `arrow` also `line=dash|dot`; `text` also `stroke=<color>` (outline of the letters, for text over cards or boards) and `thickness=<mm>` (0.4 by default). `rotate=` works on every element except arrows (zones, shapes and texts turn around their center).
- `card`, `deck`, `row`, `hand` take `scale=150%` (zoom for emphasis; sizes otherwise come from the template) and `label=top|bottom|left|right` (caption position, `bottom` by default).
- `name=<id>` (letters, digits, `-`, `_`) names an element; `arrow @deck -> @board` (either end, the other as `x,y`) starts and ends on the edges of the named elements and follows them; `@deck:30%,70%` attaches at that point of the element instead (fractions of its box from the left and top). `on=@board cell=2,3` in place of the coordinates (on any element except arrows: `card Tokens/1 on=@board cell=2,3`, `image icons/cube.png on=@board cell=1,1 width=8`) puts the element's center at the center of row 2, column 3 (from 1) of the first grid of the named board's template, following its position and rotation. Several arrows can attach to the same element; on a text they start from the edge of its written lines.
- `lock` stops the element from being selected by clicking in the app's editor.
- Without an `order: free` line, zones and shapes are drawn below cards, decks, rows, hands and images, and texts and arrows above them, whatever the line order. With `order: free` the line order counts (later lines on top): use it only to put, for example, a shape over a card.

Run `docs` (or `check`) after writing: it lists the references that are not found, with their line.

### Game table schema (experimental)

The game table (still behind the app's lab switch) is set up from a file `tables/<name>.table` (one per table, plain text, the lines below without any fence; documents no longer hold table blocks). It takes the setup lines above (`card`, `deck`, `row`, `hand`, `zone`, `shape`, `text`, `image`, `arrow`), with coordinates in mm from the top left of each area, plus these lines:

```table
players 2-4
color #2f6b4f
area common "Market"
deck Productions?side=back 250,0 name=prod "Productions"
grid market 0,0 3x3 cell=Productions gap=3 snap
fill market all from=@prod face=up
zone 0,140 63x88 accepts=Productions snap "Discard"
supply Tokens/star 320,0 count=20 "Stars"
area player "Your area"
grid board 0,0 4x4 cell=Productions gap=2 snap
cell board 1,1 accepts=none
cell board 1,2-1,4 rotate=locked accepts=Sponsors
deck Sponsors?side=back 300,0 name=spons hidden
fill board 1,2-1,4 from=@spons face=up
hand "Hand"
```

- Comments: a line starting with `#` or `//` is a comment, and ` // text` (or ` # text`, hash followed by a space) at the end of a line is an inline comment; quoted texts are never cut. The app's editor keeps them when it rewrites the file. ALWAYS comment the tables you write: a `#` heading line before each section (turns, each automation, scores, each area) saying what it is for in the game, and an inline comment on lines whose purpose is not obvious (which rule of the rulebook they implement, why a cell rule or a filter). Write the comments in the user's language: the designer learns the format by reading them.
- `players N` or `N-M` (1-12) sets how many seats the table offers; `color <#hex or name>` the color of the table top.
- Turns (optional; without them the table is free): `turns [order=clockwise|counterclockwise] [first=random|choose|<n>] [pass=yes]`, `round ["Name"] [max=<n>]`, `phase "Name" [mode=turn|simultaneous|auto]`, `step "Name"` (steps go in the last turn-based phase, or in the whole turn when there are no phases). Example: `turns first=choose` / `round "Giro" max=9` / `step "Draw"` / `step "Play"`. Derive them from the rulebook's turn sequence.
- Automations (optional): `automation "Name"` followed by indented lines. `on game.start|game.end|round.start|round.end|phase.start|phase.end|turn.start|turn.end|step.start|step.end ["phase or step name"]` or `on enter|leave @place` (a piece enters/leaves a grid, zone or named piece after any move), `on counter @name` (counter changed), `on deck.empty @deck` (one or more), optional `ask` (confirm first), optional `if empty @place` / `if count @place > 2` / `if placed @place < 1` (cards that entered the place since the current step began; with `block` on `step.end "Play"` it checks a card was played, e.g. into the player's grid) / `if round > 1` / `if hand > 5` (active player's hand) / `if counter @name >= 10` / `if players = 2` / a calculation after the comparison: `if count @grid < 6 + {round}` (fields {round} {players} {seat} {score} {@counter} and project variables; a Stella formula after `=`: `if hand > =MAX(5; {players})`) / `if score >= 20` (total of the active player; `if score "Row" > 3` one row), then actions in order: `refill @grid from=@deck [face=up|down] [reshuffle=@zone]`, `deal <n> from=@deck ["Hand"] [each] [reshuffle=@zone]`, `move @from to=@to [count=n] [face=]`, `flip @place [face=]`, `shuffle @deck`, `counter @name +n|-n|=n`, `roll @name`, `log "text"`, `message "text"` (in message/log/block texts: `{player}` active player, `{round}`, `{players}`, `{phase}`, `{step}`, `{score}` player's total, `{@name}` counter/die value, `{name}` project variable (text or value); unknown fields stay as written), `block "text"` (with `on step.end …`/`turn.end`…: refuses to leave that moment while the `if` conditions hold; use it for rule checks such as hand limits), `next step`, `end turn`, `end game`. Places are grids, zones with `name=`, or decks/counters/dice with `name=` (counters and dice take `name=` too). Example: `automation "Refill market"` / `  on step.end "Take from market"` / `  refill @market from=@deck face=up reshuffle=@discard`. Bad lines are skipped silently: re-read the table after writing it.
- Per-seat components: in a player area `{seat}` = seat number (from 1) and `{color}` = seat color, e.g. `card Boards/{seat} 0,0` (row N to player N), `piece cube:{color} 0,0`, `supply meeple:{color} 0,0 count=5`.
- Scores (optional): `score "Label" =<formula>` or `score "Label" manual`, one line per row of the score sheet, in order. Formulas are Stella formulas (IF, MAX, ROUND…; rows above as `{Label}`; `{round}`, `{players}`, `{seat}`) plus table terms computed per player: `COUNT(place[, filter…])`, `SUM(place.column[, filter…])` (a sheet column of the cards there; a cell with text or icons, like `{pt:2}`, counts as its first number; `value` for counters/dice), `@name` (a counter's number). Places: `area` (the player's areas), `hand`, `common`, `table`, or a grid/zone/piece name. Filters: `tag=`, `set=`, `face=up|down`, `shape=`, `color=`, `<column>=<value>`. Example: `score "Stars" =COUNT(area, tag=star)` / `score "Tickets" =SUM(area.value)` / `score "Fame" =@fame` / `score "Final bonus" manual`. Derive them from the rulebook's scoring; manual rows are for what the table cannot see. `counter x,y score` in a player area shows the total.
- Buttons: `button x,y "Label" run "Automation name" [size=WxH] [who=active|admin|<seat>] [key=D] [when "step or phase"] [color=…]` runs that automation when pressed (anyone by default; automations used only by buttons need no `on`). Place it in a player area to act for that player.
- `area common|player|private "label" [size=WxH] [grow]` starts an area (`size` = minimum size in mm from its corner; `grow` = it widens around pieces dropped on or just past its edge and pushes the other areas with their pieces, for tile laying). Common areas are stacked at the top, centred; a player area is repeated for every seat, side by side below them. Lines before any `area` go in an unnamed common area. A `private` area is repeated per seat like a player area, but the other players see it covered (nothing inside is drawn or logged) until its owner shows it; use it for note sheets, as in a deduction game.
- `grid <name> x,y RxC cell=<set>|<W>x<H> [gap=<mm>] [snap]` is a grid of cells sized like the set's cards (or in mm). By default a cell sized on a set accepts only that set; `snap` centres a piece dropped on it.
- `cell <grid> all|r,c|r,c-r,c [accepts=any|none|Set1,Set2] [face=up|down|any] [rotate=locked|free] [tag=a,b]` changes cells (from 1). `accepts=none` removes the cell; `rotate=locked` gives the piece the cell's rotation. `write` makes the cells writable: players double-click to type a short note in them.
- `fill <grid> all|r,c|r,c-r,c from=@<deck name> [face=up|down]` deals one card per cell at the start, from the deck with that `name=`.
- `supply <card> x,y [count=N] ["label"]` is a pile of identical pieces taken one at a time (no `count`: endless); `supply <card> on=@<grid> each [count=N]` puts one on every cell of the grid.
- `snap x,y [rotate=<deg>] [accepts=…] [face=…]` is a single snap point.
- `snapgrid <W>[x<H>] [hex] [flat] [offset=x,y] [snap=center|lines|both] [hide] [color=…]` gives the current area a Tabletop Simulator-like grid: pieces dropped there go to the nearest cell centre (or corner with `lines`, either with `both`) unless a grid cell, snap or zone takes them; `hex` = hexagons (W between sides, `flat` = side up); lines drawn unless `hide`.
- Pieces that are not cards, with `x,y` at the top left: `piece pawn|meeple|cube|disc[:<color>] x,y` is a generic piece (color as `#rrggbb` or a name); `die d4|d6|d8|d10|d12|d20[:<color>] x,y ["label"]` a numbered die, `die <Set>[/<n>] x,y` the n-th die of a die-face set of the project (its rows, one per face); `counter x,y [value=<n>] [color=<color>] ["label"]` a counter with a number; `note x,y [size=WxH] [color=<color>] ["text"] [label "label"]` a text marker players write on with a double-click (36x14 mm by default, resizable on the table from its corner; the text wraps; `label` shows a caption above it). `supply cube:red x,y count=20` makes a supply of a generic piece (no dice). `bag x,y <piece>[*<n>] … [color=<color>] [shuffle=no] ["label"]` is a bag with pieces of several kinds (generic like `cube:red*10` or project cards like `tiles/3*2`), drawn at random (in the written order with `shuffle=no`). In the table R rolls dice, + and − change a counter.
- `hand "name" [others=none|back|front|flip]` (player areas only) adds a hidden area of the player, such as a hand or objectives; `others` is what the other players see of it: nothing but the count, the backs (default), the fronts, or the face opposite to the one the owner sees. A card enters a hand with the face it had. `from=@<deck> count=<n>` (repeatable for several decks) deals each player `n` starting cards from that named deck (the seat's own deck if there is one, else the common one), after the fills.
- On setup lines: `deck` holds every copy of the set that is not already placed on the table; `name=<id>` names it for `fill` (in a player area each seat gets its own deck); `hidden` or `leftover=box` takes the deck off the table after the fills; decks are shuffled at the start unless `shuffle=no` (sheet order, first row on top); `where=<column><op><value>` takes only the cards that pass the comparison (`=` and `!=` ignore case, `<` `<=` `>` `>=` compare the first number; the column can also be a computed field of the template, a value layer or a layer with a formula; a later deck of the same set gets the rest), `with=<set>,<set>` shuffles other sets in, `stack=yes` (deck, card or supply) makes it take cards dropped on it (default: they just lie on top unless G/B is held); `split=<n>` divides the deck into n nearly equal piles after fills and starting hands; a `card` line places a specific card (`card Set/3` or `card Set/column=value`), which is then missing from that set's deck; `accepts=`, `face=`, `tag=` and `snap` make a `zone` or `card` a target where pieces snap. Tags (on cells, zones, snaps and template snap points, which work on the table too) admit only pieces with one of them: the `ttsTags` of their template, or for a generic piece its shape (`cube`, `pawn`…).

- Variants (one table for several player counts or rule variants): `variant "Name" "Option 1" "Option 2"` declares a choice among options (the first is the default); `variant "Name"` alone is an on/off switch (off by default). They are chosen only when a game starts (Game menu, online setup) and kept in saved games and playtests. `when <conditions>` opens a block: the indented lines below it apply only when all conditions hold: `players = 2`, `players >= 3` (`!=`, `<`, `<=`, `>`), `"Option"` (that option chosen, or that switch on), `not "Name"`. Any line can go in a block (elements, cells, fills, hands, whole areas, turn lines, automations, scores); lines outside every block always apply, and lines in a block are added to them (to change a common element, take it out of the common lines and put one copy in each block). Instead of a number, outside quotes, write a calculation: `count={players * 3}`, `round max={players + 2}`, a Stella formula after `==` (`count==IF({players} = 2; 4; 3)`), and `{variant "Name"}` is the chosen option (1 or 0 for a switch; in quoted texts write `{variant \"Name\"}`). In automations `if variant "Option"` holds when it is chosen (`if variant "Name" = 0` when it is not). Example: `players 2-4` / `variant "Mode" "Base" "Expert"` / `when players = 2` / `  cell market 3,1-3,3 accepts=none` / `when "Expert"` / `  supply Tickets/value=6 on=@prizes each count=1` / `deck Events 0,0 where=players<={players}`. ALWAYS comment each `when` block with the rule of the rulebook it comes from.

The CLI does not check this block yet and the table skips the lines it cannot read, so keep to the syntax above.

## Formulas

A layer with `source.kind = "formula"`, or a value layer, computes its value:

- Without a leading `=` the expression composes text: `{name}.png`, `Strength {strength}`; with `+ - * /` and a numeric result it is computed: `{strength}+2`.
- With a leading `=` it is an Excel-like expression: `=IF({strength}>3; "Strong"; "Weak")`. Strings in double quotes, comparisons `= <> < > <= >=`, `&` joins text, arguments separated by `;` or `,`. A comma between two digits (`2,5`) is a decimal comma when `numberFormat` (stella.json) is `it` or `fr`, otherwise an error: always separate arguments with `; `. Functions: `IF`, `AND`, `OR`, `NOT`, `MIN`, `MAX`, `ABS`, `ROUND`, `FLOOR`, `CEILING`, `UPPER`, `LOWER`, `LEN`, `CONCAT`, `ISBLANK`, `COUNTIN(text; part)`, `COUNTICONS(text)` (how many `{...}` references a text holds: `{fire}` = 1, `{fire*3}` = 3, `{fire*strength}` = the field's value), `INLIST(value; list)` (true if the value is in the list: items separated by `;` or comma-separated in one string, `1-5` covers the numbers 1 to 5, texts case-insensitive: `INLIST({cell.index}; "3, 8, 11")`), `MOD(n; d)` (remainder, sign of the divisor as in Excel), `PICK(n; a; b; ...)` (the n-th item, 1-based, starting again after the last; a single argument with commas is split into a list), `CELLNUMBER(direction; order; path; cells; start)` (inside grid content only: the running number of the cell; `"up"`/`"down"`, `"rows"`/`"columns"`, `"straight"`/`"snake"` (each row starts from the side nearest to where the previous one ended, so it follows a path around hidden cells) or `"path"` (always steps to the next uncounted adjacent cell: straight, else right, else left, else jumps to the nearest; follows a ring of border cells or a road drawn by hiding cells), `"all"`/`"visible"` (skip hidden cells), first number; e.g. `=CELLNUMBER("up"; "rows"; "snake"; "all"; 1)` gives 1 2 3 4 / 8 7 6 5), `DEAL(item; times; item; times; ...)` (inside grid content only: deals the items at random over the visible cells, seeded per card and grid; times = a number (exact), `"3-5"`, `"2-"` (at least), `"-3"` (at most) or `""` (as many as needed); a range with a max gives a random count between its ends (`"0-2"` → 0, 1 or 2), then items with no max fill the remaining cells; an optional extra last argument is the total number of items in the grid, same syntax (`DEAL("a"; "-2"; "b"; "-2"; "2-")` → at least 2 in all; none = no check); extra cells stay empty at random positions). `RAND()` (a random number from 0 to 1) and `RANDBETWEEN(lo; hi)` (a random whole number, both ends included) work anywhere. All random numbers (`RAND`, `RANDBETWEEN`, `{cell.random}`, `DEAL`) are the same at every drawing of the same card; they change with the set's `seed` (stella.json, a whole number; the `{set.seed}` system variable shows it). Setting another `seed` reshuffles the set; missing = the default numbers.
- `{field}` is, in order of precedence: a computed value layer, the row's non-empty cell, the layer's template value; text and value variables work too.
- A field is a number also when written the way a spreadsheet shows it: `1,5`, `50%` (0.5), `1 234.50 €`. Calculations and comparisons use the number; elsewhere the text stays as written.

## Projects in several languages

`languages` in stella.json lists language codes, the main one first: `"languages": ["it", "en"]`. Columns without `@` hold the main language; `name@en` holds the English text of `name`, next to it in the sheet. An empty translated cell falls back to the main language. `names` (in the project and in each set) gives the translated names used by `{project.name}` and `{set.name}`: `"names": { "en": "Heroes" }`. `numberFormat` sets how numbers are written on the cards in the main language: `plain` (1 234.5, default), `it` (1.234,5), `en` (1,234.5), `fr` (1 234,5); `numberFormats` does the same per other language (`{ "en": "en" }`; missing: the language's usual style). Sheet values and formula results on text layers follow it; file names, colours and sizes don't. Thousands separators appear only where the sheet cell format has them.

- Only what is read is translated: text layers, `{field}` inside texts, formulas without `=`. Image and font names, colours and formulas with `=` always use the main language, so `=IF({type}="Attacco"; ...)` keeps working. To change an image in one language use its translated column (`icon@en`).
- Fixed texts: a text layer with `"source": { "kind": "fixed" }` takes `"texts": { "en": "strength" }`, a fixed value layer `"values": { "en": "..." }`; text and value variables take `texts` / `values` the same way. A missing or empty language uses the main text. Formulas with `=` compare main-language values; to translate their result, return a variable: `=IF({type}="Attacco";"{attack}";"{defence}")` with `attack` and `defence` text variables that have `texts`.
- Documents: `language: en` (or `lang: en`) in the front matter draws the document's cards and variables in English; without it the main language. `export-doc --lang en` overrides it.
- `check` lists missing translations as warnings (not counted in the exit code): `check --lang en` for one language, binding the cards in it.
- To translate a set, add the `@lang` columns for its text columns (not the ones with only numbers) with `set-rows`, keeping every other column as it is, then `render --lang en` and look at the images.
- `render --lang L` draws in that language (in `export/stella-render/L/`); `export --profile NAME --lang L|all` exports one or all languages, the others in a subfolder named after their code.

## Language

All keys, keywords, style names, functions and `amount` are English. Names chosen by the user (layers, columns, sets, variables, styles) stay in the user's language; keep them as they are and match the language of existing card text when writing new text.
