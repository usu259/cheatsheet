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

// The code of a card with its colours: comments, strings, placeholders and the arguments explained beside it.
function codeHTML(c) {
  const lib = byId[c.lib], cm = lib.cm || "#";
  const explained = new Set((c.args || []).flatMap(([name]) => name.split(", ")));
  const marks = (s) => esc(s).replace(PH, (m, p) => (p === undefined ? "{{" : `<mark>${p}</mark>`));
  const ph = String.raw`\{\{(?!\{).+?\}\}`;
  const str = (quote) => `${quote}(?:\\\\.|${ph}|[^${quote}\\\\\\n])*${quote}`;
  // in MATLAB a quote after a name or a bracket is a transpose; private cards may be plain text, with apostrophes
  const strings = lib.own ? "(?!)" : `${str('"')}|${lib.cm === "%" ? "(?<![\\w)\\]}.'])" : ""}${str("'")}`;
  const token = new RegExp(`(?<cm>(?<=^|\\s)(?:${cm})(?:\\s.*)?$)|(?<ph>\\\\\\{\\{|${ph})|(?<s>${strings})|(?<a>[A-Za-z_]\\w*)(?=\\s*=(?!=))`, "g"); // "# comment", not "#SBATCH" or "#!/bin/bash"
  const colour = (l) => {
    let html = "", at = 0;
    for (const m of l.matchAll(token)) {
      const g = m.groups, text = marks(m[0]);
      html += esc(l.slice(at, m.index));
      html += g.cm ? `<span class="cm">${text}</span>` : g.s ? `<span class="s">${text}</span>`
        : g.a && explained.has(g.a) ? `<span class="a">${text}</span>` : text;
      at = m.index + m[0].length;
    }
    return html + esc(l.slice(at));
  };
  // in Python the imports are quieter than the rest, unless the card is only about them
  const lines = c.code.split("\n"), isImport = (l) => lib.group === "Python" && /^(from\s.+\s)?import\s/.test(l);
  const quiet = lines.some((l) => l.trim() && !isImport(l));
  // a long line that wraps is indented further than the line it starts from (--i = leading spaces)
  return lines.map((l) => `<span class="ln${quiet && isImport(l) ? " imp" : ""}" style="--i:${l.match(/^ */)[0].length}">${colour(l) || " "}</span>`).join("");
}
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

let LIBS = [], CARDS = [];
const byId = {}, lastStage = {}, PROBLEMS = [];
let backTo = "", only = "", navLib = "";
const OWN = "Private"; // the group of your own topics (private.js): in the menu even when it is empty

// What the search looks at: the title, then verb and keywords, then the code.
const indexCard = (c, lib) => {
  c.n = {
    title: norm(c.title),
    keys: norm([c.verb, c.keys, c.stage, lib.name, lib.id].join(" ")),
    code: norm([codeText(c.code), c.note, c.title, c.keys, ...(c.args || []).flat()].join(" ")),
  };
};

/* ---------- content ---------- */

// "## Stage", "### Card title", "verb: x", "search: a, b", a ``` code block, "arg: name = meaning", then the note.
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
    if (raw.startsWith("### ")) { close(); card = { lib: lib.id, stage, title: line.slice(4).trim(), verb: "", keys: "", blocks: [], args: [], note: [] }; }
    else if (raw.startsWith("## ")) { close(); stage = line.slice(3).trim(); }
    else if (!card || !line) continue;
    else if (line.startsWith("```")) inCode = true;
    else if ((m = /^(verb|search):\s*(.*)$/i.exec(line))) card[m[1].toLowerCase() === "verb" ? "verb" : "keys"] = m[2].trim().toLowerCase();
    else if ((m = /^arg:\s*(.+?) = (.+)$/.exec(line))) card.args.push([m[1], m[2]]);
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
  refreshPrivate(); // adds your own topics (private.js)
  route();
}

/* ---------- views ---------- */

// The main arguments of the function on the card. Private cards have none.
const argList = (args) => (args && args.length
  ? `<dl class="args">${args.map(([name, text]) => `<div><dt>${esc(name)}</dt><dd>${inline(text)}</dd></div>`).join("")}</dl>` : "");

// What it is for and what the arguments do on the left, the code on the right.
const card = (c, where, tools = "") => `<article class="card hue" style="${hue(byId[c.lib])}">
<div class="say"><h3>${esc(c.title)}</h3>${where && c.stage ? `<a class="where" href="#/${c.lib}/${slug(c.stage)}">${esc(c.stage)}</a>` : ""}${argList(c.args)}${c.note ? `<p class="note">${inline(c.note)}</p>` : ""}${tools}</div>
<pre tabindex="0" data-i="${c.i}" title="Click to copy">${codeHTML(c)}</pre></article>`;

// A library with its stages, on the home page.
const entry = (l) => `<div class="entry hue" style="${hue(l)}">
<h3><a href="#/${l.id}">${esc(l.name)}</a></h3>
<ul>${l.stages.map((s) => `<li><a href="#/${l.id}/${slug(s)}">${esc(s)}</a></li>`).join("")}</ul></div>`;

const problems = (list) => (list.length
  ? `<div class="problems"><strong>${list.length} ${list.length === 1 ? "card to fix" : "cards to fix"}</strong><ul>${list.map((p) => `<li>${esc(p.msg)}</li>`).join("")}</ul></div>`
  : "");

const groups = () => [...new Set([...LIBS.map((l) => l.group), OWN])];
const subsOf = (list) => [...new Set(list.map((l) => l.sub).filter(Boolean))];

// The menu under the button at the top left: every library, one row for each group or subsection.
function nav() {
  const link = (l) => `<a class="lib hue" style="${hue(l)}" href="#/${l.id}"${l.id === navLib ? ' aria-current="page"' : ""}>${esc(l.name)}</a>`;
  const set = (name, list, cls = "", end = "") => `<div class="set ${cls}"><h2>${esc(name)}</h2><div class="members">${list.map(link).join("")}${end}</div></div>`;
  $("#libs").innerHTML = groups().map((g) => {
    const members = LIBS.filter((l) => l.group === g);
    return set(g, members.filter((l) => !l.sub), "", g === OWN ? ownTools() : "")
      + subsOf(members).map((s) => set(s, members.filter((l) => l.sub === s), "sub")).join("");
  }).join("");
}

function menu(open) {
  $("#libs").hidden = !open;
  $("#pick").setAttribute("aria-expanded", open);
}

// The button says which library is on the page.
function mark(libId) {
  navLib = libId;
  const l = byId[libId], b = $("#pick");
  b.className = l ? "hue" : "";
  b.style.cssText = l ? hue(l) : "";
  const where = l ? [l.group, l.sub].filter((x) => x && x !== l.name).join(", ") : "";
  b.innerHTML = l ? esc(l.name) + (where ? `<small>${esc(where)}</small>` : "") : "Libraries";
  nav();
}

// The stages of a library, or the sections of a topic, in a row under the bar.
const tabs = (label, list, href, current, end = "") => `<nav class="tabs" aria-label="${esc(label)}"><ol>${list.map((s) =>
  `<li><a href="${href(s)}" aria-current="${s === current}">${esc(s)}</a></li>`).join("")}</ol>${end}</nav>`;

function viewLib(lib, stageSlug) {
  const stage = lib.stages.find((s) => slug(s) === stageSlug) || lastStage[lib.id] || lib.stages[0];
  lastStage[lib.id] = stage;
  backTo = `#/${lib.id}/${slug(stage || "")}`;
  q.value = "";
  mark(lib.id);
  document.title = stage ? `${lib.name}: ${stage}` : lib.name;
  const next = lib.stages[lib.stages.indexOf(stage) + 1];
  main.innerHTML = `<div class="libview hue" style="${hue(lib)}">
<h1 class="unseen">${esc(lib.name)}: ${lib.flow ? "workflow" : esc(stage || "")}</h1>
${tabs(`${lib.name} stages`, lib.stages, (s) => `#/${lib.id}/${slug(s)}`, stage)}
<div class="rows">${lib.flow ? flow(lib) : `${lib.cards.filter((c) => c.stage === stage).map((c) => card(c)).join("")}
${next ? `<a class="next" href="#/${lib.id}/${slug(next)}">Next stage: ${esc(next)}</a>` : ""}`}
${problems(PROBLEMS.filter((p) => p.lib === lib.id))}</div></div>`;
  window.scrollTo(0, 0);
  document.documentElement.style.setProperty("--tabs", main.querySelector(".tabs").offsetHeight + "px"); // a step stops below the stages
  if (lib.flow && stage !== lib.stages[0]) document.getElementById(slug(stage)).scrollIntoView();
}

// a workflow: every step on one page, in order; together the cards are one script
const flow = (lib) => `<div class="tools"><button class="btn primary" data-flow="${lib.id}">Copy the whole script</button></div>
${lib.stages.map((s) => `<section class="flow" id="${slug(s)}"><h2>${esc(s)}</h2>
${lib.cards.filter((c) => c.stage === s).map((c) => card(c)).join("")}</section>`).join("")}`;
const flowText = (lib) => lib.cards.map((c) => `# ${c.title}\n${codeText(c.code)}`).join("\n\n") + "\n";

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
  const verbs = `<nav class="verbs" aria-label="Verbs">${VERBS.filter((v) => used.has(v)).map((v) =>
    `<a href="#/search/${v}" aria-current="${norm(query.trim()) === v}">${cap(v)}</a>`).join("")}</nav>`;

  if (!query.trim()) {
    const shelf = (list) => list.map(entry).join("");
    main.innerHTML = verbs + `<div class="index">${groups().map((g) => {
      const members = LIBS.filter((l) => l.group === g);
      return `<section><h2>${esc(g)}</h2>${shelf(members.filter((l) => !l.sub))}${subsOf(members).map((s) =>
        `<p class="subhead">${esc(s)}</p>${shelf(members.filter((l) => l.sub === s))}`).join("")}${
        g === OWN ? `<p class="lead">Your own topics: logins, folders, notes. They stay only in this browser and never go to GitHub, so keep passwords out and use Export (in the Libraries menu, under Private) to keep a copy.</p>${
          members.length ? "" : '<button type="button" class="btn" data-new>+ New topic</button>'}` : ""}</section>`;
    }).join("")}</div>` + problems(PROBLEMS);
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
<div class="rows">${shown.map((id) => `<section class="hit hue" style="${hue(byId[id])}"><h2><a href="#/${id}">${esc(byId[id].name)}</a></h2>${
        res.filter((c) => c.lib === id).map((c) => card(c, true)).join("")}</section>`).join("")}</div>`
    : `<p class="empty">No cards for "${esc(query)}". Try one of the verbs above, or the name of a function.</p>`);
}

function route() {
  let parts;
  try { parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent); }
  catch (e) { parts = [""]; }
  if (parts[0] === "private") return viewPrivate(parts[1] || "", parts[2] || "");
  const lib = byId[parts[0]];
  if (lib) viewLib(lib, parts[1] || "");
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

const cardText = (pre) => codeText(CARDS[pre.dataset.i].code);
async function copy(text) {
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

window.addEventListener("hashchange", () => { closeForm(); menu(false); route(); });

q.addEventListener("input", () => {
  menu(false);
  const h = "#/search/" + encodeURIComponent(q.value);
  if (location.hash.startsWith("#/search")) { history.replaceState(null, "", h); route(); }
  else location.hash = h;
});

main.addEventListener("click", (e) => {
  const pre = e.target.closest("pre[data-i]");
  if (pre && !String(getSelection())) return copy(cardText(pre));
  if (e.target.closest("button[data-new]")) return newTopic();
  const b = e.target.closest("button[data-only]");
  if (b) { only = b.dataset.only; route(); }
  const f = e.target.closest("button[data-flow]");
  if (f) return copy(flowText(byId[f.dataset.flow]));
  const a = e.target.closest("button[data-act]");
  if (a) act(a.dataset.act, (a.closest("[data-id]") || a).dataset.id);
});

document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
    e.preventDefault();
    q.focus();
    q.select();
  } else if (e.key === "Escape" && document.activeElement.closest("form.edit")) {
    cancelForm();
  } else if (e.key === "Escape" && !$("#libs").hidden) {
    menu(false);
    $("#pick").focus();
  } else if (e.key === "Escape" && (typing || location.hash.startsWith("#/search"))) {
    q.value = "";
    q.blur();
    location.hash = backTo || "#/search";
  } else if (e.key === "Enter" && document.activeElement.matches("pre[data-i]")) {
    copy(cardText(document.activeElement));
  }
});

$("#pick").addEventListener("click", () => {
  const open = $("#libs").hidden;
  menu(open);
  if (open) ($("#libs [aria-current]") || $("#libs a")).focus(); // the keyboard goes on from the library on the page
});

$("#libs").addEventListener("click", (e) => {
  if (e.target.closest("a")) return menu(false);
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-new")) newTopic();
  else if (b.dataset.act) act(b.dataset.act); // Export, Import, Cancel (private.js)
});

// a press anywhere else closes the menu
document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#top")) menu(false); });

$("#theme").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.theme = theme;
  setTheme(theme);
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (!localStorage.theme) setTheme(e.matches ? "dark" : "light");
});
setTheme(document.documentElement.dataset.theme);

// the top bar changes height when it wraps: the stages stay right below it
new ResizeObserver(() => document.documentElement.style.setProperty("--top", $("#top").offsetHeight + "px")).observe($("#top"));

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");

load();
