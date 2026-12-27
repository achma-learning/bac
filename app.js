"use strict";
const TITLES = { "1bac": "1re année du bac", "2bac-sm": "2e année du bac, sciences maths", "concours": "Concours d'accès" };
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

// A text note, shown on the page with its web addresses as links.
function note(f) {
  const parts = f.text.split(/(https?:\/\/\S+)/);
  return el("li", {}, el("strong", { textContent: f.name.replace(/\.txt$/i, "") }),
    el("p", { className: "note" }, ...parts.map((p, i) => (i % 2
      ? el("a", { href: p, target: "_blank", rel: "noopener", textContent: p }) : p))));
}

function draw() {
  const q = $("search").value.trim().toLocaleLowerCase();
  const list = shown.filter((f) => `${f.folder} ${f.name}`.toLocaleLowerCase().includes(q));
  list.sort((a, b) => Number(!!a.folder) - Number(!!b.folder)); // files outside any folder first
  const groups = new Map();
  for (const f of list) groups.set(f.folder, [...(groups.get(f.folder) || []), f]);
  $("files").replaceChildren(...[...groups].map(([folder, files]) => {
    const ul = el("ul", {}, ...files.map((f) => {
      if (f.text) return note(f);
      const li = el("li", {}, el("div", { className: "row" },
        el("a", { href: f.url, target: "_blank", rel: "noopener", dir: "auto", textContent: f.name }),
        el("span", { className: "size", textContent: f.size })));
      if (AUDIO.test(f.name)) {
        const audio = el("audio", { controls: true, preload: "none", src: f.url });
        audio.setAttribute("aria-label", f.name);
        li.append(audio);
      }
      return li;
    }));
    if (!folder) return ul;
    return el("details", { open: Boolean(q) || groups.size <= 3 },
      el("summary", {}, el("bdi", { textContent: folder }), ` (${files.length})`), ul);
  }));
  return list.length;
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
  const { items = [], files = [], zips = [], hint = "" } = window.BAC_SECTIONS?.[section] ?? {};
  $("hint").textContent = hint;
  if (!items.length && !files.length && !zips.length) {
    $("status").textContent = "Les fichiers de cette section arrivent bientôt.";
    return;
  }
  $("status").textContent = "Chargement…";
  const results = await Promise.allSettled([...items.map(load), ...zips.map(loadZip)]);
  if (section !== current) return; // the visitor switched section meanwhile
  const failed = [...items, ...zips.map((z) => z.folder)].filter((_, i) => results[i].status === "rejected");
  shown = [
    ...files.map(localFile),
    ...results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
  ];
  const cmp = new Intl.Collator("fr", { numeric: true }).compare;
  shown.sort((a, b) => cmp(a.folder, b.folder) || cmp(a.name, b.name));
  $("search-box").hidden = !shown.length;
  draw();
  $("status").textContent = failed.length
    ? `Impossible de charger : ${failed.join(", ")}. Réessayez plus tard.`
    : `${shown.length} fichier${shown.length > 1 ? "s" : ""}`;
}

$("search").addEventListener("input", () => {
  const n = draw();
  $("status").textContent = n ? `${n} fichier${n > 1 ? "s" : ""}` : "Aucun fichier ne correspond.";
});
addEventListener("hashchange", show);
show();
