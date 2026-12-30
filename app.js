"use strict";
const TITLES = { "1bac": "1re année du bac", "2bac-sm": "2e année du bac, sciences maths", "2bac-sp": "2e année du bac, sciences physiques", "concours": "Concours d'accès" };
const AUDIO = /\.(m4a|mp3|ogg|opus|wav|flac)$/i;
// Files Internet Archive adds to every item.
const SYSTEM = /(_(meta|files|reviews)\.xml|_meta\.sqlite|_archive\.torrent|^__ia_thumb\.jpg)$/i;
const $ = (id) => document.getElementById(id);
const cache = new Map();
let shown = [];
let current = "";

function size(bytes) {
  const n = Number(bytes);
  if (!n) return "";
  return n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} Ko` : `${(n / 1e6).toFixed(1).replace(".", ",")} Mo`;
}

async function loadItem(id) {
  const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data.files)) throw new Error("item not found");
  return data.files
    .filter((f) => f.source === "original" && !SYSTEM.test(f.name))
    .map((f) => {
      const parts = f.name.split("/");
      const name = parts.pop();
      return {
        name,
        folder: parts.join(" / "),
        size: size(f.size),
        url: `https://archive.org/download/${encodeURIComponent(id)}/${f.name.split("/").map(encodeURIComponent).join("/")}`,
      };
    });
}

function loadOnce(key, start) {
  if (!cache.has(key)) {
    const p = start();
    p.catch(() => cache.delete(key)); // allow a retry on the next visit
    cache.set(key, p);
  }
  return cache.get(key);
}

const loadCatalog = (url) => loadOnce(url, async () => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
});

// One folder of a zip hosted on Internet Archive.
async function loadZip({ catalog, folder, skip = [] }) {
  const { base, files } = await loadCatalog(catalog);
  return files
    .filter((f) => f.path.startsWith(`${folder}/`) && !skip.some((s) => f.path.includes(s)))
    .map((f) => {
      const parts = f.path.slice(folder.length + 1).split("/");
      const name = parts.pop();
      return {
        name,
        folder: parts.map((p) => p.replace(/^\++/, "")).join(" / "),
        size: size(f.size),
        text: f.text,
        url: base + encodeURIComponent(f.path),
      };
    });
}

// A file stored in this repository: files/<section>/<folder>/<name>
function localFile({ path, size: bytes }) {
  const parts = path.split("/");
  const name = parts.pop();
  return {
    name,
    folder: parts.slice(2).join(" / "),
    size: size(bytes),
    url: path.split("/").map(encodeURIComponent).join("/"),
  };
}

const load = (id) => loadOnce(id, () => loadItem(id));

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const KINDS = [
  ["cours", "Supports de cours"],
  ["examen", "Examens"],
  ["cadre", "Cadres de référence"],
  ["note", "Conseils et liens"],
];
const SESSIONS = { N: "Normale", R: "Rattrapage" };

const plain = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function describe(f) {
  const place = BAC_ORGANIZE.organize(f);
  place.school = f.school || BAC_ORGANIZE.school(f);
  if (place.kind === "note" && place.module) place.kind = "cours";
  const kind = KINDS.find(([k]) => k === place.kind)[1];
  const words = [f.name, f.folder, kind, place.module, place.title, place.school, f.text, SESSIONS[place.session]];
  return { ...f, ...place, words: plain(words.filter(Boolean).join(" ")) };
}

// Every word must match. Single letters, such as N or R, must be a whole word.
function matcher(query) {
  const terms = plain(query).split(/\s+/).filter(Boolean);
  return (f) => {
    const whole = new Set(f.words.split(/[^\p{L}\p{N}]+/u));
    return terms.every((t) => (t.length === 1 ? whole.has(t) : f.words.includes(t)));
  };
}

const link = (f) => el("a", { href: f.url, target: "_blank", rel: "noopener", dir: "auto", title: `${f.name} (${f.size})`, textContent: f.title });

// A text note, shown on the page with its web addresses as links.
function note(f) {
  const parts = f.text.split(/(https?:\/\/\S+)/);
  return el("li", {}, el("strong", { textContent: f.title }),
    el("p", { className: "note" }, ...parts.map((p, i) => (i % 2
      ? el("a", { href: p, target: "_blank", rel: "noopener", textContent: p }) : p))));
}

function row(f) {
  if (f.text) return note(f);
  const li = el("li", {}, el("div", { className: "row" }, link(f), el("span", { className: "size", textContent: f.size })));
  if (AUDIO.test(f.name)) {
    const audio = el("audio", { controls: true, preload: "none", src: f.url });
    audio.setAttribute("aria-label", f.title);
    li.append(audio);
  }
  return li;
}

// Exams of one module: a line per year, a column per session.
function examTable(files) {
  const sessions = files.some((f) => f.session) ? ["N", "R"] : [""];
  const years = [...new Set(files.map((f) => f.year))].sort((a, b) => b - a);
  const head = el("tr", {}, ...["Année", ...sessions.map((s) => SESSIONS[s] || "Épreuve")]
    .map((t) => el("th", { scope: "col", textContent: t })));
  const lines = years.map((y) => el("tr", {}, el("th", { scope: "row", textContent: y }),
    ...sessions.map((s) => {
      const cell = files.filter((f) => f.year === y && f.session === s).sort((a, b) => a.order - b.order);
      return el("td", {}, ...(cell.length ? cell.map(link) : ["–"]));
    })));
  return el("table", {}, el("thead", {}, head), el("tbody", {}, ...lines));
}

function moduleBlock(module, files, open) {
  const loose = files.filter((f) => !f.year);
  const dated = files.filter((f) => f.year);
  const box = el("details", { open }, el("summary", { textContent: `${module} (${files.length})` }));
  if (loose.length) box.append(el("ul", {}, ...loose.map(row)));
  if (dated.length) box.append(examTable(dated));
  return box;
}

const byRank = (names) => (a, b) => names.indexOf(a) - names.indexOf(b);
const unique = (list, key) => [...new Set(list.map((f) => f[key]))];

// Headings for lessons, exams and so on, each with its modules.
function kindBlocks(list, tag, open) {
  return KINDS.flatMap(([kind, heading]) => {
    const files = list.filter((f) => f.kind === kind);
    if (!files.length) return [];
    const title = el(tag, { textContent: heading });
    if (kind === "note") return [title, el("ul", {}, ...files.map(row))];
    const modules = unique(files, "module").sort(byRank(BAC_ORGANIZE.MODULES));
    return [title, ...modules.map((m) => moduleBlock(m, files.filter((f) => f.module === m), open || modules.length === 1))];
  });
}

function schoolBlocks(list, open) {
  return unique(list, "school").sort(byRank(BAC_ORGANIZE.SCHOOLS)).map((s) => {
    const files = list.filter((f) => f.school === s);
    return el("details", { className: "school", open }, el("summary", { textContent: `${s} (${files.length})` }),
      el("div", {}, ...kindBlocks(files, "h4", open)));
  });
}

function count(list) {
  const notes = list.filter((f) => f.text).length;
  const say = (n, word) => (n ? [`${n} ${word}${n > 1 ? "s" : ""}`] : []);
  return [...say(list.length - notes, "fichier"), ...say(notes, "note")].join(" et ");
}

function draw() {
  const q = $("search").value.trim();
  const list = shown.filter(matcher(q));
  const bySchool = Boolean(window.BAC_SECTIONS?.[current]?.bySchool);
  $("files").replaceChildren(...(bySchool ? schoolBlocks : (l, o) => kindBlocks(l, "h3", o))(list, Boolean(q)));
  return list;
}

async function show() {
  const hash = decodeURIComponent(location.hash.slice(1));
  const section = Object.hasOwn(TITLES, hash) ? hash : "1bac";
  if (section === current) return;
  current = section;
  shown = [];
  $("search").value = "";
  $("search-box").hidden = true;
  $("files").replaceChildren();
  $("title").textContent = TITLES[section];
  for (const a of document.querySelectorAll("nav a")) {
    if (a.dataset.section === section) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  const { items = [], files = [], zips = [], notes = [], hint = "" } = window.BAC_SECTIONS?.[section] ?? {};
  $("hint").textContent = hint;
  if (!items.length && !files.length && !zips.length && !notes.length) {
    $("status").textContent = "Les fichiers de cette section arrivent bientôt.";
    return;
  }
  $("status").textContent = "Chargement…";
  const results = await Promise.allSettled([...items.map(load), ...zips.map(loadZip)]);
  if (section !== current) return; // the visitor switched section meanwhile
  const failed = [...items, ...zips.map((z) => z.folder)].filter((_, i) => results[i].status === "rejected");
  shown = [
    ...files.map(localFile),
    ...notes.map(({ title, text, school }) => ({ name: `${title}.txt`, folder: "", text, school })),
    ...results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
  ].map(describe);
  const cmp = new Intl.Collator("fr", { numeric: true }).compare;
  shown.sort((a, b) => a.order - b.order || cmp(a.name, b.name));
  $("search-box").hidden = !shown.length;
  draw();
  $("status").textContent = failed.length
    ? `Impossible de charger : ${failed.join(", ")}. Réessayez plus tard.`
    : count(shown);
}

$("search").addEventListener("input", () => {
  $("status").textContent = count(draw()) || "Aucun fichier ne correspond.";
});
addEventListener("hashchange", show);
show();
