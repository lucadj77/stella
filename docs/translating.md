# Translating Stella

Thank you for helping. This page explains how to translate the Stella interface into a new language, what to leave untranslated and how to check your work.

Only the **app interface** is translated: menus, buttons, dialogs, hints and messages. The user guide, the site and the video tutorials stay in English (the guide also in Italian), and the app links to the English guide for every language other than Italian.

## Where the texts are

All interface texts are in one TypeScript file per language, in [`src/renderer/src/i18n/`](../src/renderer/src/i18n/):

| File    | Language                                             |
| ------- | ---------------------------------------------------- |
| `en.ts` | English: the reference, every text exists here first |
| `it.ts` | Italian                                              |
| `fr.ts` | French                                               |
| `es.ts` | Spanish                                              |
| `de.ts` | German                                               |

Each file is a list of about 5,500 entries in the form `'key': 'text'`. The key says where the text is used, the text is what the user sees:

```ts
'set.addColumn': '+ Field',
'set.deleteConfirm.title': 'Delete {what}?',
'set.counts': '{rows} {rows:row|rows} · {what}',
```

You don't need to know TypeScript or install anything to translate: a text editor is enough. Installing the app from source is only needed to try your translation (see [Trying your translation](#trying-your-translation)).

## Starting a new language

1. Copy `en.ts` and name the copy with the two-letter code of your language, for example `pt.ts` for Portuguese. Stella picks the language from the first two letters of the system language, so Brazilian Portuguese is `pt` (the name shown in the app can still be "Português (Brasil)").
2. Change the first lines of the copy from

   ```ts
   export const en = {
   ```

   to

   ```ts
   import type { MessageKey } from './en'

   export const pt: Record<MessageKey, string> = {
   ```

   and delete the last line, `export type MessageKey = keyof typeof en`, so that the file ends with `}`. [`fr.ts`](../src/renderer/src/i18n/fr.ts) shows the result.

3. Translate the text on the right of each key. Never change the keys.

You can translate in several sessions: an entry left in English still works.

## What not to translate

- **Keys**: the part before the colon (`'set.addColumn'`).
- **Placeholders** in braces: `{name}`, `{count}`, `{what}`. The app replaces them with a value. Keep them exactly as they are, but move them where your grammar needs them: `'{n} of {total}'` can become `'{n} de {total}'`.
- **Plural forms**: `{rows:row|rows}` means "row" when `rows` is 1 and "rows" otherwise. Keep the name before the colon and translate the two words: `{rows:linha|linhas}`. There are only two forms, singular and plural. Tell us how your language treats 0: French says "0 carte" (singular), English "0 cards" (plural).
- **Markup, formulas and syntax shown as examples**: words in the markup of the card texts and the formulas (`{icon}`, `[text]{.style}`, `**bold**`, `# heading`, function names, attributes such as `size=`) are typed by the user and stay in English. Translate only the explanation around them.
- **Paths and file names**: `assets/library/<category>/`, `stella.json`, `.xlsx`.
- **Names of products and formats**: Stella, Stella Game Center, Tabletop Simulator, Google Fonts, Iconify, Excel, PDF, PNG, Markdown, Discord, GitHub.
- **The word "set"** in the sense of a group of components (one sheet of the Excel file): all languages keep "set".

## Keyboard shortcuts

Write shortcuts as the English text does: `⌘S`, `⇧⌘Z`, `⌫`, `⌘/Ctrl`, or both forms like `⌘S / Ctrl+S`. The app shows only the form of the system in use (⌘S on a Mac, Ctrl+S on Windows and Linux) and converts the names of Shift and Delete for each language. If your keyboards call those keys differently, tell us their names (German uses Strg, Umschalt and Entf).

When a list of shortcuts is joined by "and", use your word for "and": the app recognizes `and`, `e`, `et`, `y` and `und`; tell us if yours is different.

## Style

- **Short texts.** Buttons, tabs and toolbar labels have little space. German, which is long, already needs two lines in some bars at 1280 pixels: prefer the short word when two are correct.
- **Same word, same thing.** Use one translation for each term everywhere (see the glossary below).
- **Plain language.** Stella is used by board game designers, not programmers: "field" rather than "column", "component" rather than "row" when the text speaks about the game.
- **Keep the signs.** An ellipsis at the end (`Export…`) means the command opens a window; `+ Card` adds something. Keep them.
- **Quotes and apostrophes.** Use the quotation marks of your language (“ ” « » „ “). If the text contains an apostrophe, wrap it in double quotes, as `fr.ts` does: `"Taille de l'interface"`.
- **Capital letters** only where your language needs them: Stella uses sentence case ("Export to PDF", not "Export To PDF").

## Glossary

The terms that appear most often, with the choices already made. Add a column for your language and send it with the translation: it is the part we most want to discuss before you translate everything, so it's best to agree on it first.

| English         | French        | Spanish           | German                  | Notes                                                               |
| --------------- | ------------- | ----------------- | ----------------------- | ------------------------------------------------------------------- |
| set             | set           | set               | Set                     | A group of components, one sheet of the Excel file. Not translated. |
| template        | modèle        | plantilla         | Vorlage                 | The design a component is drawn from.                               |
| layer           | calque        | capa              | Ebene                   | A text, image or shape of a template.                               |
| field           | champ         | campo             | Feld                    | A value of a component (a column of the sheet).                     |
| sheet           | feuille       | hoja              | Tabellenblatt           | Of the Excel file.                                                  |
| component       | composant     | componente        | Komponente              | Any printed piece: card, token, tile…                               |
| card            | carte         | carta             | Karte                   |                                                                     |
| token           | jeton         | ficha             | Marker                  |                                                                     |
| tile            | tuile         | loseta            | Plättchen               |                                                                     |
| board           | plateau       | tablero           | Spielplan               |                                                                     |
| die / dice      | dé / dés      | dado / dados      | Würfel                  |                                                                     |
| die face        | face          | cara              | Seite                   | One row of a dice set is one face.                                  |
| standee         | standee       | standee           | Aufsteller              |                                                                     |
| deck            | pioche        | mazo              | Stapel                  | On the game table.                                                  |
| front / back    | recto / verso | anverso / reverso | Vorderseite / Rückseite |                                                                     |
| bleed           | fond perdu    | sangrado          | Anschnitt               | Printing term.                                                      |
| style           | style         | estilo            | Stil                    | A named text format.                                                |
| variable        | variable      | variable          | Variable                |                                                                     |
| formula         | formule       | fórmula           | Formel                  |                                                                     |
| font            | police        | fuente            | Schrift                 |                                                                     |
| preview         | aperçu        | vista previa      | Vorschau                |                                                                     |
| game table      | table de jeu  | mesa de juego     | Spieltisch              | The play area inside Stella.                                        |
| table (of data) | tableau       | tabla             | Tabelle                 | Not the game table.                                                 |
| playtest        | playtest      | playtest          | Testspiel               |                                                                     |
| bot             | bot           | bot               | Bot                     |                                                                     |

For game terms, use the words that designers and players in your language actually use, for example on board game sites and in published rulebooks, even when they are English loanwords.

## Trying your translation

To see your language in the app you need [Node.js](https://nodejs.org) 22 or later and [git](https://git-scm.com):

```bash
git clone https://github.com/lucadj77/stella.git
cd stella
npm install
```

Put your file in `src/renderer/src/i18n/` and register it in three places (if this is too much, send the file and we'll do it):

1. [`context.ts`](../src/renderer/src/i18n/context.ts): add the language to `LANGUAGES` with its name in the language itself, for example `pt: 'Português (Brasil)'`. If 0 takes the singular, add the language to `isSingular` as French does.
2. [`index.tsx`](../src/renderer/src/i18n/index.tsx): import the file and add it to `DICTIONARIES`.
3. [`dictionaries.test.ts`](../src/renderer/src/__tests__/dictionaries.test.ts): import the file, add it to `DICTIONARIES` and to `FROM_ENGLISH`.

Then check and start the app:

```bash
npm test -- dictionaries     # every key is present and the placeholders match English
npm run typecheck            # the file is valid TypeScript
npm run dev                  # starts Stella
```

In the app, press **⚙** (Settings) at the top right and choose your language under **Interface language**. Open the example project from the start screen and go through the main windows: the set table, the template editor, export, documents and the game table. Look for texts that are cut, that wrap badly or that sound wrong in context.

The test fails if a key is missing, if there is a key that English doesn't have, or if a text has different placeholders from English. The message lists the keys to fix.

## Sending the translation

Either way works:

- **Pull request** on [GitHub](https://github.com/lucadj77/stella): fork the repository, add your file (and the registration, if you did it) and open a pull request. Say in the description which glossary choices you made.
- **The file**: send `pt.ts` (or a partial translation, to discuss the glossary first) on the [Discord server](https://discord.gg/bkP3a3CwkP). We'll register it and run the checks.

New versions of Stella add texts. Until someone translates them they are added in English to every language file, so the app keeps working; the release notes in [CHANGELOG.md](../CHANGELOG.md) say what changed.
