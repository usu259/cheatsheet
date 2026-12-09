"use strict";
// Code Templater: code templates by purpose. The content lives in content/<library>.md, the list in content/index.json.

const VERBS = ["create", "load", "inspect", "select", "filter", "sort", "count",
  "clean", "transform", "compute", "aggregate", "combine", "plot", "define", "loop",
  "check", "train", "evaluate", "find", "run", "manage", "configure", "save"];

const $ = (s) => document.querySelector(s);
const main = $("#main"), q = $("#q");
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const hue = (lib) => `--h:${lib.h};--k:${lib.k}`;

// {{name}} is a placeholder; \{{ writes two real braces.
// In "{{{" the first brace is real code: the placeholder starts at the last two.
const PH = /\\\{\{|\{\{(?!\{)(.+?)\}\}/g;
const codeText = (s) => s.replace(PH, (m, p) => (p === undefined ? "{{" : p));
const codeHTML = (s, cm = "#") => esc(s)
  .replace(PH, (m, p) => (p === undefined ? "{{" : `<mark>${p}</mark>`))
  .replace(new RegExp(`(^|\\s)((?:${cm})(?:\\s.*)?)$`, "gm"), '$1<span class="cm">$2</span>') // "# comment", not "#SBATCH" or "#!/bin/bash"
  // a long line that wraps is indented further than the line it starts from (--i = leading spaces)
  .split("\n").map((l) => `<span class="ln" style="--i:${l.match(/^ */)[0].length}">${l || " "}</span>`).join("");
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

let LIBS = [], CARDS = [];
const byId = {}, lastStage = {}, PROBLEMS = [];
let backTo = "", only = "", navGroup = "", navLib = "";

// What the search looks at: the title, then verb and keywords, then the code.
const indexCard = (c, lib) => {
  c.n = {
    title: norm(c.title),
    keys: norm([c.verb, c.keys, c.stage, lib.name, lib.id].join(" ")),
    code: norm([codeText(c.code), c.note, c.title, c.keys].join(" ")),
  };
};

/* ---------- private cards ---------- */

// Your own cards (logins, paths) live only in this browser's localStorage: they are never in the repository.
// They are grouped in sections, which you create yourself.
const STORE = "codeTemplater.private";
const PRIVATE = { id: "private", name: "My cards", group: "Private", h: 112, k: 0.12, stages: [], cards: [] };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let sections = [], mine = []; // the names of the sections, and the cards, each with its section
let editing = "", secEdit = ""; // what the open form is for: a card (its id, or "new") or a section (its name, or "new")

// A section is found by the slug of its name, because the address uses the slug.
const secOf = (name) => {
  name = String(name || "").trim() || "General";
  return sections.find((s) => slug(s) === slug(name)) || (sections.push(name), name);
};

// Reads sections and cards from the storage or from an imported file (the older format, a plain list of cards, works too).
// Returns the number of cards read, or -1 when it is not such a file.
function absorb(raw) {
  const cards = Array.isArray(raw) ? raw : raw && raw.cards, names = raw && raw.sections;
  if (!Array.isArray(cards) && !Array.isArray(names)) return -1;
  for (const n of Array.isArray(names) ? names : []) if (typeof n === "string" && slug(n)) secOf(n);
  let count = 0;
  for (const m of Array.isArray(cards) ? cards : []) {
    if (!m || typeof m.title !== "string" || typeof m.code !== "string" || !m.title.trim() || !m.code.trim()) continue;
    const c = {
      id: String(m.id || newId()), title: m.title.trim(), code: m.code, note: typeof m.note === "string" ? m.note.trim() : "",
      section: secOf(typeof m.section === "string" && slug(m.section) ? m.section : "General"),
    };
    const at = mine.findIndex((x) => x.id === c.id);
    if (at < 0) mine.push(c); else mine[at] = c;
    count++;
  }
  return count;
}
try { absorb(JSON.parse(localStorage[STORE] || "[]")); } catch (e) { /* unreadable: start empty */ }

// The private cards join the others, so search and copy work on them too.
function refreshPrivate() {
  PRIVATE.stages = [...sections];
  PRIVATE.cards = mine.map((m) => {
    const c = { lib: PRIVATE.id, stage: m.section, title: m.title, verb: "", keys: "", code: m.code, note: m.note };
    indexCard(c, PRIVATE);
    return c;
  });
  CARDS = LIBS.flatMap((l) => l.cards);
  CARDS.forEach((c, i) => (c.i = i));
}

// Saves, then shows the section `to`; without it, the page that is open stays.
function commit(to) {
  try { localStorage[STORE] = JSON.stringify({ sections, cards: mine }); } catch (e) { toast("The browser could not store it"); }
  refreshPrivate();
  if (to !== undefined) {
    lastStage[PRIVATE.id] = to;
    history.replaceState(null, "", "#/private" + (to ? "/" + slug(to) : ""));
  }
  route();
}

/* ---------- content ---------- */

// "## Stage", "### Card title", "verb: x", "search: a, b", a ``` code block, then the note.
function parse(lib, text) {
  const cards = [];
  let stage = "", card = null, inCode = false, buf = [];
  const close = () => {
    if (!card) return;
    card.code = card.blocks.join("\n\n");
    card.note = card.note.join(" ");
    const at = `${lib.name}, "${card.title}"`;
    if (!card.code.trim()) PROBLEMS.push({ lib: lib.id, msg: `${at}: the code is missing` });
    if (!stage) PROBLEMS.push({ lib: lib.id, msg: `${at}: it comes before any stage (##)` });
    if (!VERBS.includes(card.verb)) PROBLEMS.push({ lib: lib.id, msg: `${at}: verb "${card.verb}" is not in the list` });
    indexCard(card, lib);
    cards.push(card);
    card = null;
  };
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    if (inCode) {
      if (/^```/.test(raw)) { card.blocks.push(buf.join("\n")); buf = []; inCode = false; }
      else buf.push(raw);
      continue;
    }
    const line = raw.trim();
    let m;
    if (raw.startsWith("### ")) { close(); card = { lib: lib.id, stage, title: line.slice(4).trim(), verb: "", keys: "", blocks: [], note: [] }; }
    else if (raw.startsWith("## ")) { close(); stage = line.slice(3).trim(); }
    else if (!card || !line) continue;
    else if (line.startsWith("```")) inCode = true;
    else if ((m = /^(verb|search):\s*(.*)$/i.exec(line))) card[m[1].toLowerCase() === "verb" ? "verb" : "keys"] = m[2].trim().toLowerCase();
    else card.note.push(line);
  }
  close();
  return cards;
}

async function load() {
  try {
    LIBS = await (await fetch("content/index.json")).json();
  } catch (e) {
    main.innerHTML = `<p class="empty">Could not read <code>content/index.json</code>. The app has to be opened from an http address: in this folder run <code>python -m http.server</code> and open <code>http://localhost:8000</code>.</p>`;
    return;
  }
  const texts = await Promise.all(LIBS.map((l) => fetch(`content/${l.id}.md`).then((r) => (r.ok ? r.text() : ""), () => "")));
  LIBS.forEach((l, k) => {
    byId[l.id] = l;
    l.cards = parse(l, texts[k]);
    l.stages = [...new Set(l.cards.map((c) => c.stage))];
    if (!l.cards.length) PROBLEMS.push({ lib: l.id, msg: `${l.name}: no cards in content/${l.id}.md` });
  });
  LIBS.push(PRIVATE);
  byId[PRIVATE.id] = PRIVATE;
  refreshPrivate();
  route();
}

/* ---------- views ---------- */

const card = (c, where, tools = "") => `<article class="card hue" style="${hue(byId[c.lib])}">
<h3>${where && c.stage ? `<a class="where" href="#/${c.lib}/${slug(c.stage)}">${esc(c.stage)}</a>` : ""}${esc(c.title)}</h3>
<pre tabindex="0" data-i="${c.i}" title="Click to copy">${codeHTML(c.code, byId[c.lib].cm)}</pre>${c.note ? `<p class="note">${inline(c.note)}</p>` : ""}${tools}</article>`;

const problems = (list) => (list.length
  ? `<div class="problems"><strong>${list.length} ${list.length === 1 ? "card to fix" : "cards to fix"}</strong><ul>${list.map((p) => `<li>${esc(p.msg)}</li>`).join("")}</ul></div>`
  : "");

// The top bar shows the groups and, below, the libraries of one group.
function nav(group) {
  navGroup = group;
  $("#libs").innerHTML = `<div class="groups">${[...new Set(LIBS.map((l) => l.group))].map((g) =>
    `<button type="button" data-group="${esc(g)}" aria-pressed="${g === group}">${esc(g)}</button>`).join("")}</div>
<div class="members">${LIBS.filter((l) => l.group === group).map((l) =>
    `<a class="lib hue" style="${hue(l)}" href="#/${l.id}"${l.id === navLib ? ' aria-current="page"' : ""}>${esc(l.name)}</a>`).join("")}</div>`;
}

function mark(libId) {
  navLib = libId;
  const group = libId ? byId[libId].group : navGroup || (LIBS[0] && LIBS[0].group);
  nav(group);
}

function viewLib(lib, stageSlug) {
  const stage = lib.stages.find((s) => slug(s) === stageSlug) || lastStage[lib.id] || lib.stages[0];
  lastStage[lib.id] = stage;
  backTo = `#/${lib.id}/${slug(stage || "")}`;
  q.value = "";
  mark(lib.id);
  document.title = stage ? `${lib.name}: ${stage}` : lib.name;
  const next = lib.stages[lib.stages.indexOf(stage) + 1];
  main.innerHTML = `<div class="libview hue" style="${hue(lib)}">
<nav class="rail" aria-label="${esc(lib.name)} stages"><ol>${lib.stages.map((s) =>
    `<li><a href="#/${lib.id}/${slug(s)}" aria-current="${s === stage}">${esc(s)}<small>${lib.cards.filter((c) => c.stage === s).length}</small></a></li>`).join("")}</ol></nav>
<div class="pane"><h1><span>${esc(lib.name)}</span> ${esc(stage || "")}</h1>
<div class="grid">${lib.cards.filter((c) => c.stage === stage).map((c) => card(c)).join("")}</div>
${next ? `<a class="next" href="#/${lib.id}/${slug(next)}">Next stage: ${esc(next)}</a>` : ""}
${problems(PROBLEMS.filter((p) => p.lib === lib.id))}</div></div>`;
  window.scrollTo(0, 0);
}

// A verb from the list shows the cards with that verb. Otherwise every searched word must appear:
// the title counts most, then verb and keywords, then code. In title and keywords the match must be
// at the start of a word ("sort" finds "sorting" but not "resort"); in the code any substring will do.
function search(query) {
  const toks = norm(query).split(/\s+/).filter(Boolean);
  if (toks.length === 1 && VERBS.includes(toks[0])) return CARDS.filter((c) => c.verb === toks[0]);
  const starts = toks.map((t) => new RegExp("(^|[^a-z0-9])" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  const out = [];
  for (const c of CARDS) {
    let score = 0, ok = true;
    toks.forEach((t, k) => {
      if (starts[k].test(c.n.title)) score += 3;
      else if (starts[k].test(c.n.keys)) score += 2;
      else if (c.n.code.includes(t)) score += 1;
      else ok = false;
    });
    if (ok && toks.length) out.push({ c, score });
  }
  return out.sort((a, b) => b.score - a.score).map((x) => x.c);
}

function viewSearch(query) {
  if (q.value !== query && document.activeElement !== q) q.value = query;
  mark("");
  document.title = query ? `Search: ${query}` : "Code Templater";
  const used = new Set(CARDS.map((c) => c.verb));
  // with results below, the verbs sit on a single scrolling row
  const verbs = `<nav class="verbs${query.trim() ? " compact" : ""}" aria-label="Verbs">${VERBS.filter((v) => used.has(v)).map((v) =>
    `<a href="#/search/${v}" aria-current="${norm(query.trim()) === v}">${cap(v)}</a>`).join("")}</nav>`;

  if (!query.trim()) {
    const groups = [...new Set(LIBS.map((l) => l.group))];
    main.innerHTML = verbs + `<div class="index">${groups.map((g) => `<section><h2>${esc(g)}</h2><div class="group">${
      LIBS.filter((l) => l.group === g).map((l) => `<div class="entry hue" style="${hue(l)}">
<h3><a href="#/${l.id}">${esc(l.name)}</a><small>${l.cards.length}</small></h3>
<ul>${l.stages.map((s) => `<li><a href="#/${l.id}/${slug(s)}">${esc(s)}</a></li>`).join("")}</ul></div>`).join("")}</div></section>`).join("")}</div>`
      + problems(PROBLEMS);
    return;
  }

  const res = search(query);
  const libs = [...new Set(res.map((c) => c.lib))];
  if (!libs.includes(only)) only = "";
  const shown = only ? [only] : libs;
  main.innerHTML = verbs + (res.length
    ? `<div class="hits"><span>${res.length} ${res.length === 1 ? "card" : "cards"}</span>
<button type="button" data-only="" aria-pressed="${!only}">All</button>${libs.map((id) =>
        `<button type="button" class="hue" style="${hue(byId[id])}" data-only="${id}" aria-pressed="${only === id}">${esc(byId[id].name)} ${res.filter((c) => c.lib === id).length}</button>`).join("")}</div>
<div class="cols">${shown.map((id) => `<section class="col hue" style="${hue(byId[id])}"><h2><a href="#/${id}">${esc(byId[id].name)}</a></h2>${
        res.filter((c) => c.lib === id).map((c) => card(c, true)).join("")}</section>`).join("")}</div>`
    : `<p class="empty">No cards for "${esc(query)}". Try one of the verbs above, or the name of a function.</p>`);
  const current = main.querySelector('.verbs [aria-current="true"]');
  if (current) current.scrollIntoView({ block: "nearest", inline: "center" });
}

// Like a library: the rail lists your sections, the page shows the cards of one of them.
function viewPrivate(stageSlug) {
  const again = !!main.querySelector(".private"); // redrawing after a change: keep the scroll position
  const stage = sections.find((s) => slug(s) === stageSlug)
    || (sections.includes(lastStage[PRIVATE.id]) ? lastStage[PRIVATE.id] : sections[0]) || "";
  lastStage[PRIVATE.id] = stage;
  q.value = "";
  mark(PRIVATE.id);
  backTo = "#/private/" + slug(stage);
  document.title = stage ? `${PRIVATE.name}: ${stage}` : PRIVATE.name;
  const btn = (act, label, cls = "") => `<button class="btn ${cls}" type="button" data-act="${act}">${label}</button>`;
  const form = (m) => `<form class="edit" data-id="${esc(m.id || "")}">
<label>Title<input name="title" value="${esc(m.title || "")}" required autocomplete="off" placeholder="What it is for, e.g. Log in to the school cluster"></label>
<label>Text or code<textarea name="code" rows="4" required spellcheck="false" placeholder="ssh name@cluster.example.edu">${esc(m.code || "")}</textarea></label>
<label>Note <small>(optional)</small><input name="note" value="${esc(m.note || "")}" autocomplete="off"></label>
<label>Section<select name="section">${sections.map((s) => `<option${s === (m.section || stage) ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
<div class="actions"><button class="btn primary" type="submit">Save</button>${btn("cancel", "Cancel")}</div></form>`;
  const name = secEdit === "new" ? "" : secEdit;
  const secForm = `<form class="edit sec" data-kind="section" data-id="${esc(name)}">
<label>Section name<input name="name" value="${esc(name)}" required autocomplete="off" placeholder="e.g. Cluster access"></label>
<div class="actions"><button class="btn primary" type="submit">Save</button>${btn("cancel", "Cancel")}</div></form>`;
  const tools = (m) => `<div class="actions" data-id="${esc(m.id)}">${btn("edit", "Edit")}${btn("del", "Delete")}</div>`;
  const here = mine.map((m, k) => [m, PRIVATE.cards[k]]).filter(([m]) => m.section === stage);
  const empty = !sections.length
    ? "No sections yet. A section groups your cards, for example Cluster access or Servers. Start with New section."
    : !here.length && editing !== "new" ? "This section is empty. Add a card with New card." : "";
  main.innerHTML = `<div class="libview private hue" style="${hue(PRIVATE)}">
<nav class="rail" aria-label="Your sections"><ol>${sections.map((s) =>
    `<li><a href="#/private/${slug(s)}" aria-current="${s === stage}">${esc(s)}<small>${mine.filter((m) => m.section === s).length}</small></a></li>`).join("")}</ol>
${sections.length ? btn("addsec", "New section") : ""}</nav>
<div class="pane"><h1><span>${esc(PRIVATE.name)}</span> ${esc(stage)}</h1>
<p class="lead">Your own cards: logins, folders, anything personal. They are saved only in this browser, on this device, and never go to GitHub. Anyone who can open this browser profile can read them, so keep passwords out (use an SSH key or a password manager). Clearing the site's data deletes them: use Export to keep a copy.</p>
<div class="tools">${stage ? btn("add", "New card", "primary") + btn("rensec", "Rename section") + btn("delsec", "Delete section") : btn("addsec", "New section", "primary")}
<button class="btn" type="button" data-act="export"${mine.length || sections.length ? "" : " disabled"}>Export</button>
${btn("import", "Import")}<input id="imp" type="file" accept=".json,application/json" hidden></div>
${secEdit ? secForm : ""}
<div class="grid">${editing === "new" ? form({}) : ""}${here.map(([m, c]) => (m.id === editing ? form(m) : card(c, false, tools(m)))).join("")}</div>
${empty ? `<p class="empty">${empty}</p>` : ""}</div></div>`;
  const f = main.querySelector("form.edit");
  if (f) { f.elements[0].focus(); f.scrollIntoView({ block: "nearest" }); }
  else if (!again) window.scrollTo(0, 0);
}

function route() {
  let parts;
  try { parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent); }
  catch (e) { parts = [""]; }
  const lib = byId[parts[0]];
  if (lib === PRIVATE) viewPrivate(parts[1] || "");
  else if (lib) viewLib(lib, parts[1] || "");
  else viewSearch(parts[0] === "search" ? parts.slice(1).join("/") : "");
}

/* ---------- actions ---------- */

let toastTimer;
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 1100);
}

async function copy(pre) {
  const text = codeText(CARDS[pre.dataset.i].code);
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  toast("Copied");
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("#theme").textContent = theme === "dark" ? "Light theme" : "Dark theme";
}

window.addEventListener("hashchange", () => { editing = secEdit = ""; route(); });

q.addEventListener("input", () => {
  const h = "#/search/" + encodeURIComponent(q.value);
  if (location.hash.startsWith("#/search")) { history.replaceState(null, "", h); route(); }
  else location.hash = h;
});

main.addEventListener("click", (e) => {
  const pre = e.target.closest("pre[data-i]");
  if (pre && !String(getSelection())) return copy(pre);
  const b = e.target.closest("button[data-only]");
  if (b) { only = b.dataset.only; route(); }
  const a = e.target.closest("button[data-act]");
  if (a) act(a.dataset.act, (a.closest("[data-id]") || a).dataset.id);
});

// The buttons of the private page.
function act(what, id) {
  const here = lastStage[PRIVATE.id]; // the section on the page
  if (/^(add|edit|addsec|rensec)$/.test(what)) editing = secEdit = ""; // one form at a time
  if (what === "add") editing = "new";
  else if (what === "edit") editing = id;
  else if (what === "addsec") secEdit = "new";
  else if (what === "rensec") secEdit = here;
  else if (what === "cancel") editing = secEdit = "";
  else if (what === "import") return $("#imp").click();
  else if (what === "export") {
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([JSON.stringify({ sections, cards: mine }, null, 2)], { type: "application/json" })),
      download: "code-templater-private.json",
    });
    a.click();
    return setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } else if (what === "del") {
    const m = mine.find((x) => x.id === id);
    if (!m || !confirm(`Delete "${m.title}"?`)) return;
    mine = mine.filter((x) => x !== m);
    return commit();
  } else if (what === "delsec") {
    const n = mine.filter((m) => m.section === here).length;
    if (!confirm(`Delete the section "${here}"${n ? ` and its ${n} ${n === 1 ? "card" : "cards"}` : ""}?`)) return;
    mine = mine.filter((m) => m.section !== here);
    sections = sections.filter((s) => s !== here);
    return commit("");
  }
  route();
}

main.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, id = f.dataset.id, field = (n) => f.elements[n].value.trim();
  if (f.dataset.kind === "section") { // a new section, or the new name of this one
    const name = field("name");
    if (!slug(name)) return toast("Use letters or numbers in the name");
    if (sections.some((s) => slug(s) === slug(name) && s !== id)) return toast("There is already a section with that name");
    if (!id) sections.push(name);
    else {
      sections[sections.indexOf(id)] = name;
      mine.forEach((m) => { if (m.section === id) m.section = name; });
    }
    editing = secEdit = "";
    return commit(name);
  }
  const item = { id: id || newId(), title: field("title"), code: f.elements.code.value.replace(/^\n+|\s+$/g, ""), note: field("note"), section: f.elements.section.value };
  if (!item.title || !item.code) return toast("Add a title and some text");
  const at = mine.findIndex((m) => m.id === id);
  if (at < 0) mine.push(item); else mine[at] = item;
  editing = secEdit = "";
  commit(item.section);
});

// Import adds the sections and cards of a file made by Export; a card with the same id is replaced.
main.addEventListener("change", async (e) => {
  if (e.target.id !== "imp" || !e.target.files[0]) return;
  let n = -1;
  try { n = absorb(JSON.parse(await e.target.files[0].text())); } catch (err) { /* not JSON */ }
  if (n < 0) return toast("Not a file made by Export");
  toast(`Imported ${n} ${n === 1 ? "card" : "cards"}`);
  commit();
});

document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
    e.preventDefault();
    q.focus();
    q.select();
  } else if (e.key === "Escape" && document.activeElement.closest("form.edit")) {
    editing = secEdit = "";
    route();
  } else if (e.key === "Escape" && (typing || location.hash.startsWith("#/search"))) {
    q.value = "";
    q.blur();
    location.hash = backTo || "#/search";
  } else if (e.key === "Enter" && document.activeElement.matches("pre[data-i]")) {
    copy(document.activeElement);
  }
});

$("#libs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-group]");
  if (!b) return;
  nav(b.dataset.group);
  $(`#libs [data-group="${CSS.escape(navGroup)}"]`).focus();
});

$("#theme").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.theme = theme;
  setTheme(theme);
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (!localStorage.theme) setTheme(e.matches ? "dark" : "light");
});
setTheme(document.documentElement.dataset.theme);

// the top bar changes height when the libraries wrap: the rail stays right below it
new ResizeObserver(() => document.documentElement.style.setProperty("--top", $("#top").offsetHeight + "px")).observe($("#top"));

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");

load();
