"use strict";
// Your own topics (logins, paths, notes). They live only in this browser's localStorage: never in the repository.
// A topic is a library of your own: it has sections, and each section has cards. Loaded after app.js.

const STORE = "codeTemplater.private";
const OWN_HUE = { h: 112, k: 0.12 };
let topics = [], mine = [];      // topics: { name, sections: [names] }; mine: the cards, each with its topic and section
let editing = "", naming = null; // the open form: a card (its id, or "new") or a name ({ kind: "topic" | "section", old })
let at = { topic: null, section: "" }; // what is on the page
let shown = "";                  // the address last drawn

/* ---------- data ---------- */

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const isName = (s) => typeof s === "string" && !!slug(s); // a name needs letters or numbers: the address is made from it
const same = (a, b) => slug(a) === slug(b);
const cardsWord = (n) => `${n} ${n === 1 ? "card" : "cards"}`;
const topicOf = (name) => topics.find((t) => same(t.name, name)) || topics[topics.push({ name: name.trim(), sections: [] }) - 1];
const sectionOf = (topic, name) => topic.sections.find((s) => same(s, name)) || (topic.sections.push(name.trim()), name.trim());

// Reads topics and cards from the storage or from an imported file. The two older formats
// (a plain list of cards, and sections without a topic) go to a topic called "My cards".
// A card with a known id is replaced. Returns the number of cards read, or -1 when it is not such a file.
function absorb(raw) {
  const list = (x) => (Array.isArray(x) ? x : []);
  const cards = Array.isArray(raw) ? raw : raw && raw.cards;
  const named = raw && raw.topics, loose = raw && raw.sections;
  if (![cards, named, loose].some((x) => Array.isArray(x))) return -1;
  for (const t of list(named)) {
    if (!t || !isName(t.name)) continue;
    const topic = topicOf(t.name);
    list(t.sections).filter(isName).forEach((s) => sectionOf(topic, s));
  }
  list(loose).filter(isName).forEach((s) => sectionOf(topicOf("My cards"), s));
  const left = new Set(); // topics that a replaced card moved out of
  let count = 0;
  for (const m of list(cards)) {
    if (!m || typeof m.title !== "string" || typeof m.code !== "string" || !m.title.trim() || !m.code.trim()) continue;
    const topic = topicOf(isName(m.topic) ? m.topic : "My cards");
    const c = {
      id: String(m.id || newId()), title: m.title.trim(), code: m.code, note: typeof m.note === "string" ? m.note.trim() : "",
      topic: topic.name, section: sectionOf(topic, isName(m.section) ? m.section : "General"),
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
  topics.forEach((t) => t.sections.length || t.sections.push("General")); // a topic always has a section
  return count;
}
try { absorb(JSON.parse(localStorage[STORE] || "[]")); } catch (e) { /* unreadable: start empty */ }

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

const address = (topic, section) => "#/private" + (topic ? "/" + slug(topic) + (section ? "/" + slug(section) : "") : "");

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

function nameForm() {
  if (!naming) return "";
  const { kind, old } = naming;
  return `<form class="edit name" data-kind="${kind}">
<label>${cap(kind)} name<input name="name" value="${esc(old)}" required autocomplete="off" placeholder="${kind === "topic" ? "e.g. HPC, Servers, Thesis" : "e.g. Cluster access"}"></label>
${formEnd()}</form>`;
}

function cardForm(m) {
  const places = topics.map((t, i) => `<optgroup label="${esc(t.name)}">${t.sections.map((s, j) =>
    `<option value="${i}:${j}"${t === at.topic && s === (m.section || at.section) ? " selected" : ""}>${esc(s)}</option>`).join("")}</optgroup>`).join("");
  return `<form class="edit" data-id="${esc(m.id || "")}">
<label>Title<input name="title" value="${esc(m.title || "")}" required autocomplete="off" placeholder="What it is for, e.g. Log in to the school cluster"></label>
<label>Text or code<textarea name="code" rows="4" required spellcheck="false" placeholder="ssh name@cluster.example.edu">${esc(m.code || "")}</textarea></label>
<label>Note <small>(optional)</small><input name="note" value="${esc(m.note || "")}" autocomplete="off"></label>
<label>Section<select name="place">${places}</select></label>
<p class="hint">Saved only in this browser. Keep passwords out.</p>
${formEnd()}</form>`;
}

// The Private page itself: your topics, and the backup.
const overviewPage = () => `<div class="private hue" style="${hue(OWN_HUE)}"><div class="pane">
<h1><span>Private</span></h1>
<p class="lead">Your own topics: logins, folders, anything personal. They are saved only in this browser, on this device, and never go to GitHub. Anyone who can open this browser profile can read them, so keep passwords out (use an SSH key or a password manager). Clearing the site's data deletes them: use Export to keep a copy.</p>
<div class="tools">${btn("addtopic", "New topic", "primary")}<button class="btn" type="button" data-act="export"${topics.length ? "" : " disabled"}>Export</button>
${btn("import", "Import")}<input id="imp" type="file" accept=".json,application/json" hidden></div>
${nameForm()}
${topics.length
    ? `<div class="index flush"><div class="group">${LIBS.filter((l) => l.own).map(entry).join("")}</div></div>`
    : '<p class="empty">No topics yet. A topic is a tab of your own, like HPC or Servers, with its own sections and cards. Start with New topic.</p>'}</div></div>`;

// One topic, laid out like a library: the rail of its sections and the cards of one of them.
function topicPage(lib, topic, section) {
  const here = lib.cards.filter((c) => c.stage === section);
  const tools = (m) => `<div class="actions" data-id="${esc(m.id)}">${btn("edit", "Edit")}${btn("del", "Delete")}</div>`;
  return `<div class="libview private hue" style="${hue(lib)}">
<nav class="rail" aria-label="${esc(topic.name)} sections"><ol>${topic.sections.map((s) =>
    `<li><a href="${address(topic.name, s)}" aria-current="${s === section}">${esc(s)}<small>${lib.cards.filter((c) => c.stage === s).length}</small></a></li>`).join("")}</ol>
${btn("addsection", "New section")}</nav>
<div class="pane"><h1><span>${esc(topic.name)}</span> ${esc(section)}</h1>
<div class="tools">${btn("add", "New card", "primary")}${btn("rensection", "Rename section")}${topic.sections.length > 1 ? btn("delsection", "Delete section") : ""}
<span class="far">${btn("rentopic", "Rename topic")}${btn("deltopic", "Delete topic")}</span></div>
${nameForm()}
<div class="grid">${editing === "new" ? cardForm({}) : ""}${here.map((c) => (c.mine.id === editing ? cardForm(c.mine) : card(c, false, tools(c.mine)))).join("")}</div>
${here.length || editing === "new" ? "" : '<p class="empty">This section is empty. Add a card with New card.</p>'}</div></div>`;
}

function viewPrivate(topicSlug, sectionSlug) {
  const topic = topics.find((t) => slug(t.name) === topicSlug) || null;
  const lib = topic && byId["private/" + slug(topic.name)];
  let section = "";
  if (topic) {
    section = topic.sections.find((s) => slug(s) === sectionSlug)
      || (topic.sections.includes(lastStage[lib.id]) ? lastStage[lib.id] : topic.sections[0]);
    lastStage[lib.id] = section;
  }
  at = { topic, section };
  q.value = "";
  mark(topic ? lib.id : "", OWN);
  backTo = address(topic && topic.name, section);
  document.title = topic ? `${topic.name}: ${section}` : OWN;
  const again = shown === backTo && !!main.querySelector(".private"); // redrawn after a change: keep the scroll position
  shown = backTo;
  main.innerHTML = topic ? topicPage(lib, topic, section) : overviewPage();
  const f = main.querySelector("form.edit");
  if (f) { f.elements[0].focus(); f.scrollIntoView({ block: "nearest" }); }
  else if (!again) window.scrollTo(0, 0);
}

/* ---------- actions ---------- */

const closeForm = () => { editing = ""; naming = null; };

// "+ New topic" in the top bar: opens the form on the Private page.
function newTopic() {
  if (location.hash !== "#/private") history.pushState(null, "", "#/private");
  closeForm();
  naming = { kind: "topic", old: "" };
  route();
}

function download() {
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([JSON.stringify({ topics, cards: mine }, null, 2)], { type: "application/json" })),
    download: "code-templater-private.json",
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// The buttons of the private pages.
function act(what, id) {
  const { topic, section } = at;
  if (/^(add|edit|addtopic|rentopic|addsection|rensection)$/.test(what)) closeForm(); // one form at a time
  if (what === "add") editing = "new";
  else if (what === "edit") editing = id;
  else if (what === "addtopic") naming = { kind: "topic", old: "" };
  else if (what === "rentopic") naming = { kind: "topic", old: topic.name };
  else if (what === "addsection") naming = { kind: "section", old: "" };
  else if (what === "rensection") naming = { kind: "section", old: section };
  else if (what === "cancel") closeForm();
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
    return commit("#/private");
  }
  route();
}

// A new topic or section, or the new name of this one.
function saveName(name) {
  const { kind, old } = naming, { topic } = at;
  if (!isName(name)) return toast("Use letters or numbers in the name");
  const taken = kind === "topic" ? topics.map((t) => t.name) : topic.sections;
  if (taken.some((x) => x !== old && same(x, name))) return toast(`There is already a ${kind} with that name`);
  naming = null;
  if (kind === "topic") {
    if (!old) topics.push({ name, sections: ["General"] });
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

main.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, field = (n) => f.elements[n].value.trim();
  if (f.dataset.kind) return saveName(field("name"));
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
main.addEventListener("change", async (e) => {
  if (e.target.id !== "imp" || !e.target.files[0]) return;
  let n = -1;
  try { n = absorb(JSON.parse(await e.target.files[0].text())); } catch (err) { /* not JSON */ }
  if (n < 0) return toast("Not a file made by Export");
  toast(`Imported ${cardsWord(n)}`);
  commit();
});
