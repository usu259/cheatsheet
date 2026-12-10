"use strict";
// Your own topics (logins, paths, notes). They live only in this browser's localStorage: never in the repository.
// A topic is a library of your own: it has sections, and each section has cards. Loaded after app.js.

const STORE = "codeTemplater.private";
const OWN_HUE = { h: 112, k: 0.12 };
let topics = [], mine = [];      // topics: { name, sections: [names] }; mine: the cards, each with its topic and section
let editing = "", naming = null; // the open form in the page: a card (its id, or "new") or a name ({ kind, old }; old is "" for a new section)
let addingTopic = false;         // the name box of a new topic, at the end of the Private row in the top bar
let at = { topic: null, section: "" }; // what is on the page
let shown = "";                  // the address last drawn

/* ---------- data ---------- */

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const isName = (s) => typeof s === "string" && !!slug(s); // a name needs letters or numbers: the address is made from it
const same = (a, b) => slug(a) === slug(b);
const cardsWord = (n) => `${n} ${n === 1 ? "card" : "cards"}`;
const topicOf = (name) => topics.find((t) => same(t.name, name)) || topics[topics.push({ name: name.trim(), sections: [] }) - 1];
const sectionOf = (topic, name) => topic.sections.find((s) => same(s, name)) || (topic.sections.push(name.trim()), name.trim());

// Reads topics and cards from the storage or from a file made by Export: { topics: [{ name, sections }], cards }.
// A card with a known id is replaced; a topic that this leaves empty is removed.
// Returns the number of cards read, or -1 when it is not such a file.
function absorb(raw) {
  if (!raw || !Array.isArray(raw.topics) || !Array.isArray(raw.cards)) return -1;
  for (const t of raw.topics) {
    if (!t || !isName(t.name)) continue;
    const topic = topicOf(t.name);
    (Array.isArray(t.sections) ? t.sections : []).filter(isName).forEach((s) => sectionOf(topic, s));
  }
  const left = new Set(); // topics that a replaced card moved out of
  let count = 0;
  for (const m of raw.cards) {
    if (!m || ![m.title, m.code].every((x) => typeof x === "string" && x.trim()) || !isName(m.topic) || !isName(m.section)) continue;
    const topic = topicOf(m.topic);
    const c = {
      id: String(m.id || newId()), title: m.title.trim(), code: m.code, note: typeof m.note === "string" ? m.note.trim() : "",
      topic: topic.name, section: sectionOf(topic, m.section),
    };
    const k = mine.findIndex((x) => x.id === c.id);
    if (k < 0) mine.push(c);
    else {
      if (mine[k].topic !== c.topic) left.add(mine[k].topic);
      mine[k] = c;
    }
    count++;
  }
  topics = topics.filter((t) => !left.has(t.name) || mine.some((m) => m.topic === t.name));
  return count;
}
try { absorb(JSON.parse(localStorage[STORE] || "null")); } catch (e) { /* unreadable: start empty */ }

// Each topic becomes a library of the group "Private", so the top bar, search and copy work on it too.
function refreshPrivate() {
  LIBS = LIBS.filter((l) => !l.own);
  Object.keys(byId).forEach((k) => byId[k].own && delete byId[k]);
  for (const t of topics) {
    const lib = { id: "private/" + slug(t.name), name: t.name, group: OWN, ...OWN_HUE, own: true, stages: [...t.sections] };
    lib.cards = mine.filter((m) => m.topic === t.name).map((m) => {
      const c = { lib: lib.id, stage: m.section, title: m.title, verb: "", keys: "", code: m.code, note: m.note, mine: m };
      indexCard(c, lib);
      return c;
    });
    LIBS.push(lib);
    byId[lib.id] = lib;
  }
  CARDS = LIBS.flatMap((l) => l.cards);
  CARDS.forEach((c, i) => (c.i = i));
}

const address = (topic, section) => "#/private/" + slug(topic) + (section ? "/" + slug(section) : "");

// Saves, redraws and, if given, goes to the address `to`.
function commit(to) {
  try { localStorage[STORE] = JSON.stringify({ topics, cards: mine }); } catch (e) { toast("The browser could not store it"); }
  refreshPrivate();
  if (to) history.replaceState(null, "", to);
  route();
}

/* ---------- views ---------- */

const btn = (what, label, cls = "") => `<button class="btn ${cls}" type="button" data-act="${what}">${label}</button>`;
const formEnd = () => `<div class="actions"><button class="btn primary" type="submit">Save</button>${btn("cancel", "Cancel")}</div>`;

// The box that names a new topic (top bar) or a new section (rail): Enter adds it, Esc closes it.
const nameBox = (kind, hint, cancel = true) => `<form class="edit inline" data-kind="${kind}">
<input name="name" required autocomplete="off" aria-label="Name of the new ${kind}" placeholder="${hint}">
<button type="submit" class="tool">Add</button>${cancel ? '<button type="button" class="tool" data-act="cancel">Cancel</button>' : ""}</form>`;

// The end of the Private row in the top bar (drawn by nav in app.js): a new topic, and the backup.
const ownTools = () => (addingTopic ? nameBox("topic", "Topic name, e.g. HPC") : '<button type="button" class="add" data-new>+ New topic</button>')
  + `<span class="backup"><button type="button" class="tool" data-act="export"${topics.length ? "" : " disabled"}>Export</button>`
  + '<button type="button" class="tool" data-act="import">Import</button></span>';

// Renaming the topic or the section on the page.
function renameForm() {
  if (!naming || !naming.old) return "";
  const { kind, old } = naming;
  return `<form class="edit name" data-kind="${kind}">
<label>${cap(kind)} name<input name="name" value="${esc(old)}" required autocomplete="off"></label>
${formEnd()}</form>`;
}

function cardForm(m) {
  const places = topics.map((t, i) => (t.sections.length ? `<optgroup label="${esc(t.name)}">${t.sections.map((s, j) =>
    `<option value="${i}:${j}"${t === at.topic && s === (m.section || at.section) ? " selected" : ""}>${esc(s)}</option>`).join("")}</optgroup>` : "")).join("");
  return `<form class="edit" data-id="${esc(m.id || "")}">
<label>Title<input name="title" value="${esc(m.title || "")}" required autocomplete="off" placeholder="What it is for, e.g. Log in to the school cluster"></label>
<label>Text or code<textarea name="code" rows="4" required spellcheck="false" placeholder="ssh name@cluster.example.edu">${esc(m.code || "")}</textarea></label>
<label>Note <small>(optional)</small><input name="note" value="${esc(m.note || "")}" autocomplete="off"></label>
<label>Section<select name="place">${places}</select></label>
<p class="hint">Saved only in this browser. Keep passwords out.</p>
${formEnd()}</form>`;
}

// One topic, laid out like a library: the rail of its sections and the cards of one of them.
// A new topic has no sections yet: the rail asks for the first one.
function topicPage(lib, topic, section) {
  const first = !topic.sections.length;
  const here = lib.cards.filter((c) => c.stage === section);
  const tools = (m) => `<div class="actions" data-id="${esc(m.id)}">${btn("edit", "Edit")}${btn("del", "Delete")}</div>`;
  const newSection = first || (naming && naming.kind === "section" && !naming.old);
  return `<div class="libview private hue" style="${hue(lib)}">
<nav class="rail" aria-label="${esc(topic.name)} sections"><ol>${topic.sections.map((s) =>
    `<li><a href="${address(topic.name, s)}" aria-current="${s === section}">${esc(s)}<small>${lib.cards.filter((c) => c.stage === s).length}</small></a></li>`).join("")}</ol>
${newSection ? nameBox("section", first ? "First section" : "Section name", !first) : btn("addsection", "New section")}</nav>
<div class="pane"><h1><span>${esc(topic.name)}</span> ${esc(section)}</h1>
<div class="tools">${first ? "" : btn("add", "New card", "primary") + btn("rensection", "Rename section") + btn("delsection", "Delete section")}
<span class="far">${btn("rentopic", "Rename topic")}${btn("deltopic", "Delete topic")}</span></div>
${renameForm()}
<div class="grid">${editing === "new" ? cardForm({}) : ""}${here.map((c) => (c.mine.id === editing ? cardForm(c.mine) : card(c, false, tools(c.mine)))).join("")}</div>
${first
    ? '<p class="empty">Name the first section on the left, for example Cluster access. Your topics are saved only in this browser and never go to GitHub: keep passwords out, and use Export at the top to keep a copy.</p>'
    : here.length || editing === "new" ? "" : '<p class="empty">This section is empty. Add a card with New card.</p>'}</div></div>`;
}

function viewPrivate(topicSlug, sectionSlug) {
  const topic = topics.find((t) => slug(t.name) === topicSlug);
  if (!topic) { // #/private alone, or a topic that is gone: the home page, with your topics in the bar
    navGroup = OWN;
    navSub = "";
    shown = "";
    return viewSearch("");
  }
  const lib = byId["private/" + slug(topic.name)];
  const section = topic.sections.find((s) => slug(s) === sectionSlug)
    || (topic.sections.includes(lastStage[lib.id]) ? lastStage[lib.id] : topic.sections[0]) || "";
  lastStage[lib.id] = section;
  at = { topic, section };
  q.value = "";
  mark(lib.id);
  backTo = address(topic.name, section);
  document.title = section ? `${topic.name}: ${section}` : topic.name;
  const again = shown === backTo && !!main.querySelector(".private"); // redrawn after a change: keep the scroll position
  shown = backTo;
  main.innerHTML = topicPage(lib, topic, section);
  const f = main.querySelector("form.edit");
  if (f) { f.elements[0].focus(); f.scrollIntoView({ block: "nearest" }); }
  else if (!again) window.scrollTo(0, 0);
}

/* ---------- actions ---------- */

const closeForm = () => { editing = ""; naming = null; addingTopic = false; };

// Esc or Cancel. The box in the top bar closes without redrawing the page under it.
function cancelForm() {
  const bar = addingTopic;
  closeForm();
  if (bar && !location.hash.startsWith("#/private/")) nav(navGroup, navSub);
  else route();
  if (bar) $("#libs [data-new]").focus();
}

// "+ New topic": the name box takes its place in the top bar.
function newTopic() {
  closeForm();
  addingTopic = true;
  if (location.hash.startsWith("#/private/")) route(); // closes a form open on the page
  else nav(OWN);
  $("#libs form input").focus();
}

function download() {
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([JSON.stringify({ topics, cards: mine }, null, 2)], { type: "application/json" })),
    download: "code-templater-private.json",
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// The buttons of the private pages, and Export and Import in the top bar.
function act(what, id) {
  const { topic, section } = at;
  if (/^(add|edit|rentopic|addsection|rensection)$/.test(what)) closeForm(); // one form at a time
  if (what === "add") editing = "new";
  else if (what === "edit") editing = id;
  else if (what === "rentopic") naming = { kind: "topic", old: topic.name };
  else if (what === "addsection") naming = { kind: "section", old: "" };
  else if (what === "rensection") naming = { kind: "section", old: section };
  else if (what === "cancel") return cancelForm();
  else if (what === "import") return $("#imp").click();
  else if (what === "export") return download();
  else if (what === "del") {
    const m = mine.find((x) => x.id === id);
    if (!m || !confirm(`Delete "${m.title}"?`)) return;
    mine = mine.filter((x) => x !== m);
    return commit();
  } else if (what === "delsection") {
    const gone = mine.filter((m) => m.topic === topic.name && m.section === section);
    if (!confirm(`Delete the section "${section}"${gone.length ? ` and its ${cardsWord(gone.length)}` : ""}?`)) return;
    mine = mine.filter((m) => !gone.includes(m));
    topic.sections = topic.sections.filter((s) => s !== section);
    return commit(address(topic.name));
  } else if (what === "deltopic") {
    const gone = mine.filter((m) => m.topic === topic.name);
    if (!confirm(`Delete the topic "${topic.name}"${gone.length ? ` and its ${cardsWord(gone.length)}` : ""}?`)) return;
    mine = mine.filter((m) => !gone.includes(m));
    topics = topics.filter((t) => t !== topic);
    navGroup = OWN;
    navSub = "";
    return commit("#/");
  }
  route();
}

// A new topic or section, or the new name of the one on the page.
function saveName(kind, name) {
  const old = naming && naming.kind === kind ? naming.old : "", { topic } = at;
  if (!isName(name)) return toast("Use letters or numbers in the name");
  const taken = kind === "topic" ? topics.map((t) => t.name) : topic.sections;
  if (taken.some((x) => x !== old && same(x, name))) return toast(`There is already a ${kind} with that name`);
  closeForm();
  if (kind === "topic") {
    if (!old) topics.push({ name, sections: [] });
    else {
      mine.forEach((m) => { if (m.topic === old) m.topic = name; });
      topic.name = name;
    }
    return commit(address(name, old && at.section)); // a renamed topic stays on the same section
  }
  if (!old) topic.sections.push(name);
  else {
    mine.forEach((m) => { if (m.topic === topic.name && m.section === old) m.section = name; });
    topic.sections[topic.sections.indexOf(old)] = name;
  }
  commit(address(topic.name, name));
}

// The forms are in the page and in the top bar.
document.addEventListener("submit", (e) => {
  const f = e.target;
  if (!f.matches("form.edit")) return;
  e.preventDefault();
  const field = (n) => f.elements[n].value.trim();
  if (f.dataset.kind) return saveName(f.dataset.kind, field("name"));
  const [t, s] = field("place").split(":").map(Number);
  const item = {
    id: f.dataset.id || newId(), title: field("title"), code: f.elements.code.value.replace(/^\n+|\s+$/g, ""), note: field("note"),
    topic: topics[t].name, section: topics[t].sections[s],
  };
  if (!item.title || !item.code) return toast("Add a title and some text");
  const k = mine.findIndex((m) => m.id === item.id);
  if (k < 0) mine.push(item); else mine[k] = item;
  editing = "";
  commit(address(item.topic, item.section));
});

// Import adds the topics and cards of a file made by Export.
$("#imp").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = ""; // the same file can be chosen again
  if (!file) return;
  let n = -1;
  try { n = absorb(JSON.parse(await file.text())); } catch (err) { /* not JSON */ }
  if (n < 0) return toast("Not a file made by Export");
  toast(`Imported ${cardsWord(n)}`);
  commit();
});
