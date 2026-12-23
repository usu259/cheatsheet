# Code Templater

Code snippets organised by *what you want to get done*. Each library is split into stages of work; search runs across every library.

## Open it locally

```
python -m http.server 8765
```

Then open <http://localhost:8765>. After the first visit it also works with the server stopped and without a network. From the browser menu (Chrome or Edge), "Install app" opens it in a window of its own.

## Use it

- **Groups and libraries at the top**: pick a group on the first row, then a library under it; pick the stage on the left. The names with an arrow (Advanced Plotting, Machine Learning, Geocomputation, Images & audio) open one more row with their libraries. Black is what is open, a colour is the library on the page.
- **Main arguments**: the cards of the most important functions explain them in a narrow column beside the code. An explained argument has the same colour in both.
- **Workflows**, the first group: whole jobs from the data to the prediction (CNN, LSTM, U-Net, tabular data…), with the steps in order on one page. **Copy the whole script** copies them all as one file: then change the highlighted parts, mostly the constants at the top.
- **Search box** (`Ctrl K` or `/`): type what you want to do, or the name of a function. `Esc` takes you back where you were.
- **Verbs**: the same purpose across every library.
- **Click the code**: copies it. To copy only a part, select it.
- The highlighted parts are the ones to replace with your own names.

## Your private cards

For what is only yours (your cluster login, your folders): the **Private** group at the top.

- A **topic** is your own library (for example "HPC" or "Servers"), next to the others in the bar. **+ New topic** turns into a box right there: type the name and press Enter (Esc cancels). Each topic page has **Rename topic** and **Delete topic**.
- Inside a topic, **sections** are the stages on the left. A new topic asks for the name of its first section; **New section** adds more, as many as you like, each with **Rename section** and **Delete section** (which also deletes its cards).
- **New card** takes a title, the text or code, and an optional note; the **Section** menu in the form moves a card to another section or topic. They look and copy like the other cards, and search (`Ctrl K`) finds them too, also by the name of the topic or section.
- They are saved in this browser's `localStorage`: on this device only, never in the repository and never on GitHub. Each person who opens the site has their own.
- They do not follow you to another computer and are lost if you clear the site's data. **Export** and **Import**, at the end of the Private row in the bar: Export downloads topics and cards as a `.json` file, Import adds those of such a file (a card with the same id is replaced). Files and data saved before 2026-12-10, when topics did not exist yet, are not read.
- Anyone who can open your browser profile can read them. Keep passwords out: use an SSH key or a password manager.

## Add a card

This is for the shared cards, which everyone sees. Open the library's file in `content/` and add:

````
### Title that states the purpose
verb: filter
search: extra, words, for the search
```
{{df}}[{{df}}[{{"col"}}] > {{0}}]
```
arg: name = what this argument does
Optional one-line note.
````

- `## Name` starts a new stage; `### Title` starts a new card.
- `{{…}}` marks a placeholder. To write two real braces: `\{{`.
- `verb:` must be one of those listed at the top of `app.js` (`VERBS`).
- `arg:` is optional, one line per argument, after the code: the name, ` = `, then a short explanation.
- `search:` is optional: synonyms and function names that are not already in the title or the code.

Reload the page: if a card has a problem (missing code, unknown verb) the app reports it at the bottom.

## Add a library

1. Create `content/name.md`.
2. Add a line to `content/index.json`: `id` (the file name), `name`, `group`, and the colour as hue `h` (0–360) and chroma `k` (0.05–0.17). To put it in a subsection of the group, add `sub` (for example `"sub": "Machine Learning"`). If comments in that language do not start with `#`, add `cm` (for example `"--|#"` for SQL).

The order of the lines is the order in the bar. A new group or subsection appears as soon as a line names it; a group with a single library opens it directly.

## Add a workflow

It is a library like the others, named `content/wf-name.md`, with `"group": "Workflows", "flow": true` on its line in `content/index.json`. The stages are the steps (`## 1. Set up`), and the code of all the cards, one after the other, must run as a single script.

## Put it online

It is only static files: copy them as they are to a service such as GitHub Pages.
