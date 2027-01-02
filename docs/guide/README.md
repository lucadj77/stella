# Stella user guide

Stella is an app for making the components of a board game from a spreadsheet: cards, tokens, tiles, boards, die faces and standees. You design the component once, the **template**, and every row of the spreadsheet becomes a component, for example a card of a deck. Components are exported as images, as print-ready PDFs or as Tabletop Simulator objects: decks, tokens, standees, tiles, boards and dice, ready to load into the game.

This guide follows the usual order of work: create a project, design a template, enter the components, refine texts and images, export. The examples often talk about cards, the most common component, but almost everything works the same way for the others. The examples come from a small project with three sets: characters, items and market cards.

YouTube video tutorials, without voice: they build Marvels, the example game, step by step ([complete project to download](https://stella.lucadj.eu/progetti/marvels.zip), [whole playlist](https://www.youtube.com/playlist?list=PLC6t-d7-3DO0)):

**Start here**

- 1 · [Stella in three minutes](https://www.youtube.com/watch?v=zUDfCUXEGA0) (3 minutes)
- 2 · [Install and update](https://www.youtube.com/watch?v=BhghDDWihxs) (4 minutes)
- 3 · [Your first card in ten minutes](https://www.youtube.com/watch?v=DwqSU9vyyXA) (3 minutes)

**The game step by step**

- 4 · [The groundwork](https://www.youtube.com/watch?v=Npyv1GJq_jw) (9 minutes)
- 5 · [The template layers](https://www.youtube.com/watch?v=CvyFU3bmiyA) (6 minutes)
- 6 · [The decorations](https://www.youtube.com/watch?v=3vpHbPC9yuc) (8 minutes)
- 7 · [What changes from card to card](https://www.youtube.com/watch?v=oOPAp8F3r8Q) (4 minutes)
- 8 · [Value and Formula](https://www.youtube.com/watch?v=bGG3ectZQ64) (10 minutes)
- 9 · [Text, icons and styles](https://www.youtube.com/watch?v=czavAf-D-cQ) (7 minutes)
- 10 · [Variables with parameters](https://www.youtube.com/watch?v=62FymRvv5Vw) (6 minutes)
- 11 · [The card set](https://www.youtube.com/watch?v=lAI_HnDhfN4) (3 minutes)
- 12 · [Derived templates or variants?](https://www.youtube.com/watch?v=wI1T60vLY0g) (6 minutes)
- 13 · [Tiles, tokens and dice](https://www.youtube.com/watch?v=bS5BKKi7K7E) (12 minutes)
- 14 · [Generating components](https://www.youtube.com/watch?v=th8FDZpDQls) (3 minutes)
- 15 · [The board](https://www.youtube.com/watch?v=nm35mHQzoCI) (14 minutes)
- 16 · [Statistics and balance](https://www.youtube.com/watch?v=Di6lEfUs6Kc) (2 minutes)
- 17 · [The rulebook and the other documents](https://www.youtube.com/watch?v=g8WI3QC1VUo) (6 minutes)
- 18 · [A second language](https://www.youtube.com/watch?v=j6NrOT4g-SM) (3 minutes)
- 19 · [Printing](https://www.youtube.com/watch?v=kGBoOfBgIhw) (2 minutes)

**From the game to the table**

- 20 · [Tabletop Simulator](https://www.youtube.com/watch?v=_I_vyCWEib4) (4 minutes)
- 21 · [Preparing the table](https://www.youtube.com/watch?v=NObK7VPeHc0) (6 minutes)
- 22 · [Playing on the table](https://www.youtube.com/watch?v=gc7jBNCDzqg) (2 minutes)
- 23 · [Turns, automations and scoring](https://www.youtube.com/watch?v=MkFNnUW8q48) (3 minutes)
- 24 · [Variants, saving and replaying](https://www.youtube.com/watch?v=vt_37UwqD2w) (2 minutes)
- 25 · [Bots and bot-only games](https://www.youtube.com/watch?v=PvH432_Zb_E) (2 minutes)
- 26 · [Playing online](https://www.youtube.com/watch?v=y4hF789Tw64) (3 minutes)

**Tools**

- 27 · [Managing the project](https://www.youtube.com/watch?v=51_uWr4PVEg) (2 minutes)
- 28 · [Stella with an AI agent](https://www.youtube.com/watch?v=A4esNKSrOdA) (5 minutes)
- 29 · [StellaSync: projects on Google Drive](https://www.youtube.com/watch?v=Sc_oQqnmw3E) (5 minutes)

Versione italiana: [../guida/README.md](../guida/README.md).

Questions, help and ideas, in English and Italian: the [Stella Game Center Discord server](https://discord.gg/bkP3a3CwkP).

## Contents

- [Installing Stella](#installing-stella)

1. [Basic concepts](#1-basic-concepts)
2. [Start screen](#2-start-screen)
3. [The project window](#3-the-project-window)
4. [Designing a template](#4-designing-a-template)
5. [Entering and editing components](#5-entering-and-editing-components)
6. [Text and markup](#6-text-and-markup)
7. [Variables and styles](#7-variables-and-styles)
8. [Images, icons and fonts](#8-images-icons-and-fonts)
9. [Formulas and calculated fields](#9-formulas-and-calculated-fields)
10. [Generating components](#10-generating-components)
11. [Exporting](#11-exporting)
12. [Documents](#12-documents)
13. [The game table](#13-the-game-table)
14. [Backup](#14-backup)
15. [Importing from Tabletop Creator](#15-importing-from-tabletop-creator)
16. [Working with an AI agent](#16-working-with-an-ai-agent)
17. [The web version](#17-the-web-version)
18. [Project files](#18-project-files)
19. [Keyboard shortcuts](#19-keyboard-shortcuts)
20. [Frequently asked questions](#20-frequently-asked-questions)

## Installing Stella

Download Stella from the [Download section of the website](https://stella.lucadj.eu/#download), which offers the right file for your system, or from the [releases page on GitHub](https://github.com/lucadj77/stella/releases), which has every version. It's free and needs no account.

Stella is not signed with an Apple or Microsoft certificate: those certificates cost hundreds of dollars a year, and Stella is a free project. So the first time you open it, macOS and Windows show a warning and ask you to confirm. The program is the same one you find on GitHub, with public source code; you confirm only once, then Stella opens normally, also after automatic updates.

### Mac

1. Pick the file for your processor: `Stella-<version>-mac-arm64.dmg` for Macs with an Apple chip (M1 and later), `Stella-<version>-mac-x64.dmg` for those with an Intel processor. If you don't know which one you have: Apple menu → **About This Mac**, under **Chip** or **Processor**.
2. Open the .dmg and drag the Stella icon onto the **Applications** folder. Then eject the Stella disk from the Finder sidebar. Keep Stella in Applications (or another folder you can write to): opened from the downloaded disk, it doesn't update itself.
3. Open Stella from Applications or Launchpad. macOS says it can't verify that the app is free of malware: press **Done** (or **OK**), not **Move to Trash**.
4. Open **System Settings → Privacy & Security** and scroll down to the **Security** section: there's the line "Stella" was blocked to protect your Mac. Press **Open Anyway** and confirm with your password or Touch ID.
5. Open Stella again and, in the last warning, press **Open**. From then on you won't be asked again.

On macOS versions before Sequoia (15), a right-click (or Control-click) on the app in Applications → **Open** → **Open** also works.

If macOS says Stella "is damaged and can't be opened", or **Open Anyway** doesn't appear, remove the block from Terminal (Applications → Utilities → Terminal):

```bash
xattr -dr com.apple.quarantine /Applications/Stella.app
```

If you use [Homebrew](https://brew.sh), you can install Stella from Terminal instead of the .dmg (the first-launch confirmation above is still needed). Stella then updates itself as usual; `brew uninstall --cask stella-game-center` removes it.

```bash
brew install --cask lucadj77/stella/stella-game-center
```

### Windows

1. Download `Stella-<version>-windows-setup.exe`. Edge or Chrome may warn that the file isn't commonly downloaded: in the downloads panel open the **…** menu next to the file and choose **Keep** (in Edge then **Show more → Keep anyway**).
2. Open the file. The blue SmartScreen window "Windows protected your PC" appears: press **More info** and then **Run anyway**. If Windows asks whether to allow the app to make changes, answer **Yes**.
3. Follow the installer: you can choose whether to install Stella just for you or for all users, and the folder. At the end Stella is in the Start menu and on the desktop.

The **portable** version, `Stella-<version>-windows-portable.exe`, doesn't install: it starts with a double-click, also from a USB stick, and keeps its data (recent projects, preferences) in the `Stella data` folder next to the file. It also goes through SmartScreen the first time. It doesn't update itself: when a new version comes out, Stella tells you and opens the page to download it.

On work computers the administrator may block unsigned programs entirely. In that case there's the [web version](#17-the-web-version), which doesn't install.

### Linux

There are two versions: `x86_64` / `amd64` for PCs with an Intel or AMD processor, `arm64` for those with an ARM processor (for example many Chromebooks and the Raspberry Pi). The names below are the Intel/AMD ones; for ARM, pick the file with `arm64` in its name.

- **AppImage** (`Stella-<version>-linux-x86_64.AppImage`), for any distribution: make it executable and start it. From the file manager: right-click → Properties → Permissions → "Allow executing file as program"; or from the terminal:

  ```bash
  chmod +x Stella-*-linux-x86_64.AppImage
  ./Stella-*-linux-x86_64.AppImage
  ```

  The AppImage needs libfuse2: on Ubuntu 24.04 and later `sudo apt install libfuse2t64`, on earlier versions `sudo apt install libfuse2`. It updates itself.

- **.deb package** (`Stella-<version>-linux-amd64.deb`), for Debian, Ubuntu and derivatives: `sudo apt install ./Stella-<version>-linux-amd64.deb`. Stella appears among the applications and also starts with the `stella-gc` command (`stella` is the name of the Atari 2600 emulator in Debian and Ubuntu, which can stay installed alongside Stella). If you installed the .deb up to 1.10.0-beta.3, which was called `stella` like the emulator, first remove it with `sudo apt remove stella`: otherwise a system update replaces it with the emulator. It doesn't update itself: for a new version, install the new .deb the same way.

### Chromebook

On a Chromebook there are two ways, neither tried on a real Chromebook yet:

- the [web version](#17-the-web-version), which runs in Chrome as on any computer, with the limits of the web version;
- the Linux version, after turning on the Chromebook's Linux environment: **Settings → About ChromeOS → Linux development environment → Set up** (on Chromebooks managed by a school or a company it may be turned off). To know which file to download, look at the processor in **Settings → About ChromeOS → Additional details**: Intel or AMD means `amd64`, ARM or MediaTek means `arm64`. Then open the downloaded .deb from the **Files** app with a double click, or move it to **Linux files** and in the terminal run `sudo apt install ./Stella-<version>-linux-amd64.deb` (or `-arm64.deb`). Stella appears among the Chromebook's apps. Project folders must be in **Linux files**, or shared with Linux (right-click the folder → **Share with Linux**), otherwise Stella can't see them.

### Uninstalling

On the Mac, drag Stella from the Applications folder to the Trash; on Windows, use **Settings → Apps → Installed apps → Stella → Uninstall**; on Linux, delete the AppImage, or `sudo apt remove stella`. Your projects stay where you saved them: they are ordinary folders, which Stella never deletes.

## 1. Basic concepts

| Term          | What it is                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **project**   | a folder on disk with the `stella.json` file, the data file, the templates and the assets                                          |
| **component** | a game piece: a card, a token, a tile, a board, a die face or a standee. Each row of a set is a component                          |
| **template**  | the design of a component: format, bleed and a stack of **layers** (texts, images, shapes, groups), for the front and for the back |
| **set**       | a group of components that use the same template; it matches a sheet of the data file (`data/cards.xlsx`)                          |
| **layer**     | an element of the template. The layer name is also the name of the sheet column it takes its value from                            |
| **asset**     | the project's images, icons and fonts, in the `assets/` folder                                                                     |
| **variable**  | a name you call in texts with `{name}`: an icon, a formatted text, a color or a value                                              |
| **style**     | a named set of text attributes, applied to a paragraph or a word                                                                   |

Data and design are always linked the same way: in the template, the text layer `name` shows on each component the content of the `name` column of its row.

Sizes are in millimeters, text sizes in points. Markup and formula keywords are in English and do not change with the interface language.

## 2. Start screen

When it starts, Stella shows the start screen.

The first time, when there are no recent projects yet, the screen welcomes you with two big choices: **Start from scratch** creates an empty project, **Explore the example** lets you choose between Marvels, simple and Marvels, complete (see below). Below them are the three steps of the work (draw a template, fill a set, export) and links to the overview video, to all the video tutorials and to this guide. From the first project on, the screen is the one described below, with a row of links under the recent projects.

![The welcome screen on first start](img/benvenuto.png)

![The start screen with a recent project](img/ingresso.png)

- **New project…** creates an empty folder with the structure of a project.
- **Open project…** opens a folder that contains `stella.json`. Projects created when the app was called Naibi (`naibi.json`) or GameCreator (`gamecreator.json`) open too. It is quicker to drag the project folder onto the screen: it opens at once. Drag the folder of a Tabletop Creator or Card Creator project and Stella offers to import it.
- **Import…** opens the choice of what to import: a **Stella project** as ZIP ([chapter 3.1](#31-managing-the-project)), a **Tabletop Creator** or **Card Creator** project ([chapter 15](#15-importing-from-tabletop-creator)), a **nanDECK** game ([chapter 15](#importing-from-nandeck)) or a **Dextrous** project, downloaded in pieces from the web app ([chapter 15](#importing-from-dextrous)).
- **Open the example project** lets you choose between the two versions of **Marvels**, the game of the videos, a small game about cabinets of curiosities. **Marvels, simple** is included in Stella: 10 specimens, 3 patrons, the board, the tokens, a die and the rules. **Marvels, complete** is the whole game, with every component, the tables and the rules: it is downloaded from the Stella site the first time (about 12 MB) and needs a connection. Both are copied into Documents/Stella (Marvels simple, Marvels), where they can be changed freely; after that the copy is opened. In the web version the copy lives in the storage the browser keeps for the site: you change and save it without choosing a folder, but it stays in that browser only. The projects in the pictures of this guide are smaller and only show the features.
- **Double-click the `.stella` file**: when it opens a project, the desktop app writes a file with the project's name and the `.stella` extension in its folder (for example `My_game.stella`). Double-click that file to open the project in Stella. It works with the installed app on Windows (not the portable version), on Mac and with the `.deb` package on Linux (not the AppImage).
- **Recent projects** shows up to 24 projects, with their first component as thumbnail, or the cover chosen in **Project info…** ([chapter 3](#3-the-project-window)). The × removes a project from the list without deleting the folder.

The ⚙ button at the top right, on every screen, opens the settings: the interface size, the **units** (millimeters, centimeters or inches) for positions, sizes and margins across the app (text stays in points, line widths in mm), the theme (light, dark or the system's) and the **interface language** (English, Italian, French, Spanish or German). In French, Spanish and German the app opens this English guide.

When a new version is out, a strip appears at the top of the window at startup: **What's new** shows what changes, **Update and restart** downloads the new version, installs it and reopens Stella. This works for Stella installed with the setup on Windows, for the AppImage on Linux, and on the Mac for the app in Applications (or another folder you can write to); if there are unsaved changes Stella asks first. The Windows portable version, the .deb package and an app opened from the downloaded disk image have **Download** instead, which opens the page to download it; the same happens if the automatic update fails. **Skip this version** stops showing it, **Remind me later** hides it until the next start.

In the ⚙ menu, **Updates** chooses the channel. **Stable** offers only official versions; **Beta** also offers the test versions, which bring new features earlier but may have a few more bugs. If you already had a beta, you are on Beta. Going from Beta back to Stable does not install an older version: Stella waits for the next official one.

**Usage count**: once a day, when it starts, Stella sends GoatCounter (a statistics service without cookies) an anonymous count with the version, the system (Mac, Windows or Linux) and the interface language. Nothing else: no names, no projects, nothing that identifies you. It tells how many people use Stella and which languages to translate it into. On first launch a message explains it and lets you turn it off; you can turn it off or back on at any time in ⚙ › **Usage count**. The browser version does not count.

**Guided tour**: on first launch Stella offers a quick tour in the bottom right corner. One tip at a time points at the parts of the start screen and, the first time you open a project, at the parts of the project screen (component name, set, preview, Save, Export, Playtest, Project menu, Help). **Next** or → moves on, **Back** or ← goes back, **Skip the tour** or Esc closes it for good. To take it again: **Help** › **Take the tour again**. The other sections have a short tour too, the first time you enter them: the template editor, documents, notes, the game table and **Prepare the table**; each one shows only once, even if you skip it. In ⚙ › **Guided tour** you turn it back on (it is offered again on the start screen, when you first open a project and in every section) or off.

**Side panel**: if you prefer the earlier layout, ⚙ › **Side panel** › **Shown** brings back the panel on the left with every item of the project: sets, templates, styles, variables, documents, notes, game tables and recorded games. The rest of the interface stays the same: the panel is added next to the areas at the top. A click on an item opens it, **+** creates a new one, **⋯** or a right click open its menu. The button at the top left shrinks it to a column of icons, its edge can be dragged to widen it and the last button moves it to the right. It shows only when the window is wide enough.

On the start screen, at the bottom right, **What's new** shows what changed in the installed version, even offline, and **Check for updates** asks GitHub right away whether a newer version exists, and says so when you already have the latest.

To create a project you write its name and location. The folder takes the project name, with `_` instead of spaces (`My game` becomes `My_game`): the project name stays as you wrote it, and you can change it at any time in **Project info…**. By default the location is `Documents/Stella` and the data file is Excel (`.xlsx`). **Data file options** shows the choice of format: Excel, OpenDocument (`.ods`) or **A file you already have (.xlsx, .ods, .csv)…**. With the last one the project starts from a file you already have: Stella makes a copy in the project's `data` folder and its sheets are linked with **New component**, in the **Sheet** menu (see [Using an Excel file you already have](existing-excel.md)).

![The window to create a new project](img/nuovo-progetto.png)

A new project is empty. At the top of the window the **First steps** strip shows the four steps to take: draw a template, create a set, add the first component and export. Each step is ticked by itself when it is done, and the button next to them opens the next one. The × hides the strip, also in other projects. Projects that already have components when they open do not show it.

![The First steps strip and a set that is still empty](img/primi-passi.png)

The "?" next to the title of some windows (new template, new set, export, generate, formula assistant) opens the section of this guide about them.

Requests for confirmation, for example before deleting a set or closing a project with unsaved changes, appear in a Stella window that says what will happen. The confirming button says what it does (**Delete the set**, **Discard the changes**); when the action deletes something it is red, and the Enter key picks **Cancel**.

If you close the window or quit Stella with unsaved changes, Stella first asks what to do: **Save** saves them and closes, **Don't save** closes without saving, **Cancel** keeps the window open.

While you work, Stella keeps the unsaved changes aside in a recovery file, updated a few seconds after each change. If the app closes suddenly (a crash, the computer shutting down), when you open the project again Stella offers to recover them: **Recover the changes** puts them back as they were, to save afterwards with ⌘S / Ctrl+S; **Discard them** opens the project as it is on disk. The recovery file is deleted when you save or choose **Don't save**. The web app does not have it.

If a screen fails, a message with **Try again** and **Copy the details** (to send with a report) takes its place, instead of an empty window. The rest of the app keeps working and unsaved changes stay.

## 3. The project window

![The project window, with numbered parts](img/progetto.png)

1. **Top bar.** Project name (hover it to see the folder), undo and redo, the clock button for the history of changes (see below), the component language menu (only in projects with several languages), **Save** (⌘S / Ctrl+S), **Export…**, the **Project** menu, **Help** (F1, [chapter 6](#6-text-and-markup)) and ⚙ for the settings. Undo and redo apply to the whole project (components, sets, styles, variables and templates): undoing takes you back to the screen where the change was made, even if you have opened another one since.

   The name of the project, on the left of the top bar, opens the project menu with the commands used less often, in five groups that open one at a time. **Project**: **Project info…** (see below), **Manage the project…**, **Find and replace…**, **Localization…** ([5.7](#57-components-in-several-languages)) and **AI tools…** ([chapter 16](#16-working-with-an-ai-agent)). **File**: **Save a copy…** (copies the project folder to a new or empty folder; the open project stays the same, and at the end you can open the copy), **Move…** (moves the folder and reopens the project from the new place, with its backups) and **Close project**. **Data**: **Google Sheets…**, **Reload from disk** (reads the project again, losing unsaved changes), **Check data file…**, **Open project folder** (opens it in Finder, Explorer or the file manager) and the data file **read-only** ([5.5](#55-editing-the-file-in-excel)). **Safety**: **Backup…** and **Trash…**. **Exchange**: packages and project ZIP. The **File** menu of the desktop app has the same items in the same order. Copy and move ask you to save your changes first, and exist only in the desktop app.

2. **Component name with ▾.** Opens the list of the other components to switch between them, with **All components** (back to the area home) and **+ New component**.
3. **Cards and Template tabs** of the open component: the second opens its template in the editor. Next to the name are the kind, the format in millimeters and the number of cards.
4. **Styles and variables.** Opens on the left the panel with the project's text styles, icons and texts ([chapter 7](#7-variables-and-styles)); close it with × or Esc.
5. **⋯ of the component**: rename, duplicate, delete and the other component items.
6. **Components of the set**, in a table or a grid.
7. **Preview** of the selected component, front or back. **Edit template** opens the component's template, that is the set's or the one chosen for the component, with it already loaded in the editor's preview (the **Data** menu at the top right shows the set and the component number); **Enlarge** opens the component large with the form next to it.
8. **Fields of the selected component**, editable like the table cells.

**Project info…**, at the top of the project menu, gathers the project details:

- **Name**, **Author** and **Version** of the game. Next to each one is the variable that writes it on components and documents: `{project.name}`, `{project.author}` and `{project.version}`. For example a footer `{project.name} v{project.version}` tells which print a prototype component comes from. **Translated names…** opens the languages ([5.7](#57-components-in-several-languages)).
- **Cover**, the picture of the project among the recent projects: **First card of the first set** (the default), **Choose a component…**, which opens the same window as the anatomy (set, search, thumbnails and side), or **Choose an image…**, which opens the thumbnails of the project images, where you can also add images from your computer or icons from the libraries: for example the box or the logo. The preview beside it shows the result; the thumbnail updates when you save.
- **Folder**, in the desktop app: the path, **Open** to see it in Finder or File Explorer and **Rename** to change its name. The folder name is independent of the project name (spaces become `_`); **Use the project name** suggests it. As with **Move…**, you save your changes first; the project reopens from the new folder, with its backups and its place among the recent projects.

![Project info, with a card chosen as cover](img/informazioni-progetto.png)

**The five areas.** At the top, next to the name of the project, there are five areas. **Overview** is the home of the project and the screen it opens on: at the top the **Guided paths** box, closed until you open it with **Show** (it stays as you leave it), then a row of small cards for **Components**, **Documents** and **Playtest**: a click on a card opens it, **Other (N)** or the title of the row take you to the area. **Components** holds sets and templates; **Documents** the documents and the notes; **Playtest** the game tables and the recorded games; **Materials** the boxes and the promotional images you made, kept with their choices. Each area opens on its home, with cards, and a click on the area, even the one already chosen, takes you back to the home. Opening an item from anywhere (the search, **Manage the project**, a link) takes you to its area.

**Guided paths.** In the **Guided paths** box of the Overview, opened with **Show**, there are eight paths: small real jobs, done one step at a time in your project. **What changes from card to card**, **Your first component**, **A different image on each card**, **Icons in the text**, **Print a test PDF**, **Export to Tabletop Simulator**, **The rulebook with a card inside** and **A test game**. The search finds them too. A bubble points at the button to use and the path takes you to the right screen by itself; when you do what it asks (open a window, confirm it, create a card) it moves on to the next step by itself. Nothing is locked: you can click and type anywhere, **Next** and **Back** move through the steps, **Leave the path** closes it. What you create stays in the project, as if you had done it yourself.

The top bar adapts to the width of the window. Below 1400 points the search becomes a magnifier icon. Below 1080 the areas move to a row of their own. Below 700 the areas sit in a bar at the bottom, with icon and name, and undo, redo, export, **Playtest** and **Help** are gathered under **⋯**. On a touch screen the buttons are taller and a long press opens the right-click menus.

**The homes of the areas.** Components, Documents, Playtest and Materials show their items as cards, with the button to open them and **⋯** (the same menu opens with a right click on the card). On the heading of each section **Chosen order** / **By name** picks the order and **Filter** searches by name. In the top-left corner of every card a badge shows the kind of component (card, token, tile, board, die, standee; for dice the shape of the face); when the project has at least two kinds, the row **All · Cards · Tokens…** with the number of components of each kind shows one kind only, and Stella remembers the choice for each project. A filter never hides anything: the items left out stay at the bottom, small, under **Outside the filter (N)**; a click opens them and **Clear the filter** brings everything back. With the chosen order the cards are reordered by dragging them and the order is saved in the project (for components it also applies to exports); **By name** only changes the view. On the tiles in the chosen order the pointer becomes a hand. The slider on the right of the heading changes the size of the tiles, section by section, and Stella remembers it. At the bottom of the Components home, **Unused templates (N)** opens on request: templates that nothing uses, no component, no single card and no derived template (for example tests or a template just imported); **Show all templates** lists them all. **Project images** opens the images in Manage the project.

**The name with ▾.** In an open component, the name at the top with ▾ lists the other components: a click switches to the chosen one, **All components** goes back to the home. In the same way, in the open document, ▾ next to the name lists the other documents and the notes.

**Styles and variables.** The **Styles and variables** button, next to the name of the component, in the Components home and in documents, opens a panel over the left side with two tabs, **Styles** and **Icons & texts**; at the top of each tab are + to add and the button that opens its tab in Manage the project. The project images are in the Components home. It stays open while you work; × or Esc close it, and it remembers the tab. Hovering over an item shows a preview: a sentence in a style, the icon or color of a variable.

The ⋯ button next to the name of the open set or template opens a menu to rename it, duplicate it, delete it and, for a template, create a derived one (**Derive**). The same menu opens from the ⋯ of its card in the Components home, or with a right click on the card.

Renaming a set also renames its sheet in the data file. If the sheet is already in the file, Stella asks first, because formulas in other sheets that refer to it would break. Renaming a template renames its file, and the new name goes into the sets, derived templates and `template` column of the components that use it. Files are renamed when you save.

**Deleting and restoring.** When you save, a deleted template goes to the project's `deleted` folder. The sheet of a deleted set also leaves the data file when you save and goes to `deleted` as a file of its own, so its name is free again. **Trash…**, in the project menu, lists what is in `deleted` (templates, sets, notes, documents and images, newest first). **Restore** puts an item back in the project: a set gets the template you choose (Stella proposes the one with most columns in common) and, if the sheet has no `amount`, the copies column Stella recognizes, with a notice saying which one (or that every card counts as 1 copy), a name already taken gets a number. Restored templates and sets leave the trash when you save; images go straight back to their place in `assets`.

**Taking templates and sets to another project.** **Export package…**, in the menu of a template or a set (right click or ⋯), saves a ZIP file with everything needed: the template (and its base, if it is derived), for a set also the cards, the images and fonts they use, the variables and styles they refer to. The proposed name ends in `.stella-template.zip` or `.stella-set.zip`. In the other project **Import package…** in the project menu (the name at the top left), or the ZIP dragged anywhere on the window, shows what the package contains (any ZIP made by Stella works, even renamed). If something with the same name is already there but different, choose what to do: keep both (the new one gets a number, "Hero 2"), replace the project's or keep the project's. Identical things are not asked about. Before importing Stella makes a backup; the result is saved like any other change.

**Sending or moving the whole project.** **Export project as ZIP…**, in the **Exchange** group of the project menu, saves one `.stella-project.zip` file with the whole project: templates, data file, images, fonts, documents and notes (not the `export/` and `deleted/` folders). Unsaved changes are saved first. To open it, use **Import project from ZIP…** (in the Project menu; on the start screen it is **Import…** › **Stella project (ZIP)**), or drag the ZIP onto the window, even with no project open: Stella shows what it contains (sets, templates, data file, images, fonts, documents, notes), asks for the name and the location of the folder to extract it into (the proposed name is the ZIP file's), then opens it. A dragged ZIP without `stella.json` is treated as a package.

**Styles and variables.** Their headings show how many items they hold: with more than six items the section starts closed, and Stella remembers for each project whether you opened or closed it. They can be split into groups with the **Group** field of their window: the items of a group sit under its heading, which closes and opens with a click, after the items without a group. An item dragged onto a group heading joins that group; dragged onto another item, it takes that item's group (or none). With more than 12 items, a field above the list filters them by name. In the window of a style or variable, **Where it is used** lists the templates (with their layers), the sets (with component numbers) and the other variables and styles that refer to it; clicking a template or set opens it.

**Notes.** The **Notes** section holds notes about the project. Until there are documents or notes, their sections show a **+ Document** and a **+ Note** button. The + creates a note, a click opens it in a panel beside any screen, where you write it as formatted text and rename it from its title. The bar above the text has **B** (bold), _I_ (italic), **H1** (title), **H2** (subtitle), **•** (bulleted list) and **1.** (numbered list); ⌘B / Ctrl+B and ⌘I / Ctrl+I work as in a word processor. Enter at the end of a title goes back to normal text, Enter on an empty item ends the list. The note file stays in Markdown: **‹/› Code** shows it to write it by hand, and tables, which the formatted text shows but does not change, are edited there.

Drag the notes panel's left edge to widen it. The button next to the title detaches it into a floating window, which you move by dragging the dotted handle at the top and resize from the bottom right corner; the same button docks it again. Stella remembers the width and position. Notes save themselves as you type, as `notes/<name>.md` files of the project; the bin moves them to `deleted`. An AI working on the project reads them with `stella notes`.

**History of changes.** The clock button, next to undo and redo, opens the list of the project's changes, newest at the top: for each one it says what changed (for example "character: name (X, Y)" or "Characters: row 3, strength"), in which set, template or document, and at what time. Above **Now** are the undone changes, struck through, which can be redone; below are the ones made. A click on an entry undoes, or redoes, every change up to it in one go and takes you to the screen of the change. The history lasts while the project stays open and is cleared when it is reloaded from disk; it keeps the last 100 changes.

Changes stay in memory until you save. The **Save** button reads **Saved** when there is nothing to write (on a phone it shows up only when there is something to save).

**Commands that open on request.** Some groups of less used commands sit closed behind a button: **Guides** in the bottom bar of the template editor (bleed, safe area, grid, snapping), **›** next to the editor tools (Grid, Value and Snap), **Other items** at the bottom of the project menu, **Unused templates** in the Components home, **Rules and bots…** in Prepare the table. A click opens them, and they stay open, also the next times you start Stella, until you close them with the same button. What the project already uses stays in sight even with the button closed (for example Grid, if the template already has a grid), and **Search a function** finds everything. If you installed Stella before version 1.18 you find them open, as before.

**Search a function**, in the top bar (⌘K / Ctrl+K), finds a function when you write what you want to do: “add image”, “new template”, “print”. The list shows the functions of the app (lightning icon), the chapters of this guide (book icon) and the video tutorials (red play icon); the arrows choose, Enter opens, Esc closes. A chapter of the guide opens in the **Help** window, in the complete guide. The search ignores capitals and accents and tolerates plurals and small typos. A function that cannot be used at that moment stays in the list, greyed out, and says when it becomes available (for example “Available after a first export”); where it helps, Enter opens the window to start from.

In the desktop app the same commands are also in the app menu (on the Mac in the bar at the top of the screen, on Windows and Linux with the Alt key): **File** (open, save, export, backup, trash, Google Sheets, reload, close), **Edit**, **View** (the five areas, interface size with ⌘+, ⌘− and ⌘0 / Ctrl+, Ctrl− and Ctrl+0, full screen) and **Help**.

### 3.1 Managing the project

**Manage the project**, the button on the Overview (also in the project menu), opens a large window with a tab for each kind of item: **Sets**, **Templates**, **Styles**, **Variables**, **Images**, **Documents** and **Notes**, plus **Playtests** when the project has some (open, rename or delete them). The window helps when there are many items and you want to see where they are used.

Each tab has a list with search and filters. A click selects an item and shows its details and actions on the right; ⌘/Ctrl+click and ⇧+click select more than one, ⌘A / Ctrl+A all of them. A double-click opens the item, a right-click shows the menu with the same actions.

- **Variables**: type, value, group and where each variable is used (templates, components of the sets, documents, notes, other variables and styles). The filters split them by type and show the **Unused** ones. **Edit…** opens the variable window, **Duplicate** makes a copy, **Delete** (also on several variables, or with Del / ⌫) warns first if any is still used; ⌘Z / Ctrl+Z undoes it.
- **Styles**: a sample sentence with the style, the definition and where it is used. Built-in styles cannot be deleted; if the project has its own version of one, **Back to the built-in style** removes it.
- **Templates**: thumbnail, kind, size, the template it derives from and the sets that use it, with the variables, styles and images it refers to. **Open in the editor** and the commands of the template menu (rename, duplicate, derive, export package, delete). **Delete** also works on several templates at once, or with Delete / ⌫, with a single confirmation: templates used by a set stay, and the confirmation says which. If other templates derive from the chosen ones, one question asks whether to delete them too or make them independent; independent ones are saved at once.
- **Sets**: thumbnail of the first card, template, rows and components; on the right the first cards and what they use. **Open the grid** and the commands of the set menu.
- **Images**: the same view described in [8.1](#81-project-images).
- **Documents** and **Notes**: name and beginning of the text; a double-click opens them.

Names in blue are links: a click takes you to the item in its tab. For example, from a template you go to one of the sets that use it, from there to a variable used by its cards, and then to the other cards that use it. In the tabs with previews (sets, templates, styles, variables and images) the background can be **No background**, **Light** or **Dark**, as in the image chooser.

Indirect uses count too. A variable is used also when it gets there through a field or a formula: if the value layer `campo` is `{alfa}` on some cards and a color reads `{campo}`, `alfa` is used on those cards; the same goes for a name in quotes in a formula, such as `=IF({forza}>2;"alfa";"beta")`. The `heading1`, `heading2` and `note` styles are used wherever paragraphs start with `#`, `##` and `>`, in component texts, text variables and notes. `heading1` to `heading6`, if you define them in the project, are also used by document headings. Renaming a variable does not change names written in quotes in formulas: fix those by hand.

## 4. Designing a template

### 4.1 Creating a template

The + next to **Templates** opens the new template window. At the top, **What are you making?** picks the kind of component: **Card**, **Token**, **Tile**, **Board**, **Die face** or **Standee**. The kind suggests suitable formats (20, 25 and 38 mm rounds for a token, squares and hexagons for a tile, 30 cm, A3 and A4 for a board) and changes the words of the app: in the set the button becomes **+ Token** or **+ Face**, and counts say "6 faces". Then you write the name, the format and the size; the lock between width and height keeps the proportions.

**Die faces.** For a die each row of the set is a face. With **Die face** you also choose the die: **d2** (a coin, heads and tails), **d3** (a cube with each face twice), **d4**, **d6**, **d8**, **d10**, **d12** and **d20**. The template takes the shape of the face: a triangle for d4, d8 and d20, a kite for the d10, a regular pentagon for the d12, a circle for the coin and a square for d3 and d6. Triangles and pentagons have fixed proportions, so you only choose the width and the height follows; the d10 kite can be one to two widths tall (1.25 by default). A die face has only a front: the editor does not show the back and exports do not print it. The template starts with a `value` layer in the middle, and a new set with one row per face, values from 1 to the number of faces.

**Starting layout**, at the bottom of the window, chooses what the template starts from. By default it is **Empty**: only the background. The other choices already place a few layers to edit, with a thumbnail showing how they will look. For a card: **Title, art, text**, **Title and text** or **Full art** (the art up to the cut line and the title at the bottom). For a token **Icon** or **Number** in the middle, for a tile and a board **Title and art**, for a standee **Figure**. The layers are called `title`, `art`, `text` (or `number`) and read the columns with the same name; the sample text ("Title", "Rules text") is the template value, shown while the component's cell is empty. Die faces do not have this choice: they already start with their number.

**Ready templates.** At the top of the window, **Ready templates** shows sixteen finished templates, each in a different style: French card, color card, character (also holographic), deck-building action (also in space), trading card, mission, event, resource token (enamel or flat), number token, hex tile, player board, track board and icon die. Each one has a preview of its front and back and, once chosen, two lines on what it shows. **Add** (or a double click) puts in the project the template with its variants, its variables (in a group named after the template), the images and fonts it uses, a set with a few sample cards and a note explaining how it is made: what the card asks, how the formulas work, what to change to adapt it, with links to the guide and the videos. The note opens right away. The same tab is in **+ New component** in the Overview. Templates and notes are in Italian with the Italian interface, in English with the other languages. A ready template comes in as a package (see [Taking templates and sets to another project](#3-the-project-window)): if the project already has something with the same name and different content, Stella asks what to do. The images are public domain or from game-icons.net (CC BY 3.0, authors in `assets/sources.json`), the fonts have the OFL license.

A new token has its back the same as the front: **Back** in the template properties shows a closed lock, and the back uses the same layers as the front, in print too. Opening the lock lets you draw the back on its own, for tokens with two different faces.

The kind can be changed later with **Component** in the template properties, and the die with **Die**, which redoes the shape and the height.

The d4 is different from the others: each face shows three corners, and the result is the one on top. The d4 template is the wedge of the top corner, the kite that goes from the corner to the midpoints of the two sides and to the center of the triangle, marked by a dashed outline. Draw it as you like, with numbers, images and colors; width and height stay those of the whole face. For each face Stella puts three wedges: its own on top and the other two turned by 120°, with the data of the rows that share those corners, so the corners match on the closed die. Each wedge reads every column of its row, and what goes outside the wedge is cut. In the editor the bottom wedges are lighter; the template properties explain it with a drawing.

In the Tabletop Simulator export each set starts from the object of its kind: tokens, standees, tiles, boards or dice.

A **standee** is a figure that stands upright, for example a character drawn on a transparent background. The template starts with no background and no bleed, and in the editor a checkerboard shows under the figure. You do not draw the back: it is the front mirrored, and Stella makes it on its own. So the PDF has both faces to cut out and glue together, and they always match. They print with the usual rectangular crop marks around the frame, and you cut the silhouette by hand. In Tabletop Simulator the standee becomes an upright token, with the chosen thickness (10 mm unless you change it, so that the base keeps it upright), cut out along the non-transparent part of the front.

![The new template window](img/nuovo-template.png)

### 4.2 The editor

![The template editor, with numbered parts](img/editor.png)

1. **Tools** to add a layer, each with its name: **Text** (T), **Image**, **Shapes** (a menu with rectangle (R), ellipse (E), polygon, star and line), **Grid**, **Value** and **Snap** (a Tabletop Simulator snap point, P); these three sit behind the **›** button until the template uses them. **Image** opens the image picker right away; **No image for now** creates the layer empty, for example when the image comes from a column. An image dragged from the computer onto the canvas becomes an image layer and is copied into the folder for new images (by default `assets/images`). **Front** and **Back** switch between the sides of the component. Undo and redo are the ones in the top bar, shared by the whole project.
2. **Layers**, top to bottom as they overlap on the component. Next to each layer are the source of its value (sheet column, or _fx_ for a formula), the lock and the eye to hide it. At the bottom of the list the ↑ and ↓ arrows move the selected layer, and **Group**, **Ungroup**, **Duplicate** and **Delete** do what they say; when the panel is narrow only the icons are left.
3. **Canvas** with the component. The red dashed line is the trim edge, the area outside it is the bleed, the light blue dashed line is the safe area.
4. **Properties** of the selected layer, or of the template when nothing is selected. In a narrow window the layers and properties panels shrink by themselves to leave room for the canvas, and go back to their width when the window gets wider; if you drag their edge, the width you choose wins.
5. **Canvas bar**: shows or hides bleed, safe area, **Outlines** (the box of every layer, grey and dashed, handy to see the space of an empty text; it shows only in the editor) and grid, chooses what to snap to (grid, objects) and sets the zoom. On a tablet you zoom by pinching with two fingers, one finger on an empty spot moves the view, and the layer handles are bigger.
6. **Data**: draws the canvas with the values of a component from a set, instead of the template values. **Open set**, next to it, opens the set that uses the template, to see the change on all its components; if more than one set uses the template, it asks which. The set chosen in **Data** opens on the component shown. Stella remembers the **Data** choice for each template: opening it again shows the same component, or no data if you chose **none**.

**The canvas grid.** The grid spacing has two fields, across and down: each is a size (mm, or the unit chosen in the settings) or, choosing **parts** in the menu next to it, the number of columns or rows the component is split into. For example 5 parts × 10 parts splits a card into 5 columns and 10 rows of the same size. When the grid is very dense only some lines are drawn.

Snapping to the grid works like snapping to objects: when a side or the center of what you move comes close to a grid line it snaps to it, and the center also snaps to the middle of the sections; away from the lines the object moves freely, by half a millimetre. The line it snaps to lights up, and snapping uses only the lines you can see. So a canvas grid splits the component into sections and centers the objects in each one.

On the canvas you move layers by dragging them, resize them with the handles and rotate them with the round handle at the top (Shift for 15° steps). Holding Shift while moving, the layer moves only horizontally, vertically or at 45°, whichever direction is closest; this also works when Shift is pressed before you start dragging a layer that is already selected. Shift+click without dragging adds a layer to the selection or removes it.

While resizing, Shift switches the proportion lock (keeps proportions when they are free, frees them when they are locked) and ⌘ / Ctrl resizes from the center; the two can be combined. While dragging, edges snap to the grid, to other layers and to guides; holding Alt drags freely.

Alt+click selects the layer underneath the selected one at the same spot: useful when a larger layer covers others. A layer that is already selected, also when chosen this way or in the layer list, can be dragged even where another layer covers it; a click without dragging selects the one on top instead. The arrow keys move the layer by 0.5 mm, with Shift by 5 mm.

In the layer list you drag a layer to change its order, or onto the middle of a group to move it inside. Shift or ⌘ / Ctrl selects several layers; ⌘G / Ctrl+G groups them. With several layers selected the properties panel opens on the **Layer** tab, which treats them as a group: X, Y, width and height are those of the box that holds them all, and changing them moves or resizes the layers together, in proportion; rotation turns them around the centre of the selection and **Flip** mirrors them around the same centre. Effects (opacity, shadows…) apply to each layer on its own instead: to apply an effect to the whole, group the layers. When they are all of the same type there is also the type tab, for example text color and size: a change applies to all of them, and the fields show the values of the first selected layer.

Selected layers are copied with ⌘C / Ctrl+C (⌘X / Ctrl+X to cut them) and pasted with ⌘V / Ctrl+V into another template, of another project too, or into the same one. They arrive with all their properties, above the selected layer. If the template already has a layer with the same name, the pasted one gets a new name (for example `nome_2`) and reads the column with the new name, even when the original named another one: you copy a layer to reuse its look with other data. The same goes for ⌘D / Ctrl+D, which duplicates the selected layers. To read the same column as the original, write its name in the column field, or use a formula. In the same template the copy is moved by 2 mm so it does not cover the original.

### 4.3 Template properties

With no layer selected, the panel shows the template properties: the kind of component, size, bleed (3 mm by default), safe margin, component shape (rectangle with rounded corners, circle or ellipse, hexagon, outline taken from an image), shape orientation, manual guides and **Component name**, the field shown under each component in the grid (by default the letters A, B, C… Z, AA, AB…, which do not get mixed up with the number of copies).

**Shape orientation** turns or mirrors only the outline, not the content: ⟲ and ⟳ make a quarter turn and swap width and height (a hexagon with a flat top gets a point on top), **180°** turns the shape upside down (a shield taken from an image ends up point up), ⇆ and ⇅ mirror it. With a quarter turn the layers adjust as when you change the size.

The hexagon is always regular, the largest that fits in the component: to fill it, the short side must be the long side × 0.866, and the **Fit the component to the hexagon** button changes the short side that way. In polygon and star shapes, **Make regular** turns the frame into a square around the same center, so all sides and angles are equal. **Lock guides**, below the manual guides, stops them from being dragged on the canvas, so they do not move by accident; you can still change their positions in the panel.

When you change the size of a template that already has layers, the app asks whether to scale the layers in proportion or leave them where they are. In the second case each layer follows its **constraints**: two menus in the **Transform and constraints** panel of the **Layer** tab, one horizontal and one vertical, that say what the layer stays attached to when the component changes size.

| constraint                                     | what it does when the component changes size                                                              |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Stay left** / **Stay at top**                | keeps the distance from the left or top edge                                                              |
| **Follow right edge** / **Follow bottom edge** | keeps the distance from the right or bottom edge: a footer stays at the bottom even on a taller component |
| **Stay centered**                              | keeps the distance from the center of the component                                                       |
| **Stretch with component**                     | keeps the distance from both edges, so it widens or narrows: a background or a full-width band            |
| **Scale**                                      | position and size change in proportion to the component                                                   |

Constraints are useful when the same design must fit two sizes, for example a poker card and a tarot card, or when you change the size after designing: set them once and the size change arranges the layers by itself.

### 4.4 Layer properties

The properties panel has two tabs. The first, **Layer**, holds the items every layer has; the second is named after the layer type (**Text**, **Image**, **Shape**, **Grid**, **Group**…) and holds the items of that type. Choosing a layer opens the type tab; after that the app remembers, for each type, the last tab you used. A value layer has only its own tab.

The type tab follows the order you work in: where the layer takes the value from (field, list, fixed or formula) and the value, that is the text to write, the image or the fill. With **Field** the value is called **default**: a card with an empty field uses it. With **Formula** there is no value, because the formula computes it. Below are the **essentials**, the few items you change almost every time (for a text font, size, color and stroke; for an image crop and what to do when it is missing; for a shape the kind of shape and the stroke), then the panels: for a text **Alignment**, **Paragraph**, **Fit and margins**, **Character** and **Advanced features**; for an image **Framing**, **Colours** and **Edges and corners**; for a shape **Corners, sides and points**. For a text, alignment is a grid of nine buttons that sets the horizontal alignment (the column) and the vertical one (the row) together; **Justify** aligns the lines on both sides and keeps the chosen row. The **⋯** button next to the size opens **Fit and margins**, with the minimum and maximum size.

The **Layer** tab starts with the name, which is also the name of the components' field, the alignment buttons, position and size, **Visible** and **Locked**. Below are the panels **Transform and constraints** (rotation, flips, anchor, constraints and text going around), **Effects** (opacity, blend, fade, shadows and bevel) and **Tabletop Simulator** (the layer's snap point).

The panels are closed and open from their title, one at a time, when you need them; choosing another layer closes them again. The number next to the title says how many items it holds. Hovering an item in a panel shows **↑**, which brings it into the essentials at the top of its tab; **×** next to an essential sends it back to its panel, and **Back to the default ones** restores the initial choice. The essentials are remembered for each layer type and apply to all projects.

At the top of the panel there is a search field (⌘F / Ctrl+F in the editor). The search looks in both tabs: typing part of an item's name keeps only the items that contain it, with the title of their panel and of their tab; for example "rot" shows **Rotation** under **Transform and constraints**, in the **Layer** tab. If the text is in a panel title, the whole panel shows: "effe" shows all of **Effects**. Panels holding items that match open up; Esc clears the search and closes them again.

In number fields you can drag the label right or left to change the value like a slider (Shift for bigger steps, Alt for finer ones); rotation and opacity also have a slider next to the box. A number field also takes a simple sum: write `60*3` or `210/2 - 5` (the four operations and brackets, comma or point for decimals) and leave the field or press Enter, and the result takes its place. It works in the fields of the template editor and in the windows with sizes, such as the box.

<table>
<tr>
<td width="25%"><img src="img/proprieta-testo.png" alt="Properties of a text layer"></td>
<td width="25%"><img src="img/proprieta-livello.png" alt="The Layer tab of a text"></td>
<td width="25%"><img src="img/proprieta-immagine.png" alt="Properties of an image layer"></td>
<td width="25%"><img src="img/proprieta-forma.png" alt="Properties of a shape"></td>
</tr>
<tr>
<td>Text</td>
<td>Layer</td>
<td>Image</td>
<td>Shape</td>
</tr>
</table>

At the top of every layer are its **name**, which is also the name of the components' field (the sheet column), and **Takes the value from**, with the **fx** button of the formula assistant next to the heading and four choices below across the whole panel:

- **Field**: a field of the components, that is a sheet column, by default the one with the same name as the layer. An empty field keeps the value written in the template.
- **List** (texts, images, shapes and value layers): like Field, but each component picks one of the **Choices** written in the template, and nothing else can be typed in the set. For an image the choices are project images (**Add image…**, or **From a folder…** to take them all), for a shape they are colors, for texts and values they are texts. Choices are reordered by dragging them or with the ↑ and ↓ arrows, and ✕ removes one. The dot next to a choice makes it the default value, the one of empty cells: in the component form it is marked «default», and picking it leaves the cell empty. In the component form images and colors are picked with a click on the thumbnails, texts from a drop-down; with more than 8 choices the field shows only the current one and a click opens a menu with thumbnails and search; in the table the cell opens a drop-down. A value in the sheet that is not in the list (for example from Excel) is still drawn, but reported as a problem of the component. The images of the choices belong to the template: they go into its package even if no component uses them. Example: a frame with the choices `gold`, `silver` and `copper` and a band with the colors `#2F5DA8`, `red` and `#3E8E41` are picked separately on each card, with no template for each combination.

  **Add image…** also offers the image variables, which become choices in braces like `{heart}`, and lets you pick more than one: each click selects or deselects, **Select all shown** takes every image of the folder or search, and **Add** puts them at the end of the list. For texts and values **+ Variable…** adds a project variable as a choice, written `{name}`. **+ Empty** adds the **Empty** choice, which leaves the layer empty even when the template has a value (in the sheet it is a cell with a space; a truly empty cell stays the default value). In the generator (section 10) the Empty choice is written `""`.

- **Fixed**: the same value on every component.
- **Formula**: the value is calculated from the other fields of the component ([chapter 9](#9-formulas-and-calculated-fields)).

The main properties by layer type:

- **Text**: content, style, font, weight, size, color (also a gradient), horizontal and vertical alignment, line height, fit (shrink to fit the box, cut off at the box, spill out), spacing, indent, padding, case, underline, strikethrough, wrapping, balanced lines and letter outline (also a gradient).

  **Balance lines** makes wrapped lines roughly the same length, instead of filling the first line and leaving the rest below. In a box three icons wide, three icons stay on one line, four go on two lines of two, five on three above and two below. It works for words too: a title on two lines looks more even. Balancing works up to six lines. It is on in new text layers; in those created before this version, turn it on in the **Alignment** panel.

  **Curve** puts the text on an arc as wide as the box, like the lettering on a scroll or a medallion: 100 is half a circle bending up, −100 half a circle bending down, 0 straight text. Curved text stays on one line and uses the layer's font, weight, color, spacing, alignment and outline. Icons and styles written inside the text work too: every letter and every icon follows the arc, turned like the arc at that point, and bold, italics, colors and the project's styles stay as they are. With “Shrink to fit” or “Grow or shrink to fill the box” the size changes until the text fits the arc. Like the other properties, the curve can come from a column (`name.curve`) or from a formula.

  **OpenType features** turn on the extra glyphs many fonts have, written with their four-letter code and separated by spaces: `lnum` numbers all the same height (handy with fonts whose numbers are old-style and drop below the line), `tnum` numbers all the same width, for columns of numbers, `onum` old-style numbers, `smcp` small capitals, `swsh` swashes, `-liga` no ligatures. A font that lacks a feature stays as it is; only small capitals (`smcp`) are simulated with smaller capitals. To set the whole layer in small capitals, **Case › Small Caps** does the same with any font. Inside the text a feature applies to one part with the `features` attribute, for example `[1904]{features=lnum}` (several features separated by commas).

- **Image**: file or variable name, fit (fill by cropping, fill letting the part outside the frame show, fit inside, stretch, original size, tile), alignment, zoom, rotation of the image inside its frame, shift, tint and crop.

  **Crop…** shows the whole image with a rectangle to move and resize: the layer uses only that part, and the file is not changed. The rectangle can keep the proportions of the layer's frame; × removes the crop. When the image name comes from a column, the crop is tried on the image of the component shown and applies to all components.

  **9-slice frame** uses the image as a frame: the corners stay as they are, the sides stretch in one direction and the middle in both. A frame drawn once fits boxes of any size, and its corners never get distorted. **Image edges** says how much of the image is corner and side, in percent of its size; **Edge width** how thick the edges are in the layer, in mm. Write one value for all sides, or four (top, right, bottom, left). With the frame on, fit, zoom and image rotation no longer apply; crop, tint and adjustments do. In a cell it is written `edges / width`, for example `30 / 6`. **Guides…**, next to the edges, opens the image with four red lines to drag around the corners, and two tests of the stretched frame, taller and wider, so you see at once whether the corners stay whole.

  **Fit to text** (its own panel, for images and shapes) makes the box follow the height of a text: a rules box that grows when the text is long and shrinks when it is one line, leaving more room for the artwork. Choose the text layer, which must be in the same group; the text takes the box minus the **Space around the text** (top, right, bottom, left, in mm), suggested from where the two layers are now, and its saved position and size no longer count. **Grows** says which edge stays still: **Upward** the bottom edge, **Downward** the top edge, **Both ways** the centre. **Minimum height** is by default the top and bottom width of the 9-slice frame, so the corners never get squashed; **Maximum height** (0 = no limit) stops the box, and past it the text fits as it does in its own box, for example getting smaller with **Shrink to fit**. In the editor the handles stay on the saved box, which marks the still edge and the width; a dashed outline shows where the box is drawn for the component chosen in **Data**.

  **Framing** has fit, position, zoom, rotation and offset of the image inside its box, **Colours** the tint and adjustments (grayscale, brightness, contrast, saturation), **Edges and corners** radius, stroke, 9-slice frame and **Fit to text**; flips are in the **Layer** tab. The stroke follows the silhouette of what you see: around the drawing of a PNG or SVG with transparency, around the whole picture (a box) when it has no transparency, such as a JPG photo.

  **A component instead of an image.** An image layer can show a component of the project (a card, a token, a board) instead of a file: the button with the cards next to the image name, **Component…** in the image picker (also when you add a layer with **Image**) or the **Component** tool in the editor bar opens the choice of set, component and side. In the layer it is written `card:Set/3` for the component in row 3 or `card:Set/column=value`, with `?side=back` for the back, as in documents. It is the real component, with the data of its row: when the card changes, so does every place that shows it, with no images to export. It fits the box like an image (**Fit inside**, **Fill (crop)**, **Stretch**) and follows the alignment; the layer's shadows, opacity and rotation apply to it too. The reference can come from a column: in the component form, a field like that has the same button next to it. A component that shows another one is drawn up to three levels deep; one that contains itself is reported as a problem, like a reference to a component that does not exist.

- **Shape**: type, fill (none, color, or linear or radial gradient), stroke (plain or with a gradient like the fill; below it, when there is a stroke, **Line style** solid, dashed or dotted and **Round**, which rounds line ends and corners, as in icons drawn with lines) and corner radius. Polygons and stars have the number of sides or points; a line goes from point A to point B, and the round handle in its middle curves it (**Curve**, in mm; back on the straight line it is straight again); the "path or image outline" shape takes the outline of a PNG with transparency or of an SVG. A shape can also follow the height of a text, with **Fit to text** as images do.

  **Edit points** (or a double-click on the shape) shows the single points of the outline on the canvas: drag a square to move a point, a circle to change a curve; a double-click on the outline adds a point, a click on a point and Delete removes it, Esc finishes. A rectangle, ellipse, polygon or star becomes a path the first time you move a point. With a point chosen, **Point position** shows its **X** and **Y** in mm, measured like the layer's X and Y: type a number to put the point exactly there. Also with a point chosen, **Corner of this point** rounds it (only a point between two straight sides); **Corner radius** rounds every corner of a path, curved parts included.

**Colors and gradients.** In the color fields of the fill, the text and the stroke, a click on the swatch opens a small window with two tabs: **Color**, with the color picker, and **Gradient**, with the type (linear or radial), the angle and the colors with their position (**+ Color** adds one). The colors of a gradient can be reordered by dragging their ⠿ handle: the % positions stay where they are. The check box next to the swatch removes or restores the fill or the stroke; the stroke width stays in the row, next to the swatch. The outline of texts and images and the **Tint** of images can have a gradient too. **Save as project color…**, at the bottom of the small window, saves a gradient too: it becomes a project color used by name like the others, in fills, texts, strokes and tints. On curved text with images or icons in the line, the letters take the first color of the gradient.

- **Grid**: equal cells inside the layer's frame, for boards, tracks and maps ([4.8](#48-the-grid)).
- **Group**: holds other layers, which move, rotate and hide together. **Arrange children** puts them in a row, a column or a grid with a fixed gap, with no aligning by hand: three icons in a row keep the same distance even when one is hidden. **Repeat** draws the group a fixed number of times or as many as a field says: with `{strength}`, one sword for each point of strength. With the mask, the bottom layer of the group is the shape for the others: a portrait inside a circle is a group with an ellipse at the bottom and the image above it. When the bottom layer is an image with transparent parts (PNG or SVG) or a text, the shape is what you see of the layer, not its box: with a dog silhouette in PNG the rest of the group shows only inside the dog, and with a text inside the letters.

  **Combine shapes** draws the shapes of a group as one shape. Select two or more shapes and choose **Union** (one shape that covers them all), **Intersect** (only the part they have in common), **Subtract** (the bottom shape in the list minus the others) or **Exclude** (only the parts covered by one shape: overlaps become holes). The shapes go into a group and stay editable: move or resize one and the result follows, also when position, size or visibility come from the data. The result takes the fill, stroke, shadow and opacity of the bottom shape; texts, images and lines in the group are drawn on top as they are. On a group, the buttons change the operation, and a click on the active one draws the shapes separately again. **Corner radius**, under the buttons, rounds every corner of the result, inner corners included. **Convert to path** freezes the result into a single path shape, which no longer follows the data.

For every layer the **Layer** tab has position, size, visibility and lock, the **Transform and constraints** panel with rotation and the **Effects** panel with opacity, blend mode, fade, shadows and bevel.

**Visible if.** Next to the **Visible** checkbox, **Condition…** opens the formula assistant: the layer shows only on the components where the condition is true. With `{points} > 0` the points shield appears only on the cards that have points; it works as in an `IF`, so an empty result, `0` or `FALSE` hides the layer. In place of the checkbox you see “Visible if:” with the condition: a click changes it, the × removes it. A `layer.visible` column in the sheet wins over the condition. On a group with the **Formula** source the group's formula already decides, so there is no condition.

For text, **Fit** decides what happens when the text does not fit the box: **Shrink to fit** lowers the size down to the **Minimum size**, **Grow or shrink to fill the box** gives the text the largest size that fits the box, between the **Minimum size** and the **Maximum size** (handy for titles and big numbers: a short name becomes big, a long one shrinks), **Cut off at the box** hides what goes outside, **Spill out of the box** draws it beyond the edge. For rules text, shrinking is the usual choice, with a minimum size that is still readable; **Check readability…** ([5.3](#53-sorting-and-filtering)) finds the components where even the minimum size is not enough.

In the **Effects** panel, **opacity** makes the layer transparent; the **blend** mode says how it combines with what is below (**Multiply** darkens a background with a texture, **Screen** lightens it, **Soft light** and **Overlay** add contrast, **Color** tints a grey image, and all the other blend modes of graphics programs are there too); the **fade** blends the opacity from one side of the layer to the other, or from the center to the edges, to let a background image vanish towards the text; the **shadow** has a color, a blur, an offset and a **Strength** (1 to 5, it darkens the shadow without widening it), and a light shadow under a title lifts it from a pale background. In a column write `color/blur/x/y/strength`, for example `black/1/0.6/0.6/3`; the strength can be left out. The **inner shadow** is a shadow inside the edges of the layer, which makes it look sunken (a window, an engraved plate); the **bevel** lightens the edges on the side of the light and darkens the opposite ones, and makes a medallion or a band look raised: **Size** in mm, **Light angle** in degrees (120 = light from the top left), **Strength**. Both follow the shape of the layer, also that of a transparent image or of a text, and can be written in a column: `name.innerShadow` like the shadow (`black/0.8/0/0`), `name.bevel` as `size/angle/strength` (`0.6/120/0.6`). **Locked** stops the layer from being selected and moved on the canvas, handy for the background.

### 4.5 Aligning and distributing

The alignment buttons are at the top of the **Layer** tab. With two or more layers selected they align them to each other, to the component or to the safe area, and distribute them with equal spacing. **Arrange in a grid** places them in rows and columns.

In **Transform and constraints**, under **Rotation**, the two **Flip** buttons (horizontal and vertical, highlighted when on) mirror any layer around the centre of its box: a shape, a text (which then reads backwards), a grid, a group with everything inside it. The box stays where it is; shadow and fade are not mirrored. On an image the picture is mirrored inside its frame. Like other properties, they can change per component with a `layer.flipH` or `layer.flipV` column (yes/no).

![Aligning two selected layers](img/allinea.png)

### 4.6 The back

**Back** in the editor bar shows the layers of the back, which work like those of the front: they can be the same for every component or take values from the sheet. For standees the back is the front mirrored: you can see it but not edit it. In the set grid, **Back** shows the back of every component.

![The backs of the cards in the grid](img/griglia-retro.png)

### 4.7 Derived templates

A derived template starts from another one, its base, and changes only some parts of it: for example `card-fire` is based on `card` and changes the background and the color of the band. Everything the derived template does not change follows the base, even when the base changes later.

**Derive**, in the ⋯ menu of a template, creates a derived template, which opens in the editor identical to the base. The editor header shows which template it is based on, with a link to open it.

You work as on a normal template, with a few differences:

- In the properties panel, next to each value, the chain means it comes from the base; the arrow means the derived template changed it, and clicking the arrow goes back to the base value.
- In the layers panel, the chain marks the base layers, the arrow the ones with changes (a click reverts them to the base), the + the ones that exist only in the derived template.
- Base layers cannot be deleted (Delete hides them), moved in the list or renamed: their name is also the sheet column, the same as in the base. Added layers work as usual.
- The component size is the base's.

**Make independent**, in the header, turns the derived template into a normal one with the values it has at that moment. A template that is the base of another cannot be deleted until its derived templates are made independent or deleted.

#### Variants

A variant is a derived template that stays inside its template: use it when the components of one type come in a few preset versions, for example a gold, silver or copper frame with a matching band color. **Variants…**, in the template's ⋯ menu, opens the variants window:

- one row per variant, with its thumbnail and, in the first row, the default template;
- one column for each layer the variants change: pick an image by clicking its thumbnail, a color with the swatch, type a text or a value; ↺ goes back to the template's value. **+ Layer…** adds the column of another layer (for a group, its visibility);
- **Add variant** creates a new one identical to the template; **Open** opens it in the editor to change anything else, as in a derived template; ✕ deletes it, as does Delete on the selected row;
- **Rename**, or a double-click on the name, changes the variant's name: Enter or a click elsewhere confirms it, Esc cancels it. The name also changes in the sets, in the **template** column of the components and in saved generations; the file is renamed when you save;
- variants are reordered by dragging the row or with the ↑ and ↓ arrows; the order is the one of the thumbnails in the card form and of the names in the editor. Right-clicking a row opens a menu with Open, Rename, Move up, Move down and Delete.

When you delete a template that has variants, or that other templates derive from, Stella asks whether to delete them along with it or make them independent: they become regular templates that look as they do now. If a set uses one of those templates, they can only be made independent.

Among the templates only the template appears, not its variants; the variants window opens from its ⋯ menu. In the editor, above the canvas, the names of the template and of its variants switch from one to another.

In a card's form the **Variant** field shows the card drawn with the template and with each variant: a click picks one. With more than 8 variants the field shows the current choice, and a click opens a menu with thumbnails and search. The choice goes into the sheet's `template` column (empty: the set's template), as for any template; in the table the column is picked from a drop-down. Variants travel in their template's package. A Value layer named `template` with a formula picks the variant of each card by itself instead; the formula also reads the system variables, so with one deck per player with the same cards `=IF({set.name}="Red"; "red"; "blue")` gives each set its own variant.

Variants or a list (4.4)? A list fits when each layer is picked on its own; variants fit when several layers change together, because the card picks the whole combination with one click.

### 4.8 The grid

The **grid** layer (the tool with the cells) draws equal cells inside its frame: for boards, score tracks, maps, tables to fill in by hand. Cells are square, round, hexagonal, triangular, diamond-shaped or take their shape from an image (the outline of its non-transparent part, with its proportions), in rows and columns with a gap between them. The gap is the same for rows and columns; with **Different gap for rows and columns** you set the gap between columns and the gap between rows separately. A negative gap makes the cells overlap by that many millimetres.

**Cell rotation** turns the shape of each cell around its center, for any shape: the cells stay in place and their content does not turn. **Interlocking** arranges hexagons as a honeycomb (point up or side up), triangles alternating up and down, diamonds and circles in the spaces between the others, and squares like bricks.

Cells have a fill, an outline and a corner radius (not circles); the **grid background** fills the space behind and between the cells up to the **grid border**, which has its own outline. The cell outline and the border outline can have a gradient, like the fill: the gradient spans the whole grid.

With **Automatic size** (on by default) the cell size comes from the frame: next to it are the cell proportions, the zoom (100% is the largest grid that fits the frame without stretching the cells) and the position in the frame. Turned off, you type the cell size (width and height; one size for hexagons and triangles) and the grid takes the size that results: the layer width and height can no longer be changed by hand, and the top-left corner stays put when rows, columns or cells change. There are also the padding between cells and border, the background corner radius and cutting what goes outside. The cell fill is the layer's value, so it can change from component to component; for other properties use columns such as `grid.rows`.

![A grid layer with interlocking hexagonal cells](img/griglia-livello.png)

**Insert content in all cells** opens a window with three choices: **Value** (a text that changes from cell to cell; the formula assistant opens), **Shape or image** (rectangle, ellipse, polygon, star, an image to choose or an image variable) or **Group** (a group you already have in the layer list). The content is a group that lives inside the grid: the layer list shows it under the grid, indented, labelled “content”, and it moves with the grid.

Draw it in the first cell and the other cells get a copy moved to their place; a new layer added to the group takes the size of the cell. With **Centered on the cells** (on by default) the group stays at the center of the first cell even when the grid changes; turned off, it moves freely. **Cut at the cell edge** does not draw what goes outside each cell (also for the content of the rules); **Cut what goes outside the frame** cuts at the frame of the whole grid instead.

In the content box **Select** selects the group, **Change…** opens the window again and **Remove** puts the group back in the layer list, above the grid. Files made with earlier versions, where the group was in the list, open with the group already moved into the grid.

**Cell fields.** Inside the group the fields `{cell.index}` (1, 2, 3… by rows), `{cell.row}`, `{cell.column}`, `{cell.count}` (number of cells), `{cell.rows}` and `{cell.columns}` (rows and columns of the grid) and `{cell.random}` (a number from 1 to 999999, fixed for each component and cell) change from cell to cell: a text with the formula `=IF(MOD({cell.index}; 10) = 0; "[" & {cell.index} & "]{color=red}"; {cell.index})` numbers a score track with multiples of 10 in red, an icon with `=PICK({cell.index}; {icons})` shows the icons of an `icons` column in sequence.

**Numbering the cells.** To number the cells in another order, use the **Running number** card of the assistant (the first one with a cell content): choose ascending or descending, by row or by column, in sequence, snaking (1 2 3 4 / 8 7 6 5: each row starts again from the side closest to where the previous one ended) or along a path (the number always steps to the next uncounted cell, straight if it can, otherwise turning: it goes around a ring of border cells, spirals on a full grid or follows a road drawn by hiding cells), all cells or only the visible ones, and the starting number; it writes a formula with `CELLNUMBER` (section 9).

**Dealing at random.** To place items at random but a set number of times, use the **Deal at random, with quantities** card: for each item write how many times it appears, exactly (`4`), a range (`3-5`), a minimum (`2-`), a maximum (`-3`) or nothing (as many as needed to fill). With a maximum the number of times is random between the minimum and the maximum (`0-2`: 0, 1 or 2 times); items with no maximum fill the cells that are left, otherwise they stay empty.

**+ Total** adds at the end how many items the whole grid must have, written the same way: `=DEAL("{wheat}"; "-2"; "{wood}"; "-2"; "{stone}"; "-2"; "2-")` deals up to 2 icons of each kind but at least 2 in all; with no total there is no check, and the grid can even stay empty. A 4×4 grid with four icons, each 4 times: `=DEAL("sword"; 4; "shield"; 4; "hand"; 4; "helmet"; 4)`. Only the position changes, different for each component and the same at every export; hidden cells are left out. In the editor the group stays selectable where it is; on the components it only shows in the cells.

**Cell rules**, below the content, changes the look of some cells without adding layers. Each rule has a condition (**When**) and what changes where the condition is true: **Change the fill**, **Change the outline**, **Change the corner radius**, **Hide the cell** (which also removes the content and the snap point of that cell) and, when the grid has a content, **Change “…”** for each layer of the content: the text of a text, the image of an image, the color of a shape.

So “put the sword icon in cells 3, 8 and 11, the text xyz in 5, 6 and 13” is two rules, with no formulas in the content; the value can use `{fields}` and `{cell.index}`, or be a formula starting with `=`. **Choose the cells…** opens the grid drawn large: click the cells (or drag over several) and the condition becomes `=INLIST({cell.index}; "3, 8, 11")`. The rule remembers the cell numbers: if you change the rows or columns of the grid, check it again.

You can also write the condition: it is a formula with the fields `{cell.index}`, `{cell.row}`, `{cell.column}`, `{cell.count}` and the component fields. `=MOD({cell.index}; 5) = 0` colors one cell in five, `={cell.row} = {row}` highlights the row written in the sheet, `=INLIST({cell.index}; "1, 2, 9-11")` applies to cells 1, 2, 9, 10 and 11. The condition also reads the content layers that have a formula, by their name: if the text `grid_text` numbers the cells with `CELLNUMBER`, `=MOD({grid_text}; 10) = 0` applies every ten written numbers and not every ten positions (the value is the one before the rules).

The **fx** button opens the formula assistant, with the **Component & cell** tab, the **The cells I list**, **Every N cells** (with **counting**, to choose between the position in the grid and a content layer) and **Checkerboard** sentences and the result of the first cells; under the condition you read how many cells it applies to in the first component.

Rules apply in order and a later rule wins; the arrows change the order. Each rule is a box that opens and closes with a click on its header; closed, it shows the colour it sets, whether it hides the cells, whether it has its own content and how many cells it applies to.

**Custom content** gives the rule its own content, chosen with the same window: in the cells of the rule it takes the place of the content of all cells (for example a star instead of the number in the special cells of a track). In the layer list the rule group sits under the grid labelled “rule 1”, “rule 2”…, and in the editor you draw it in the first cell where the rule applies.

![A score track: the group of the first cell repeated in all of them, with multiples of 10 in red](img/griglia-caselle.png)

## 5. Entering and editing components

### 5.1 Creating a set

A component is a set with its template. The **New component** card, in the Components home, or **+ New component** on the Overview and in the ▾ menu of the name, opens a single window: the name, then the template. With **New template** you choose kind, format, size and starting layout (already on the classic one; **Empty** comes first): the set, with a new sheet, and the template, with the same name (if the name is taken the template gets a number), are created together, and the **Template** tab opens to draw it. If the data file already has a sheet with the cards, choose it in **Sheet**: the template starts with one layer per column, named after the column and already linked to it, instead of the starting layout, and the set uses the sheet's rows. Stella guesses the kind of layer from the values: an image if the cells are file names or addresses (or names of project images in a column such as `image` or `icon`), a colored shape if they are colors such as `#AA3333`, a text otherwise, with more room for long texts. `amount`, `template`, properties such as `name.color` and translations such as `name@en` are left out, since they belong to the layer of their column. The layers are one below the other, images at the top: then you move and resize them on the canvas. With **Existing template** you choose one of the project's templates and the sheet: a new sheet, with the columns the template reads, or one that is already in the data file and not yet linked; the cards open.

![The new set window](img/nuovo-set.png)

The sheet can also be one already used by another set: the two sets share the rows and each draws them with its own template, for example "Red troops" and "Yellow troops" from the same "Troops" sheet. A change to the data made in one of them applies to every set on the sheet. The new set needs a name different from the sheet. Renaming a set with a shared sheet does not rename the sheet, and deleting it leaves the sheet in the file while another set uses it.

To link an existing set to another sheet, choose **Change data sheet…** from the set's ⋯ menu: you can pick a sheet not linked to a set or the sheet of another set (the data is then shared). If the new sheet lacks columns that the template reads, the window lists them: you add them afterwards with **Add a field**. The previous sheet is not deleted: if no other set uses it, it stays in the data file among the sheets not linked to a set, and another set can take it back. The change is saved with the project.

### 5.2 Table and grid

A set opens in the **grid**, with the components drawn; **Table** shows it as a spreadsheet.

The **table** shows the text of the cells as it looks on the component: bold, colors, icons and variables, with repeated icons (`{sword*strength}`) following the value of the row. The written text, with its markup, shows when you hover over the cell and while you edit it. Otherwise it works like a spreadsheet: double-click or type to edit a cell, Alt+Enter for a new line inside the cell, drag the row number to move a component.

**+ Card** (or **+ Token**, **+ Tile**… depending on the kind) adds a component after the selected ones. In the grid every card has a **⋯** menu, which shows up when you hover it or on the chosen card (always, on a tablet), and the same menu opens with a right click: **Duplicate**, **Copy**, **Paste after**, **Copies…** (goes to the copies field), **Use another template…** (goes to the card's template field) and **Delete**. The text says how many cards it acts on: "this card only", or "3 cards" when the card is part of a selection (Shift or ⌘ / Ctrl to select more than one). In the table **Duplicate** and **Delete** are in the top row. With several components selected the form on the right edits them in bulk: what you type in a field goes into all of them, while fields with different values stay empty and do not change until you touch them.

The **Copies** field (the `copies` column of the sheet, headed **Copies copies** in the table; `amount` in sets created by earlier versions) says how many copies of each component to print; empty means 1. If your sheet keeps the copies in another column, such as `Quantity`, choose it with **Copies column…** in the set's ⋯ menu: from then on that column counts the copies in the table, in exports, in statistics, on the game table and in `{card.copies}`, and the table heads it **Copies Quantity**. When you link a sheet in **New component** the window already suggests one: `amount` or `copies` if it is there, otherwise a column called copies, quantity, qty or similar.

An image file dragged from the computer onto a cell of the table, or onto an image field of the form, is copied into the folder for new images (by default `assets/images`) and its name goes into the cell.

The short explanations of the set, the editor and the template properties are behind a small **?**: the mouse pointer on it shows the text.

A set with no components shows the **+ Add the first component** button instead of the table.

The table and the form show every column you can edit: the sheet's columns and the ones the template reads but the sheet does not have yet (with an italic heading), which are created when you type a value. The **Fields** button chooses which columns to hide; **Reset** goes back to the basic view, with only the columns read by layers linked to a column (columns left in the sheet without a layer, for example from an imported TTC project, are hidden) and the field details closed. Columns of fixed or formula layers do not reach the component and stay hidden; **Show fixed and formula layers** adds them read only, with the ƒ sign and the value they have on each component.

**The form icons.** In the component form the eye next to a layer's field shows or hides that layer on the component. The icons next to the fields appear on the row you are typing in or under the mouse; they stay in view when they tell something: a hidden layer, properties changed for the component, details open.

The sliders icon opens the layer's properties for the component (color, italic, shape, position...), with menus for fixed sets of values, number fields and a color picker. A value typed there applies to that component only and creates the `layer.property` column, while an empty field shows the template value in grey. The number on the icon tells how many properties the component changes. The pin next to a property pins it: it stays under its field even with the properties closed and when you change component, until you unpin it with the same pin. Pinned properties belong to the set and are saved in the project.

True/false columns (properties such as `crest.visible` or `name.italic`, and columns where every cell is `true` or `false`) have a checkbox: a click, or the space bar on the cell, ticks or clears it. A faded checkbox means an empty cell: the template value applies.

The **grid** shows the components as they will be printed. The slider at the top changes the thumbnail size (also with ⌘ / Ctrl and the mouse wheel); dragging a component moves it.

![The grid of a set of cards](img/griglia.png)

To select several components in the grid, drag on the empty space around them: the rectangle selects the ones it touches, and with Shift or ⌘ / Ctrl adds them to the ones already selected. ⌘A / Ctrl+A selects all the components shown (with a filter, only the ones that pass it), Esc goes back to the component in the preview. Above the grid a bar shows how many components are selected, with **Select all** and **Keep only one**. Dragging one of the selected components moves all of them.

⌘N / Ctrl+N adds a new component right after the selected one (at the end of the set when none is selected), like **+ Card**, in both the grid and the table, when you are not typing in a field. In the web version ⌘N and Ctrl+N open a browser window, so there the key is ⌥N / Alt+N.

In the grid, Delete / ⌫ deletes the selected components (asking first when there is more than one), ⌘D / Ctrl+D duplicates them and ⌘X, ⌘C and ⌘V / Ctrl+X, Ctrl+C and Ctrl+V cut, copy and paste them right after the last selected one. They paste into another set too: each value goes into the column with the same name, and if the set lacks some columns a confirmation says which values are left out. On the clipboard the components are also tab-separated text with the headers, which pastes into Excel or Google Sheets.

![Several cards selected in the grid](img/griglia-selezione.png)

In both views, on the right, the form of the selected component has a field for every column. Clicking a layer in the preview takes you to its field; Alt+click on the same spot moves to the layer underneath, useful when a layer covers another. Page Up and Page Down move to the previous or next component, even while typing in a field of the form, which stays the same.

Double-clicking edits the layer right on the component: a box over the layer for text, the thumbnails for an image, the color picker for a shape. Esc cancels the edit, clicking outside or Ctrl+Enter closes it. Double-clicking a fixed or formula layer tells where its value comes from, with a button to open the template. The ⤢ button at the top of the preview opens the component large in a window, with the form next to it, the same clicks and arrows to move from one component to the next.

### 5.3 Sorting and filtering

Clicking a column heading sorts the components (ascending, then descending, then the sheet order); in the grid you pick the column with the small button with two arrows inside the search field. The **Search cards…** field (or tokens, tiles…) shows only the rows that contain some text; the small funnel button next to it chooses whether to search all columns or one. A highlighted button means a filter or an order is chosen.

Sorting and filtering change only the view: the sheet and the export stay as they are. **Apply this order** reorders the sheet as you see it; **Show all** clears sorting and filter.

![Cards sorted by strength and filtered](img/ordina-filtra.png)

What concerns the whole component is in **More ▾**, next to the search: **+ Field** and **Fields**, **Statistics** and the checks (**Compare…**, **Check readability…**, **Color blindness preview**, in the table also the colors) and the template of the component. **Generate…** and **Split image…** are in the ▾ next to **+ Card**. The ⋯ menu next to the component name renames, duplicates or deletes it.

**Statistics** (in **More ▾**) opens the statistics panel on the right of the table or of the grid: the components stay in sight and you keep working. The button next to **×** detaches the panel into a floating window, which you move by its dotted handle and resize from the corner, like the notes.

The statistics count what the component really shows: an empty cell counts as the template's value (the table shows it in grey italics), and formula layers count too (marked with ƒ). Copies from the `amount` column count, unless you untick **Count the copies**; with a search filter only the components found count. The tabs:

- **Values**: how many components have each value of a field, with the percentage and, for numbers, the **≤ value** column (how many have that value or less). For numbers it gives sum, average, median, mode (all the values tied for first), minimum, maximum, standard deviation and the values missing between the minimum and the maximum; hover over each number for a tip on what it means. Click **Value** or **Components** to sort the table.
- **Cross table**: two fields against each other (rows and columns) and in each cell how many components, or the sum, average, median, mode, minimum, maximum or standard deviation of a third number field. For example the average strength by faction and cost.
- **Scatter**: two number fields on a chart, one dot per component, with the trend line. Dots far from the line, in orange, are the components out of line with the others; hover over a dot to see the component, click it to show it in the preview.
- **Draw**: the odds of having at least N cards of each value of a field in the starting hand and in the following turns, choosing the cards in the starting hand and the cards drawn each turn (all the cards drawn, even if you then play or discard them). The deck is never reshuffled; **Shuffled together with** adds the cards of other sets to the deck. **Sample hand** shows a hand shuffled at random: **Shuffle again** makes another, **Draw one more** adds the next card.
- **Dice** (instead of **Draw** in a set of dice): each die has one row per face (six for the d6, twenty for the d20, three for the d3). Choose how many dice of each kind you roll and what to count (the sum of a number field, the icons or the faces with a value); the table gives the exact odds of each total and of rolling at least that total.
- **Texts**: the icons (with repeats, `{sword*2}` counts 2), the text variables and the bold words in the chosen text fields, formula texts included; **Look for a word** tells on how many components it appears.
- **Overview**: a small chart for every field; click one to open it in **Values**. Fields with a different value on almost every component, like the name, are only listed.

Clicking a value, a cell of the cross table or an entry of the texts shows only those components in the table and in the grid; the bar above the table says which filter is on and **Show all** removes it. **Copy** copies the table of the tab, for a spreadsheet or as a Markdown table for notes and documents.

**Colors**, shown in the Table view, colors the cells of the table by the value of one or more fields, formula ones too: tick the fields, and each colors its own column, one color per value or, for numbers with many values, per band (low, middle, high). Click a color to change it; with one field only you can color **the whole row**. Above the table a legend shows the colors; click it to open them again. Colors are only a view: they are saved in the project but do not change the components.

**Check readability…** shows what can be hard to read at the table. These are only warnings: export always works.

On the left there is the thumbnail of a component: the one selected in the set, or another chosen in **Component**, front or back. In **Distance** you choose where you look at it from: in hand (40 cm), on the table in front of you (70 cm), center of the table (100 cm) or across the table (150 cm); it starts at the usual one for the component type. On the thumbnail, the layers that do not read well from that distance have a box: red when they are hard to read, orange when they are tiring, dashed purple when the text does not fit its box. Below the thumbnail are all the texts, icons in the text and images checked, worst first; hovering one highlights its box. **Upside down** turns the thumbnail as seen from the other side of the table and looks for numbers that become other numbers; **Real size** shows the thumbnail as large as it looks from that distance, when you look at the screen from the distance you set: what you cannot read there you will not read at the table. The first time, use **Calibrate…**: hold a credit card against the screen, widen the rectangle until it is just as large and write how far your eyes are from the screen (50 cm by default); **Reduced vision** makes every minimum size half again as large, for people who see less well. **Select it in the set** closes the window and selects the component.

What counts is the height of the lowercase letters (the "x") seen from the chosen distance. Under 0.2° of sight text is tiring, under 0.1° it is hard to read at all. At 40 cm, 0.2° is an x-height of 1.4 mm, about 8 pt with a common font; at 100 cm it takes 3.5 mm. The check uses the size the text is actually drawn at, after shrinking to fit. Icons in the text and images, fixed, from a column or from a formula, should be at least twice as tall as a comfortable x-height.

On the right, **In the whole set**, are the checks on every component, front and back; clicking a line shows that component in the thumbnail:

- **Text that does not fit**: text that spills out, text cut off and text that does not fit even shrunk to the minimum size. In the grid these components have an orange mark next to their name.
- **Small text** and **small icons** at the chosen distance, grouped by layer.
- **Low contrast**: the text color against the solid color below it (white when there is nothing), with the WCAG thresholds: at least 4.5, or 3 for text from 18 pt (14 in bold). Text over an image and text with an outline are not measured.
- **Colors that look alike**: colors of the same layer that change from component to component, clearly different in the original colors but close for people with protanopia, deuteranopia or tritanopia.
- **Color as the only signal**: the components fall into groups by the color of a layer and no text or image tells the same thing. Add a symbol, a word or a pattern.
- **Numbers that change upside down**, with **Upside down** ticked: numbers like 6, 9, 16 or 68 that become another number when turned. Underline them or add a dot (6. and 9.).
- **Fonts that are hard to read**: decorative or handwritten fonts used for long text, and thin weights on small text.

In the template editor, next to the **Size** of a text, hovering the glasses shows the x-height and how the text reads from each distance. They turn orange when the text is already tiring at the usual distance for the component type.

A layer with the **Spill out of the box** fit is marked _fixed size_: its text is not shrunk, and the check measures the whole line, including the room below it for letters like "g" and the padding. A large number can therefore look whole and still be reported: make the text smaller, enlarge the box, remove padding or choose **Shrink to fit**.

**Compare…** marks the components that are new or changed since the last export or a backup, so you can reprint only those. Pick the version, and in the sets the different components get a blue dot; **Show only these** hides the others. While comparing, the **Export…** window offers **Changed components**. The comparison looks at what the components show (data, template, and the variables and styles they use), not at the content of image and font files; a component that only moved does not count as changed, unless it shows its number. Every export made in the app remembers the exported components in the project's hidden file `.stella-printed.json`.

**Before and after…**, the highlighted button in the same window, shows what changed since the chosen backup. It opens on **Before and after**: every changed card drawn as it was in the backup and as it is now, side by side, with the changed fields outlined on the card and their old and new values beside it; new and removed cards and changed templates (with the first card of each set that uses them) are there too. **List** says the same in words: for each component the fields with the value before and after, the components added and removed, the templates with their new, removed and changed layers, and the variables, styles, documents and game tables that changed. **Copy as text** puts the list on the clipboard, for example to tell playtesters what is new or to keep it in a note. A backup with a name (section 13) works as a version of the game: name one before each playtest and the list tells you what you changed in between. The list also says who made the backup and on which computer, which helps when the project is in a shared folder.

**Open points** are short notes on what is still to decide or fix: "too strong with two players?", "the icon is hard to read". Add one from the menu of a component, **Add an open point…**, or from **Open points (N)** in the Overview, where you choose whether it is about a component, a whole set or the whole project. A component with open points shows an orange dot with their number. In the window you close a point with its checkbox, see the closed ones with **Show the closed ones**, jump to the component by clicking its name, and **Copy as text** gives the list to paste elsewhere. The points are saved in `notes/points.json` inside the project, so they travel with it: whoever opens the project from a shared folder sees them, with the name of who wrote each one.

**Check the wording…**, in the menu of the project and in the search of the functions, reads the texts of every component and document and lists what is not written the same way everywhere: a word with and without its capital letter in the middle of a sentence ("Quartz" and "quartz"), a rare word one typing mistake away from a common one ("Cabniet" and "cabinet"), and the words you decided not to use. For each line you choose the word to use, or **Both are fine**; each use shows where it is, and a click takes you there. The choices go into **The wording of the project**, at the bottom of the window, where you can also write by hand a word and the ones to avoid in its place ("discard" instead of "throw away"). The check only lists: it never changes a text. The wording is saved in `stella.json` with the project.

**Component from ready images…**, in the menu of the project, is for cards you already drew elsewhere. Choose a folder of images of the project, or **Add images from the computer…** (PNG, JPG or WebP), and Stella makes a component with one card per image, in order of file name, named after the files; with **The last image is the back of all the cards** the last one becomes the back. If each image is a sheet with several cards, choose **A sheet with several cards** and give columns and rows. If the sheet has an empty border, write the **Margins** in millimetres, one for each edge (top, right, bottom, left), and the **Space between the cards** between columns and between rows. The millimetres are read against the **Width of the sheet**: left empty, it is the width of the image at 300 dots per inch, which is right for the pages of a PDF; for a scan or a picture write the real width. The preview shows the cuts and can be enlarged with **+** and **−**, or with ⌘ / Ctrl and the wheel, to see exactly where they fall; the empty cells are skipped and the pieces are saved in `assets/images/<name>`. You write the width of the card and the height follows the proportions of the images. The template only shows the image: the component prints, goes on the game table and to Tabletop Simulator like any other, and later you can add layers on top. **Add the pages of a PDF…** reads a PDF instead: every page becomes an image at 300 dpi in `assets/images/<name of the PDF>`. If the pages are as small as a card, each page is a card and the width is the real one of the page; if they are sheets, Stella proposes to cut them in a grid. Up to 300 pages are read; a PDF protected by a password is not opened, and a text whose font is not inside the PDF is drawn with a similar font.

**Color blindness preview** shows the components of the set, in the grid, in the preview and in the large view, as people with color blindness see them: **Deuteranopia** (reds and greens look alike, the most common kind), **Protanopia** (reds look dark, close to greens), **Tritanopia** (blues and greens look alike, rare) and **Grayscale** (only lightness, as in a black and white print). Use it to check that colors carrying meaning, such as suits or factions, stay distinct; when they do not, add a symbol or change the lightness. The view stays on while you move between sets, until **Close preview**, and it changes neither the components nor the export.

### 5.4 Property columns

Besides the main value, every property of a layer can change from one component to another with a `layer.property` column: for example `name.color` for the title color, or `icon.tint` for the tint of an icon. **+ Field** suggests the columns the template reads and the sheet lacks, the properties of a layer of your choice, or a free column.

When a number property should follow a column you already have, you don't need to copy it: in the template's **X**, **Y**, width, height, **Rotation** and **Opacity** fields you can type a field in braces, like `{orientation}`, or a formula starting with `=`. Each component takes the value from its field, and typing a number again removes the field.

![The window to add a column](img/aggiungi-colonna.png)

In cells, colors are written as names (`red`, or the name of a color variable) or in hex (`#A33A2A`); a stroke as `color/width/dash`, for example `red/0.3/dashed`; a crop as `x y width height` in percent of the image, for example `10 0 50 50` (`none` for the whole image). In the component form the **Crop…** button next to the crop field writes these numbers for you.

The **Template** field, at the top of the component form, picks the template of a single component: it is a menu with the templates that have the same size as the set's. Empty means the set's, and the choice goes into the sheet's `template` column. It is useful, for example, to give a few cards of a set a derived template.

### 5.5 Editing the file in Excel

The data file is an ordinary spreadsheet and can also be edited with Excel, LibreOffice or Numbers, even with the project open: when you save the file, Stella reads it again by itself. If Stella has unsaved changes to the data, a notice with **Reload** and **Ignore** appears instead.

To edit the data only outside Stella, choose **Project › … read-only** (with the name of the data file) and save. Stella no longer writes to the data file, changes to the data in the grid and in the component form are refused and _read-only_ appears next to the component count. Templates, previews and exports work as usual.

**Check data file…**, in the same **Data** group of the project menu, shows how Stella reads each sheet: the sets that use it, the columns their templates read and the sheet lacks, and problems (titles above the headings, merged cells, Excel errors, formulas without a saved result, empty rows); it does not change the file.

From the same window, **Import a sheet from another file…** puts the rows of a sheet of another file (.xlsx, .ods, .csv) in place of those of a set: first it shows the new, removed and changed rows (matched by a column with all different values, such as the name) and lets you keep the columns the file does not have; then it makes a backup of the project. The change can be undone with ⌘Z / Ctrl+Z.

When saving, Stella rewrites only the columns that have a heading: cell formatting, other sheets and columns without a heading stay as they are. A cell with an Excel formula stays a formula as long as its result does not change. If you start from an Excel file you already have, with formulas and analysis sheets, read [Using an Excel file you already have](existing-excel.md).

### 5.6 Data from Google Sheets

If you keep the data in a Google sheet, **Google Sheets…**, in the project menu, brings it into the project. In the Google sheet choose **Share** → **Anyone with the link** (viewer), copy the link and paste it; **Download** reads all the tabs. Each tab goes to the set with the same name (ignoring case); from the menu you can pick another one or **do not import** the tab. If a tab lacks some columns of the set, the window lists them: after the import those columns are gone. **Import** replaces the data of the chosen sets (⌘Z / Ctrl+Z undoes it) and **Save** writes them to the project's data file, which stays the local copy: Stella works without a network too.

The link stays in the project: next time just open the window and press **Download**. A sheet not shared by link cannot be downloaded, and Stella says so. An AI can do the same with `stella pull-sheets`.

### 5.7 Components in several languages

A project can print the same components in several languages. **Localization…**, in the project menu, opens the window of the component languages: the first one is the main language, the one the usual columns are written in. With **Add language** you type the language code (en for English, fr for French, de for German…). Below, **Translated names** gives the name of the project and of the sets in the other languages: `{project.name}` and `{set.name}` use it. With the box at the bottom ticked, **Save** adds the columns to translate to the sheets.

![The languages window](img/lingue.png)

The translation of a column goes in a column with the same name followed by @ and the language code: `name@en` next to `name`, `text@en` next to `text`. Columns with only numbers do not need one. An empty translated cell uses the text of the main language, so you can translate a little at a time.

The menu next to the project name, at the top, picks the language the components are shown in: grid, preview, editor and documents change at once. Double-clicking the component edits the translated text, if the column exists.

![The cards shown in English, with the nome@en column in the card form](img/lingua-carte.png)

Only what is read on the component is translated. Image names, colours and formulas starting with `=` always use the values of the main language: a formula such as `=IF({type}="Attack"; ...)` works in every language without changing it. To have a different image in one language, add its translated column, for example `icon@en`.

Each language also has its own way of writing numbers, chosen in the **Languages** window with the **Numbers** menu on its row: for English, by default, 1,234.5. Components in English write numbers this way even when the main language uses the decimal comma (see chapter 9).

Texts that do not come from the sheet are translated where you write them. A text layer whose **Takes the value from** is **Fixed** has, under its text, a field for each other language; the same goes for fixed value layers and, in their window, for text and value variables. A field left empty uses the text of the main language. If a formula with `=` must write a translated text, make it return a variable: `=IF({type}="Attack";"{attack}";"{defence}")` compares the main-language value and writes the `attack` variable in the language of the component.

A document always uses the main language, even when another language is chosen at the top. For an English rulebook write `language: en` at the top of the document, or choose it in **Settings**, under **Component language**: the document's components and variables will be in English. The **Languages** window says how many texts are left to translate in each language, and `stella check` lists them one by one.

In **Export…** choose the language, or **All languages**. The main language goes to the usual folder, the others to a subfolder named after their code, for example `export/en`; file names stay the same. An AI does the same with `stella render --lang en` and `stella export --profile NAME --lang all`.

## 6. Text and markup

Component text is written with a simple markup, the same in the app and in the sheet cells. No HTML is needed.

### 6.1 Markdown

| Write                                     | You get                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| `**text**`                                | bold                                                                      |
| `*text*`                                  | italic                                                                    |
| `++text++`                                | underline                                                                 |
| `~~text~~`                                | strikethrough                                                             |
| `==text==`                                | highlight                                                                 |
| `^text^` / `~text~`                       | superscript / subscript                                                   |
| `# Title`, `## Subtitle`                  | paragraph with the `heading1` or `heading2` style                         |
| `> text`                                  | paragraph with the `note` style                                           |
| `{center} text`, `## {center} Heading`    | a centered paragraph or heading; also `{right}`, `{left}` and `{justify}` |
| `{balance} text`, `{center balance} text` | a paragraph whose lines have a similar length when it wraps               |
| `- item` / `1. item`                      | bulleted / numbered list                                                  |
| `---`                                     | divider line                                                              |
| `\` at the end of a line                  | line break without a new paragraph                                        |
| `<br>`                                    | line break where the text is on a single line                             |
| `_4{coin}_`                               | never breaks across lines                                                 |

Every line break starts a new paragraph, as when you type in an Excel cell with Alt+Enter. To keep a piece of text on one line, so that `4` and its icon never end up on different lines, wrap it in underscores: `_4{coin}_`. It is the same as `[4{coin}]{nowrap}`. An underscore inside a word (`file_name`) stays as it is; write `\_` for a lone one.

Where the text is on a single line (cells of document tables, anatomy labels, table setup texts and captions) `<br>` breaks the line; in the window fields Shift+Enter or Alt+Enter writes it. It is the only piece of HTML Stella reads; `\<br>` writes it as it is.

### 6.2 Attributes

Square brackets mark the text and the braces that follow say how to format it: `[Warning]{color=red weight=800}`. Attributes are separated by spaces.

| Attribute                             | Example                                        | Effect                                         |
| ------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| `.name`                               | `[pine]{.keyword}`                             | applies a style                                |
| `color=`, `highlight=`                | `{color=#A33A2A}`                              | text or highlight color                        |
| `size=`                               | `{size=14}` · `{size=+2}` · `{size=80%}`       | size in pt, relative or in percent             |
| `font=`, `weight=`                    | `{font=Open_Sans weight=800}`                  | family (with `_` instead of spaces) and weight |
| `stroke=`                             | `{stroke=white/8%}`                            | letter outline                                 |
| `upper`, `lower`, `smallcaps`         | `[Phase]{smallcaps}`                           | uppercase, lowercase, small caps               |
| `nowrap`                              | `[4 coins]{nowrap}`                            | the span never breaks across lines             |
| `left`, `center`, `right`, `justify`  | `{.flavor center}` at the start of a paragraph | paragraph alignment                            |
| `border=`, `fill=`, `radius=`, `pad=` | `[Quick]{border=red/0.3 radius=round}`         | box around the text                            |
| `bg=`, `bg-color=`, `bg-size=`        | `[3]{bg=circle bg-color=blue color=white}`     | shape or image behind the text                 |

The shapes `circle`, `square`, `rounded`, `hexagon` and `diamond` are always available for `bg=`. To move the text inside the box up or down without moving the box, use `text-raise=` in pt, also in a style: `.heart = bg=heart color=white text-raise=1` (`raise=` moves the whole box instead).

### 6.3 Fields, variables and icons

| Write                               | You get                                                                    |
| ----------------------------------- | -------------------------------------------------------------------------- |
| `{strength}`                        | the value of the component's `strength` field                              |
| `{sword}`                           | the `sword` variable: an icon, a text, a color or a value                  |
| `{sword*3}` · `{sword*strength}`    | the icon repeated three times, or as many times as the field says          |
| `{draw:2}` · `{trade:give=3:get=1}` | a text variable with parameters (section 7.1)                              |
| `{wood}`                            | an image from `assets/` with that name, as tall as the line                |
| `{sword tint=red size=150%}`        | the icon with attributes for this use only                                 |
| `{sword stroke=white/0.3}`          | the icon with a white 0.3 mm outline (`white/8%`: in % of the icon height) |
| `\{`, `\*`, `\[`                    | the literal character                                                      |

Stella knows some values by itself, the **system variables**, written like fields, also in formulas: `{project.name}` (the game), `{project.author}` and `{project.version}` (from **Project info…**), `{set.name}`, `{template.name}`, `{card.number}` (the component's row in the set), `{set.rows}`, `{set.cards}` (components with copies), `{card.copies}`, `{card.copy}` (the printed copy, for example to write `{card.copy}/{card.copies}`), `{card.side}` (`front` or `back`) and `{date}`. A footer like `{set.name} {card.number}/{set.rows}` numbers the components by itself. The names start with `card.` for tokens, tiles and the other components too.

The **Help** button in the top bar and on the start screen, or the F1 key, opens a summary of markup, fields and variables, system variables, formulas and shortcuts. The first tab, **First steps**, sums up the four steps from an empty project to printed components, with a link to the guide section for each, the first videos and the words to know (component, template, set, layer, bleed...). It opens there when the project has no components yet; otherwise on the tab used last. Shortcuts appear in the form of the system in use: ⌘ on the Mac, Ctrl on Windows and Linux.

The button with the red play symbol, in the top bar and next to the **?** of the windows, opens the video tutorial that explains the screen or window in use, at the right minute. When there are several videos, a list opens with the chapter of each. The same list, **Videos for this screen**, is at the top of the **Help** window (F1). The videos open in the browser, on YouTube.

**Searching the guide.** The **Search the guide…** field, above the tabs, searches this whole guide. The sections that contain all the words you type are listed, those with the words in the title first, with a piece of the text and the words highlighted; case and accents do not matter. A click on the title opens the whole section in the window, with its pictures; a click on a picture opens it full size. **Read in the guide** opens the section in the complete guide.

**Reading the complete guide.** **Read the complete user guide**, at the top of the window, opens this guide inside the app: the chapters on the left (the open one shows its sections), one section at a time on the right, with **‹ Previous** and **Next ›** at the bottom; **A−** and **A+** make the text smaller and larger, and Stella remembers the size you choose. Links between sections stay in the window; **Open in a separate window** moves the guide to a window of its own, which you can maximize, move and keep next to Stella while you work; **Open online** opens the same section in the browser, in the guide of the Stella version you use, and **‹ All the help** goes back to the tabs. After the guide comes the manual **Programming the game table**. Esc clears the search and goes back to the tabs. The text of the guide is inside the app, so reading and searching work offline too; the pictures come from GitHub: offline a notice says so and their description shows instead.

![The Help window, First steps tab](img/aiuto-primi-passi.png)

<table><tr>
<td width="50%"><img src="img/aiuto.png" alt="The Help window, Text tab"></td>
<td width="50%"><img src="img/aiuto-variabili.png" alt="System variables in the Help window"></td>
</tr></table>

### 6.4 Writing help

In the text fields of the editor and of the component form, and in table cells, typing `{` shows fields and variables, with a preview of the icon, text or color. ↑ and ↓ choose, Enter or Tab insert, Esc closes. Inside braces, attributes, styles and colors are suggested the same way.

Markup is colored as you type. Errors, such as a variable that does not exist, are underlined in red and listed under the preview in **Problems on this component**.

<table>
<tr>
<td width="50%"><img src="img/suggerimenti.png" alt="Suggestions while typing a variable"></td>
<td width="50%"><img src="img/errori-markup.png" alt="An unknown variable reported under the card"></td>
</tr>
</table>

### 6.5 Formatting without writing markup

The **Aa Format…** button under a text field opens the visual editor: select part of the text, choose the attributes, and the app writes `[text]{...}`. The resulting markup is shown at the bottom. **Save as style…** turns the formatting into a project style; **Remove formatting** removes the brackets. Next to **Background** a button opens the thumbnails: built-in shapes, image variables and project images.

![The formatting editor](img/formatta.png)

### 6.6 The writing panel

Long card texts (the description, the effects) are shown already formatted in the form next to the preview. A click on the field, or on **✎ Write**, opens the **writing panel** at the bottom of the middle column: the grid or the table stays above, to move from card to card, and the preview stays on the right and changes as you write. The text is large and looks as on the card. Short texts (name, numbers) keep the usual field, with **✎** next to it to open the panel.

The panel bar has **B** and **I**, **Color** (the project colors or another color), **Keep together** (the selected text does not break across lines, like `_4{coin}_`; a dashed line shows it in the panel), **Paragraph** (left, center, right or justified alignment, and **Balanced lines**, for the paragraphs where the cursor is: `{center}`, `{balance}`), **Style** (the project styles), **Aa Format…** (a box in the panel with color, weight, outline, size and background, an image too; **More…** opens the full format window), **+ Icon**, **+ Image** (an image of the project picked from the thumbnails, which goes into the line like an icon: `{tree}`), **+ Variable** (text and value variables) and **+ Field** (the value of another field of the card). Icons, variables and fields go in as **tokens**: a token moves and is deleted as a whole, and a click opens it. For a variable with parameters the box shows one input per parameter, with its name: no colons to remember. For a simple icon the box also shows the colors: the chosen color applies only there (`{sword tint=red}`) and does not change the variable. A grey mark at the start of a line shows the paragraph style (`¶ .flavor`) or the mark of a list or heading: it stays as it was.

With ⚙ › **Code while writing** › **On**, code typed in the panel at once becomes what it means: `**text**` bold, `*text*` italic, `_text_` a part that never wraps, and `- `, `1. `, `# `, `## ` or `> ` at the start of a line a list, a heading or a note. Typing `{` opens the list of the card fields, the variables and the images; ↑↓ choose, Enter or Tab insert the token, Esc closes the list. `{name}` typed in full becomes a token as soon as you close the brace, if the name exists; an unknown name stays text, with the braces. `[text]{.style}` becomes a part with that style (after `]{` the list offers the styles), and it works with the other attributes too, like `[text]{color=red}`: it applies when you type a space or a punctuation mark after the brace, or start a new line. It is off by default: if you do not want to use code, you only write text and add fields, variables and formatting with the buttons.

The text is saved as you write and ⌘Z / Ctrl+Z undoes. **‹/› Code** shows the text with the markup, as written in the file, with the colors and suggestions of [chapter 6.4](#64-writing-help). **✕ Close** (or Esc) closes the panel. Nothing changes in the file: the panel writes the same markup you would write by hand.

In the template editor **✎ Write** next to a layer text opens the same panel under the canvas, which gets smaller but stays visible.

The panel also creates what is missing, without leaving the set and with the preview always in view; the box opens above the text:

- **+ Icon → New icon…**: first you choose the kind of icon. **Simple image** is an image with a color and a background (below). **Number or text on top** writes a value on an image or a shape, different at each use (coins, points, costs): choose the image, the text color and a sample value, and **Create and insert** creates a text variable such as `[{n}]{bg=coin color=white}` with the parameter `n`, inserted as `{coin2:3}`. It is listed among the **Icons** and is edited like the other formatted texts; a click on the token changes the value. **Composite image** puts together several images, shapes and texts in layers, like a small template: it starts as a circle with the value `n`, and **Edit layers…** opens the template editor full screen, with **Cancel** and **Save icon**. A layer named after a parameter shows the value of the call (`{cost:3}`), like a column; in the icon's texts the parameter is written `{n}`. Parameters are added and renamed in the variable's window, as for texts. The icon always keeps its size, as tall as the line, and can also be the source of an image layer. In the template editor, on a group, **Save as icon…** turns the group into a composite icon: an image layer calling it takes its place, and the ticked texts become parameters (a text that read a column passes the field, `{value:strength={strength}}`, so each card still shows its own value).
- **Simple image**: choose the image (the project images, your own files or the icon collection), the color, the background (a shape, an image or another icon) with its color, and the size; **More** opens the detailed settings of the variable window: exact size, vertical shift, rotation, flip, opacity, outline and space around the background. The name comes from the image and can be changed. **Create and insert** adds the icon variable to the project and puts it in the text.
- **Save as variable…**: in the **Aa Format…** box, under the choices, or from **+ Variable → Save selection as variable…**, which opens the same box. The selected text, with the format chosen there, becomes a text variable, and a token takes its place. The card fields the text uses become parameters with the same name, and the call passes them the field value (`{damage:strength={strength}}`): nothing changes on the card, and elsewhere the same variable works with other values. Numbers written in the text can become parameters too: for a white number with a black outline on a coin, write 3, select it, choose color, outline, weight and the `coin` background in **Aa Format…**, then **Save as variable…** with "3 becomes a parameter" and the name `n`; the text keeps `{money:n=3}`, and elsewhere **+ Variable → money** asks for the number.
- **Style → Save as style…**: with the cursor in colored or formatted text, saves the color and format (bold and italic included) as a project style and replaces them with the style. Changing the style changes every text that uses it.

## 7. Variables and styles

### 7.1 Variables

Variables are in the **Icons & texts** tab of the **Styles and variables** panel: **All**, **Icons**, **Texts**, **Colors** and **Values** show one type at a time. They are created with the + (a new variable starts from the chosen type) and edited with a click. The variable window opens docked to the left side and leaves the rest of the app visible: the cards in the preview change while you choose, and the change is kept with **Save variable**. At the top there is a large sample sentence; below are the everyday choices (for an icon the image, color, background and size, with dots and buttons; for a text the writing panel, with **+ Parameter** to insert the parameters). **More** opens the rest (type, group, fine adjustments, translations) and **‹/› Code** shows how to call it. There are four types:

- **Icon**: an image from `assets/` with tint, size relative to the line, vertical shift, rotation, flip, opacity and **Outline** (color and width, in mm or in % of the image height, following the shape of the icon). With **Color of the surrounding text** the icon takes the color of the text. **Background** puts a shape (circle, square, rounded, hexagon, diamond), an image or another image variable behind the image, with **Background color** and **Space around** (the space between the image and the edge of the background). Background and outline apply wherever the variable is used: in texts, image layers, documents and table setups (an image layer with its own outline keeps it; the Word export has no outline). For example a `water` variable with a drop icon, white tint and a red `circle` background shows the white drop in a red circle.
- **Text**: a text, formatted if you like, that replaces `{name}`. It can call other variables. It can have **parameters**, values that change at each use: add them with **Add parameter** in the variable's window, give each a name and write it in the text between braces. With `trade` = `Give {give}, get {get}` and the parameters `give` and `get`, `{trade:give=3:get=1}` writes "Give 3, get 1". Next to the name, **default** is the value the parameter takes when the call does not give it: with default 1 for `get`, `{trade:give=3}` writes "Give 3, get 1". It works for the parameters of composite images too. Named arguments go in any order (`{trade:get=1:give=3}` is the same); without names they follow the order of the parameters, so `{trade:3:1}` writes the same sentence, and unnamed arguments fill the places still free. Arguments are separated by colons or by semicolons, as in Excel (`{trade:3;1}`), and a space is enough before a named argument (`{trade:give=3 get=1}`). An argument in double quotes stays whole even if it contains `:`, `;` or spaces: `{effect:"Draw: 2 cards"}`, `{trade:give="3; or 4"}`. An argument can be a field (`{draw:amount={strength}}`) and the same variable can be used several times in one text. For an icon with a number on top, a text variable such as `coin` = `[{n}]{bg=gold color=white}`, with the parameter `n`, used as `{coin:3}` is enough.

  For singular and plural, `{amount|card|cards}` writes the first word when the parameter is 1, otherwise the second: with `draw` = `take {amount} {amount|card|cards}`, `{draw:1}` writes "take 1 card" and `{draw:amount=3}` "take 3 cards"; an optional third word is used for zero (`{amount|card|cards|no cards}`), and an argument that is not a number takes the plural. A missing parameter stays empty and is listed among the component's problems by name; a colon or semicolon inside an argument without quotes is written `\:` or `\;`. In the variable's window each parameter has a **try** value for the sample sentence at the top; typing `{` in the text suggests the parameters, and typing `{trade:` in a template text or a cell suggests the names still to give. Inside the variable's text a parameter wins over a field or a variable with the same name. Renaming a parameter changes the text and the named calls across the project (templates, cells, other variables, documents).

  Variables made before this version use numbers: `{1}`, `{2}` in the text take the first and second argument, and keep working. **Give names to {1}, {2}…** turns them into named parameters (`param1`, `param2`) to rename; calls already written, such as `{trade:3:1}`, stay valid.

- **Color**: a named color, usable in every color property and in markup attributes. A variable named like a built-in color (for example `red`) redefines it in the whole project.
- **Value**: a text or a number, usable in texts and formulas (for example the maximum hand size).

<table>
<tr>
<td width="50%"><img src="img/variabile-icona.png" alt="An icon variable"></td>
<td width="50%"><img src="img/variabile-testo.png" alt="A text variable"></td>
</tr>
</table>

A sample sentence at the top of the window shows the result. Renaming a variable updates the references in templates, cells, other variables, styles and documents. A variable should not have the name of a layer or a column: `{name}` would show the field, not the variable. The window points it out while you type the name, and the component lists it among its problems.

### 7.2 Text styles

A style groups text attributes under a name: it applies to a paragraph (`{.name}` at the start of a line) or to a portion of text (`[text]{.name}`). Changing a style changes every component that uses it. A style can be based on another and inherit its attributes.

`heading1`, `heading2` and `note` exist in every project and match `#`, `##` and `>`; they can be redefined.

![The style editor](img/stile.png)

### 7.3 Choosing a color

The small square next to every color field opens the color picker: the large area chooses saturation and brightness, the two bars below it hue and transparency. The hex code goes in the field next to the preview; **RGB** and **HSL** switch the three number fields (the up and down arrows change them by 1, with Shift by 10). The eyedropper picks a color from anywhere on the screen, even another window.

Below are the project colors: first the color variables, marked by a dot in the corner, which are written by name and show the variable's name when you hover over them; then the codes used in the project (templates, styles, variables and sheets), most used first, leaving out those equal to a variable. At the bottom, the last colors chosen, shared by all projects. Esc or a click outside closes the picker. **None** writes `none`, that is no color: a transparent fill or no outline.

![The color picker](img/colore.png)

## 8. Images, icons and fonts

### 8.1 Project images

Images live in `assets/`, subfolders included, as SVG, PNG, WebP or JPG. Wherever you name an image, the file name is enough, without folder or extension. If two files share a name (for example `sword.png` and `sword.svg`) the app says so and asks you to add the extension or the folder.

The image button next to the fields opens thumbnails of the assets, with search and a folder filter. **Add images…** copies files from the computer into the project (a file with the same name is not overwritten: the copy gets a number); you can also drag them from the computer onto the thumbnails window, and a single one is picked at once. New images, however they arrive (picked, dragged onto the canvas, table or form, downloaded), go into the **Folder** shown next to it: by default `images`, that is `assets/images`. Pick an existing folder or type a new one, also inside another (`images/Heroes`); the choice applies to the whole project and is saved with it. The thumbnail background is **No background** (checkered, shows the transparency), **Light** or **Dark** (to see white icons); the choice applies to every window with thumbnails and is remembered.

**From the internet…** takes an image from an address (PNG, JPG, WebP or SVG) in two ways:

- **Download into the project** saves the file in the folder for new images (by default `assets/images`) with the chosen name. The image is part of the project and works offline; the address stays in the credits, and with the file selected in the image chooser **Download again** updates it from the site.
- **Use the link** writes the `https://...` address in place of the file name. You can also type it in the image field, in a column or in an icon variable. Each computer downloads the image the first time and keeps a copy, used offline too; **Download again**, in the image chooser, refreshes it. A link that does not work shows as a missing image and is reported when you export.

**QR code…** makes a QR code from a text or an address, for example the link to the rules or to a video: the image becomes `qr:` followed by the text, and it is drawn black on white with a small white margin, without tint or adjustments, so that it can be scanned. You can write the same in a column or a formula, with a field too: `qr:{link}` makes a different code for each component. A box at least 15 mm wide works best.

In the web app only images from sites that allow it can be downloaded; for the others, save the image on the computer and use **Add images…**.

![Choosing an image](img/scegli-immagine.png)

The **Images** tab of **Manage the project** ([3.1](#31-managing-the-project)), also opened by **Manage…** in the image chooser, shows every image with where it is used below it. At the top you filter them: **In templates** (written in a template), **Only in sets** (a column or a formula of the cards chooses them), **In documents** and **Unused**. **Show grouped by** splits them by folder or by template: only the view changes, the files stay where they are. Select an image to see on the right which templates, sets, documents and variables use it.

- To delete, select one or more images (⌘/Ctrl+click, ⇧+click or a rectangle dragged from an empty spot) and press **Delete** or Del / ⌫. If an image is still used the app tells you first. Deleted images go to the project trash (**Trash…** in the project menu), from where you put them back.
- **Move to folder…** puts the images in a folder of `assets`, existing or new, also inside another one (`images/Heroes`). Cards keep finding them, because the name is enough; references written with the folder are updated by themselves.
- **Add images…** and **Import icons…** bring images into the project from here too, and images dragged from the computer onto the tab go into the chosen **Folder**; when grouped by folder, an image dropped on a group goes into that folder. The new images stay selected.
- **Make template folders…** offers to put the images that only one template uses in a folder named after the template, and tells you how many and where before moving them.

Single-color icons (black SVGs on a transparent background) are recolored with the layer's **Tint** property or with the variable's tint. The tint is laid over the image: a solid color recolors it completely, a semi-transparent one tints it only partly. For example black at 20% (`#00000033`) darkens a forest, and the image stays opaque.

**Break into shapes…**, in the properties of an SVG image layer (also in the editor of layered icons), turns the drawing into a group of shape layers, one for each shape in the file, to change one by one: fill, outline, position, points. The group takes the layer's name, opacity and effects and stays in the same place on the card; fit, crop, zoom, rotation, flip, tint and adjustments of the image end up in the shapes. What went outside the box stays hidden by a clip. It is meant for retouching an icon or a simple drawing, not as a replacement for a vector editor: it accepts up to 40 shapes, and Stella refuses, explaining why, drawings with text, raster images, filters, patterns or complicated clipping. Gradients become their average color, and the app says so before going ahead; **Undo** brings the image back.

#### Shared folders

Images you use in several games (frames, icons, symbols) can live in a **shared folder**: any folder on the computer, for example in Google Drive, that several projects use without copying it. Change an image there and it changes in every project that uses it.

- In the **Images** tab of **Manage the project**, at the bottom right, **Add shared folder…** picks the folder. The project remembers it by name (by default the folder's name, for example **Base**), the computer remembers where it is: so the same project also works on another computer, where the folder has another path. The first time you open the project on that computer, a notice at the top asks **Choose where it is…**.
- Shared images are called by name like the others. If the project has an image with the same name, the project's one wins: that is how a game gets its own version (**Copy into the project** makes a copy). To use the shared one anyway, write `@Base/sword`.
- Shared images are not deleted or moved from here, because other projects use them too: do it in Finder or Explorer (**Show in folder**). When you come back to Stella the cards update by themselves.
- The **Folder** for new images can be the shared folder (`@Base`): added images go there. An image dragged from Finder or Explorer that is already in the shared folder is not copied.
- When the project leaves the computer it takes the shared images it uses along, in the project's `shared` folder: in the **project ZIP**, in the project sent to the guests of an **online game**, in **backups** and in template and set **packages**. Whoever gets it has nothing to connect.
- The web app uses only these copies inside the project.

#### Library of styles, variables and templates

A shared folder can also hold **styles, variables and templates** to reuse in several games: your set of colors, the icons you always call the same way, the text styles of your rulebooks, the card frame you start every prototype from. Styles and variables live in one file of the shared folder (`stella-library.json`), next to the images; each template is a package in its `stella-templates` folder.

The library also holds **pieces**: groups of layers you want to use again, like a cost badge, a frame or a title bar. To save one, select a layer or a group in the template editor (or several layers), open the **Layer** tab of the properties and press **Add to the library…** (the same command is in the right-click menu of the layers list): you give the piece a name and it goes into the library of the shared folder, with the images of the project it uses. To use one, in any template of any project that uses that folder, open the extra tools with **›** and press **From library**, then **Insert**: a copy goes into the template you are editing. The copy is yours: changing it does not change the library, and a piece changed in the library does not change the templates that already took it. To update a piece, add the new layers with the same name.

- In **Manage the project**, tabs **Templates**, **Styles** and **Variables**, **Library…** opens the library of a shared folder of the project.
- **Take from the library** lists what the library has and how it compares with the project: not in the project, same, different, or changed in the library. Tick what you want and press **Take**: the entries are copied into the project. The project keeps its own copy, so it works on a computer that does not have the folder, and one Undo takes them back out.
- **Send to the library** does the opposite with the styles and variables of the project. The images of the project that the chosen variables use are copied to the shared folder too, at the same path, so the other projects find them.
- **Templates** have their own button on each line. **Send** puts the template in the library with everything it needs (the templates it derives from, images, fonts, variables and styles), like **Export package…** in the menu of a template. **Take…** opens the same window as importing a package, where you choose what to do with what the project already has.
- When the library changes an entry that this project took from it, a notice at the top of the project says which ones. **Review…** opens the library with those entries already ticked: you decide whether to update. An entry you changed in the project and the library did not touch is never proposed.
- A style or variable taken from the library is a normal one of the project: you can change it, rename it or delete it. Sending it again updates the library for everyone.

### 8.2 Importing icons

**Import icons…**, in the image chooser and in the window of an icon variable, opens three collections included in the app, which work offline, and an online one:

- **game-icons.net**: about 4200 icons, with categories and search. License CC BY 3.0: authors must be credited (see credits, [chapter 11.8](#118-credits)). **Update catalog** downloads the icons published after this version of the app (needs the network, takes about a minute).
- **Kenney: icons and patterns**: board game icons and tileable patterns, CC0.
- **Kenney: cards, dice and pawns**: color PNG images, CC0.
- **Iconify (online)**: over 200 more collections (Material Design, Tabler, Phosphor, emoji...), searched on the internet. Type in the search box to search all of them, or choose a collection on the left to browse it.

You can pick several icons, also from different collections, and rename them before importing. Icons go to `assets/icons/` (color ones to `assets/images/`) and their origin to `assets/sources.json`.

![Importing icons](img/importa-icone.png)

Each Iconify collection has its own license, shown by a dot: green for free licenses, blue for those that require crediting the author, orange for those that are restrictive for a published game (share-alike, non-commercial, GPL). **Hide restrictive licenses** removes them from the list and the results. The license and author of the collection go into the credits like those of the other icons.

![Iconify collections](img/iconify.png)

### 8.2.1 Searching for images

**Search images…**, in the image chooser and in the **Images** tab of **Manage the project**, searches three archives of free images on the internet:

- **Openverse**: photos and illustrations with free licenses from Flickr, Wikimedia and other sites. Without a key Openverse allows only about ten searches a day: **Get a free key…** explains how to get one. Type your email and press **Register**; Openverse sends an email with a link to open; then come back to Stella and press **Check**. The key stays on the computer, not in the project.
- **Textures (Poly Haven)**: about 900 CC0 textures (wood, stone, metal, fabric) that tile without seams. In the list the previews show the texture on a sphere; on the right you see the real flat file, repeated 2×2 to check that it has no seams. Choose the resolution: 1k, 2k (about 17 cm at 300 dpi) or 4k.
- **Old art (The Met)**: public domain works from the Metropolitan Museum of Art. The search also looks at artist names.

The three archives only understand English: search for _castle_, _dragon_, _wood_.

Every result has the license dot as in Iconify. CC BY-SA (share-alike) images have the orange dot and **Hide restrictive licenses** removes them. On the right you see author, license, print size and the link to the original page; **Download into the project** saves the file in `assets/images/` with the chosen name. Author, license and original page go into the credits ([chapter 11.8](#118-credits)).

### 8.3 Fonts

The **Aa** button next to the font field opens the font chooser, with three tabs:

- **In the project**: the fonts in `assets/fonts/` and Nunito, the font included in the app.
- **Google Fonts**: the Google Fonts catalog (about 1900 families). Besides searching by name and the categories, there are other ways to find a font.

  **Genre** shows the fonts that suit a kind of game: Fantasy, Horror, Western, Sci-fi, Retro and arcade, Military, Kids, Elegant. **Style** picks one of the styles Google gives its fonts: themes (medieval, blackletter, brush, distressed, pixel…), holidays, feelings (calm, playful, vintage…) and classification (geometric sans, old style serif, formal script…). With a genre or a style, the best matches come first. The search finds styles too, in English and Italian: "brush" or "horror" give the fonts with that style, after those with the word in their name.

  **With bold and italic** keeps only the fonts that have both, useful for texts with `**` and `*`; **Alphabet** keeps those with Greek, Cyrillic, Vietnamese or extended Latin letters. The ☆ next to a font adds it to the **Favorites**, which are the same in every project; **Recent** shows the fonts you downloaded last. In an open font, **Similar fonts** lists the ones that give a similar feeling, closest first. **List** and **Grid**, next to the preview text, change the layout: the grid shows more fonts at once.

  Choose the styles and **Download** saves the files in `assets/fonts/`, with the license. Previews need the network; once downloaded, the font works offline. **Update catalog** downloads the latest list, with the fonts published after this version of the app.

- **On this computer**: installed fonts. **Copy to project** copies the files to `assets/fonts/`, if the license allows it; otherwise the project looks the same only where that font is installed.

<table>
<tr>
<td width="50%"><img src="img/font-progetto.png" alt="Project fonts"></td>
<td width="50%"><img src="img/font-computer.png" alt="Fonts installed on the computer"></td>
</tr>
</table>

A font that cannot be found is reported under the component and at the end of the export; meanwhile the text uses a default font. Instead of a font name you can write a text variable, for example `{titles}`: changing the variable changes the font of every layer that uses it.

## 9. Formulas and calculated fields

A layer with **Takes the value from: Formula** calculates its value from the other fields of the component.

- **Text composition**: `{name}.png`, `Strength {strength}`.
- **Calculation**: if the formula contains `+ - * /` and the result is a number, it is calculated: `{strength}+2`.
- **Expression**: with a leading `=` it works like Excel. Text in quotes, comparisons `= <> < > <= >=`, `&` to join text, arguments separated by `;` (or by `,` followed by a space). Functions: `IF`, `AND`, `OR`, `NOT`, `MIN`, `MAX`, `ABS`, `ROUND`, `FLOOR`, `CEILING`, `UPPER`, `LOWER`, `LEN`, `CONCAT`, `ISBLANK`, `COUNTIN`, `INLIST`, `MOD`, `PICK`, `CELLNUMBER`, `DEAL`, `RAND`, `RANDBETWEEN`.

The functions, with an example on the cards of this guide (Dragon, strength 4, cost `{gold}{gold}{wood}`):

| function                                           | what it does                                                                                                                   | example                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `IF(condition; if true; if false)`                 | chooses between two values                                                                                                     | `=IF({strength}>3; "Strong"; "Weak")` → Strong                     |
| `SWITCH(value; if it is; then; …; otherwise)`      | the result of the first case equal to the value; a last argument left on its own covers everything else; instead of nested IFs | `=SWITCH({name}; "Dragon"; "red"; "Orc"; "green"; "grey")` → red   |
| `AND`, `OR`, `NOT`                                 | combine conditions                                                                                                             | `=IF(AND({strength}>3; {cost}<>""); "yes"; "no")` → yes            |
| `MIN`, `MAX`                                       | the smallest or largest number                                                                                                 | `=MAX({strength}; 3)` → 4                                          |
| `ABS`                                              | the number without its sign                                                                                                    | `=ABS({strength}-6)` → 2                                           |
| `ROUND(number; decimals)`, `FLOOR`, `CEILING`      | round                                                                                                                          | `=ROUND({strength}/3; 1)` → 1.3                                    |
| `UPPER`, `LOWER`                                   | capitals and lower case                                                                                                        | `=UPPER({name})` → DRAGON                                          |
| `LEN`                                              | how many characters the text has                                                                                               | `=LEN({name})` → 6                                                 |
| `CONCAT`                                           | joins texts (like `&`)                                                                                                         | `=CONCAT({name}; " "; {strength})` → Dragon 4                      |
| `ISBLANK`                                          | true if the value is empty                                                                                                     | `=IF(ISBLANK({note}); "-"; {note})` → -                            |
| `COUNTIN(text; wanted)`                            | how many times a text contains another                                                                                         | `=COUNTIN({cost}; "gold")` → 2                                     |
| `COUNTICONS(text)`                                 | how many icons the text holds: `{fire}` counts 1, `{fire*3}` counts 3                                                          | `=COUNTICONS({cost})` → 3                                          |
| `INLIST(value; list)`                              | true if the value is in the list; `1-5` stands for the numbers 1 to 5                                                          | `=INLIST({type}; "dragon, orc")` → true for an orc                 |
| `MOD(number; divisor)`                             | the remainder of a division                                                                                                    | `=MOD({cell.index}; 10)` → 0 on every tenth cell                   |
| `PICK(n; value1; value2; …)`                       | the n-th value, starting again after the last                                                                                  | `=PICK({strength}; "sword"; "shield"; "hand")` → sword             |
| `CELLNUMBER(direction; order; path; cells; start)` | the running number of the cell: `"up"`/`"down"`, `"rows"`/`"columns"`, `"straight"`/`"snake"`/`"path"`, `"all"`/`"visible"`    | `=CELLNUMBER("up"; "rows"; "snake"; "all"; 1)` → 1 2 3 4 / 8 7 6 5 |
| `DEAL(item; times; item; times; …)`                | deals the items at random in the visible cells, each as many times as you say: `4`, `3-5`, `2-`, `-3` or empty                 | `=DEAL("sword"; 4; "shield"; "")` → 4 swords, the rest shields     |
| `RAND()`                                           | a random number from 0 to 1                                                                                                    | `=IF(RAND()<1/4; "rare"; "common")` → rare on about 1 card in 4    |
| `RANDBETWEEN(from; to)`                            | a random whole number between the two, both included                                                                           | `=RANDBETWEEN(1; 6)` → 4                                           |

The **Help** window (F1), **Formulas** tab, has the same table with the result computed on the components of the open project.

**Random numbers and seed.** `RAND`, `RANDBETWEEN`, `DEAL` and `{cell.random}` give random numbers that stay the same every time the same component is drawn: the preview, the print and the export show the same cards. Two calls in the same formula give different numbers; the same formula written in two layers gives the same number, so to reuse it put it in a **Value** layer and refer to it with `{name}`. The numbers depend on the set's **seed**: a set that uses chance (in formulas or with random **Generate**, section 10) has the **🎲 Regenerate** button in its bar, which picks a new seed and so another draw, and the **Seed** field, where you can type back the number of a draw you liked. The same seed always gives the same cards; ⌘Z / Ctrl+Z goes back to the previous ones. The seed is saved in the project and shown on cards with `{set.seed}`. A set with no seed uses the default numbers, the same as in earlier versions.

![Regenerate and the seed in the set bar](img/rigenera.png)

**Numbers with a decimal comma.** By default Stella writes numbers with a point: `=ROUND(7/3; 2)` gives 2.33. For a comma, open **Project › Localization…** and, on the main language's row, choose **Numbers: 1.234,5**. From then on the numbers on the components are written with a comma, both those from the sheet and the results of formulas, and in formulas you write `2,5`: this is why arguments are separated with `;`.

The thousands separator appears only where the sheet cell has a format with thousands (in Excel, _Use 1000 separator_); formula results don't have one, so a year stays 2026. Calculated file names, colours and sizes do not change. Without the comma, `=MIN(2,5; 3)` gives the error _write 2.5 with a dot_: you write `2.5`.

In the example the `rank` layer shows "Hero" or "Follower" depending on strength. Below the formula is its result for the first component of the set.

![A formula on a text layer](img/formula.png)

The **Value** layer (# tool) is not drawn: it holds a component value to use in formulas and in the texts of other layers as `{name}`. In the example, the `points` layer of the market cards counts the resources with `COUNTIN` and the `points_text` layer shows it. A Value layer's formula can use other Value layers wherever they sit in the layer list: Stella calculates the ones it refers to first.

![A value layer with a formula](img/livello-valore.png)

A value layer can also provide a colour: in colour fields (fill, text colour, stroke, shadow, tint) write the layer's `{name}`, which the field's menu suggests. The calculated value can be a code such as `#A33A2A`, a colour name or a colour variable, for example `=IF({strength}>3; "red"; "blue")`. An empty value gives a transparent colour.

A text layer can be referenced with `{name}` too: another text of the same component repeats it as it is on that card, with its variables, including those with parameters, and its fields. For example the front of a fold-out rulebook can repeat a text of the back with `{page2}`. The referenced text can reference others in turn, up to five levels deep.

A field's value is, in order of precedence: the calculated value layer, the non-empty cell of the row, the value written in the template. Formula errors are shown under the component and in the properties panel.

### 9.1 The formula assistant

The **fx** button, next to the **Takes the value from** heading, opens the assistant. On a layer with **Field** or **Fixed**, confirming the formula switches the layer to **Formula**. It is also next to the **Filter** of the generator (section 10), where the formula must give true or false.

With an empty formula the assistant asks **What do you want to do?** and offers the common cases as cards: a different value depending on a condition, change something every N cells (or components), alternate two values, checkerboard, cycle through a list, pick at random, show only if a field is not empty, low/medium/high, calculate a number, join texts and fields and, on text layers, **Repeat an icon** (“Show the icon sword as many times as strength”, like `{sword*strength}` in a text). Next to the generator filter the cards are conditions (compare a field with a value, a field is not empty). **Write it myself** switches to the advanced mode.

![The start screen of the assistant](img/assistente-formule-inizio.png)

Once you pick a card, the formula appears as a sentence to complete, already filled with sensible values: for example **Every 10 cells, show "Yes" otherwise "No"**. Each blank is a button: the selected one has the picker below.

For a text blank (**What to show**, **Otherwise**…) the picker shows the list to choose from first; when the blank holds a single field or a plain text, the text is summed up in a line **Text: {strength} · edit**. **edit** opens the text field, which opens by itself when the blank already holds a mixed text (like “Strength {strength}”) or a formatted one. You type in the field and the **Field**, **Component & cell** and **Variable** tabs insert the chosen value where the cursor is, as `{strength}` or `{cell.index}`; **Format…** gives colour, weight and the other attributes to the whole text, for example the cell number in red every six cells. **More…** shows the remaining tabs (**Number**, **Color**, **Formula** to nest a function…), which replace the content of the blank.

Under the sentence the result on the first component and, inside a grid, the result of the first cells; **Show formula** opens the formula text, which you can also write by hand. When you open an existing formula that matches one of the sentences, the assistant shows it as that sentence.

![The formula assistant on the number of the score track](img/assistente-formule.png)

![The “show” blank: the text field and the tabs that insert fields and variables into it](img/assistente-formule-testo.png)

**Nested functions.** A blank can hold another function: the **Formula** tab of the picker offers **What do you want to put here?** at the top, with the same cases as the start screen (conditions in a condition blank, calculations in a number blank), and **All functions** below. The chosen case appears as a smaller sentence inside the sentence, in a dashed box with the name of the blank at the top: for example "If strength is greater than 3 show [Every 10 cells, show… otherwise…] otherwise…". Clicking the name of the box selects it to change or empty it.

A condition with **If** has **+ and also** and **+ or**, which add a comparison (`AND`, `OR`): "If strength is at least 3 and cost is less than 2"; the **×** next to a comparison removes it. If a blank holds a function that has no sentence (for example `UPPER`), the formula opens in **Advanced**.

![A nested formula: two comparisons joined by "and also" and a sentence inside the "show" blank](img/assistente-formule-annidata.png)

**Advanced** shows the formula as nested blocks: each function has its boxes with a name (for `IF`: **Condition**, **If true**, **If false**) and under each box the value it gives on the first component. **Formula** in the picker groups the functions by category (**Condition**, **Selection**, **Math**, **Text**, **Recipes**) and **Several cases** shows a chain of `IF` as a list of **When… Then…** rows with **Otherwise** at the end.

Nested functions that are already complete fold into one line with their formula and the result below; a click opens them again. **⤢** next to the name of a nested function opens it on its own, with the path at the top (for example **Formula › If true**) to go back. **Guided** goes back to the sentence while the formula still has that shape; **Start over** returns to **What do you want to do?**. **Use formula** writes the formula in the field; a formula opened and not changed stays as it was.

![Advanced: the nested function opened on its own, with the path at the top](img/assistente-formule-avanzato.png)

On a **grid** layer the formula applies to the whole grid (for example the cell colour of a board): to change the colour, outline or visibility of some cells use the **cell rules**, to change texts and drawings cell by cell the formula goes on a layer of the **cell content** (section 4.8). That is why, on a grid without content, the **Cell content** section has **Insert content in all cells**: **Value** creates a text in the first cell, inside a group of the grid, and opens the assistant right away. The same window opens from the start screen of the assistant with **Vary cell by cell**.

![The buttons that create the cell content](img/griglia-contenuto-crea.png)

## 10. Generating components

**Generate…**, in the ▾ next to **+ Card**, creates rows by combining sets of values. Each value set has a target column, a list of values (one per line or comma separated; `1-5` becomes 1, 2, 3, 4, 5) and how many values to put on each component. The column is chosen from a list with the template's and the sheet's columns; **Other column…** lets you type a new one.

- Several value sets are combined in every possible way: 6 suits and the numbers 1-5 give 30 cards.
- With more than one value per component you choose whether repetitions are allowed and whether order matters. Under **Limits per value** you set a minimum and maximum for each value.
- **As icon** writes each value as `{value}`, so the text shows the icon with that name.
- **Filter** keeps only the components for which an expression is true, for example `COUNTIN({cost}; "gold") <= 1`.
- **How many** repeats the combinations: with **Rounds** 2 you get two identical rounds, one after the other; with **All components of the set** the combinations start again from the first until every row of the set is filled (12 combinations in a set of 24 rows give two rounds).

The preview shows how many components will be created and the first rows. **Add at the end** appends them, **Replace the components** takes the place of the existing ones. **Update the components** writes only the generated columns into the existing components, one per row, leaving the other columns as they are: for example, first generate 30 cards from 6 suits and the numbers 1-5, then use **From a folder…** to assign 30 portraits to the portrait column. If more components are generated, the extra ones are added at the end. ⌘Z / Ctrl+Z undoes.

**Saved generations.** To use the same settings again later, write a name in **Save as** before generating: the settings (value sets, filter, copies, how, how many, seed and add/update/replace) are saved in the set with that name. Without a name nothing is saved. Next time, **Saved generations** at the top of the window fills every field with the settings of the one you choose: you can generate again as they are or change them first. Generating with the same name updates the saved generation; **Delete** removes it from the set, and the components it created stay as they are.

![The generator: three resources, two per component, with repetition](img/genera.png)

**Random.** At the top of the window, **How** switches from **Every combination** to **Random**: instead of every combination you get as many components as you want (**How many**), with values drawn at random. A value set can fill several columns with **+ Column**, and each column gets one value drawn (or more, with **Values per column**): for example the numbers `1-4` on text1, text2, text3 and text4 give each component four random numbers from 1 to 4.

- **With repetition** on is like rolling a die for each column; off is like dealing cards from a deck: the same value never comes back in any column of the set.
- **Limits per value** counts across all the set's columns: with 4 from 1 to 3, every component has at least one 4 and at most three.
- **Filter** works as before: the components it rejects are drawn again. **All different** rejects components already drawn. If the filter or **All different** leave fewer components than requested, the preview says so.
- **Seed** is the number the draw starts from: the same seed gives the same components, **Shuffle** picks another one. The window starts from the set's seed and, when you generate, its seed becomes the set's.
- The set remembers the settings of the last random generation: **🎲 Regenerate** in the set bar (section 9) writes the same rows again with another seed, without opening the window, and **Generate…** opens again with those settings. The other columns and `amount` stay as they are. A non-random generation that replaces or updates the components drops the remembered settings.

![The random generator: the numbers 1-4 on four columns, 4 from one to three times](img/genera-caso.png)

In the list of values `gold*3` counts gold three times: in random mode gold comes out three times as often as a value without a number. With **Every combination** the number is ignored.

**In sequence.** The third choice of **How** writes the values of each set in the order they are written, one component after the other, and starts over when they run out: `a, b, c` gives a b c a b c… Here repeated values count (`a, a, b` is two a and one b per round) and `wood*3` means wood three times in a row. Several sets go round on their own: `a, b, c` with `1, 2` gives a1, b2, c1, a2, b1, c2. With more **Values per component**, each component takes the next values of the sequence, joined with the separator.

- **How many** chooses between **All components of the set**, which writes the column into the rows already there (**Update the components**), and a number of **Rounds**, that is how many times the sequence is repeated. If the components are not a multiple of the round, the last round is left half done.
- **Order**: **As written** always repeats the same order; **Shuffle each round** randomly changes the order inside each round (every round still has each value once); **Each round a different order** uses an order not used yet in every round (with a, b, c there are six) and, when they are all used, starts over; **Shuffle everything** shuffles the values of all rounds together like a deck, for example `red*4, blue*4, green*4` on 12 cards gives 4 cards per color in random order.
- **Seed** and **Shuffle** work as in random mode. There is no filter, because rejecting components would break the sequence.

A sequence shifted by one place against another (a/b, b/c, c/a) can also be made with a formula field: `PICK({card.number}+1; "a"; "b"; "c")`. This only works for the order as written.

**Variants and list choices.** If the set's template has variants, or there are other templates with its size, the columns include **template**: it chooses the template of each component. Instead of the text box the window shows the templates to tick, first the base and its variants and then the others; the same goes for the columns of layers with the **List** source, with image thumbnails and color swatches. **All** and **None** tick or clear every choice. In sequence and at random each choice has a quantity, which works like `value*N`: in sequence the choice repeats in the round, at random it comes up more often. For example, with every combination, the template column with three variants and a column with the numbers `1-10` give 30 cards, each variant with the numbers from 1 to 10; in sequence `normal` ×5 and `boss` ×1 give five normal cards and then a boss, in every round. **Write the values by hand** opens the text, for an order different from the list. Names that match no choice are flagged under the choices and in yellow in the preview: a component with a template that does not exist uses the set's template. Renaming a template also changes its name in saved generations.

![The generator in sequence: three colors on all components of the set, shuffled every round](img/genera-sequenza.png)

### 10.1 Splitting an image across components

**Split image…** spreads one big image across the components of the set: placed side by side in a grid, they make it up again (a map split into tiles, an illustration over several cards). You choose the image layer of the template, the image, how many columns and rows, the component to start from and the order: by rows (left to right, then the row below) or by columns. Missing components are added.

Each component shows the part of the image under its layer, as if the image covered the whole grid of trimmed components. Stella writes in its columns the image (`layer.src`), the crop (`layer.crop`) and the **Stretch** fit; it removes the tint, so a template icon does not turn into a silhouette.

The bleed of inner components shows the image of the neighbouring ones. For components on the edge there are two options: if the image also includes the bleed around the whole grid (tick the box), it is used; otherwise the layer stops at the edge of the image and the outer bleed shows what is underneath. The right proportions of the image are columns × component width by rows × component height (plus the bleed, if included): if the image differs, the window says so, because the pieces would be slightly stretched. Image layers that are not rotated and not inside groups can be split.

## 11. Exporting

**Export…** (⌘E / Ctrl+E) opens a window that starts from what you want to do: **Print at home** (a PDF with the components side by side, front and back), **Print shop** (a PDF with bleed and crop marks), **Cutting plotter** (Cricut, Silhouette and similar, see [11.5](#115-cutting-plotters)), **Tabletop Simulator** or **Images**. Below you choose the sets (the number next to the name says how many rows they have) and whether to repeat components as the `amount` column says. Components are drawn by the same engine as the preview, including unsaved changes.

The window has the options on the left and the preview on the right. The options come in three levels:

- **The choices that matter**: the few that really change the result, as buttons with a picture (for example duplex, crop marks, where to save for Tabletop Simulator).
- **Closed sections**: the rest of the options. The title of each section sums up the values inside, so you can check them without opening it; a section you open stays open next time.
- **The sentence above Export**: says what will happen, for example "22 components in 3 sets → 6 A4 pages, one PDF in export", with the details below (sheets to print, crop marks, .json files).

An option that does not apply with the other choices stays visible but disabled, with the reason written next to it (for example spacing with bleed, or the back offset without duplex).

The preview on the right is the real one: it shows the first page, image or sheet the export will write, and you browse with ‹ ›. Only the page shown is drawn, so even a large project stays fast; while the page is getting ready it says **Please wait…** and you can keep changing the options. **Enlarge** opens the large preview (see [11.3](#113-preview)).

When the export is done, the number of files written, any warnings and the links to open the file (if there are few) or the folder appear below the sentence.

**Repeating the last export.** The **Export…** button at the top has a ▾ next to it with **Repeat the last export** (⇧⌘E / Ctrl+Shift+E): it exports again with the last options used, without opening the window. Progress, with **Stop**, and then the result appear in a notice at the bottom right, with the link to the folder. The same menu lists the project profiles, which open the window already set up, and at the bottom the other exports with what they export: **This document…** (with a document open), **Package of …** (the open set or template) and **Project as ZIP…**.

### 11.1 Images

PNG, JPG, WebP or SVG format, resolution (150, 300, 600 DPI or custom), bleed included or not, front, back or both, transparent background (where no layer draws and outside rounded corners; JPG is always on white). File names follow a pattern with `%set`, `%n` (component number), `%copy`, `%side` and `{field}`; a `/` creates subfolders.

SVG is vector and has no resolution: it scales without losing quality and opens in graphics programs (Inkscape, Illustrator, Affinity). Project images and fonts are inside the file; fonts installed on the computer are not, and whoever opens the file needs them. Texts become SVG text, one element per line, so they can be edited but no longer wrap by themselves.

![Exporting images](img/esporta-immagini.png)

### 11.2 Print PDF

The PDF is vector, with embedded fonts. The choices that matter are the paper (page size and orientation), bleed (print shop only), duplex and crop marks; with **Backs on separate pages** you also choose which sides to print. The **Layout**, **Cutting and corners** and **Pages and files** sections hold the rest: margins, spacing and layout (as many components as fit, or columns × rows), and the options below.

- **Bleed**: with bleed the components touch and crop marks are outside.
- **Rotation**: rotates components when they would not fit otherwise or more of them fit.
- **Poster**: splits components larger than the page (a board, for example) over several pages, with an overlap.
- **Fold**: front and back side by side, to fold. Normally the back is to the right of the front and the fold is on the right edge. With **Rotation** Stella also tries the other arrangements and keeps the one that fits the most components: the back above the front, upside down, with the fold on the top edge, and the pairs turned by 90°. The summary under **Layout** says how many fit and, when it applies, "fold at the top".
- **Dice**: shows up when you export a set of die faces. **Faces** places them side by side like cards; **To fold** prints each die opened out, to cut, fold and glue (see below). With **Faces** each row of a d3 is printed twice, once for each of its faces, and triangle faces (d4, d8, d20) interlock, one up and one down, so they take half the space: without bleed two neighbouring faces share the same cut, with bleed there is room for both between the edges.
- **Crop marks**: at the corners or as full lines, with length, width and color. **Outer marks: To the edge of the sheet** extends the cut lines around the block of components to the edge of the sheet, to line the sheet up on the paper cutter; the marks between components stay as they are, even none.
- **Duplex**: backs on alternate pages, flipping the sheet on the long or short edge. Choose the same edge in the printer's settings. If the backs come out shifted from the fronts, **Back offset** in **Pages and files** moves them: see _Aligning fronts and backs_ below.
- **Pages**: with **One after another on the same page** a set starts right after the previous one instead of on a new page (10 + 8 cards with 9 per page fit on 2 pages instead of 3). A set with components of another size starts on a new row, if there is room on the page. The components start from the top of the page, even when they do not fill it, so cutting always starts from the same edge.
- **Ink**: only in **Print at home**. **Black and white** prints the components in grays; **Draft** prints them in lighter grays, black too, to use less ink in the first tests. With these two choices the PDF pages are 300 DPI images, while the crop marks stay black.
- **Proof sheet**: a separate PDF with every component small.
- **Convert to CMYK**: needs Ghostscript installed on the computer.

**Aligning fronts and backs.** Many printers print the back of a sheet a millimetre or two off from the front. **Back offset** moves all the backs to make up for it, and the **Test page** button next to it measures how far. The steps are also in the app: under **Back offset**, open _How to measure the offset, step by step_.

1. In **Duplex**, choose the edge (long or short) that you will also use in the printer.
2. Click **Test page**: Stella saves `duplex-test.pdf` in the export folder. It has two pages: five numbered crosses on the front and, on the back, two small rulers next to where each cross should fall.
3. Print it double-sided at 100%, with **Fit to page** turned off.
4. Hold the sheet up to a light with the rulers facing you: the crosses of the front show through the paper. First check that next to ruler 2 you see cross 2. If you see cross 5, in the opposite corner, the sheet was flipped on the other edge: change the edge in the printer or in Stella and print again. The cross in the middle looks the same either way, but the correction would go the wrong way.
5. Look only at cross 1, in the middle. On the ruler below it, read the number where the vertical line of the cross passes: that is **x**. On the ruler to its right, read the number where the horizontal line passes: that is **y**. Keep the minus sign if there is one: −1 means the cross is 1 mm to the left (for x) or above (for y).
6. In the app this step has two fields, **Read on cross 1**: write the two numbers there, with the minus sign if there is one, and click **Correct**. Stella moves the backs by that much, starting from what is already in **Back offset**, so there are no sums to do. Below the fields you see the new **Back offset**.
7. Print the test page again to check. It comes out with the correction you just entered, so the crosses should now fall on 0. If they do not, what you read is the small correction still missing: write it in **Read on cross 1** and click **Correct** again, without going back to 0. Stella keeps the offset for the next exports of the project.

If something does not add up:

- Cross 1 is on 0 but the crosses in the corners are not: the printer is shrinking or enlarging the page. Print at 100%; no offset can fix this.
- After the correction the reading gets bigger instead of going to 0 (for example from −1 to −2): the sheet is flipped on the other edge. Check step 4.
- The readings change from one print to the next: the printer pulls the paper unevenly and the offset can only correct the average. Leave a few millimetres of bleed, or a white border, around the backs.

**Folding dice.** With **To fold** every N rows of the set make one die, in sheet order: 4 rows for the d4, 6 for the d6, 8 for the d8 and so on, with row 1 on face 1. The die is as large as the template (a 20 mm face makes a 20 mm die); for the d6 and d3 the face must be square. Every die folds except the d2, the coin, which comes out as faces to cut out and glue back to back.

The d6 opens out as a cross: face 1 in the middle, 6 at the end of the row, 2 and 5 on the sides, 3 above and 4 below, so opposite faces add up to 7. The tabs sit on the seven edges to glue, each in the color of the face it starts from: it is that face seen in a mirror, so the color runs past the fold. Faces 3 and 4 have no tabs and close the die.

The d4, d8, d10, d12 and d20 come out opened flat, face joined to face, with a tab on every edge to glue. Stella picks the most compact net, always the same for the same die, and the tab is the neighbouring face seen in a mirror, as on the cube; where there is no room for a whole tab, it is narrower or shorter. Triangle, pentagon and kite faces have their outline as a cut line, together with the crop marks.

The tabs are a quarter of the side deep, between 5 and 10 mm, so even a small die can be glued with your fingers; **Tabs** sets another depth, up to 20 mm (0 goes back to the automatic one). Cut lines and dashed fold lines are there only with crop marks, in their color and width; without them the fold between a face and its tab does not show, and you fold along the side of the face. With bleed each face keeps it on its outer edges.

With **One after another on the same page** the nets of the following sets continue on the same page, each set on a new row. The nets are not rotated: with large dice a landscape page holds more of them.

![Exporting a PDF](img/esporta-pdf.png)

![A die to fold, with bleed and crop marks](img/dice-to-fold.png)

### 11.3 Preview

The preview next to the options shows, small, the files the export will write, without writing anything: images with their file names, PDF pages, Tabletop Simulator sheets. **Enlarge** opens it large, on the same page; browse with ‹ › or the arrow keys.

![Preview of the PDF pages](img/esporta-anteprima.png)

### 11.4 Tabletop Simulator

For each set it creates the image sheets (up to 10 × 7, with the grid chosen automatically to reduce empty slots) and the deck file to load in Tabletop Simulator. **Save to** chooses whether files go to the project folder, to Tabletop Simulator's saved objects folder, or both (the default). In saved objects, files go by default to **Stella › project name**, so they stay apart from your other objects and each project has its own folder; **Saved Objects** chooses another folder, and Stella creates the project folder inside it. In the **Name and description** section, the components' nickname and description can come from a field; by default they are empty.

With **Copies** on, **Copies on the sheet** decides where a component's copies go: once on the sheet, with the deck file multiplying it (the default, which keeps sheets small), or repeated on the sheet as many times as `amount` says. The second is for loading the sheets into Tabletop Simulator by hand, without the deck file: each slot of the sheet is one component.

The table of sets chooses, for each set, what to create in Tabletop Simulator, in the **Object in TTS** column (the menu shows each type's icon):

- **Cards**: the deck from the sheets, as above.
- **Tokens**: one image per component, cut out along its shape (rectangle, rounded corners, circle, hexagon or silhouette). Tabletop Simulator turns it into a thick piece whose edge takes the image color; underneath it shows the front mirrored, so the template's back is not used.
- **Standees**: like tokens, but standing upright on the table. Only the front is uploaded; the transparent part stays outside the silhouette.
- **Tiles**: front and back of the component. The shape (square, rounded, hexagonal or round) comes from the template shape; a silhouette becomes a square. **Edge** is the color of the thickness.
- **Boards**: like tiles (front, back, edge and thickness), but they do not stack and do not go into a bag: each board, copies included, lands on the table next to the others. They always have rounded corners.
- **Dice**: each die becomes a real die, with rounded edges, that you roll and that shows the value of the face on top. Each die has one row per face, in sheet order: the first row goes on face 1, the second on face 2 and so on, and opposite faces add up to N + 1 as on real dice (7 on the d6, 21 on the d20).

  The d3 is a cube with faces 1-2-3-3-2-1; on the d4 the value is that of the top corner; the d2 is a coin, which you flip and shows heads or tails. If the rows are not enough for the last die, it repeats its first faces and the export warns about it. The die's copies are those (`amount`) of its first row. The value Tabletop Simulator shows when you roll it is the field chosen in **Name**, or the face number. The die is as large as the template (the width of the face), and the coin is 2 mm thick. Stella also writes the die model (`models/<set>_<die>.obj`) next to the image of the faces.

Tokens, standees and tiles have a **Thickness**. The pieces of a set go into a bag, copies included; a set with a single piece becomes that piece. Cards, tokens, standees and tiles reach Tabletop Simulator in their true proportions: a 63 mm card has Tabletop Simulator's default size, and everything else is larger or smaller in proportion. Landscape components, such as a board as wide as two cards, stay landscape, also in the Alt zoom and in the hand.

**Tags and snap points.** In the template properties, under **Component**, **TTS tags** gives every component its Tabletop Simulator tags, separated by commas. `{fields}` are allowed, for example `{type}, card`, and a deck takes the tags of all its cards. Two sets with the same template can have different tags: in the table of sets, next to each set, the **TTS tags** field starts with the template's tags and, if you change it, gives the set the tags written there instead of the template's.

A **snap point** is a spot on a board (or on a tile, token or card) where objects snap when dropped close to it. There are two ways to add one:

- the **Snap** tool (P) adds a layer that is only a snap point: a blue crosshair in the editor, invisible in prints and images, with the point at the centre of its box;
- every other layer has, at the bottom of the **Layer** tab, the **Game table** section, whose **Tabletop Simulator** part has **Snap point**: the point goes at the centre of the layer. For a grid the option is **Snap point in each cell**, handy for the spaces of a board. A snap point on a layer of the **cell content** repeats in every cell, moved like the content.
- snap points placed on the layers of a **composite image** count on every card that uses it in an image layer: they move, scale and turn with the icon inside the layer's box, and their tags can read the parameters of the call, like `{type}` in an icon called as `medal:type=wood`.

In both cases **Snap tags** makes the point attract only objects with one of those tags (empty: all of them), and **Rotated** also gives the object a rotation: the layer's own by default, or a chosen **Snap angle**.

On the canvas the crosshair has a small arrow showing where the top side of the object goes. Snap points come from the front. The **Snap** button at the bottom of the canvas hides the crosshairs without removing the snap points from the export; the eye in the layers panel instead turns the layer off, and its snap point with it.

**Upload online (Steam Cloud).** By default sheets are referenced by local addresses, so the objects work only on the computer that exported them. With **Upload to Steam Cloud** (the **Online** row, desktop app only) Stella uploads images and models to your Steam Cloud through Tabletop Simulator 2, and the objects in Saved Objects point to the online addresses: they work in multiplayer and on other computers, with no Cloud Manager. The game must be open (the main menu is enough) with **Settings › Other › Tools › AI Assistant Access** on, as it is by default: Stella uses the same access. Files go to the `Stella/<project name>` cloud folder, and a new export uploads only the changed ones (Stella keeps track of them in `export/tts-cloud.json`). The folder in Saved Objects is always written.

**Replace changed files**, on by default, deletes the old version of a changed image from the cloud, so the space does not fill up. A game saved before the new export loses those images until you take the updated object again from Saved Objects; turn it off to keep the old files. **Clean up files no longer used…** lists the files in the project's cloud folder that no object uses any more and deletes them only if you confirm. Anyone who knows a file's address can see it.

**Open table**, under the same options, decides what happens to the game open in Tabletop Simulator after the upload. **Leave it as it is** keeps the objects in Saved Objects, to take by hand. **Add the objects** lays them out in rows in the middle of the table, spaced by their size, beside what is already there. **Update Stella's objects** is for a table already set up: every object exported by Stella (recognised by a hidden label with set and number) takes everything from the new export: images, name, description, tags, snap points, size, scale and thickness. Position, rotation, deck order and cards in hand stay as they are on the table. New cards and pieces go beside the table, on the right, the cards in a pile; the ones no longer in the project stay on the table and Stella lists them; a piece that changed type (a card that became a token) is created again in the same place. At the end Stella shows a summary, and you save the game. The last two need the game to be hosted on your computer.

**Recording a playtest.** **Record a game on Tabletop Simulator…**, on the page of the **Playtest** area, records a game played on Tabletop Simulator: the moves and the notes, with a summary at the end. Load the game with the table in Tabletop Simulator, then press that button in Stella with the game's project open. The window checks that Tabletop Simulator answers, that the project was exported for Tabletop Simulator and that the open table holds its components, and shows how many it recognizes per set. **Start recording** adds the recorder to the open game, without reloading it and without changing the saved table.

While recording, a red bar at the top shows the recorded moves and the time. Notes are written in the Tabletop Simulator chat: `note:` followed by the text for a private note, which the others don't see, and `note+:` for one everyone sees. Text written in the Tabletop Simulator notebook during the game also becomes a note. When you are done, press **End test**: recording stops only this way, not when the game ends, so notes written after the end still count.

Stella writes two files with the date and time in the project's `playtest` folder: the summary (`.md`), with a table per player, the notes with a link to their move, every move numbered (notes appear there too, at the moment they were written) and the cards left in hand; and the full log (`.jsonl`), one move per line, for statistics and for an AI agent (`stella playtests` command). After the first recording the **Recorded games** section appears in the home of the **Playtest** area, with the summaries; **Open the log** opens the full file; **Regenerate summary** rewrites it from the recorded events (kept in a hidden file next to it), with the current component names.

Cards and pieces are recognized from the exported images, and the name is the template's **Name** field or the `title`/`name` column. Exports made with this version or later also put a hidden label with the set and the row on every component. Objects taken from Tabletop Simulator, such as standard dice and pawns, are recorded with their name in Tabletop Simulator, or with their type and a short code (`d6 3fa1c2`, `meeple 14e45c`); dice with the value rolled. The recorder uses port 39998 on the computer: if it is taken (for example by Atom or VS Code with the Tabletop Simulator extension) Stella says so.

![Exporting for Tabletop Simulator](img/esporta-tts.png)

### 11.5 Cutting plotters

**Cutting plotter** prepares the components for a machine that prints and cuts: Cricut (Design Space, **Print Then Cut**), Silhouette, Brother ScanNCut and similar. The printer prints the sheet, the machine reads the registration marks and cuts along the outline of each component, rounded corners, hexagons, custom shapes and holes included.

It is best for pieces a paper trimmer cannot cut: round or custom-shaped tokens, hexagons, pieces with holes, dice to fold. For rectangular cards a PDF with crop marks and a trimmer is usually faster, since Cricut fits only 6 poker cards per A4 sheet.

The programs of these machines accept an image no larger than a fixed area, which depends on the paper: **Machine** and **Paper** choose it and the two fields next to it change it by hand. The Cricut area is stepped, because of the registration marks in the corners: on A4 a wide band of 18.2 × 20.5 cm, a middle one of 16.6 × 25.2 cm and a narrow one of 12 × 26.8 cm, and each image must fit entirely in one of them. Stella tries them all and uses the one that gives fewer sheets (for poker cards the wide band, with 6 cards turned). Stella fits as many components as it can in the area, turning them if more fit that way, with the **Spacing** between them (4 mm by default). Then it crops each sheet to the components it holds, so the machine's program does not have to guess where they start.

![Export for cutting plotters](img/esporta-plotter.png)

For each sheet the `<project>_plotter` folder holds:

- `sheet-01 (18 x 26.4 cm).png`: the sheet to print, at 300 DPI, transparent outside the components. The name gives the real size of the sheet.
- With **Other plotter**: `… cut.svg` and `… cut.dxf`, the cut outline at the same size as the PNG (Silhouette Studio Basic opens only the DXF).
- With folds: `… folds.svg`, the lines to fold.
- `instructions.txt`: the steps to follow and the size of each sheet.

**With Cricut Design Space**, one sheet at a time:

1. Upload the PNG, choose the **Complex** type keeping the transparency (without removing the background) and save it as a **Print Then Cut** image. Design Space cuts along the edge of the drawing, so transparent holes are cut too.
2. Design Space ignores the PNG resolution and opens it larger: select it and type the width in cm given in the file name, with the proportions locked.
3. If the sheet has folds, upload the `folds.svg` file and type the same width. The file also holds the outline of the pieces, only to align it: place it at the top left on the PNG, then delete the outline layer (the one with the whole shapes).
4. Set the folds to **Score**, select the PNG and the folds and use **Attach**.
5. Click **Make**: Design Space prints the sheet with its registration marks, then cuts it.

If Design Space says the image is too large, make the area a few millimetres smaller and export again.

**Front and back.** With **Front and back side by side, to fold** each component becomes a single piece, twice as wide, with front and back next to each other and the fold in the middle; if more fit that way, the back goes above the front (fold at the top), the pair is turned by 90° or the sheet is turned. Without this option only the front is exported. Sets of die faces come out as nets to fold, with tabs.

Each new export removes the sheets of the previous one from the folder, since they had other names.

### 11.6 Profiles and presets

Print shops and home printing are already in the choices: **Print shop** and **Print at home** start from their options (A4, or Letter with the app in English), and for images **For** chooses between general use, MakePlayingCards and The Game Crafter. Before ordering, check the specifications on the printer's website, which may change.

The **Profile ▾** menu at the bottom stores the current options as a named project profile, to use again later: **Save as new profile…**, **Save in** to update the chosen profile, **Delete**. Picking a profile from the menu brings back its export type and options.

### 11.7 Choosing the components

To reprint only some components, below the sets there is **Choose components…**. It opens the thumbnails of the components of the chosen sets, each with a checkbox: a click picks or drops a component, the checkbox next to the set name picks or drops them all, **All** and **None** apply to every set, **Front** and **Back** change the side shown.

**New or changed since** chooses a version of the project: the last export, a backup (section 13) or, when active, the current comparison (**Compare…**, section 5.3). **Choose these** picks only the components that are new or different from that version, marked with a blue dot; then you can add or remove others by hand. With a backup, **Show before and after** puts how each changed component was next to how it is now; a component that was not there before says **New**. The last export keeps only the fingerprints of the components, not their pictures, so before and after needs a backup: before a round of changes it is worth making one with a name ("before the revision").

**Use these** goes back to the export window, which says below the sets how many components are chosen ("6 of 17 components"); **All** goes back to every component. The preview and the sentence above **Export** count only the chosen components. The choice lasts while the window is open and is not saved in profiles.

![Only the market cards changed since the backup, with before and after](img/scegli-componenti.png)

### 11.8 Credits

**Credits…** composes the text for the rulebook or the box, with the icons and fonts imported from the app grouped by source, license and author. By default it lists only what the components use. The text can be copied or saved to `export/credits.txt`. Images copied into `assets/` by hand are not listed.

![Credits of the icons used](img/crediti.png)

### 11.9 Promotional image

**It stays in the project.** Every promotional image you work on is kept in the **Materials** area, with its pieces where you put them, surface, light and shot: **Name**, at the top of the window, is the name of its card. **Open** on the card brings it back as you left it, to change it and save the picture again; **New promotional image** starts another one; ⋯ duplicates or deletes it. A window closed without touching anything leaves nothing. **Export ▾ › Promotional image…** reopens the last one you worked on. They are saved with the project (⌘S / Ctrl+S).

**Export ▾ › Promotional image…** composes a picture of the game to show around: the components lying on a surface, seen from above, in their real proportions (a token stays small next to a card, a card next to a board), each with its shadow. Nothing of Stella appears in it.

**Show** chooses the starting arrangement. **Only the components, posed** puts some pieces of every set on the surface: cards in a fan, small pieces scattered, a board on its own behind; **Pieces per set** says how many. **The components laid out, aligned** puts one piece for every row of the sheet in straight rows, one set under the other: it is the view to show a whole set. In both, **Sets** chooses which sets take part. **A game table, as a game being played** takes the arrangement of one of the game tables of the project (section 13) as it is at the start of a game: only the pieces stay, without areas, buttons, counters, names or the cards in hand. To start from a game in progress, open the table, play up to the moment you want and choose **Game ▾ › Promotional image…** there. **Another arrangement** tries a different one.

Then arrange by hand: drag a piece to move it; click it and use the buttons under the picture (or **Q** and **E** to turn it, **F** to flip it, **Delete** to remove it), bring it to the front or send it to the back, duplicate it. To work on several pieces at once, Shift+click them, or drag a box on the empty surface, or press ⌘A / Ctrl+A for all of them: they move together, also with the arrow keys (Shift for bigger steps), and the buttons act on all of them. **Align in rows**, with several pieces chosen, puts them straight side by side where they are; a double click on a piece chooses all the pieces of its set. **In the shot** says how the chosen pieces look in the tilted shot: as they are, standing, or as a pawn, a meeple, a cube or a thick disc of their color, for a token that stands for a pawn. **Add** puts on the surface another piece of the chosen set. **Reframe** fits the picture around the pieces as they are now.

**Shape** is wide (16:9), square or portrait (4:5); **Surface** is wood, felt, slate, marble, concrete, a linen cloth, cork, paper or a plain color, and **Color** tints it. **Light** chooses the mood (soft daylight, a warm lamp, cool, a spotlight that leaves the edges dark, or none) and **Light from** the side it comes from: the shadows fall on the other side, and **Shadows** makes them shorter and lighter or longer and darker.

**The shot**, above the picture, shows the result as a camera sees it. **Tilt** goes from straight above (0) to a view from the side of the table, **Turn** walks around the table and **Closer** moves the camera in; you can also drag on the picture. The surface continues beyond the scene and fades in the distance. In the tilted shot the pieces have their volume: a deck is as thick as its cards, tokens, tiles and boards are cardboard, a die of the project is its real solid, from the d4 to the d20, with every face in its place and the rolled one on top (a generic die of the table is a cube of its color), standees stand upright and are a centimetre thick, with their sides in their own color, the pawns of the table are round solids and the meeples thick wooden figures, and a piece lying on a board lies on top of it. **Dragging** chooses what a drag on the picture does: **turns** goes around the table and tilts, **moves** slides the view over the table (with Shift the drag does the other thing); the wheel moves closer. **From above** goes back to the flat view, and **Arrange the pieces** returns to the view where pieces are moved. **Save the picture** writes a PNG in the `export` folder of the project (`promo.png`, then `promo-2.png`… the earlier ones are kept) at the chosen size; **Copy the picture** puts it on the clipboard. The arrangement is remembered on this computer for the next time.

**The properties, on the right, are in three groups.** **Pieces** holds what is shown (the starting arrangement, the table, the sets, how many pieces) and the buttons to shuffle and add; **Picture** the shape and the framing; **Surface and light** the surface with its color, the light and the shadows. The card of a saved image in **Materials** shows a small picture of it, as it was when you last closed it.

### 11.10 Boxes and bands

**It stays in the project.** Every box or band is kept in the **Materials** area with all its choices: **Name**, at the top of the window, is the name of its card (empty = the title of the box). **Open** on the card brings it back to change it and save its PDF again; **New box or band** starts another one, and so does **Export ▾ › Box or band…**; ⋯ duplicates or deletes it. A window closed without touching anything leaves nothing.

**Export ▾ › Box or band…** draws a box sized on the cards of one or more sets and saves it as a PDF at real size in the `export` folder. Stella takes the size of the card from the template and the depth from the number of cards (all the cards of the sets you tick with their copies, unless you write another number) times the **thickness of one card**: about 0.3 mm for card stock, about 0.6 with sleeves; to be precise, measure a pile of ten cards and divide by ten. **Extra room** is added so the cards go in and out easily, with a value of its own for width, height and depth. With several sets of different sizes the box is made for the largest card.

**The artwork is a template.** The window decides the box (kind, what goes inside, sizes, sheet); what is printed on it is drawn in the template editor. **Draw the box…**, in the **Artwork** group, makes a template as large as the flat box and opens it: the solid line is the outline to cut, the dashed lines are the folds, and what lies outside the outline is veiled because it will be cut away. They are a fixed guide: they are not layers and are not printed by the template. On it you add texts, images, shapes and components as on any template, wherever you like, also across several sides and over the flaps; layers snap to the sides. A side that is read turned (the two sides of a tuck box, the walls of a tray) needs its layers rotated: **Add on a side**, in the bar above the editor, adds a **Text** or an **Image…** already placed and turned the way the chosen side is read. The template starts with the first card of the set on the front, its back on the back and the title on the sides; a box saved before this version gets its pictures and texts as layers. **Back to the box**, in the same bar, reopens the box with the artwork on it. The box with a lid has its two pieces side by side in the same template. If you change what goes inside or the extra room, the template takes the new size and each layer follows the side it sits on; check by hand the layers that cover several sides. The template is in the project with the others, under the name of the box.

**Sheet** is A4, Letter, A3 or as large as the box. If the tuck box does not fit on one sheet, Stella prints it in two pieces: the first (glue flap, back, one side) ends with a hatched tab marked **A**, to glue behind the left edge of the second (front, other side), where a note says so; the fold of the box falls on the joint. If not even that is enough, and for every other kind, the piece is cut in as many sheets as it takes, so no box is too large: each sheet has a hatched strip on its right and lower edge with a letter (**A · glue**), and the next sheet says where it goes (**A goes here**). Cut each sheet along the outline and the straight edges, glue each strip under the edge with the same letter up to the dotted line, then fold as for a box in one piece. The preview shows the sheets in rows and columns, as they go back together. These cuts can cross a picture: a larger sheet avoids it.

Print at 100%, without "fit to page", on card stock. Cut along the solid line, fold along the dashed ones, glue the long flap, hatched and marked "glue", behind the opposite side, where the note beside it says. Without **Draw the fold lines** the dashed lines are not printed.

**Kind** chooses what to make. The **tuck box** is the one described so far. The **box with a lid** is made of two trays, printed on the same sheet when they fit and marked LID and BOTTOM: the lid, two millimetres larger, carries what you choose for the front and the title on its four walls; the bottom carries what you choose for the back, underneath, and the short text on one wall. Fold the four walls up and glue the four hatched tabs inside the walls beside them. The **band around the deck** is a strip as high as you write (empty = about a third of the card) that goes around the deck and closes with a hatched tab: it starts with the title on the front. The **mailer box** is one piece without glue, with the lid joined to the back wall along the longer side (so lid and bottom start turned by a quarter, to take a standing card whole): the front and back walls have four ears that fold along the sides, each side wall is double and rolls over the ears, and its two tabs go into the slots cut in the bottom; the three flaps of the lid slide inside the walls, and the front one has two tabs that go into two more slots, so the lid stays shut. In the lid box and in the mailer box the cards lie flat.

**How Stella sizes a box.** The inside is as wide as the card plus the extra room in width, as high as the card plus the extra room in height, and as deep as the number of cards times the thickness of one card, plus the extra room in depth (never less than 6 mm). The size of the card comes from the template, the number from the rows of the sets with their copies. **How the cards sit** changes the count: **All in one pile** takes the largest card and all the cards in depth; **A pile for each set, side by side** adds the widths of the sets and takes the depth of the tallest pile; **In equal piles side by side** multiplies the width by the number of piles and divides the cards among them. The line above the preview always says the inside measures and the flat size of each piece. In the lid box the lid is 2 mm larger than the bottom so that it slides over it. **Rulebooks in the box** lists the advanced documents of the project: a ticked one takes the size of its page, **Flat**, **Folded in half** or **Folded in four** (each fold halves the longer side and doubles the thickness), and half as many sheets as its pages at the **Thickness of one sheet** (0.1 mm to start with). The box becomes as wide and high as the largest thing in it and as deep as cards and rulebooks together.

**Folded components and rulebooks.** Beside every set you tick, a menu says how its components go in the box: **Flat**, **Folded in half** or **Folded in four**. A folded board counts for its folded size and for two or four layers of thickness, so a large board can go in a small box. Under **Rulebooks** you find the advanced documents and the simple ones: for a simple document Stella estimates the pages from the length of the text, and you can write the real number beside it.

**One PDF per box, and the artwork goes with it.** The PDF is always `export/NAME box.pdf`: saving again writes over it, so there is never an old copy to print by mistake. Deleting a box from **Materials** also deletes the template of its artwork, unless another box or a set uses it; like every deletion of a template, it happens when you save the project and **Undo** brings both back. The card of a box shows its artwork. Boxes and promotional images are part of the project: they are written to disk when you save it, like everything else.

## 12. Documents

The **Documents** area holds the texts that go with the game: the rules, a sell sheet, an appendix, a FAQ. There are two kinds of documents. A **simple document** is text that flows from page to page, with headings, components, tables and boxes: it is the one this chapter describes, and the **New simple document** card creates one. An **advanced document** is made of pages drawn with the template editor, one per row of the sheet: the **New advanced document** card creates one ([12.9](#129-advanced-documents)). **Open** opens a document of either kind.

**Import from Word…**, beside **New document** (and in the ▾ menu beside the name of an open document, or by searching for the function), turns a Word file (.docx) into a project document with the same name: headings, paragraphs aligned center or right, bold, italic, underline, strikethrough, bulleted and numbered lists, quotes, tables and images, at the width they had in Word. The images go to the assets, in `documents/<document name>/`. What a document cannot hold is lost or simplified, and a window says what at the end: text boxes (their text becomes normal paragraphs), columns, footnotes, headers and footers, charts, equations, links (the text stays), comments and images in formats Stella does not read. A **Google Docs** document is imported by downloading it with **File › Download › Microsoft Word (.docx)**.

You write directly on the page, as in a word processor:

- **a click on a text** (heading, paragraph, list item, note) puts the cursor there and you type; ⌘B / Ctrl+B, ⌘I / Ctrl+I and ⌘U / Ctrl+U add bold, italic and underline. Enter starts a new paragraph (in a list a new item; Enter on an empty item ends the list), ⇧Enter / Shift+Enter breaks the line in the same paragraph, Esc or a click outside finishes. Icons and variables stay as chips that do not break;
- **a click on a component, an image, a table, a box, an anatomy or a table setup** selects it: an outline appears and the bar above the page shows what you can do. **Edit…**, or a double click, opens its window; for images and components ◧ ▣ ◨ align them and the bottom corners drag to change their width in millimeters; boxes, tables, anatomies and table setups have a handle on each side edge that changes their width as a percentage of the line;
- moving the mouse over a block shows **+** on its left, which adds a block just below, and **⠿**, which drags to move the block: a line shows where it will go;
- **Icon ▾** shows each icon and variable with its thumbnail;
- the bar above the page has **+ Add** (heading, paragraph, list, note, line, component, image, table, box, anatomy, table setup), the kind of the selected block (for example from paragraph to heading), ↑ ↓ to move it (also Alt+↑ / Alt+↓), **Duplicate** (⌘D / Ctrl+D) and **Delete** (Delete). While you type it shows **B** _I_ U S, **Style ▾** with the project's styles and **Format…**, and **Icon ▾** with the icons and variables instead.

⌘Z / Ctrl+Z undoes the changes made on the page too. The file stays the same: Stella rewrites only the block you touched, and a document opened and saved without changes does not change.

The document's code, the text with the markup of [chapter 6](#6-text-and-markup), is hidden by default. **Show code**, next to the title, opens it on the left of the page (and **Hide code** closes it); with the code open the preview follows the cursor and a click on a point of the preview moves the cursor to that point of the text. In the text a coloured band marks the line the cursor is on (the whole paragraph, even when it wraps). Drag the border between code and page to give more room to either; at the top right of the preview − and + change the zoom (also ⌘ / Ctrl with the scroll wheel) and the percentage goes back to the whole page.

The preview is one continuous page, but a dashed line marks where each PDF page begins (**Page 2**, **Page 3**…). The breaks follow the rules of the PDF: a paragraph is split between two pages without leaving a single line alone at the bottom or top, cards, images, tables, quotes and list items are not split and move whole to the next page, and a heading is never left alone at the bottom of a page: it moves to the next page with the text that follows. The PDF is split into pages the same way, so the lines are exactly the pages of the exported file. **Pages**, next to the zoom buttons, hides or shows the lines. To see the exact PDF, page by page, **PDF preview** prepares it and opens it in a separate window, where you can also save or print it; in the browser version it opens the print window, which has its own preview.

The name changes from the title; the ⋯ next to the title, and the ⋯ or a right click on its card in the Documents home, have **Rename**, **Duplicate** (a copy whose name ends with a number) and **Delete**, which moves the document to `deleted`. Documents save themselves as you type, as `docs/<name>.md` files in the project, so another editor or an AI agent can write them too.

![A document with the page preview beside it](img/documento.png)

### 12.1 Writing and formatting

With the code open, above the text is the formatting bar: the **Text** menu turns the line into a first, second or third level heading, or back into a paragraph; **B**, _I_, U and S add or remove bold, italic, underline and strikethrough on the selected text (with no selection they leave the cursor between the two marks); the next three buttons turn the chosen lines into a bulleted list, a numbered list or a quote, and a second click removes them; **%%** (or ⌘/ / Ctrl+/) turns the selected text into a comment.

**Style** applies a style of the project to the selected text and ends with **Aa Format…**, the advanced formatting of [chapter 6](#6-text-and-markup). The last buttons insert an image of the assets, a table, a component, an anatomy or a table setup. The bar writes in the text the markup you would write by hand, and ⌘Z / Ctrl+Z undoes it.

The text is Markdown, with Stella's markup from [chapter 6](#6-text-and-markup) inside the lines:

| Write                                        | You get                                                          |
| -------------------------------------------- | ---------------------------------------------------------------- |
| `# Title`, `## Title`, `### Title`           | headings on three levels                                         |
| an empty line                                | a new paragraph; a single line break stays in the same paragraph |
| `- item`, `1. item`                          | lists; an item with two spaces in front goes one level down      |
| `> text`                                     | a box for a note                                                 |
| `\| a \| b \|` with `\|---\|---\|` below     | a table; `:--`, `:-:` and `--:` align the column                 |
| `---`                                        | a line                                                           |
| `%%note%%`                                   | a comment: it stays in the file but is not shown or exported     |
| `{sword}`, `[text]{.keyword}`                | icons, variables and styles, as on the components                |
| `{project.name}`, `{date}`                   | the project name and today's date                                |
| `{project.author}`, `{project.version}`      | author and version, from **Project info…**                       |
| `![The wizard](card:Characters/name=Wizard)` | a component of the game, with the caption "The wizard"           |
| `![](icons/map.png)`                         | an image from assets                                             |
| `![](icons/map.png?width=40&align=right)`    | an image 40 mm wide, on the right                                |

To center a paragraph, write `{center}` at its start, as in component texts: `{center} *The castle will not fall tonight.*`. It also works for headings (`## {center} Setup`) and notes (`> {center} text`); `{right}` aligns it to the right, and `{left}` or `{justify}` change the alignment chosen in **Settings** for that paragraph only. The same braces can hold a style and other attributes, which apply to the whole paragraph: `{.flavor center} Text`. The PDF, HTML and Word exports keep the alignment, the Markdown export does not.

Headings, anatomy labels and setup texts wrap with lines of similar length: a heading on two lines does not leave a single word below. For a paragraph or a note, write `{balance}` at its start, alone or with the alignment (`{center balance} text`). The PDF and HTML exports keep the balancing, the Word and Markdown exports do not. `{balance}` also works in component texts, and a style can hold it.

### 12.2 Components and images

Components are not copied into the document: Stella draws them from the project, so a change to the data or the template shows in the document at once. **Insert component** opens a window where you choose the set and the component (search by name), the side, the width in millimetres (empty for the real size) and the caption, and writes the reference at the cursor.

By hand you write `card:Set/3` for the component on row 3, or `card:Set/column=value` for the one with that value in a column (`card:` works for every kind of component); after a `?` add `side=back` for the back and `width=40` for the width, joined by `&`, as in `card:Characters/name=Wizard?side=back&width=40`. A column value, like the name, is safer than the number, which changes when the rows are reordered. Several images on the same line of text sit side by side.

**In line with the text**, in the **Insert component** and **Image** windows, puts the component or the image inside the line, at the cursor, like an icon: `Pay ![](card:Resources/name=Gold) to build`. By default it is as tall as an icon in the text; **Height** changes it, in millimetres (`8`) or in percent of an icon (`150%`), and in the text it becomes `height=8` or `height=150%` after the `?`. Without a height, `width=` in millimetres works too. An image or component written in the middle of a paragraph, heading, note or list item is always in line; alone on its line it stays a block with its caption. Caption, alignment and text beside do not apply in line. PDF and HTML exports keep them as in the preview, Word puts them as pictures in the line and Markdown as PNG files.

References follow renames. If you change the name of a set, of a column, or the value that identifies a component (for example the name `BARRACKS` becomes `BARRACKS2`), Stella updates the components called in the documents by itself: in images, tables, table setups and anatomies. A bar at the top says how many references changed. A component's value is followed only if no other component in the set still has the old one. In the same way a layer renamed in the template changes in the anatomy labels, and a renamed variable or style changes in the text of the documents. Notes follow the same renames.

![The Insert component window](img/inserisci-carta.png)

**Image** opens a window where you choose the file from the assets (with a preview), the width in millimetres (empty for the image's own size, reduced if it does not fit the page), the alignment (left, center, right) and the caption. With the cursor on an image already written, the same button opens it for editing. In the text the options go after a `?`, as for components: `![Map](icons/map.png?width=40&align=right)`. Components accept `align=left` or `align=right` too. The alignment applies to the whole line: with several images side by side, the first one that sets it counts.

The caption sits below the picture by default. **Caption position** (**Below** or **Above**), in the image, component, anatomy and table setup windows, moves it above. In the text it is `caption=top` after the `?` of an image or a component (`![Map](icons/map.png?caption=top)`) and, in the anatomy and the table setup, the line `caption: text` with `caption-position: top`.

**Contents of the box.** **+ Add › Contents of the box** puts in the document the list of the components, counted from the sets of the project: one line per set with the sum of its copies (a set of die faces counts the dice). The list updates by itself when you add rows or change the copies, so the rulebook does not fall behind the prototype. In the code it is a block:

````
```components
Specimens = Specimen cards
hide: Halls
sizes: yes
```
````

Every line is optional: `Set = text` changes the words after the number (by default the name of the set), `hide: Set` leaves a set out and `sizes: yes` adds the size in millimetres. In Word and Markdown exports it becomes a normal list.

**+ Add › Contents of the box, with pictures** writes the same block with `pictures: yes`: each set becomes a tile with one of its components drawn above the count, as in the components page of a rulebook. The pictures keep the proportions of the real components: a token stays smaller than a card, and a card smaller than a board. `pictures: 90` sets the longer side of the biggest component in millimetres (70 by default) and the others follow at the same scale; a very small piece is never drawn with a side under 5 mm, so that it can still be recognised. `scale: same` gives every picture the same height instead (then the number of `pictures` is that height, 28 by default). `picture: Set = 3` shows the component of row 3 instead of the first. In Word and Markdown the block stays a list.

**Edit…**, with the block selected, opens its window, so you do not have to write the code. Each set has a line: the arrows change the order (otherwise the sets follow the order of the project), the tick hides a set, and the text replaces the name of the set after the number. **Add the type to the names** writes the type before the name in the lines still empty, as in “25 cards Characters, 4 boards Player board, 2 tokens Coins”, and you can then change the words; written as `{card|cards}`, a word follows the count. Below you choose list or pictures, the size of the pictures, the **Width** of the block in percent of the line and **Text beside**, which puts the block on the left or on the right with the following text flowing next to it. Pictures never come out wider than the block: if needed they all shrink together. In the code these are the lines `order: Set` (one per set, in the order wanted), `width: 60%` and `wrap: left`.

**Materials that are not sets.** Cubes, meeples, dice, pencils, screens and the like are not printed, but the rulebook lists them all the same. In **Edit…** the **+ Add a material** button opens the ready ones: cube, meeple, pawn and disc (the same shapes as the pieces of the game table), the dice from d4 to d20, bag, pencil, marker and screen, plus **Other**. Each material has its own line with the picture, the number of pieces, the name (already written as `{pencil|pencils}`, so that it follows the count) and the colour of the picture; with **Other** you write any name and **Image…** picks an image of the project. ✕ removes the material, and the arrows move it among the sets like the other lines. In the code each material is an `item:` line with the count, the type (`cube`, `meeple`, `pawn`, `disc`, `d4`…`d20`, `bag`, `pencil`, `marker`, `screen`, `other`), the optional colour and image, and the text:

````
```components
pictures: yes
item: 20 cube #d64541 = {red cube|red cubes}
item: 4 screen = {player screen|player screens}
item: 1 other image=hourglass = hourglass
```
````

Materials come after the sets unless you move them; in the order they are named by their number, `order: #2` for the second one. With pictures they keep their real sizes too: a cube is smaller than a token, a screen bigger than a card.

**Faces, pictures and zoom.** With **With pictures**, each line of the window has more choices below it. For a set with a back, **Faces** shows the front, the back, or both side by side or slightly overlapping; with both you choose which face is **In front** (overlapping) or comes **First** (side by side). For a material, **Pictures** says how many pictures to draw, each with its own colour: 4 pawns red, yellow, green and blue. **Zoom (%)** makes one line bigger or smaller than the real proportions without changing the others: 50 halves a board that takes too much room, 200 doubles small tokens. In the code these are the lines `faces: Set = both overlap back` (or `back`, `both side front`…), `zoom: Set = 50%` and, in material lines, colours separated by commas and `zoom=150%`: `item: 4 pawn #d64541,#f2c230,#2e9e5b,#2f6fde = {pawn|pawns}`. With overlapping faces, **Sticks out (%)** says how much of the face behind shows, in percent of the width (32 by default; in the code a number at the end of the line, `faces: Set = both overlap front 50%`). At the bottom of the window **Text size (%)** makes the text of every line bigger or smaller than the document (`text: 80%`), and with pictures **Text within the picture** wraps the text under a picture when it is wider than the picture (`captions: wrap`).

### 12.3 Tables and boxes

**Table** opens a grid to fill in: the first row is the heading, each column has its own alignment, **+ Row** and **+ Column** make it bigger and × removes a row or a column. You can paste cells copied from Excel or another spreadsheet. With the cursor inside a table already written, the same button opens it for editing. In the text the table becomes Markdown with aligned columns.

Cells take the same markup as the text (styles, icons, variables) and also images and components: click a cell, then use the bar above the grid for bold, italic, styles and **Format…**, **Image** for an image from the assets and **Insert component** for a component of the project; in the text they are written as `![](icons/sword.svg?width=8)` and `![](card:Characters/1?width=20)`.

Under the grid, **Look** sets the table width (as % of the text, 0 for as wide as the content), the **Position** on the line of a table narrower than the text (left, center or right; `align=center`), the width of each column (the % field above it), which lines to draw (all, between rows only, outline only, none) with their color and thickness, and the backgrounds of the heading, of the rows and of every other row. The look is written in a comment under the table, `<!-- table width=90% columns=25,55,20 lines=rows header=#dde6f5 -->`, which other Markdown programs do not show. The HTML, PDF and Word exports keep it; the Markdown export keeps text and images only.

![The table window, with the look at the bottom](img/doc-tabella.png)

**Box** puts a colored background behind a part of the document: to make a piece of text stand out, or to set white images without a border apart from the page. With some lines selected it puts them in the box; with no selection it inserts a new box with sample text. You choose the background, a border (color and thickness), the inner space and rounded corners; with the cursor inside a box the same button changes it or removes it (**Remove box** keeps what is inside). In the text a box is two lines, `<!-- box fill=#fff3c4 border=#e0b000 -->` at the start and `<!-- /box -->` at the end: everything between them (headings, lists, tables, components) gets the background. The HTML, PDF and Word exports keep it, the Markdown export does not.

A box narrower than the line sits on the left by default: **Position** puts it in the center or on the right (`<!-- box width=60% align=center -->`). The position applies only without text beside; the text inside the box is aligned on its own, with `{center}` at the start of a paragraph.

**Text beside** makes the text that follows flow beside an image, a component, an anatomy, a table setup or a box, instead of leaving them the whole line: choose **On the left** or **On the right** under **Text beside**, in their window. Everything that comes after, headings included, flows beside it while there is room; the **Start below** button of the toolbar writes a `<!-- clear -->` line that makes the text start again below the block. The end of a box and the end of the document start below too.

In the text it is `wrap=left` or `wrap=right` after the `?` of an image or a component (`![Map](icons/map.png?width=40&wrap=right)`), the line `wrap: left` in the anatomy and the table setup, and `wrap=left` in the line that opens the box. An anatomy, a setup or a box without a width takes half the line; the box has its own **Width** as a percentage of the line (`<!-- box width=40% wrap=right -->`), which also works without text beside it. The PDF and HTML exports keep the layout, the Word and Markdown exports put the block on its own line.

### 12.4 Anatomy of a component

**Anatomy** draws a component with labels that explain its parts, joined by a line to the layers of the template. The window has two columns: on the left you choose the component as in **Insert component**, on the right you see the anatomy as it will look in the document, and below it you tick the layers to explain and write a label for each. You can also click the element to explain right on the drawing: the element under the mouse is outlined and the click adds its label, as ticking does. Among overlapping elements the smallest wins; inside a grid, the one in the space you clicked.

Above the labels a small bar applies bold, italic, underline, strikethrough or a project style to the selected text of the label you are writing in. Each label goes on the side of the component nearest to its layer; the **←**, **Auto** and **→** buttons next to the label field put it on the left, on the nearest side or on the right. component and labels shrink to fit the page. With the cursor inside an anatomy, the same button opens it for editing. In the text the anatomy is a block like this, which you can also write by hand:

![The anatomy window, with a card](img/anatomia.png)

````
```anatomy
card: Characters/name=Wizard?width=50
- name: Name of the character
- strength: Strength, added to the die roll {sword}
- text (left): **Ability**: once per turn
```
````

`card:` is the component, written as in component references (also with `side=back` and `width`). Each `- layer: label` line explains a layer; `(left)` or `(right)` after the name chooses the side. With **Front and back** in the window (the `sides: both` line in the text) the two faces stand side by side, with the front labels on the left and the back labels on the right; back layers are written with `(back)`, for example `- logo (back): The game logo`. Labels can use markup. A layer the template does not have is reported under the text and by `stella check`.

**Width (% of line)** and **Captions (%)**, below the component choice (the `width: 60%` and `font: 90%` lines in the text), make the anatomy take at most that share of the line width and change the size of the labels relative to the base size. When the anatomy gets narrower the labels shrink first, then the component, unless it has a width written with `width=`. **Label width (mm)** (the `labels: 60` line) widens or narrows all the labels together; empty means 42 mm. On a narrow page the labels still shrink to fit.

Elements inside a grid can be explained too: in the list of layers they appear under the grid, with the group repeated in the cells. Next to the label, **Cell** chooses the cell the arrow points at (from 1, counting row by row), and **+ Another cell** adds a label for another cell of the same element. In the text it is `(cell 7)` after the name, as in `- token (cell 7): the treasure`; without it, the first cell. **Caption**, below the sizes, gives the anatomy a title below or above the drawing (`caption:` and `caption-position: top` lines).

**Moving the point.** By default the line ends inside the layer, near the edge on the label's side and halfway up. If that point is not clear, drag it on the drawing in the window: the cursor becomes a hand over the points. A double-click puts it back. In the text the position is `at` with two percentages of the layer's area, first across and then down (`0% 0%` top left, `100% 100%` bottom right), for example `- text (left, at 30% 80%): …`. The point follows the layer if you move or resize it in the template; it can go outside the layer by up to half its size.

![The ability's point moved further right by dragging it](img/anatomia-punto.png)

**Moving the label.** By default each label sits level with its point, and labels that would touch move apart a little. To raise or lower one, drag it up or down on the drawing: it follows the mouse and stays at the height you chose, without moving the others (if it covers one, move it again). In the text it is `label` with a percentage of the component's height (`0%` top, `100%` bottom), for example `- strength (label 30%): …`; removing it from the code makes the label automatic again.

**Editing on the drawing.** Double-clicking a label on the drawing opens a field with its text over it: Enter confirms, Esc cancels. **⤢ Enlarge**, at the top right of the preview, shows the anatomy large in a separate window, where you drag the points and change the labels in the same way; **Close** goes back to the anatomy window with the changes.

![The enlarged anatomy, with a label being edited](img/anatomia-grande.png)

**Editing the code.** Under the two columns is the block as it will be written in the document, and you can edit it there too: the change applies when you leave the field or press ⌘↵ / Ctrl+Enter, and Esc cancels it. If the code is not understood, the window says so and keeps the anatomy as it was.

![The strength label raised and the code edited in the window](img/anatomia-codice.png)

### 12.5 Table setup

**Table setup** draws how to set up the table, with the real components of the project. In the window the buttons **Zone**, **Shape**, **Component**, **Deck**, **Row**, **Hand**, **Text**, **Arrow** and **Image** add an element; components and decks are chosen as in **Insert component**, images from assets. A **Shape** is a rectangle, an ellipse, a polygon or a star, for example to mark a space or a spot on the table; a **Row** puts several cards side by side (or one under the other), a **Hand** fans them out, and the cards can come from different sets.

The drawing takes almost the whole window; **Full screen** gives it the whole app window. Zoom with − and +, with ⌘/Ctrl + mouse wheel, by pinching the trackpad or with ⌘+ and ⌘− / Ctrl++ and Ctrl+−; **Fit** (⌘0 / Ctrl+0) shows the whole drawing again. When zoomed in, move the drawing with the scroll bars, the wheel, or by dragging while holding the space bar.

Click an element to select it and drag it to move it, or use the arrow keys (1 mm, 5 with Shift); Shift or ⌘/Ctrl + click adds an element to the selection or removes it, a box dragged on an empty spot selects the elements it touches and ⌘A / Ctrl+A selects them all. ⌘C, ⌘X and ⌘V / Ctrl+C, Ctrl+X and Ctrl+V copy, cut and paste the selected elements, also into another table setup (pasted elements appear 5 mm lower and to the right), and ⌘D / Ctrl+D duplicates them. While you drag, the element snaps to the sides and centers of the other elements and of the table, and a pink line shows what it snaps to; hold ⌥ / Alt to drag without snapping.

With several elements selected, dragging one moves them all, and the panel on the right aligns them (sides, centers) and distributes them with equal gaps horizontally or vertically; the handle at the bottom right resizes zones, shapes, texts and images (with Shift it keeps the proportions), the handles at the two ends move the ends of an arrow, and the round one in its middle curves it: it moves in any direction, away from the straight line to curve the arrow and along it to move the middle of the curve (**Curve (mm)** and **Curve shift (mm)** on the right; in the text `bend=8 shift=3`, negative to go the other way). **Arrowheads** puts the tips at the end, at the start, at both ends or nowhere (`heads=both`), and **Size (%)** makes line and tips thicker or thinner (`size=150%`); **Thickness (mm)** sets only the line (`thickness=1`). An arrow is chosen with a click near its line, a text anywhere in its lines. Components, decks, rows, hands, images, zones, shapes and texts have a round handle above them that rotates them around their center (a row or a hand turns as a whole) (with Shift in 15° steps); in the panel on the right **Rotation** takes the exact degrees and **+90°** turns by a quarter.

**Attached arrows.** If you drop an end of an arrow on an element, the arrow attaches to it at the point where you drop it and follows the element when it moves; drag the end again to change the point. Hold Alt while dropping the end to leave the arrow free, even over an element. Attached from the menu, the arrow starts from the edge of the element, toward the other end. In the panel on the right **Starts from** and **Points to** choose the element or remove it. An attached element gets a **Name**, which you can change: the arrows that use it are updated. You can attach as many arrows as you need to the same element, and an arrow attached to a text starts from the edge of its written lines.

**Elements on spaces.** An element (component, deck, image, shape, zone, text, row or hand) can sit on a space of a board in the drawing: drag it over the space, which lights up, and drop it (holding ⌥ / Alt it doesn't attach). Or, on the right, in **On a space of** choose the board, then **Row of the space** and **Column of the space**, counting from 1. The element's center goes to the center of the space and follows the board when it moves or rotates; moved by hand, it leaves the space. A row or a hand puts its first card on the space and the others on the spaces that follow, one per space at the grid's step (in a column going down, the row below). The board's template needs a grid layer; if it has several (for example a track and a market), dragging attaches the element to the nearest space of any grid.

On the right you change position and sizes in millimetres, the label (or the text, with the same formatting bar as the anatomy; texts are centered in their box, and below you can align them left or right), the number of cards in a deck and the rotation in steps of 90°. Zones and shapes have **Fill**, **Border**, **Thickness (mm)**, **Line** (solid, dashed or dotted), **Corners (mm)** and **Opacity (%)**; texts and arrows a **Color**, texts also an **Outline** around the letters, with its **Outline thickness (mm)**, which makes them readable over cards and boards; colors also accept color variables. New arrows are 1 mm thick. Components, decks, rows and hands have **Zoom (%)**, to enlarge an element and make it stand out, and **Label**, which puts the caption below, above, left or right; in rows and hands **Cards** lists the cards, with × to remove one and **Add card…**, which can pick several cards of the same set (Shift + click for a range, ⌘/Ctrl + click to add or remove one, **All** for all those listed), and **Gap (mm)**, **Direction** and **Spread (°)** lay them out. **Locked** stops a click on the drawing from selecting the element, so it doesn't move by mistake: select it from the layers panel or with ⌥ / Alt + click.

**Layers.** The **Layers** panel lists the elements from top to bottom: a click selects an element (Shift or ⌘/Ctrl + click adds it to the selection), dragging it changes the order, 🔒 locks it and 👁 hides it while you work (it stays in the document). **Order** brings the element to the front, forward, backward or to the back. By default zones and shapes are below the components, and texts and arrows above; if you change the order in another way, for example to put a shape over a card, the drawing writes `order: free` and from then on the order of the lines counts, the last ones on top. **Duplicate** and **Delete** do what they say. **Image** and **Change image…** also offer the image variables, which in the drawing keep their tint, rotation, flip, opacity, outline and background.

With nothing selected, **Fixed table size** gives the drawing a size in millimetres; without it, the drawing fits its elements and their texts (captions, texts, arrow labels), with a margin around that **Margin (mm)** changes (3 mm by default; in the text `margin 10`). In the document the drawing shrinks to fit the page, and the labels stay readable; **Width (% of line)** narrows it further, down to that share of the line width, and **Captions (%)** changes the size of the captions. With the cursor inside a table setup, the same button opens it for editing. In the text it is a block like this, which you can also write by hand, also in the field under the drawing in the window (it applies when you leave the field or press ⌘↵ / Ctrl+Enter, Esc cancels):

![The table setup window](img/schema-tavolo.png)

````
```setup
size 300x230
zone 0,0 300x112 "Player 1"
deck Characters/1?side=back 10,10 count=6 "Characters"
card Characters/name=Wizard 165,10 rotate=90 "The wizard"
text 165,85 width=80 "In the middle: **{hand}** face-up cards"
arrow 260,40 -> 290,40 "draw"
image icons/coin.png 270,75 width=12
```
````

Each line is an element, with sizes in millimetres from the top left corner: `zone x,y WxH "label"`, `shape rect|ellipse|polygon|star x,y WxH`, `card <component> x,y`, `deck <component> x,y count=N`, `row <cards> x,y`, `hand <cards> x,y`, `text x,y width=W "text"` (centered; `align=left` or `align=right` aligns it to one side), `arrow x,y -> x2,y2 "label"`, `image <file> x,y width=W`. All elements except arrows take `rotate=` with the degrees, clockwise (for example `rotate=90` or `rotate=30`), and components, decks, rows and hands a label in quotes; the component is written as in component references, with `%20` for spaces.

The cards of a row or a hand are separated by commas: `Market/1-3,7,Heroes/name=Wizard` takes cards 1 to 3 and 7 of the Market set and the Wizard of the Heroes set. The other options:

- zones and shapes: `fill=` and `stroke=` (a color, a variable such as `{gold}` or `none`), `thickness=`, `line=solid|dash|dot`, `radius=`, `opacity=60%`; polygons and stars `sides=` and stars `inner=40%`, the size of the points;
- texts and arrows: `color=`; arrows also `line=dash`; texts `stroke=` (the outline of the letters) and `thickness=` (its thickness, 0.4 mm by default);
- components, decks, rows and hands: `scale=150%` (the zoom) and `label=top|bottom|left|right`;
- rows: `gap=` in mm and `direction=down`; hands: `spread=` in degrees;
- all: `name=` (letters, digits, `-` and `_`) and `lock`;
- attached arrows: `arrow @deck -> @board`, or one end attached and the other with coordinates; `@deck:30%,70%` attaches at that point of the element (from the left and from the top);
- elements on spaces: `on=@board cell=2,3` instead of the coordinates, for example `card Tokens/1 on=@board cell=2,3` or `image icons/cube.png on=@board cell=1,1 width=8`. With several grids on the board the grid's name goes first: `cell=track:1,4` (without a name, the first). A `row` or a `hand` on a space puts one card per space, from the given space onwards.

For example:

````
```setup
card Boards/1 0,0 name=board "Board"
card Tokens/1 on=@board cell=2,3
shape star 120,10 20x20 sides=5 inner=45% fill=#f5c542 stroke=none
row Market/1-4 10,140 gap=4 scale=80% label=top "Market"
hand Heroes/1,Heroes/2,Heroes/3 200,150 spread=40 "Starting hand"
arrow @board -> 120,20 color=#e5484d line=dash "reward"
```
````

`size WxH` fixes the size of the table, `width 60%` makes the drawing take at most 60% of the line and `font 90%` gives the captions 90% of the base size. `labelwidth=60` on a component, deck, row, hand or arrow gives its caption a width of 60 mm (**Caption width** in the element's panel; 0 goes back to the automatic one). Instead of an image file you can write an image variable, such as `image {coin} 270,75 width=12`. Texts and labels can use markup. Lines that are not understood and components that are not found are reported under the text and by `stella check`.

### 12.6 Properties and page

**Properties**, above the bar, holds notes about the document, like Obsidian properties: title, author, version, tags or anything else. Each property has a name (letters, digits, `-` and `_`) and a value; a list, marked with ≡, has its items separated by commas. **+ Add property** adds one, × removes it. Properties are written at the top of the file between two `---` lines, in YAML, together with the page settings, and a document written with Obsidian or another Markdown editor keeps them. They are not printed: with **Show in the document** they appear as a table at the top of the page, in the exports too.

**Index**, next to **Settings**, opens on the left of the text the list of the document's headings (`#` to `######`, indented by level). Clicking a heading takes the cursor in the text and the preview there; the heading of the chapter you are writing in is highlighted. It helps moving around a long rulebook; it is not a table of contents to print.

**Settings** opens the document settings on the right: page size (A4, A5, Letter), margins, text and heading fonts, text size, line spacing, space after paragraphs, alignment (left or justified), and text and heading colors. The preview shows the page at its real width, scaled down if it does not fit. The settings are written at the top of the file, between two `---` lines, such as `size: 12` or `lineHeight: 1.6`: you can change them there too, and **Reset to default** removes them.

Headings can also take the project's styles. Create a style named `heading1` for `#` headings, `heading2` for `##`, `heading3` for `###` and so on up to `heading6`: for example `heading3` with `color=#8a2a1a size=130% italic`. The style sets only what it says (font, size, color, weight, italic, capitals, alignment…); everything else comes from the document settings. A percentage size is of the body text. A `{center}` written on the heading wins over the style. The built-in `heading1` and `heading2`, meant for cards, do not change document headings until you redefine them; once redefined they apply to both cards and documents. Heading styles show in the preview and in PDF, HTML and Word exports; the Markdown export writes the headings only.

### 12.7 Exporting a document

**Export document…** saves the document in the project's `export/docs/` in four forms: **PDF**, to print or send, with the page size and margins of the document; **HTML**, one web page in a single file, with components, images and fonts inside; **Word**, a `.docx` file to edit in Word or LibreOffice, with headings, lists, tables and quotes as Word styles, the page size, margins and fonts of the document, and components, diagrams and images as PNG; **Markdown**, plain text for other programs, with the components as 300 dpi PNG files and the images in a folder beside it (`<name> images`).

The **Booklet PDF** button, next to **Standard PDF**, makes a PDF to print on both sides and fold into a booklet. It first asks for the **sheet** you print on (A5, A4, A3, Letter, Legal, Tabloid; Stella remembers the last one), then **Export booklet** lays out the pages:

- **two pages per side** when the sheet holds one pair of pages side by side (A5 on A4, A4 on A3): print **flipping on the short edge**, fold each sheet in half and nest the sheets, the first one outside;
- **four pages per side** when the sheet holds two pairs one above the other (A6 on A4, A5 on A3): the top two are upside down. Print **flipping on the long edge**; fold each sheet bringing the top half backwards, then in half with the first page outside, and cut the top fold. With many sheets it is easier to cut each sheet in half first, turn the top half the right way up, put it inside the bottom half and fold once: the result is the same;
- smaller pages (A7 on A4) sit in the middle of the sheet with **crop marks** to trim along; never more than four pages per side, because three folds come out inaccurate;
- if the pages do not fit even two by two, the export stops and names the smallest sheet that works.

When printing always choose **actual size (100%)**. On a Mac, if the pages have fades, open the PDF with a browser or Adobe Acrobat and print from there: Preview does not draw them, not even in the standard PDF, and Stella reminds you after the export. The blank pages needed to fill the sheets go **in the middle of the booklet**, not at the end: the last page stays the back cover, the folded sheets that are all blank slide out and the blank leaf left is cut off near the fold, leaving a strip for the staples. For example 10 A6 pages give, after cutting, a booklet of 5 leaves and 10 pages. With an odd number of pages the inside of the back cover stays blank. After exporting, the window lists the steps to print, fold and trim that booklet. The file is `<name>-booklet.pdf`, for simple and advanced documents.

Markdown keeps bold, italic and strikethrough; other styles are lost. Components and images that are not found are left out, and the window reminds you when the document has problems. When the export is done, **Open file** opens the file with its default program and **Open folder** the folder that holds it.

In the web version the PDF goes through the browser's print window: choose **Save as PDF**, keep the scale on **Default** (100%) and turn off **Headers and footers**; sizes stay in millimeters, as in the desktop app, but you save the file wherever you like. Also in the web version **Open file** shows HTML and Markdown in a new browser tab; for Word it is not shown, since the file is already in the project folder.

Below the code, or above the page when the code is hidden, the problems are listed: components that are not found, images not in assets, unknown names in braces; a click goes to that point of the text. `stella check` reports them with those of the components, `stella docs` shows the documents to an AI agent and `stella export-doc` exports them without opening the app (see [cli.md](../cli.md)).

### 12.8 Find and replace

⌘F / Ctrl+F, in a document, opens the code if it is hidden and the find bar above the text. Enter goes to the next match, ⇧Enter / Shift+Enter to the previous one, and next to it you can read which one you are looking at (for example "3 of 12"). **Match case** tells upper and lower case apart; **Whole word** finds whole words only, so "use" does not find "user". ⌥⌘F / Ctrl+H, or the arrow on the left of the bar, also shows the replace field: **Replace** changes the selected match and moves to the next, **Replace all** changes them all. ⌘Z / Ctrl+Z undoes the replacement in one step; Esc closes the bar.

**Find and replace…**, in the project menu (⇧⌘F / Ctrl+Shift+F), searches the whole project: documents, notes, sheet cells, template texts, values and formulas, layer colors (color, fill and gradients, outline, tint, background, shadow), and text and value variables. Results are grouped by kind, with the place where they are (for example "Buildings, component 3, name" or "building › title (text)") and the text around them; a click on the place opens it.

Each result has a checkbox: **Replace in N places** changes only the checked ones, and **All** and **None** check or uncheck them all. Before replacing Stella makes a backup named "Before replacing …", which you find in **Project › Backup**. Documents and notes are saved at once; changes to data, templates and variables are saved with ⌘S / Ctrl+S and ⌘Z / Ctrl+Z undoes them. The names of sets, templates, layers, columns and variables do not change: use **Rename** for those, which also updates the references.

When you use **Save as project color…** in the color picker, Stella looks for the same code (for example `#aa6c39`, in upper or lower case) elsewhere in the project. If it finds it, it opens this window ready to replace it with the color's name, so every copy written by hand becomes the variable: untick the places where you want to keep the code.

### 12.9 Advanced documents

An advanced document is a set of pages: each row of the sheet is a page, drawn with a template of kind **Page** and with everything the editor can do (texts with styles and variables, shapes, images, grids, formulas). Use it when the layout matters more than the text: a sell sheet, a player aid, a short illustrated rulebook. For a long rulebook that changes often, the simple document is still more convenient, because there the text moves to the next page by itself; in an advanced document each page has its own frames, and text that does not fit has to be moved to the next page by hand.

**New advanced document** asks for the name and the page format: A4, A5, Letter, A4 landscape or a size of your choice. The document starts with:

- a page template ("<name> page") with a title, the text and an image at the bottom, which stays hidden until you give it a value;
- its cover variant ("<name> cover"), with a large title in the middle, the subtitle below and the image above;
- three more ready variants: "<name> text and picture", with the text on the left and a tall picture on the right; "<name> picture", with a large picture under the title and a short text below; "<name> back", with title and text in the middle, for the last page;
- the sheet with two pages: the cover and an inner page. The `template` column picks the variant of each page, the `title`, `text` and `image` columns fill the layers.

The document opens like a component, with the **Pages** and **Template** tabs, but in the Documents area: the Documents home shows it next to the simple documents, and it does not appear among the components. A new page is a new row; a different layout (a page with two columns, one with a large illustration) is a new variant of the page template ([4.7](#47-derived-templates)).

Pages hold the real components, not exported images: with the **Component** tool of the editor, or with **Component…** in the image picker ([4.4](#44-layer-properties)), a layer shows a card, a token or a board of the project, with the data of its row, and it updates when the component changes. A column of the sheet can also hold `card:Set/3`, so that each page shows its own component.

The text of the page uses the **advanced text features**: the properties of a text layer have the **Advanced text features** switch, already on in the `text` layer of the page template. With the switch on, the box takes everything you write in a simple document, one below the other: paragraphs, headings, lists, notes, boxes, tables, images, components, card anatomies and table setups ([12.2](#122-components-and-images)-[12.5](#125-table-setup)). So, in the middle of the text of a column, you can put a box or an anatomy and then go on writing, without making a template for it. Font, size, color, alignment, line height, paragraph spacing and inner margins are the layer's own.

The ✎ button of the field, in the **Pages** tab or in the template properties, opens the document editor over the whole window: the page is as wide as the box of the layer, with **+ Add**, the text bar, **Show code** and **Index**, as in a simple document. A red line marks where the box ends: what goes past it does not show on the page, and the page in the grid has the orange dot of text that does not fit. **Done** goes back to the page.

**Text that continues.** With the **Continue on the next pages** switch, under **Advanced text features** and already on in the `text` layer of the page template, what does not fit in the box goes on in the same layer of the pages that follow, as long as their cell is empty. The whole text is written on the first page; the pages after have an empty `text` cell and can have their own title and image. A page with its own text in the cell starts a new text. In the form, a page that continues says so ("This page continues the text of page 3") with **Go to page 3**; if the text does not fit in the pages there are, the note "The text does not fit" has **Add the pages**, which puts the missing pages after the last one, with the same variant. In the text editor a line marks where each page starts. The pages of the text can use different variants: with boxes of the same size the text is cut anywhere, even in the middle of a paragraph; when the size changes (for example a "text and picture" page with a narrower box) whole paragraphs move to the next page, and a heading never stays alone at the bottom. A page whose variant has no `text` layer that continues, such as a full-page picture, is skipped and the text goes on in the page after.

**Text around a layer.** A layer above a text with the advanced text features can leave room for it: in its properties, **Text goes around** chooses **Its box** or **Its shape**, and **Space around the text** the margin (2 mm by default). The text goes on the side of the layer with more space, not on both. "Its shape" follows the non-transparent part of an image (a PNG with a transparent background), an ellipse, a polygon or a star; other layers use their box. A rotated layer is followed as you see it: a square turned by 45° leaves room for a diamond. It works only for the text layers below it with the advanced text features, also on the pages of a text that continues; normal texts go under it as before. An empty image takes no room.

A normal text layer stays as it is: the switch is only for the places where you want blocks. Titles, captions and page numbers stay normal text layers.

Pages stay out of the component export, Tabletop Simulator and the game table. **Export document…**, next to the name, exports them on their own in `export/docs/`:

- **PDF**: one page per row, at the size of the page template and with no added margins;
- **PNG images**: one per page, at 300 dpi, in the `export/docs/<name>/` folder;
- **HTML**: a web page with the pages one below the other, with images and fonts inside the file.

**Index and references.** In the text of a page, **+ Add › Index of the pages** puts the index: it lists the title of every page that follows (the `title` field) and, indented, the headings written in its text, each with its page number and a dotted leader. The index shows in the text editor too and updates by itself when you add, remove or move pages and headings. To change it, pick it and press **Edit…**: **Page titles** adds or removes them, **Headings in the text** says how deep to go, from **Up to #** to **Up to ######** (`###` by default) or **None**, and clearing **From the page after the index** or **Up to the last page** lets you pick the first and last pages listed. The indent follows the levels that appear: with only `##` and `####` there are two steps. In the code it is a block with the same settings:

````
```index
from: 3
to: 12
pages: no
headings: 2
```
````

For a reference, while writing press **Page reference ▾** in the bar and pick the title from the list: the text shows the number of its page, which changes if the page moves. It works for page titles and for headings of any level in the text. In the code it is `{page:Title}`, for example `see page {page:The turn}`; case and extra spaces do not matter, and a title that does not exist becomes `?` and is listed among the problems.

**Space.** An empty line between two paragraphs does not stay in the text: to separate two blocks use **+ Add › Space**. In the editor the space shows with a dashed outline, on the page and in the export it is empty. Pick it and press **Edit…** for its height, in **Lines** of the text (1 by default) or in **Millimetres**. It works in every document, simple and advanced. In the code:

````
```space
8mm
```
````

**Code while writing.** If you know the code, turn it on in ⚙ › **Code while writing** › **On** (it is off by default) and use it while writing on the page, without opening the code: `# ` to `###### ` at the start of a paragraph make it a heading of that level, `- ` a bulleted list, `1. ` a numbered list and `> ` a note; `**text**` becomes bold, `*text*` italic, `~~text~~` struck through, `++text++` underlined and `_text_` a part that never wraps. The formatting applies when, after the closing sign, you type a space or a punctuation mark, or start a new line. Typing `{` opens the list of variables and images, as in the code: ↑↓ choose, Enter or Tab insert the token, Esc closes the list. `{name}` typed in full also becomes a token as soon as you close the brace, if the name exists; an unknown name stays text. `[text]{.style}` becomes a part with that style, as with **Style ▾** (after `]{` the list offers the styles), and it works with the other attributes too, like `[text]{color=red}`; in the text of an advanced document `{page:Title}` becomes the page reference. It works in every document, simple and advanced, and in the [writing panel](#66-the-writing-panel). Off, you only write text and use the buttons.

For page numbers, a text layer in the page template with `{card.number}`, the row number, or `{card.number}/{set.rows}` is enough: if the cover should not show it, hide it in the cover variant.

## 13. The game table

The game table is where you play your prototype without leaving Stella: alone to try a rule, with friends sitting at the same computer or with players connected from their own browser. The components are those of the project, drawn as in the export, and every change to the sheet or a template shows up the next time the table opens. The table keeps the log of every move, the notes and the scores, and at the end of the test it writes the same summary as a recording on Tabletop Simulator.

A table is a file `tables/<name>.table` in the project, with one line per element: what goes on the table, where, the decks, the hands, the turns, the automatic rules and the score sheet. You don't need to write it by hand: **Prepare the table** builds it with menus, and an AI agent can write it from the rulebook ([chapter 16](#16-working-with-an-ai-agent)). The format is described in [docs/format.md](../format.md); to learn how to write it by hand, line by line, read the manual [Programming the game table](table-commands.md).

### 13.1 Opening a table

The home of the **Playtest** area lists the tables of the project as cards: **New game table** creates one, **Open** opens it, the ⋯ menu renames, duplicates or deletes it (to `deleted`). At the top there is also **Play on a Stella game table**.

At the top of the table, the menu next to the title chooses what to play: a table of the project, the setup of a document ([chapter 12.5](#125-table-setup)) or the **free table**, empty, where you put the components yourself from **Prepare the table** ([13.3](#133-preparing-the-table)). On a free table or on a setup, **Save as new table** in the **Game** menu writes what lies on the table as a new table to complete. The name field renames the table.

**Guided setup.** A new table is empty, and in the middle it offers **Guided setup**, next to **Prepare the table**. The guided setup asks how many can play, then shows the thumbnails of every set of the project, grouped by kind: a click leaves a set out of the game. Then it asks a few questions about each component in the game: whether it goes in the common area or in each player's area; for a deck in the player's area, whether everyone gets a whole copy, only the cards with their number in a data field, or a share of the deck dealt into the hands; how many cards each player gets in hand; whether some cards are laid out on the table in a grid (rows, columns, face up or down, on the table or on a board); whether the cards left over form a draw deck, go back in the box or are split into piles; whether there is a discard pile and what happens when the deck runs out (nothing, the discards are shuffled into a new deck, the game ends). Tokens and tiles go into a supply (with the copies of the sheet, endless or a number), a bag or a face-down deck; a player mat can be different for each player. A step adds generic pieces, such as a pawn in each player's color. Then come the rules. **Turns**: whether the game has turns, who starts (player 1, at random or chosen), whether the first player marker moves on, the order, whether players can pass and after how many rounds the game ends (0 = no limit: games between bots then never end). **Phases and steps**: a round is one turn for each player or several phases in a row, each played in turn, all together or by itself, and a turn can have steps, such as Draw and Play; a phase can go around the players more than once (**Laps**) and have its own order, such as **Reverse (last to first)**. The generic pieces step also adds **counters**, such as each player's points or money. **What happens by itself**: for each step (or phase) you choose whether at the start the player draws cards from a deck, whether every player gets cards at the start of the phase, whether the dice are rolled, whether the cards of the grid are turned face up, whether the turn ends (or moves on to the next step) when you put a piece in the common area or in your own, whether at the end the grid on the table is refilled, whether the game ends when a counter reaches a value and whether you cannot go on until you have put a card in your area; each choice becomes an automation. **Scores**: each row counts the cards in the player's area, adds up a column of numbers of those cards (also of one set only) or is written by hand. **Create the table** writes the table with everything laid out and opens it in **Prepare the table**, where you move things around and change turns, automations and scores. The guided setup builds a simple table: for advanced rules, edit the table by hand or work with an AI agent ([chapter 16](#16-working-with-an-ai-agent)).

![The game table with the turn bar, the hand and the view buttons](img/tavolo.png)

### 13.2 Moving the pieces

You play as on a real table, with the mouse:

- **drag** a piece to move it; drag on the empty table to choose several pieces, ⌘ / Ctrl+click adds or removes one;
- **drag a deck**, a supply or a bag to take the top piece; a long press, or Alt+drag, takes the whole pile;
- a card dropped on a deck just lies on it; holding **G** while dropping puts it on the pile, holding **B** at the bottom;
- **F** flips, **Q** and **E** rotate (by 90° or by the degrees chosen in **Prepare the table › Players and variants**, such as 60° for hexagonal tiles; during the game each player changes their own step with **Rotation step** in the piece menu, and the table's value stays the starting one), **R** shuffles a deck or rolls a die, **+** and **−** change a counter (or click the small − and + buttons in its top corners), **L** locks a piece in place, **Del** removes it; the keys act on the piece under the pointer or on the chosen ones;
- the digits **1-9** draw that many cards from a deck into the hand, or arrange the chosen pieces in that many rows;
- **I** (or **Search…** in the menu of a deck, a bag or a supply) opens a scrolling grid with every piece inside it: choose the ones you want (for a supply, how many), whether they come out face up or face down, then **Put in my hand** or **Place on the table** and click where they go. On a grid that accepts them they fill its free cells, from the clicked one onwards; on a free spot they are laid out in a nearly square block (as many rows as columns); on a hand, another player's too, they go into it. The log says what was taken, without naming face-down pieces; it is one move for ⌘Z / Ctrl+Z. Guests of an online game cannot search, because the hidden pieces never reach their browser;
- **Shift** shows the other face of a piece (for a hidden card, everyone sees a mark of who is peeking), **Z** held is a magnifier;
- chosen pawns, cubes, tokens, counters and dice have a square handle at the bottom right: drag it to resize them, in proportion (a text marker instead grows freely in width and height); cards and the components of the project keep their size;
- a **double-click** on a text marker or on a writable cell of a card opens writing right there, with the text at the size it will have; if at that zoom it would be too small to read, you write in a larger box, below the cell (which stays visible) or over the marker. In cells **Enter** confirms and Shift+Enter starts a new line; in text markers **Enter** starts a new line and ⌘/Ctrl+Enter confirms. Esc or a click outside always confirm; ⌘Z / Ctrl+Z goes back to the previous text. A text marker holds up to 1000 characters, a cell 200. Over markers and cells the pointer turns into the text one. Writable cells work on the face that shows, front or back, and what you write there is seen by every player on the network. Besides grid cells you can write in a **shape** or a **text** of the card: in the template editor, **Layer** tab, **Game table** section, **Stella table** part, turn on **Writable on the table** (for grids the option is in the same place). A shape works like a single cell. In a text you start from the card's text and what you write replaces it, with the same font, colour and fitting; if you clear it all, the original text comes back. It is handy for fields such as a name or points that change during the game;
- **⌘Z / Ctrl+Z** (↶ in the bar) undoes the last move, ⇧⌘Z / Ctrl+Y (↷) redoes it.

A right click on a piece, or the **⋯** button that appears next to the chosen piece, opens its menu with all the commands, so you don't need to remember the keys. The **Keys** tab of the side panel lists them all, in groups.

The view moves with Space+drag (or the right button), the wheel zooms, W A S D or the arrows scroll. The box at the bottom right has the camera, which lists the areas to **Frame** (also Shift+1-9, Shift+0 for the whole table), the zoom, **Split** (two views of the table side by side or one above the other, for example the common area and your own; zoom, **Fit** and the keys act on the view you clicked last, the wheel on the one under the pointer) and **View as**, which shows the table as a player sees it. **Panel**, in the top bar, opens and closes the right panel with the preview, the moves and the notes (the ✕ next to its tabs closes it too): it starts open with a wide window and closed with a narrower one.

The **hand** is the strip below the table, in your color: drag cards from the table into it and back, reorder them, flip them. − and + change the size of the cards. The rest is in **Preferences**, at the top: the cards in one row or in several, how much they overlap, and the hand **Below**, **On the left** or **On the right** of the table, handy on wide screens (at the side the cards wrap and you drag the edge facing the table to widen it). In **Preferences** each player also chooses their own name and color, even once the game has started and online, and where and how the table messages appear: one of nine positions (top center by default), the transparency of the background and the size of the text; while it is open a sample message shows. **Minimum label size** (None, Small, Medium, Large) keeps the labels of areas, decks and supplies readable: when you zoom out they do not get smaller than that on your screen. The **split view** (single, one above the other, side by side) is there too, as well as in the panel. They apply to your screen and are kept for next time. A player can have more than one hidden area (hand, objectives…): each has its tab.

### 13.3 Preparing the table

**Prepare the table** (the pencil in the top bar) switches to the mode that changes the table itself instead of playing on it. The elements become boxes you drag; with more sets, first pick in **From:** the set new decks, cards and pieces take their cards from, then the **+ Add ▾** menu next to it adds one in the middle of the view (a grid, a deck, a single component, a zone, a supply, a bag, a piece such as a pawn or a cube, a die, a counter, a snap point, a text marker, a button, a hidden area). **Components**, next to it, opens on the left the sets of the project and the generic pieces (pawns, cubes, counters, bags, text markers, dice): drag one onto an area and it becomes an element of that area, where you dropped it; in a player's area pawns, cubes and counters take that player's color; with Alt+drag a generic piece becomes an endless supply. On a table that is still empty it opens by itself. For pawns, dice and counters **Size (%)** in the right panel makes them bigger or smaller (`scale=150%`). **Panel** and **Preferences**, in the top bar, work here too: **Panel** closes the right panel to leave more room for the table. Hovering over a box shows its kind and name. The panel on the right has three groups: **Table** (the Element, Areas and Players and variants tabs), **Rules** (Overview, Turns, Automations and Scores) and **Bots**. The tabs are:

- **Element**: position, card, name, label and the options of the element; the options needed less often are under **More options**;
- **Areas**: the common areas, one under the other, and the player area, repeated for every seat, with its hidden areas (**Others see** the backs, nothing, the fronts…) and the **Starting cards** dealt from one or more decks; an area can have a grid to snap the pieces to and can grow when pieces are dropped on its edge;
- **Turns**, **Automations** and **Scores**: see the next sections;
- **Players and variants**: how many can play, the variants ([13.5](#135-variants)) and the color of the table top;
- **Overview**: the whole game on one page, from the setup (decks, starting hands) to the round, phase, turn and step, with the automations of each moment, those tied to places and the buttons; you can change an automation from here too.

A **grid** of cells as large as the cards of a set holds a card per cell: you choose which cards each cell accepts, which face is up, and with **Fill** which deck fills it at the start. A grid can sit on a board or player mat with a name: choose which in **On a component**, and **Use the grid drawn on it** takes rows, columns and sizes from the grid in its template; the grid moves with the board, which stays locked. The snap points of the templates made for Tabletop Simulator work on the table too.

**Cards for each player.** A deck placed in the player area is repeated for every seat. Choose it and, in the **Element** tab, **Cards for each player** says what each player gets:

- **A full copy of the set each**: everyone starts with the same complete deck, like the starting decks of deck-building games;
- **A different set for each player**: choose the set of player 1, the set of player 2 and so on, for example the red cards for the first and the green ones for the second;
- **Only the cards with the player's number**: a single set, with a column or a calculated field that holds 1 on the cards of player 1, 2 on those of player 2 and so on;
- **All to player 1**: the first seat takes the whole set and the others stay empty.

The deck follows the seat number, not the chosen color: with the default colors player 1 is red, 2 blue, 3 green and 4 yellow. If the deck has a name, the **Starting cards** of a hidden area deal each player's hand from their own deck.

The schema saves itself while you change it, like documents, notes and bots; next to **Back to the game** you can read where it was saved. If you are changing a single case (a player count or a variant, with **Changes for**) it is saved when you leave that case. ↶ and ↷ (⌘Z / Ctrl+Z, ⇧⌘Z / Ctrl+Y) undo and redo the changes, even after saving. **Code** shows the text of the file, to read it or change it directly, and **Back to the game** starts a game with the new table.

### 13.4 Turns and automations

In the **Turns** tab you describe how the game goes: the order of the players and who starts, the rounds (with a name, such as "Year", and a maximum), the phases (in turn, simultaneous or automatic) and the steps of a turn. The turn bar at the top of the table then shows the round, the phase, the player in their color and the step, with **Start the game**, **Next step**, **End turn**, **Pass** and, in simultaneous phases, **Done** for each player. The administrator can **Correct…** the round, the player or the step at any time.

The order of the players can be clockwise or counterclockwise, **Chosen at each turn** (at the end of every turn whoever played says who plays next, among those who haven't played yet) or **Chosen freely**, even the same player again, as in games where whoever is behind on a track plays, until someone chooses **End of the round**. With **The first player marker passes to the next player every round** every round starts from the next player. The **First player marker** can be a named piece on the table, which Stella moves by itself into the area of whoever becomes first; without it, the first player's area shows "1st" in a corner.

An **automation** is a rule that the table applies by itself: when something happens (the start of a round, the end of a step, a card entering a zone, a deck running out), if some conditions hold, it does some actions (refill the market, deal cards, flip, shuffle, change a counter, show a message). For example "at the end of the step _Take from the market_, refill the market from the deck". A **block** stops the game until a rule is respected, such as "no more than 5 cards in hand at the end of the turn" or "you cannot leave the step _Play_ without placing a card in your grid" (the condition **cards placed this step in**). If a test game needs to go on anyway, the **Game** menu has **Turn off automation blocks** (and then **Turn automation blocks back on**): it lasts for that game only, and the other automations keep working. Conditions count the pieces in a place (also only those of a set, of a face or with a value in a column, in your whole area or on the whole table), the empty cells, the cards placed recently, the cards in hand, a counter, the score. Actions can also rotate, lock and unlock pieces, or bring them above or below the others. When a card enters a place, an automation can read its fields: "pay the cost" takes the cost of the card just placed off a counter. The texts of the messages can contain the player's name, the round, the card's fields and the variables of the project. You compose automations with the menus of the **Automations** tab. A **button** on the table runs an automation when pressed, by anyone or only by some players.

### 13.5 Variants

One table can hold several versions of the same game: by player count (a shorter market grid with two) or by optional rules (a short mode, an expansion module). In the **Players and variants** tab add a variant: a switch (on or off) or a list of options (for example Normal, Short). Variants are chosen when a game starts, in the **Game** menu or in the online game panel, and they stay in the saved game and in the test summary.

Every element, automation or score row can apply **Only if…** a condition: the number of players, a variant on or off, a chosen option. In **Prepare the table**, **View as:** shows the table with a combination of players and variants, and **Changes for:** makes the changes you make apply only to that combination: Stella splits the element by itself into a base version and one for the variant. Quantities can depend on the players too, such as a deck of `{players*3}` cards.

### 13.6 Scores

The **Scores** tab lists the rows of the score sheet. A row is computed with a formula, which counts the pieces in a place or adds up a column of the sheet of the cards there (for example the points of the cards face down in your grid), or is **manual**, written during the game by the player or the administrator. The **Scores** button above the table opens the sheet, with one column per player and the totals; it opens by itself at the end of the game.

**Points per component** gives points to every single card or tile, according to what is around it: for example a card worth 2 points for each card of the same color in its row, or a bonus if the cards next to it are all different. **+ Points per component** opens a four-step assistant: which component, where it must lie and with which face, how the points are counted (the card's value, so many points for each neighbour that…, a bonus for all the same or all different, or a free formula) and a summary in words with the points it would give on the table right now. Each player's points add up in the score-sheet row with that name. On the table the preview of a component shows its points, and **Points on components** in the view box writes them on each one.

**Calculations without scores.** When an automation needs a count (the goods along a route, the cards of a kind in the area) but the game has no points, write a line `calc <name> = <formula>` in the table **Code**, with the same formulas as the scores: `calc goods = @water + @gold`, `calc machines = COUNT(area, set=machines)`. It does not appear in the score sheet and does not show the **Scores** button. Automations read it with `{calc.goods}` in messages and counters (`counter @cost ={calc.cost}`) and with **Calculation** among the conditions (`if calc goods >= 3`), always on the state of that moment. For a route along a track, `COUNT(p[@pos + 1..@goal], goods=water)` counts all the spaces `p1`, `p2`… between the pawn and the destination.

### 13.7 Saving, notes and the end of the test

The **Game** menu has **New game**, **Open game…**, **Save game** (⌘S / Ctrl+S), **Replay**, **End game…** and **Names and colors**:

- **Save game** writes the game in `games/<name>.json`; after the first save the game saves itself after every move. A game reopened after the sheet changed finds every card where it is now;
- **Playing by turns, each at their own time.** If the project is in a shared folder (Drive, Dropbox, a network disk) a saved game is also a game by turns without being connected together: you play your turn and close, the other player opens the project on their computer, **Open game…** (the list says whose turn it is and how many moves were played), plays and closes. If you both keep the game open, the moves played on the other computer arrive on your table a few seconds after the folder has synchronised, with a notice. It is for one player at a time: if two play at the same moment, Stella notices, your game goes on in a file with another name and the other one is left as it was. Hidden hands are not protected as in a game on the network: whoever opens the file sees everything.
- the **Notes** tab of the side panel adds a note, private or shared with the table, to the log at that moment; in an online game a shared note also shows for a few seconds on the others' screens;
- **Replay** goes through the game with a slider, and **Resume from here** goes on from any moment;
- **End game** (the red button next to the turn, or in the top bar if the table has no turns: shown as soon as the game has moves and filled red when the game is over; it is in the menu too) writes the summary and the full log in `playtest/`, as described in [chapter 11.4](#114-tabletop-simulator); opening a recorded game from the home of the **Playtest** area, **Collect the notes** gathers the notes of a test in a project note; Closing the table with moves that are not in a summary asks whether to write it.
- **Manage the project**, in the project menu, also has the **Game tables** and **Playtests** tabs, with the list of the files, to open, rename or delete;
- **Names and colors** gives each player a name and a color, used in the log, the notes and the area labels; it also chooses the colors the online players can pick.

**End-of-game questions.** In the **Questions** tab of **Prepare the table** (**Rules** group) write a few questions for the people testing the game: a scale (1 to 5 by default), a choice between two or more answers, or free text. With questions, **End game…** opens the form first: each player answers from their own seat (online, each on their own screen, and the window shows who is missing), then **Write the summary** ends the test. The **Questions** button above the table opens the form at any time, and answering again replaces the earlier answers. In the summary the answers are a table, with one column per player and the mean of the scales. Answering is optional: **Later** closes the form, and **End game** writes the summary at once anyway: from then on it updates by itself whenever someone answers or makes a move. To answer at leisure, open the game from the home of the **Playtest** area and press **Answer the questions…**: the answers go into the log and the summary is rewritten (if the table had no questions during the game, its current ones are used). On an empty **Questions** tab, **Add basic questions** puts in three to start from; a table without questions reminds whoever presses **End game…**. Without questions **End game** still opens the form with a single free note, **Notes on the game**: what each player writes goes among the notes of the summary, under their name; **Skip** closes the form without writing.

**Questions by link.** In the **Questions** tab, turn on **Receive answers by email too** and write your email (it stays in the table): from then on the question form, guests' included, shows the link to copy and an optional field where each player leaves an email or phone to get the link later. The contacts go into the game summary. The link can also be sent afterwards: open the playtest and press **Send the questions…**: write your email (Stella remembers it), then copy the link and send it any way you like, or **Write the email…** opens your email program with the link already in the text. The link opens a page of the Stella website with the questions of that game. The questions and your address are in the link, after the #, a part that browsers never send to the website: the site reads and keeps nothing. Whoever answers presses **Send**, which opens their email program with the answers addressed to you; if it does not open, the page shows the address, subject and text to copy. At the end of the email there is a code starting with `STELLA-FEEDBACK`: when it arrives, copy the email and choose **Paste answers from an email…** on the page of the **Playtest** area (or **Paste answers…** in the playtest window). The code tells Stella which game the answers belong to; they go into its log and summary, under the name of whoever answered. You can paste several emails at once.

**Data changes.** Every playtest of the table saves in its log the rows of the sets used, as they were during the game. The summary has the **Data changes since the previous game** section: it compares with the latest playtest of the same table and lists the cards changed (column by column, with the old and the new value), added or removed, even if you moved the rows in the sheet. This shows which change came before which game.

**A game at a real table.** **Note a game at a real table…**, on the page of the **Playtest** area, is for the games played with the printed prototype. Write the date, how long it lasted, the players in seating order with their points, who went first and, above all, the **goal of the session** (what you wanted to find out) and what you saw: what worked, what did not, the changes to try. Only one player's name is required. The game becomes a playtest like the others: its summary has the same **Data changes since the previous game** section, and if you choose the Stella game table of the game it joins **Compare games** with the games played there. The games played on Stella's table have a goal too: write it in the **Notes** tab of the side panel of the table, above the notes. It goes at the top of the summary of the playtest written by **End game…**, and stays for the next games at that table until you change it.

**Compare games.** **Compare games…**, on the page of the **Playtest** area when there are at least two games, opens a window with all the games of a table, both played ones and bot-only ones, oldest first. For each one you see date, players, minutes, rounds, points per seat (the winner in bold) and the data changes since the game before. Minutes are playing time: a game saved and resumed later leaves out the pause. Untick a game to leave it out of the figures; the date opens its summary. Below, **In short** gives wins and mean points per seat (a tie counts as half a win each), how often the first player won, the means of the answers to the end-of-game questions and, for each set, the cards never moved by players or bots and those moved in every game.

### 13.8 Playing online

**Play online** in the top bar opens the table to players on other computers, tablets or phones: they need no Stella and no account, just a browser and a link. Only the desktop app can open a table online; your computer runs the game and must stay on, with Stella open, until the end.

The panel prepares the game: how many play, whether you play too (with name and color), the seats kept for a bot, the code to join (optional) and, with a game already on the table, **Continue this game** or **Start a new game**. Then choose where the others are:

- **On my Wi-Fi network**: the link works for those connected to the same network as you;
- **Elsewhere, over the Internet**: Stella opens a public link through the Stella relay, a small service that passes the moves between you and your guests without storing them: the link is ready in a few seconds and guests open the Stella web version that matches yours. If the relay doesn't answer, Stella uses a Cloudflare quick link (the first time it downloads the program it needs). A window explains the risks first: whoever has the link can join, so share it only with those who play, and use a code.

Those who open the link write their name, choose a free seat among the colors still available, or enter as observers. The **People** tab of the side panel lists who is connected, seat by seat, and the observers, and tells when someone joins or leaves; the host changes their role (player of a seat, **Observer**, who only watches, **Full observer**, who also sees the hidden cards, or **Administrator**). Every player sees only what their seat may see: the others' hands and covered areas stay hidden. Holding **Tab** shows everyone an arrow in your color where the pointer is. **Stop** closes the game for everyone.

### 13.9 Tablets and phones

The table adapts to the size of the window. On a narrow window the less used buttons show only their icon and the side panel opens with **Panel**; on a phone held upright the bottom bar switches between the table, the moves, the notes, the scores and the areas, and held sideways the hand is a column on the side.

With a finger, drag moves the pieces, one finger on the empty table moves the view and two fingers zoom. Holding a piece and letting go without moving it opens its menu.

To move without dragging, choose a card of the hand or one or more pieces of the table, then double-click (with a finger, double-tap) an empty spot of the table: they go there. A deck gives only its top card. A double click on the hand brings the chosen table cards into it. While something is chosen, the hand bar reminds you with a hint.

In **Preferences**, **Choose several with a click** makes a click add a card to the chosen ones or take it away, without holding ⌘ or Ctrl. The box is remembered.

### 13.10 Bots

A bot plays a seat by itself, following a profile written for the game: a text file in the project's `tables/bot` folder, with the rules the bot follows in order (which row to take, which card to play, when to pass). Profiles are usually written by an AI agent with Stella's skill, from a description of how the bot should play; the format is in [the project format](../format.md).

To play against a bot, press **Players and bots…** next to **Start the game** (or open **Game › Names and colors**) and, in the row of a seat, choose the profile instead of **A person**; online, choose **Bot** for that seat in the panel, then its profile. When its turn comes the bot moves on its own, one move per second, and the moves appear in the log like those of any player. The bot knows only what its seat sees. **Pause bots** in the turn bar stops it, **One move** advances it one move at a time, and **Undo** takes back its moves too. A profile with `confirm` shows its move first, with arrows on the table, and waits for **Confirm**; with `pick=choose` you pick among the moves it can make: handy to check a profile rule by rule.

You can also write or change a profile yourself in **Prepare the table**, **Bots** tab. Start by deciding what the bot should do in each step of the turn: a new profile (**New profile**) already has one rule for each step, with no moves, and each rule shows in a sentence what it does. Choose the profile; under **Profile** set its name, whether it plays only on this table, which rule plays when several can (**When several rules can play**), **Show the move and wait for Confirm** and the seconds between moves. Under **Rules** each rule is a box with its name, the step of the turn and **Repeat while it can**; inside it **+ Ready move…** offers the most common moves (take the card with the highest or lowest value of a field, take one at random, play from hand the highest or lowest, discard down to a number of cards, flip, press a button, pass), asking only what each needs; **+ Condition** adds an `if` line, **+ Move** a move (what to do, how many, from where with filters and criteria such as highest or lowest of a field, to where, and where to go otherwise), **+ Alternatives** a group of moves of which the bot makes one at random or one after the other. **Code** shows the profile as text, with line numbers and lines not understood in red. Every change is saved at once in the file. To check balance, **Game › Bot-only games…** plays many games between bots in a few seconds, in memory, with the profile you choose for each seat; who starts changes from game to game. At the end it shows the wins of each seat (ties are shared), the average, lowest and highest score, the wins by turn order, the rounds, the games that stopped (with the reason, for example a block the bot cannot get past) and how often each rule was used; **Save the report in Playtests** keeps it with the other playtests. Profiles with `pick=choose` or `confirm` play on their own here. **Manage the project › Bots** lists the project's profiles: double-click opens one on the first table that uses it; from there you also create, duplicate and delete them.

**Try values.** In the same window, **Try values** tests a change before you make it in the sheet. Choose the set, the column, one card or all the cards of the set, and write up to 8 values separated by commas: a value replaces the cell (`5`), `+1` or `-1` changes its first number, `x1.5` multiplies it. The bots play the chosen number of games once with the sheet as it is now, then once for each value, with the same profiles; the **Comparison** table lists the series one under the other with the wins and mean points of each seat, the rounds and the stopped games. The sheet does not change. The saved report has the comparison and the details of each series. It also changes the columns that decide how many copies of a card there are, but not those used by `where=` to split decks, which are read when the table is prepared.

**Seed.** All the chance of a series (shuffles, dice, random choices of the bots) comes from the **Seed**. Leave it empty and each series takes a new one, shown in the field afterwards; **keep this seed** writes it there, and the next series plays exactly the same games, as long as data and profiles are the same. The series of **Try values** always play the same games, so the difference between them comes from the value you changed and not from luck.

**The single games.** Under the results, **The single games** lists every game with its seed, who started, the rounds, the points and who won, or why it stopped. **Story** replays that game and lists what each bot did, move by move: the round and the phase, the rule of the profile it used, the components it touched and the points after the move. **Copy as text** takes the story elsewhere. A game that stops says why: a block of the table gives its own text; without a limit of rounds or an automation that ends the game the bots go on up to 5,000 moves; with no bot on the seat that has to move, or with bots that only pass, the game stands still.

## 14. Backup

**Backup…**, in the project menu, opens the project's backups. By default the app makes an automatic backup when the project opens (at most once an hour) and keeps the last 10; those made with **Back up now** are never deleted automatically. In the field next to the button you can give the backup a name, to remember what it holds (for example "before the new rules"); clicking the name in the list changes it, for automatic backups too, which are then no longer deleted.

Backups are kept outside the project, by default in `Documents/Stella/Backup`. Images are stored once for all backups of the project, so one more backup takes little space. **Restore…** extracts the backup into a new folder next to the project and opens it: the current project is not touched.

![The backup window](img/backup.png)

**A project that no longer opens.** If the project file is damaged, for example because the computer shut down while Stella was saving, the warning on the start screen has a **Restore from backup…** button. The window offers, when there is one, the copy of the project file as it was before the last save (**Use this copy**: the damaged file stays next to it, with `.damaged` at the end of its name), and the list of the project's backups, found even without reading the damaged file: **Restore…** extracts the backup to a new folder next to the project and opens it. **Choose another backup file…** takes a zip from another folder.

You can do the same from **Import… › Stella backup** on the start screen, also with a backup brought from another computer: choose the zip, then the folder to extract it to. The images of a backup are not in the zip but in the `assets` folder next to it, which must be copied along.

### 14.1 StellaSync: projects on Google Drive

StellaSync keeps a copy of your projects in your Google Drive, so you can work on them from another computer. On the computer the project stays where it is: the copy on Drive is in a **StellaSync** folder that Stella creates and uses only to sync. Google Drive for desktop is not needed.

**Connecting the account.** **⚙ › StellaSync…** (or the button on the Overview) › **Connect Google Drive** opens the browser to sign in to Google. Stella only asks for permission on the files it creates (`drive.file`): it neither sees nor changes the rest of your Drive. **Disconnect** removes the permission from that computer.

**On a Mac: where the Google sign-in is kept.** On Windows and Linux Stella keeps the Google sign-in encrypted by the system (DPAPI, desktop keyring). On a Mac it keeps it in a file in its data folder that only your user can read: without an Apple signature, the Keychain asked for your Mac password at every Stella update. The sign-in only works on the files and folders Stella created on Drive, and you can revoke it at any time in your Google account settings. If you connected Google Drive with an earlier version, the Keychain asks one last time at the first start: enter your Mac password and press **Allow**. If you press **Deny**, just connect Google Drive again.

**Syncing a project.** With the project open, **Sync this project** creates its folder in StellaSync and fills it. On another computer, **Projects on Drive** on the start screen lists the synced projects: **Download** puts a copy in the folder shown (by default `Documents/Stella`, **Change folder…** to pick another) and opens it. From then on the two computers stay in step. A project that is already on that device (among the recent ones) is not downloaded again: the list marks it and says whether it is in sync, whether Drive has a newer version, whether there are changes not yet on Drive or whether it changed on both sides; **Open** opens it, and with “When a project opens” on it syncs right away. **Stop syncing** unlinks the project on that computer; the copy on Drive stays.

**When.** By default Stella syncs when the project opens, about ten seconds after each save and when the app closes; you can add a fixed interval (every 5, 15, 30 or 60 minutes). Each moment can be turned off in the StellaSync window and applies to that computer; with all of them off, Stella syncs only with **Sync now**. Automatic syncs wait until everything is saved; what comes from Drive updates the open project. The **StellaSync** line on the Overview says when the last one was.

**What is synced.** The files at the top of the project folder and the folders Stella uses: `data`, `templates`, `assets`, `docs`, `notes`, `tables`, `games`, `playtest`, `deleted`, `shared` and `tts` (the layout is in chapter 18). `export/`, which can be made again, and any other folder put in the project, such as copies made by hand or working material, stay on the computer: if you need them on Drive too, turn on **Also the other folders in the project** in the StellaSync window (it applies to that computer): they reach your other computers and go into the backups, but syncs and backups take longer and use more space. The backups below hold the same files as the sync.

**From an AI or the terminal.** An AI working on the project with the `stella` command (chapter 16) can send the changes to Drive with `stella sync <project>`, also while you are away from the computer. The command does not link the account or the projects: that is done here. While an AI works (`begin` … `end`) Stella does not sync by itself; when it finishes, if “Shortly after saving” is on, it syncs as after a save. The details are in `docs/cli.en.md`.

**Conflicts.** If the same file changed on two computers between syncs, the version of the computer that is syncing stays and the one on Drive is saved next to it, with "Drive" and the date in the name (for example `card (Drive 2026-12-15 18.05).json`). To avoid them, sync before switching computer, or leave syncing on close turned on.

**Backups.** At the first sync of the day (or of the week, or never) Stella copies the project inside Drive, into `StellaSync/Backups`, without uploading the files again; by default it keeps the last 5. A backup that was interrupted (network down, app closed) does not count and is removed at the next backup. In the StellaSync window, **Download as a new project** brings a backup back into a new folder and opens it: the current project is not touched. They come in addition to the backups on the computer described above, not instead of them.

**The StellaSync folder does not open in Stella.** If you also use Google Drive for desktop, the StellaSync folder shows up among your files: Stella refuses to open the projects in there, because files created or changed that way would not reach the other devices. Open the original project, or download it with **Projects on Drive**.

**In the web version.** StellaSync also works in Stella opened in the browser, to work from a computer that is not yours. The Google sign-in lasts one hour and stays only in that tab: no key to sign in again is saved on the computer. Projects downloaded with **Projects on Drive** go into the site's private space, which does not show among the computer's files. At the end, **⚙ › StellaSync… › Sign out and erase everything** syncs the open project, disconnects Google and erases projects, settings and recent projects from that browser; it warns first if some project is not on Drive. The browser stays signed in to your Google account, though: use a private window, which forgets it when closed, or sign out of Google when you are done.

**Safari and Firefox.** These browsers do not let websites open folders on your computer: Stella keeps projects in the site's private space there (new, imported or downloaded from Drive) and exports download as files. The browser can empty that space, and Safari does if you do not use the site for a few days: keep your projects on Drive with StellaSync.

## 15. Importing from Tabletop Creator

**Import from Tabletop Creator…** converts a Tabletop Creator project into a new Stella project: templates, sets, variables and images. The original folder is only read.

You choose the Tabletop Creator project folder (the one with the `.tcp` file and the `data` folder), the folder of the new project, which must be new or empty, and optionally a folder in which to look for library icons. Icons from game-icons.net and Kenney are taken from the app's catalogs.

![Importing from Tabletop Creator](img/importa-ttc.png)

At the end the app lists what it could not convert, for example image masks and 9-slice images, and the fonts used that are not installed. Fonts that are on Google Fonts are downloaded into the project on their own, when there is a network.

### Importing from Card Creator

Card Creator, the Pixelatto program that Tabletop Creator grew from, is imported from the same window: choose the project folder, the one with the `.cc` file and the `data` folder. Stella recognizes on its own which of the two programs made the project.

- Each blueprint becomes a template and each set a sheet. Each blueprint layer becomes a group.
- Panels become layers with fixed positions, as they appear on the card. If you later widen a layer, the others do not move on their own as in Card Creator.
- The images in `assets/images` are copied into the project. Library icons come from the app catalogs, as for Tabletop Creator.
- What a card changes from its blueprint (text, image, tint, zoom, offset, visibility) goes into a sheet column. Panels without a name are called `text`, `image`, `icon`, with a number when there is more than one.
- The **Border** material becomes rounded corners with a thin outline.
- Text size is converted approximately and text shrinks to fit the layer, as in Card Creator. Compare a few cards with the ones exported from Card Creator.

### Importing from nanDECK

**Import from nanDECK…** converts the scripts of a nanDECK game (the `.nde` files) into a new Stella project. The game folder is only read.

You choose the game folder, the one with the scripts, the images and the data files. The app lists the scripts and checks those that draw cards: copies and old versions, print scripts and files used only with `INCLUDE` stay unchecked, but you can add them. Then you choose the folder of the new project, which must be new or empty.

Each script becomes a template and a set:

- labels with more than one value and the columns linked with `LINK` go in the data sheet, and the template has a value layer for each of them;
- drawing commands (`TEXT`, `HTMLTEXT`, `IMAGE`, `ICONS`, rectangles, ellipses, polygons, stars, lines, triangles, curves, grids) become layers, with frames and percentages converted to millimetres;
- card ranges become the visibility of the layers: a formula when they come from `LABELRANGE` or from an `IF` on a column, otherwise a `layer.visible` column;
- what changes from card to card goes in a column of the sheet; images from `HTMLIMAGE` and `ICON` become image variables;
- the images used are copied into `assets`, with the same subfolders;
- print lines (page, borders, `DISPLAY`, `SAVE`) are ignored: in Stella the export settings apply.

The import is partial: some commands have no direct equivalent. The app writes the note **Import nanDECK** in the project, with the lines of each script that were not converted (file, line, text and reason) and what was converted only approximately, and opens it when you open the project. To finish the work there is the **nanDECK skill**, separate from the Stella skill: the window at the end of the import copies it or saves it as a file (it downloads it from GitHub). An AI agent with the Stella skill and the nanDECK skill ([chapter 16](#16-working-with-an-ai-agent)) reads the note and the original scripts and converts the missing lines by hand.

### Importing from Dextrous

**Import from Dextrous…** converts a project of [Dextrous](https://www.dextrous.com.au), the web app for cards and components, into a new Stella project. Dextrous has no single file with everything: the project, the layouts and the images are downloaded separately. The window guides you:

1. in Dextrous, download the project JSON file and put it in an empty folder;
2. in the window, choose that folder: Stella reads the project and lists the components with their front layout (and back layout, if they have their own) and the image folders they use, marking what is already there;
3. download from Dextrous into the same folder the missing layouts (one JSON file each, recognizable by name or id) and the image folders (ZIP files, no need to unzip them), then press **Check again**;
4. **Import** creates the project even if something is missing: a component without a layout gets an empty template, with the data in the sheet; a missing image shows as a placeholder.

Before importing, the window also says what will not be converted completely with the files found. The folder is only read.

Each component becomes a template and a set with the same name:

- the zones of the layout become layers: images, texts and, below them, a shape for the background (color or gradient), the border and the clip shape (circles and polygons); sizes, in pixels at 96 DPI, become millimeters;
- the card background becomes the `background` shape, with the gradient and rounded corners; a card clipped to a circle becomes a round template, tokens become tokens;
- flex containers become groups with a row or column layout, with gap and alignment; items that do not fit shrink as in Dextrous;
- data columns take the name of the zone; copies go into the `copies` column, the card name into a value layer `name`, which names the cards;
- HTML text becomes Stella markup, Dextrous text styles become project styles and icons in the text (`{tree.png}`) image variables;
- a back the same as the front stays so; backs different for each card get their own layers (with `_back` in the name) and their values in the same row as the front;
- static zones keep the content of the layout; in the others the layout content is only a preview of the Dextrous editor and is not imported.

At the end the app lists what it could not convert, for example curved text, style columns with values other than show and hide, Tabletop Simulator data and scripts, and the fonts used.

## 16. Working with an AI agent

An AI agent that runs commands on your computer (for example Claude Code, Codex or Cursor) can read and change Stella projects, look for problems and draw the components to check them. It needs the Stella **skill**, a text of instructions.

**AI tools…**, in the project menu, at the bottom of the **Help** window (also from the start screen) and in the **File** and **Help** menus of the desktop app,, prepares the skill with this computer's `stella` command already filled in. The skill is not inside the app: **Copy the skill** and **Save as file…** download it from GitHub, in the version that matches the installed app, and only then is the network needed. Offline, the window says so and gives the link to download it by hand.

1. **Copy the skill**.
2. Paste it into the agent and ask it to install it as a skill (or as project instructions, if it has no skills). Alternatively **Save as file…** writes it into a skills folder; Claude Code reads them from `.claude/skills` in your home folder or in a project.
3. Ask the agent what you need, naming the project folder.

![The tools for AI agents](img/strumenti-ia.png)

The project can stay open in Stella while the agent works. Before changing it, the agent asks the app with `stella begin`: if there are unsaved changes it stops and asks you to save; otherwise Stella shows that an AI is working and cannot be used until the agent has finished (`stella end`), then reloads the project by itself. If the agent stops without unlocking the app, **Unlock now** frees it. With a skill copied before version 1.2.0-beta.3 the agent cannot do this: copy it again.

The `stella` command can also be used directly, for example in a script. The main commands:

| command                                                                            | what it does                                                                                                                |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `info <project>`                                                                   | sets, templates and layers, variables, styles, assets, export profiles                                                      |
| `check <project> [--set S] [--lang L]`                                             | the problems of components and documents (missing images or fonts, unknown variables, formula errors, missing translations) |
| `check-data <project>`                                                             | how the data file is read, like **Check data file…**                                                                        |
| `rows <project> <set>`, `set-rows <project> <set> <file>`                          | read and write the rows of a set (with a backup first)                                                                      |
| `stats <project> <set>`                                                            | how many components have each value, like **Statistics**; `--pivot` crosses two fields, `--draw` gives draw odds            |
| `render <project> [--set S] [--card 1,3,5-7] [--lang L]`                           | draws the components as PNG                                                                                                 |
| `export <project> --profile NAME [--lang L\|all]`                                  | runs a saved export profile                                                                                                 |
| `export-doc <project> [<name>] [--format pdf\|html\|docx\|md]`                     | exports the documents                                                                                                       |
| `new-doc <project> <name> [--advanced] [--size A4\|A5\|Letter\|A4-landscape\|WxH]` | creates a simple document with the sections of a rulebook, or with `--advanced` an advanced document with its variants      |
| `notes`, `docs`                                                                    | read the project's notes and documents                                                                                      |
| `rename-set`, `rename-template`, `pull-sheets`, `new`                              | rename, download from Google Sheets, create a project                                                                       |
| `begin`, `end`                                                                     | open and close an agent's work on the project                                                                               |

All the details, the options and how to launch the command on each system are in [docs/cli.md](../cli.md) (in Italian).

## 17. The web version

Stella also runs in the browser, with nothing to install, at <https://stella.lucadj.eu/app/> (the beta version in `/beta/`). It is for places where a program cannot be installed, for example work computers that block unsigned programs. It works on the project folders of your computer: the projects are the same files as the app's, and you can open them with one or the other.

With Chrome, Edge or Opera (Brave only after turning on `brave://flags/#file-system-access-api`) Stella opens folders on your computer, and in every session the browser asks for permission on the project folder when you open it. In the **New project** window, under **Location**, choose **A folder on this computer…** or **Stella's space in this browser**: the second asks for no folder and suits you if you only work with StellaSync, but the browser can empty that space, so connect the project to Drive. Firefox and Safari do not open folders: there projects are kept in the site's private space, and it is best to keep them on Drive with StellaSync (section 14.1).

What differs from the desktop app (the list is also at the bottom of the start screen, under **What the desktop app adds**):

- the PDF goes through the browser's print window, where you choose **Save as PDF** (margins none, background graphics on); there is no CMYK conversion;
- for Tabletop Simulator you choose the destination folder with **Choose…** and, the first time, paste its full path in the field below, because the browser does not tell it and the deck file needs it;
- backups without a chosen folder stay in the browser, and are lost when the site data is cleared: choosing a folder is safer;
- Google fonts come with the Latin alphabet only; the computer's fonts can be copied only in Chrome and Edge, after permission;
- the icon and font catalogs are those of the published version and do not update;
- there is no `stella` command and no update check (the site is always at the latest version), and the interface size is set with the browser zoom.

### 17.1 On tablets and phones

The web version also runs on iPad, iPhone and Android tablets and phones. It is best to add it to the Home Screen: it then opens full screen, like an app.

- **iPhone and iPad**: open <https://stella.lucadj.eu/app/> in Safari, tap **Share**, then **Add to Home Screen**.
- **Android**: open the same address in Chrome, open the **⋮** menu and choose **Install app** (or **Add to Home screen**).

There, projects are kept in the site's private space: to work on them from your computer too, connect StellaSync (section 14.1) from **⚙ › StellaSync…** and download your projects with **Projects on Drive**.

A **tablet** has almost everything: cards, data, templates and documents, by touch (long press for the layer menu, two fingers to zoom). On a **phone** you browse cards, edit data and play on the table; the template editor, anatomy, table layout and **Prepare the table** are used on a tablet or computer.

## 18. Project files

```
Example/
  stella.json            name, data file, sets, styles, variables, export profiles
  data/cards.xlsx       one sheet per set (or .ods, or .csv for a single set)
  templates/<name>.json one file per template
  docs/<name>.md        documents: rules, sell sheet, appendices
  notes/<name>.md       project notes
  assets/               images and icons, subfolders included
  assets/fonts/         project fonts
  assets/sources.json   origin and license of imported icons and fonts
  tables/<name>.table   game tables: pieces, decks, hands, turns, automations, scores
  games/<name>.json     saved games of the game table
  playtest/             playtest summaries (.md) and move logs (.jsonl)
  export/               exported files, can be regenerated
  deleted/              deleted templates and sheets of deleted sets, which can be recovered
```

A project is self-contained: copying the folder to another computer gives the same result, except for fonts installed only on the first one. The format is described in [docs/format.md](../format.md).

### 18.1 Working with others on a shared folder

A project is a folder: kept in a shared folder (Google Drive, Dropbox, a network disk) it can be opened by more than one person. Stella does not merge the work of two people on the same file, so take turns, or agree on who works on what. Two notices help:

- **The project is open elsewhere.** When another Stella has the same project open, on another computer or in another window, a notice says on which computer and whether it has unsaved changes. It disappears a minute or two after the other one closes the project.
- **Files changed outside Stella.** When a template, a document, a note, a game table or the project file changes on the disk while you have the project open (the other person saved, and the shared folder brought the file to you), a notice lists the files and offers **Reload**. Until you reload, saving here writes over those changes. The data file has its own notice, described in [Chapter 5](#5-data-and-sets).

Both notices depend on how quickly the shared folder copies the files between the computers: with a slow connection they arrive late.

## 19. Keyboard shortcuts

Every shortcut is written first with the Mac ⌘ key and then, after the slash, with Ctrl for Windows and Linux.

| Where           | Keys                                             | Action                                                                                        |
| --------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| anywhere        | ⌘S / Ctrl+S                                      | save templates, data and settings                                                             |
| anywhere        | ⌘O / Ctrl+O, ⌘W / Ctrl+W                         | open and close the project (desktop app)                                                      |
| set             | ⌘Z / Ctrl+Z, ⇧⌘Z / Ctrl+Shift+Z                  | undo and redo the project's changes, also those made on another screen                        |
| anywhere        | ⌘+, ⌘−, ⌘0 / Ctrl+, Ctrl−, Ctrl+0                | enlarge, shrink and reset the interface (desktop app)                                         |
| set             | ⌘A / Ctrl+A, Esc                                 | select all components, go back to one                                                         |
| set             | ⌘N / Ctrl+N                                      | add a component after the selected one (in the web version ⌥N / Alt+N)                        |
| grid            | ⌘D / Ctrl+D                                      | duplicate the selected components                                                             |
| table           | Alt+Enter                                        | new line inside a cell                                                                        |
| documents       | Shift+Enter / Alt+Enter                          | `<br>`: line break in a table cell, an anatomy label or a table setup text                    |
| text            | `{`, then ↑ ↓, Enter                             | field and variable suggestions                                                                |
| editor          | ⌘Z / Ctrl+Z, ⇧⌘Z / Ctrl+Shift+Z (or ⌘Y / Ctrl+Y) | undo and redo                                                                                 |
| editor          | T, R, E, I, G, V                                 | new text, rectangle, ellipse, image, grid, value                                              |
| editor          | ⌘F / Ctrl+F                                      | search the properties panel                                                                   |
| editor          | ⌘D / Ctrl+D                                      | duplicate the selected layers                                                                 |
| editor          | ⌘C / Ctrl+C, ⌘X / Ctrl+X, ⌘V / Ctrl+V            | copy, cut and paste layers                                                                    |
| editor          | ⌘G / Ctrl+G, ⇧⌘G / Ctrl+Shift+G                  | group and ungroup                                                                             |
| editor          | ⌘A / Ctrl+A                                      | select all layers                                                                             |
| editor          | Delete                                           | delete the selected layers                                                                    |
| editor          | arrows, ⇧ + arrows                               | move by 0.5 mm or 5 mm                                                                        |
| editor          | Esc                                              | clear the selection or leave the group                                                        |
| canvas          | Shift while dragging                             | move only horizontally, vertically or at 45°; switch the proportion lock; rotate in 15° steps |
| canvas          | ⌘ / Ctrl while resizing                          | resize from the center                                                                        |
| canvas          | Alt while dragging                               | move without snapping                                                                         |
| canvas, grid    | ⌘ / Ctrl + mouse wheel                           | zoom                                                                                          |
| set             | PgUp, PgDn                                       | previous or next component, even while typing in the form                                     |
| preview         | double click, Ctrl+Enter, Esc                    | edit a layer on the component, close the edit, cancel it                                      |
| preview, editor | Alt+click                                        | selects the layer underneath                                                                  |
| game table      | see the Keys tab                                 | every key of the table, listed in the Keys tab of the side panel                              |

## 20. Frequently asked questions

The questions that come up most often, with a short answer and the chapter to read more. The answers are for version 1.20.0 and later; where 1.19 behaves differently, it says so. For everything else there is the [Discord server](https://discord.gg/bkP3a3CwkP).

### I already have an Excel file with my cards: how do I use it?

In **New project** open **Data file options**, under **Data file** choose **A file you already have (.xlsx, .ods, .csv)…** and pick the file with **Choose…**: Stella makes a copy in the project's `data` folder. Then press **+ New component**, keep **New template** and choose your sheet in the **Sheet** menu. The template starts with one layer per column, already linked, and the cards are there right away: what is left is arranging the layers on the canvas.

For a template you already have, choose **Existing template** instead, then the template and the sheet. Formulas, charts and working read-only are explained in [Using an Excel file you already have](existing-excel.md).

In 1.19 the **Sheet** menu lists the sheets of the file only with **Existing template**: first create the template (below **New component**, **New template**), then the component with **Existing template**.

### The copies of each card are in a column that is not called amount

When you link a sheet in **New component**, the **Copies column** menu already suggests the right column: `amount` or `copies` if there is one, otherwise a column called copies, quantity, qty or similar. For a set that already exists, choose it with **Copies column…** in the set's **⋯** menu. Table, export, statistics and the game table count with it ([5.2](#52-table-and-grid)).

In 1.19 copies are read only from the `amount` column: rename the column heading in the sheet.

### What does "No component has a field “…” yet" mean?

The layer, with **Field** under **Takes the value from**, reads the column with its own name, but no component that uses this template has that column. Usually the template is not used by any component yet: create the component with **New component** › **Existing template**, choosing the template and the sheet. Afterwards the layer panel shows "From the field “name” (Troops)", with the names of the column and the set.

If the notice stays, the sheet has no column with that name: rename the layer like the column heading, or write the heading in the **Field** box ([4.4](#44-layer-properties)).

### "Visible if" shows the layer even where the cell is empty

An empty cell takes the base value of the layer with the same name: the **Default image** of an image layer, the **Default text** of a text layer. So for the condition the cell is not empty. If you want it to stay empty, clear that layer's default value.

From 1.20.0 the **Visible if…** window says so by itself, below the result of the condition: "With an empty cell, … is still «…», the base value of the … layer".

### The eye does not hide a layer that has a condition

From 1.20.0 it does: closing the eye in the **Layers** panel hides the layer in the editor and on the cards, even where the condition is true; opening it again brings the condition back as it was. A `layer.visible` column in the sheet still decides card by card. In 1.19 the eye does not hide layers with **Visible if**.

### The cards show "missing: knight.png"

The column holds the name of an image that is not among the project images. Add it with **Add images…** in the image chooser (the button with the picture next to the field): the file name must be the same as the one in the cell ([8.1](#81-project-images)).

### After an update, on the Mac Stella's icon is the old one or shows random pixels

macOS keeps the app icons aside and sometimes does not refresh them. To clear that store, in Terminal (Applications → Utilities → Terminal):

```bash
sudo rm -rf /Library/Caches/com.apple.iconservices.store
killall Dock Finder
```

The first command asks for the Mac's password and deletes only the icon store, which macOS rebuilds by itself; the second closes Dock and Finder, which open again right away. If the icon does not change, restart the Mac.

### I can't find the panel on the left with the whole project any more

From 1.20.0 it comes back with ⚙ › **Side panel** › **Shown**; it shows only when the window is wide enough ([3](#3-the-project-window)). In 1.19 the same items are in the areas at the top (**Components**, **Documents**, **Playtest**) and in **Manage the project**.

### macOS or Windows won't open Stella

Stella is not signed with an Apple or Microsoft certificate, so the first time the system asks for confirmation: on the Mac with **Open Anyway** in **System Settings → Privacy & Security**, on Windows with **More info** and **Run anyway**. If macOS says Stella "is damaged", there is a command to type in Terminal. All the steps are in [Installing Stella](#installing-stella).

### Where do I ask for help or report a bug?

On the [Stella Game Center Discord server](https://discord.gg/bkP3a3CwkP), in English or Italian, or with a report in the [GitHub issues](https://github.com/lucadj77/stella/issues). It helps a lot to give the version of Stella (it is below the name on the start screen), the system and the steps that lead to the problem, with a screenshot.
