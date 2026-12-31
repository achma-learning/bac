"use strict";
// Pages, chosen by the address: # (home), #2bac-sm (subjects), #2bac-sm/maths (one subject), #examens, #sources.
const SECTIONS = {
  "2bac-sm": { short: "2bac SM", title: "2bac Sciences maths", icon: "📐", about: "Examens, cadres de référence et cours, filières A et B" },
  "2bac-sp": { short: "2bac SP", title: "2bac Sciences physiques", icon: "⚛️", about: "Examens et cadres de référence" },
  "2bac-svt": { short: "2bac SVT", title: "2bac Sciences de la vie et de la Terre", icon: "🧬", about: "Examens et cadres de référence" },
  "1bac": { short: "1bac", title: "1re année du bac", icon: "📘", about: "Examens régionaux de Marrakech-Safi, cadres de référence et récitations" },
  "cadres": { short: "Cadres", title: "Cadres de référence", icon: "📋", about: "Programmes officiels 2025 des examens : 1bac, SM, SP et SVT" },
  "concours": { short: "Concours", title: "Concours d'accès", icon: "🎓", about: "Anciens sujets et liens, par école" },
};
const ICONS = {
  "Maths": "📐", "Physique-Chimie": "⚗️", "SVT": "🧬", "Sciences de l'ingénieur": "⚙️", "Anglais": "🇬🇧", "Français": "✒️", "Arabe": "📜",
  "Histoire-Géographie": "🌍", "Philosophie": "💭", "Éducation islamique": "🕌", "Conseils et liens": "💡",
};
const EXAMS = "Examens nationaux / régionaux";
// Sections of the exams page, with the exam that ends each year.
const EXAM_YEARS = [["2bac-sm", "examen national"], ["2bac-sp", "examen national"], ["2bac-svt", "examen national"], ["1bac", "examen régional"]];
const KINDS = [["cadre", "Cadre de référence"], ["examen", "Examens"], ["cours", "Cours et résumés"], ["note", "Conseils et liens"]];
const SESSIONS = { N: "Normale", R: "Rattrapage" };
const ADVICE = "Conseils et liens";
const VERSIONS = {
  "Sujets": "Les sujets officiels seuls, pour s'entraîner comme à l'examen.",
  "Sujets + corrigés": "Chaque sujet est suivi de son corrigé et d'une fiche d'auto-évaluation. Pas besoin de téléphone.",
};
const SITE = "https://achma-learning.github.io/bac/"; // also in qr.svg
const AUDIO = /\.(m4a|mp3|ogg|opus|wav|flac)$/i;
// Files Internet Archive adds to every item.
const SYSTEM = /(_(meta|files|reviews)\.xml|_meta\.sqlite|_archive\.torrent|^__ia_thumb\.jpg)$/i;
const $ = (id) => document.getElementById(id);
const cache = new Map();
let route = null;
let shown = [];

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c != null));
  return node;
}

function size(bytes) {
  const n = Number(bytes);
  if (!n) return "";
  return n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} Ko` : `${(n / 1e6).toFixed(1).replace(".", ",")} Mo`;
}
const plain = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const slug = (s) => plain(s).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
const say = (n, word) => `${n} ${word}${n > 1 && !/s$/.test(word) ? "s" : ""}`;

// ---------- Data ----------

function loadOnce(key, start) {
  if (!cache.has(key)) {
    const p = start();
    p.catch(() => cache.delete(key)); // allow a retry on the next visit
    cache.set(key, p);
  }
  return cache.get(key);
}

const loadJson = (url) => loadOnce(url, async () => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
});

function split(path) {
  const parts = path.split("/");
  return [parts.pop(), parts];
}

async function loadItem(id) {
  const data = await loadJson(`https://archive.org/metadata/${encodeURIComponent(id)}`);
  if (!Array.isArray(data.files)) throw new Error("item not found");
  return data.files.filter((f) => f.source === "original" && !SYSTEM.test(f.name)).map((f) => {
    const [name, parts] = split(f.name);
    return { name, folder: parts.join(" / "), size: size(f.size),
      url: `https://archive.org/download/${encodeURIComponent(id)}/${f.name.split("/").map(encodeURIComponent).join("/")}` };
  });
}

// One folder of a zip hosted on Internet Archive.
async function loadZip({ catalog, folder, skip = [] }) {
  const { base, files } = await loadJson(catalog);
  return files.filter((f) => f.path.startsWith(`${folder}/`) && !skip.some((s) => f.path.includes(s))).map((f) => {
    const [name, parts] = split(f.path.slice(folder.length + 1));
    return { name, folder: parts.map((p) => p.replace(/^\++/, "")).join(" / "), size: size(f.size), text: f.text, url: base + encodeURIComponent(f.path) };
  });
}

// A file stored in this repository: files/<section>/<folder>/<name>. "group" and "title" are set by hand
// in a section whose groups are not schools or subjects.
function localFile({ path, size: bytes, group, title }) {
  const [name, parts] = split(path);
  return { name, school: group, label: title, folder: parts.slice(2).join(" / "), size: size(bytes), url: path.split("/").map(encodeURIComponent).join("/") };
}

function describe(f, bySchool) {
  const place = BAC_ORGANIZE.organize(f);
  if (f.label) Object.assign(place, { title: f.label, kind: "cadre", year: undefined, order: 0 });
  if (place.kind === "note" && place.module) place.kind = "cours";
  const school = f.school || BAC_ORGANIZE.school(f);
  const group = bySchool ? school : place.module || ADVICE;
  const words = [f.name, f.folder, KINDS.find(([k]) => k === place.kind)[1], place.module, place.title, bySchool && school, f.text, SESSIONS[place.session]];
  return { ...f, ...place, group, words: plain(words.filter(Boolean).join(" ")) };
}

// All files of a section, sorted, and the names of the sources that failed.
async function loadSection(section) {
  const { items = [], files = [], zips = [], notes = [], bySchool } = window.BAC_SECTIONS?.[section] ?? {};
  const results = await Promise.allSettled([...items.map(loadItem), ...zips.map(loadZip)]);
  const list = [
    ...files.map(localFile),
    ...notes.map(({ title, text, school }) => ({ name: `${title}.txt`, folder: "", text, school })),
    ...results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
  ].map((f) => describe(f, bySchool));
  const cmp = new Intl.Collator("fr", { numeric: true }).compare;
  list.sort((a, b) => a.order - b.order || cmp(a.name, b.name));
  return { list, failed: [...items, ...zips.map((z) => z.folder)].filter((_, i) => results[i].status === "rejected") };
}

const loadPolys = () => loadJson("data/polys.json").then((polys) => {
  const rank = (p) => BAC_ORGANIZE.MODULES.indexOf(p.module);
  return [...polys].sort((a, b) => rank(a) - rank(b));
}).catch(() => []);

// Every word must match. Single letters, such as N or R, must be a whole word.
function matcher(query) {
  const terms = plain(query).split(/\s+/).filter(Boolean);
  return (f) => {
    const whole = new Set(f.words.split(/[^\p{L}\p{N}]+/u));
    return terms.every((t) => (t.length === 1 ? whole.has(t) : f.words.includes(t)));
  };
}

// ---------- Pieces ----------

const outside = { target: "_blank", rel: "noopener" };
const grid = (cards, cls = "") => el("div", { className: `grid ${cls}` }, ...cards);

function card({ href, icon, title, text, chips = [] }) {
  return el("a", { className: "card", href },
    el("span", { className: "icon", ariaHidden: "true", textContent: icon }),
    el("span", { className: "body" }, el("strong", { textContent: title }), text ? el("span", { className: "text", textContent: text }) : null,
      chips.length ? el("span", { className: "chips" }, ...chips.map((c) => el("span", { className: c.strong ? "chip strong" : "chip", textContent: c.label }))) : null));
}

// Says so when some papers only have a link to their corrigé.
const answers = (p, v) => (/corrig/.test(v.name) && p.inside < p.sessions
  ? `${p.inside} corrigés officiels dans le PDF. Pour les ${p.sessions - p.inside} autres sujets, un lien ou un QR code s'il en existe un.` : "");

function polyCard(p) {
  return el("article", { className: "poly" },
    el("div", { className: "poly-head" }, el("span", { className: "icon", ariaHidden: "true", textContent: "🖨️" }),
      el("div", {}, el("h3", { textContent: `${p.name} : tous les examens` }),
        el("p", { className: "text", textContent: `${p.sessions} sujets, de ${p.from} à ${p.to}, ${p.option}. Un seul PDF à imprimer, utilisable sans connexion.` }))),
    el("div", { className: "grid two" }, ...p.versions.map((v) => el("div", { className: "version" },
      el("strong", { textContent: v.name }), el("span", { className: "text", textContent: `${v.pages} pages · ${size(v.size)}` }),
      el("p", { className: "text", textContent: answers(p, v) || VERSIONS[v.name] || "" }),
      el("div", { className: "actions" },
        el("a", { className: "button main", href: `lire.html?${v.file}`, ...outside, textContent: "Ouvrir", ariaLabel: `Ouvrir le poly ${p.name}, ${v.name}` }),
        el("a", { className: "button", href: v.file, download: "", textContent: "Télécharger", ariaLabel: `Télécharger le poly ${p.name}, ${v.name}` }))))),
    p.solutions ? el("p", { className: "text solutions" }, el("a", { href: p.solutions.url, ...outside, textContent: `Solutions détaillées ${p.solutions.from} à ${p.solutions.to}` }),
      `, par ${p.solutions.author}. Un PDF à part, à enregistrer pour l'utiliser sans connexion.`) : null);
}

// A text note, shown on the page with its web addresses as links.
function noteCard(f) {
  const parts = f.text.split(/(https?:\/\/\S+)/);
  return el("div", { className: "file" }, el("strong", { textContent: f.title }),
    el("p", { className: "note" }, ...parts.map((p, i) => (i % 2 ? el("a", { href: p, ...outside, textContent: p }) : p))));
}

function fileCard(f) {
  if (f.text) return noteCard(f);
  if (AUDIO.test(f.name)) {
    const audio = el("audio", { controls: true, preload: "none", src: f.url });
    audio.setAttribute("aria-label", f.title);
    return el("div", { className: "file" }, el("a", { href: f.url, ...outside, dir: "auto", textContent: f.title }), el("span", { className: "text", textContent: f.size }), audio);
  }
  return el("a", { className: "file", href: f.url, ...outside, title: f.name },
    el("span", { className: "name", dir: "auto", textContent: f.title }), el("span", { className: "text", textContent: [f.name.split(".").pop().toUpperCase(), f.size].filter(Boolean).join(" · ") }));
}

// One card per year, a line per session.
function yearCards(files) {
  const years = [...new Set(files.map((f) => f.year))].sort((a, b) => b - a);
  return grid(years.map((y) => {
    const ofYear = files.filter((f) => f.year === y);
    const lines = ["N", "R", ""].flatMap((s) => {
      const cell = ofYear.filter((f) => f.session === s).sort((a, b) => a.order - b.order);
      return cell.length ? [el("div", { className: "session" }, s ? el("span", { className: "text", textContent: SESSIONS[s] }) : null,
        el("div", { className: "pills" }, ...cell.map((f) => el("a", { className: "pill", href: f.url, ...outside, title: `${f.name} (${f.size})`, textContent: f.title }))))] : [];
    });
    return el("article", { className: "year" }, el("h4", { textContent: y }), ...lines);
  }), "years");
}

function kindSection([kind, heading], list) {
  const files = list.filter((f) => f.kind === kind);
  if (!files.length) return null;
  const dated = files.filter((f) => f.year);
  const loose = files.filter((f) => !f.year);
  return el("section", { id: `k-${kind}` }, el("h2", {}, heading, el("span", { className: "count", textContent: files.length })),
    loose.length ? grid(loose.map(fileCard), "files") : null, dated.length ? yearCards(dated) : null);
}

// ---------- Pages ----------

// Schools or subjects have a fixed order; other groups keep the order of config.js.
const groupOrder = (section) => (section.groups ? [...new Set([...section.files.map((f) => f.group), ...section.notes.map((n) => n.school)])]
  : section.bySchool ? BAC_ORGANIZE.SCHOOLS : [...BAC_ORGANIZE.MODULES, ADVICE]);

function groupCards(section, list, polys) {
  const { bySchool, groups: other } = window.BAC_SECTIONS[section];
  const order = groupOrder(window.BAC_SECTIONS[section]);
  const groups = [...new Set(list.map((f) => f.group))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return grid(groups.map((g) => {
    const files = list.filter((f) => f.group === g);
    const count = (k) => files.filter((f) => f.kind === k).length;
    const chips = [
      polys.some((p) => p.module === g) && { label: "Examens PDF", strong: true },
      count("cadre") && { label: other ? say(count("cadre"), "document") : "Cadre" },
      count("examen") && { label: say(count("examen"), "examen") },
      count("cours") && { label: `${count("cours")} cours` },
      count("note") && g !== ADVICE && { label: say(count("note"), "lien") },
    ].filter(Boolean);
    return card({ href: `#${section}/${slug(g)}`, icon: ICONS[g] || (bySchool && !other ? "🏫" : "📁"), title: g, chips });
  }));
}

function searchResults(list, query) {
  const found = list.filter(matcher(query));
  $("status").textContent = found.length ? say(found.length, "résultat") : "Aucun fichier ne correspond. Les examens récents sont dans « Nationaux / Régionaux ».";
  const order = groupOrder(window.BAC_SECTIONS[route.section]);
  const groups = [...new Set(found.map((f) => f.group))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return groups.map((g) => {
    const files = found.filter((f) => f.group === g);
    const titled = files.map((f) => (f.year ? { ...f, title: [f.title, SESSIONS[f.session], f.year].filter(Boolean).join(" · ") } : f));
    return el("section", {}, el("h2", {}, g, el("span", { className: "count", textContent: files.length })), grid(titled.map(fileCard), "files"));
  });
}

function head({ title, lead = "", crumbs = [], search = false }) {
  document.title = title === "Bac Maroc" ? "Bac Maroc : examens, cadres de référence et cours" : `${title} · Bac Maroc`;
  $("title").textContent = title;
  $("lead").textContent = lead;
  $("status").textContent = "";
  $("search").value = "";
  $("search-box").hidden = !search;
  $("crumbs").replaceChildren(...crumbs.flatMap(([text, href], i) => [...(i ? [el("span", { ariaHidden: "true", textContent: "›" })] : []), el("a", { href, textContent: text })]));
  $("view").replaceChildren();
}

async function home() {
  head({ title: "Bac Maroc", lead: "Choisissez votre filière, puis votre matière." });
  const polys = await loadPolys();
  if (route.section) return;
  $("view").replaceChildren(el("div", { className: "home" },
    el("div", {},
      grid(Object.entries(SECTIONS).map(([id, s]) => card({ href: `#${id}`, icon: s.icon, title: s.title, text: s.about })), "two"),
      el("h2", { textContent: "À imprimer ou à garder hors connexion" }),
      grid([card({ href: "#examens", icon: "🖨️", title: EXAMS,
        text: "Tous les examens d'une matière dans un seul PDF, avec sommaire cliquable et guide de l'épreuve.", chips: polys.map((p) => ({ label: `${p.module} ${p.label}`.trim(), strong: true })) }),
      card({ href: "#sources", icon: "🔎", title: "Sources", text: "Les sites où chercher un examen, un corrigé, un cadre ou un concours." })], "one")),
    sharePanel()));
}

// The phone's own share menu when there is one, else the address is copied.
async function share(status) {
  const data = { title: "Bac Maroc", text: "Examens nationaux, cadres de référence et cours du bac marocain", url: SITE };
  if (navigator.share) {
    try { await navigator.share(data); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  try {
    await navigator.clipboard.writeText(SITE);
    status.textContent = "Lien copié. Collez-le où vous voulez.";
  } catch { status.textContent = `Copiez ce lien : ${SITE}`; }
}

function sharePanel() {
  const status = el("p", { className: "text", role: "status" });
  return el("aside", { className: "share" }, el("h2", { textContent: "Partager le site" }),
    el("img", { src: "qr.svg", alt: "QR code qui ouvre le site Bac Maroc", width: 176, height: 176 }),
    el("p", { className: "text", textContent: "Faites scanner ce code à vos camarades, ou envoyez-leur le lien." }),
    el("button", { type: "button", className: "button main", textContent: "Partager", onclick: () => share(status) }), status);
}

async function examsPage() {
  head({ title: EXAMS, lead: "Un PDF par matière, à imprimer ou à garder sur son téléphone.", crumbs: [["Accueil", "#"]] });
  const polys = await loadPolys();
  if (route.section !== "examens") return;
  const everywhere = (p) => p.sections?.length > 2; // one exam for all the science streams
  const shared = polys.filter(everywhere);
  $("view").replaceChildren(...EXAM_YEARS.map(([id, exam]) => {
    const mine = polys.filter((p) => !everywhere(p) && (p.sections || [p.section]).includes(id));
    return el("section", {}, el("h2", { textContent: `${SECTIONS[id].title} : ${exam}` }),
      ...(mine.length ? mine.map(polyCard) : [el("p", { className: "text" }, "Le PDF par matière est en préparation. Les examens sont déjà sur la page ", el("a", { href: `#${id}`, textContent: SECTIONS[id].title }), ".")]));
  }), shared.length ? el("section", {}, el("h2", { textContent: "2bac, toutes les filières scientifiques : examen national" }), ...shared.map(polyCard)) : "");
}

// Where the files come from, and where to search. data/sources.json also has notes for the people and AI agents who maintain the site.
async function sourcesPage() {
  head({ title: "Sources", lead: "D'où viennent les fichiers, et où chercher par vous-même.", crumbs: [["Accueil", "#"]] });
  const groups = await loadJson("data/sources.json").catch(() => []);
  if (route.section !== "sources") return;
  if (!groups.length) $("status").textContent = "Impossible de charger la liste. Réessayez plus tard.";
  $("view").replaceChildren(...groups.map((g) => el("section", {}, el("h2", {}, g.title, el("span", { className: "count", textContent: g.items.length })),
    el("p", { className: "text", textContent: g.about }),
    grid(g.items.map((s) => el("a", { className: "file", href: s.url, ...outside }, el("span", { className: "name", textContent: `${s.name} ↗` }),
      el("span", { className: "text", textContent: s.text }), el("span", { className: "chips" }, el("span", { className: "chip", textContent: s.type })))), "files"))));
}

async function sectionPage(mine) {
  const { section, group } = mine;
  const s = SECTIONS[section];
  const crumbs = [["Accueil", "#"], ...(group ? [[s.title, `#${section}`]] : [])];
  head({ title: s.title, lead: group ? "" : window.BAC_SECTIONS[section].groups || (window.BAC_SECTIONS[section].bySchool ? "Choisissez une école." : "Choisissez une matière."), crumbs });
  $("status").textContent = "Chargement…";
  const [{ list, failed }, allPolys] = await Promise.all([loadSection(section), loadPolys()]);
  if (route !== mine) return; // the visitor moved on meanwhile
  const polys = allPolys.filter((p) => (p.sections || [p.section]).includes(section));
  const trouble = failed.length ? `Impossible de charger : ${failed.join(", ")}. Réessayez plus tard.` : "";
  if (!group) {
    shown = list;
    $("search-box").hidden = !list.length;
    $("view").replaceChildren(groupCards(section, list, polys));
    $("status").textContent = trouble;
    return;
  }
  const files = list.filter((f) => slug(f.group) === group);
  if (!files.length) { location.replace(`#${section}`); return; }
  const name = files[0].group;
  const mineToo = polys.filter((p) => p.module === name);
  head({ title: name, lead: s.title, crumbs });
  $("status").textContent = trouble;
  const parts = [
    mineToo.length ? el("section", { id: "k-poly" }, ...mineToo.map(polyCard)) : null,
    ...KINDS.map((k) => kindSection(k, files)),
  ].filter(Boolean);
  const jumps = parts.length > 1 ? [el("div", { className: "jumps" }, ...parts.map((p) => el("button", {
    type: "button", className: "chip", textContent: p.id === "k-poly" ? "Tous les examens (PDF)" : p.querySelector("h2").firstChild.textContent,
    onclick: () => p.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }) })))] : [];
  $("view").replaceChildren(...jumps, ...parts);
}

const PAGES = ["examens", "sources"]; // pages that are not sections

function show() {
  const first = !route;
  const [asked = "", group = ""] = decodeURIComponent(location.hash.slice(1)).split("/");
  const section = asked === "polys" ? "examens" : asked; // the page's first address
  route = { section: Object.hasOwn(SECTIONS, section) || PAGES.includes(section) ? section : "", group };
  for (const a of $("nav").children) {
    if (a.hash === `#${route.section}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  if (!first) { scrollTo(0, 0); $("title").focus({ preventScroll: true }); }
  if (!route.section) home();
  else if (route.section === "examens") examsPage();
  else if (route.section === "sources") sourcesPage();
  else sectionPage(route);
}

$("nav").append(...Object.entries(SECTIONS).map(([id, s]) => el("a", { href: `#${id}`, textContent: s.short })), el("a", { href: "#examens", textContent: "Nationaux / Régionaux" }), el("a", { href: "#sources", textContent: "Sources" }));
$("search").addEventListener("input", async () => {
  const q = $("search").value.trim();
  const mine = route;
  const polys = (await loadPolys()).filter((p) => (p.sections || [p.section]).includes(mine.section));
  if (route !== mine || q !== $("search").value.trim()) return;
  if (q) $("view").replaceChildren(...searchResults(shown, q));
  else { $("status").textContent = ""; $("view").replaceChildren(groupCards(mine.section, shown, polys)); }
});
addEventListener("hashchange", show);
show();
