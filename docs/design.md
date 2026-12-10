# Code Templater: design

Date: 2026-12-08. Items marked **(my call)** were decided by me and can be changed; the others were decided by you.

Translated to English on 2026-12-08, together with the app and all its cards. The mockup in `mockups/` is still the original Italian one.

## Why

A page to keep beside the editor while you work, with ready-made snippets organised by *what you want to get done*, so you reach for AI less for everyday things. Static cheatsheets (PDFs, lists) are slow to consult.

## Goals

- Find the right snippet in a few seconds, knowing only what you want to do.
- Usable in a narrow window (half a screen) without long scrolling.
- Web app: one address, several computers, nothing to download by hand; it also works offline after the first visit; shareable with a link.
- Content you can extend yourself, without going through me.

## What it is not (for now)

- No editor for the shared cards, no accounts, sync or favourites. The one thing you can write inside the app is your own private cards (see "Private cards").
- No "review" mode or quizzes.
- No fields to fill in to rewrite the snippets: only highlighted placeholders.
- Not complete documentation: a few cards per stage, the ones you really need.

## What would make it a failure

- A list of functions with name-titles ("Strings", "GroupBy") instead of purpose-titles.
- So many cards that scanning by eye becomes slow again.
- Having to be online, or having to launch something, to consult it.

## Approaches considered

**How you find things** (tried in the mockup `mockups/design-options.html`):

| | Idea | Outcome |
|---|---|---|
| A · Rail | Library → stage of work → a few cards | **Chosen**, as the view of each library |
| B · Sheet | The whole library on one page, like quickref | Dropped: side by side it becomes one very long column |
| C · Verbs | Verb → the same purpose across every library | **Chosen**, as the search screen |

**How it is built:**

| | Idea | Outcome |
|---|---|---|
| Local files + generated page | A script that produces an `index.html` | Dropped: it has to be copied to every computer |
| App with editor and local server | You edit cards from the interface | Dropped: too much to maintain, no offline and no multi-computer use |
| Installable static web app | Static files at one address, offline cache | **Chosen** |

## How it works

### Two screens, one bar

At the top, always: the search box and the libraries, each with its own colour. The colour follows every card of that library, wherever it appears.

The libraries sit in groups, and one group shows at a time (since 2026-12-10, in your order): **Python**, **R**, **MATLAB** (a group of one, which opens directly), **Databases**, **System**, **Private**. Python shows Basic syntax, Algorithms, NumPy, pandas, SciPy, SymPy, h5py and RDKit directly, then five subsections that open a row of their own: Plotting, Machine Learning, Geocomputation, Earth sciences and Images & audio. Geocomputation was a group of its own for a day; you moved it under Python because its libraries are all Python. Putting every Python library in a subsection was dropped: NumPy and pandas would be a click further away.

Rule since 2026-12-10, at your request: an entry in the bar is one library (or the language itself), and its stages follow the order of work. So the old "Images" entry, which mixed seven libraries with stages by subject, became OpenCV (with Pillow), pydicom (with the reconstruction from scikit-image) and librosa; its segmentation cards (albumentations, U-Net, Dice and IoU) went to PyTorch, and RDKit got three stages instead of one. NLP and Algorithms are subjects rather than libraries, but their stages already follow the order of work, so they stayed. **(my call)**

**Library (A).** On the left the rail of stages in working order, with the number of cards; on the right the cards of the chosen stage. One stage at a time.

```
[Search] [Python] [pandas] [NumPy] [Matplotlib] [PyTorch] …
 ○ Load          │ Filter
 ○ Inspect       │ ┌ Keep the rows that meet a condition
 ● Filter        │ │ df[df["col"] > 0]
 ○ Clean         │ └ short note
```

**Search (C).** A large box and, below it, the verbs (Load, Filter, Sort, Combine…). Choosing a verb or typing shows the cards grouped by library, side by side when there is room, stacked when the window is narrow. Each card shows its stage and links to the library at that point.

- `Ctrl K` goes to search from anywhere; `Esc` takes you back where you were. **(my call)**
- Search looks at title, code, verb, stage, library and extra keywords (synonyms). **(my call)**
- The address remembers where you are (`#/pandas/filter`, `#/search/sort`): the back button works and you can send a link to an exact spot. **(my call)**

### The card

- Title: the purpose, as a phrase ("Keep the rows that meet a condition").
- Code with the placeholders highlighted: the parts you change.
- Optional one-line note: the usual trap, or the option you need most often.
- Click the code to copy it (without the placeholder marks).

### Look

As in the mockup: light blue-grey background, white cards with a border in the library's colour, large code that is readable at a glance, yellow highlighter for the placeholders.

- Dark theme that follows the system, with a switch. **(my call)**
- System fonts (Segoe UI, Cascadia/Consolas): no files to download, identical offline. **(my call)**

### Content

One text file per library in `content/`, read directly by the app (no script to run). **(my call)**

````
## Filter

### Keep the rows that meet a condition
verb: filter
search: where, mask, subset
```
{{df}}[{{df}}[{{"col"}}] > {{0}}]
```
Use & | ~ with parentheses, not and / or.
````

`##` is a stage, `###` a card, `{{…}}` a placeholder, the text after the code is the note. A card without code is reported by the app instead of silently disappearing.

Libraries and stages of the first version, 4–6 cards per stage (about 300 in all) **(my call, free to correct)**:

| Library | Stages |
|---|---|
| Python | Variables and types · Text · Lists and tuples · Dictionaries and sets · Conditions and loops · Functions · Classes · Files and paths · Errors · Modules and environments · Useful standard library |
| pandas | Load · Inspect · Select · Filter · Clean · Transform · Text and dates · Aggregate · Combine and reshape · Export |
| NumPy | Create · Shape and dimensions · Select and filter · Compute · Linear algebra · Random numbers · Reorder and combine · Save and load |
| Matplotlib | Set up the figure · Plot · Several plots together · Axes and scales · Text and legends · Style and colours · Save |
| PyTorch | Tensors · Device · Data · Define a model · Train · Evaluate · Save and load · Diagnose |
| scikit-learn | Split the data · Prepare · Pipeline · Models · Evaluate · Tune · Save |
| Shell (bash) | Files and folders · Find · Process text · Pipes and redirection · Variables and scripts · Loops and conditions · Processes |
| Linux | Permissions and users · Processes and resources · Disk and archives · Network and SSH · Packages · Long sessions (tmux) · GPU and environments |

Added after approval, at your request: PowerShell, and the libraries that appear in your recent projects (seaborn, TensorFlow/Keras with TFP, rasterio, GeoPandas, h5py, Slurm) plus Git. In all 16 libraries and 455 cards. The verbs became 23 (added compute, define, loop, check, manage).

Extended on 2026-12-08 from the master's course code: gaps filled in the existing libraries, and new ones for algorithms, SciPy, SymPy, MATLAB, Plotly, Hugging Face, NLP, W&B, images, RDKit, R (seven) and databases (SQL, MongoDB, Neo4j). In all 36 libraries and 931 cards. Because of that the top bar now shows the groups and the libraries of one group at a time. **(my call)**

Added on 2026-12-09 from an HPC cheatsheet: the generic cluster commands became six cards (mirror a folder to a cluster with `rsync --delete`, download results without the big files, run every config of a folder or just one, jobs since a date, the errors of a failed task) and a few notes on existing cards (`scp`, `module load`, `sbatch`, `srun`, Python 3.9 annotations). The parts with personal logins and paths went to private cards instead. In all 937 cards.

Added on 2026-12-10 with the Geocomputation group: GDAL, xarray (with rioxarray), Shapely, pyproj, PDAL, laspy, Folium and STAC, beside rasterio and GeoPandas, plus a card for statistics inside polygons. In all 44 libraries and 1021 cards. With the split of Images and three new cards (resize with OpenCV, MFCC features, resample and save with librosa): 46 libraries and 1024 cards.

Added on 2026-12-10 from two cheatsheets you supplied: ObsPy (seismology) and pastas (groundwater time series), 32 cards each, in a new subsection **Earth sciences** under Python. They are time series rather than maps, so they sit beside Geocomputation instead of inside it. **(my call)** The pastas cards follow pastas 2.x, where a stress model, noise model or solver takes the model as its first argument; five of them were corrected against the 2.x documentation (validate functions in `pastas.timeseries`, solvers in `ps.solver`, the parameter correlation from `pcov`, the Dutch statistics in `ps.stats.dutch`, single signatures instead of a summary). In all 48 libraries and 1088 cards.

Initial verbs (closed list, one per card): create, load, inspect, select, filter, sort, count, clean, transform, aggregate, combine, plot, train, evaluate, find, run, configure, save.

### Private cards

Added on 2026-12-09, at your request: a place for what is personal (the login to the school cluster, your own paths) that must never reach GitHub. You chose own cards, written in the app, over fill-in values for the `{{placeholders}}`.

- A **Private** group at the end of the top bar. A card has a title, text or code, and an optional note; it looks and copies like any other card, and search finds it. **(my call)** for the details below.
- **Topics** (since 2026-12-10, your choice) are libraries you make: each is an entry in the bar, like NumPy under Python. The first versions had a single "My cards" page with sections inside; that was not what you meant.
- Private works like the other groups: clicking it shows your topics in the bar (and opens the topic when there is only one). The row ends with **+ New topic**, which turns into a name box in the same place (Enter adds, Esc or Cancel closes, nothing else on the page moves), then **Export** and **Import**, so the backup is there even on a new computer with no topics. There is no separate Private page any more: `#/private` shows the home page, whose Private section has the warning and, with no topics, a New topic button.
- **Sections** work like the stages of a library: the rail lists those of the topic, the page shows one of them. A new topic has none: its rail asks for the name of the first one (no invented "General"). **New section** opens the same box at the end of the rail. You create, rename and delete topics and sections yourself; deleting one deletes its cards after a confirmation. A card form has a **Section** menu, which also moves a card to another topic. The address is `#/private/<topic>/<section>`.
- Only the format with topics is read. The data and files of 9 December (before topics) are ignored, so no topic is ever named by the app ("My cards" is gone). Importing a file that has the same card ids moves those cards, and a topic left empty by the move is removed.
- Stored in the browser's `localStorage` (key `codeTemplater.private`): no server and nothing in the repository, so each person has their own and it works offline. It stays on one device, so **Export** (a `.json` file) and **Import** (adds the cards, replaces those with the same id) are the backup and the way to another computer.
- No password field and a visible warning: anyone who can open the browser profile can read it, so use an SSH key or a password manager. If you ever want to keep passwords here, the next step is encryption with a passphrase.
- `localStorage` is shared by every page under the same origin, so another site of yours at `usu259.github.io` could read these cards. Not a problem today.
- Tried and dropped: a `private.md` outside the repository (GitHub Pages cannot serve it, so it would only work locally).

### Technical

- Static files only, no framework and no build step: `index.html`, `style.css`, `app.js`, `private.js` (the private topics), `sw.js`, `manifest.webmanifest`, `content/*.md`. **(my call)**
- Offline: a service worker caches the app and the content; when there is a network it fetches the new version.
- Installable as a desktop app from the browser (its own window).
- Locally you try it with `python -m http.server` (offline needs `http://`, not a file opened with a double click).
- Can be hosted on any static file service. I suggest GitHub Pages: free, the content has a history, and you can add a card from the GitHub website on any computer. **Publishing is a separate step, which I only do on your go-ahead.**

## Left to the builder

Parser details, cache strategy, exact measurements, minor shortcuts, the order of cards within a stage, the choice of individual cards.

## Verification

- All content files load with no cards reported.
- In the browser: library → stage navigation, search by verb and by text, copy, `Ctrl K`/`Esc`, dark theme, 560 px and full width.
- Offline: reload the page with the server stopped and find everything again.
- Private cards: create, rename and delete topics and sections; add, edit, move and delete cards; the name box in the bar does not move the page under it; data in the formats before topics is ignored; they survive a reload, are found by search and copy correctly; Export then Import restores them with no duplicates; HTML typed in a card stays text; nothing appears in `git status`.
