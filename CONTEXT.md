# Bac Maroc — AI Context File
_Last synced: 2026-12-31 @ ad010c3_

## 1. What This Is (Plain English)
- **In one sentence:** a free website where Moroccan high-school students find past exams, official programmes and lessons, sorted by stream and subject.
- **Goal of the exam books:** the highest grade in the time given, not a finished exam. Guides say where the points are, what to do first and when to skip. They never plan time for every question.
- **Corrigés belong inside the PDF.** Scanning a QR code puts a phone in the student's hand, and the phone distracts. Every paper of a "Sujets + corrigés" book gets its corrigé in the file; the QR code is an extra, on the self-evaluation page.
- **Why it exists:** these files are scattered over many sites, often mislabelled or unreadable. Here they are checked, sorted and, for exams, bundled into one PDF per subject that works offline.
- **Who uses it:** the public. The site is at https://achma-learning.github.io/bac/, so a wrong year or a wrong stream misleads a real student.
- **Vibe:** small personal project with no build step, growing toward "help students get the highest grade", not just "a list of files".

**Words you will meet:** *2bac* = final year · *SM* = sciences maths (A and B) · *SP* = sciences physiques · *BIOF* = taught in French · *normale / rattrapage* (N / R) = main and retake sessions · *cadre de référence* = the official exam programme with the weight of each chapter · *éléments de réponse* = the official answer key · *poly* = our printable exam book: all the exams of a subject in one PDF. The site never says "poly"; it says "Examens nationaux / régionaux" or "tous les examens".

## 2. How To Run It
- **Setup once:** nothing to install for the website.
- **Run dev:** `python3 -m http.server`, then open http://localhost:8000. Opening `index.html` directly does not work, because the page fetches JSON files.
- **Build a poly:** `python3 tools/poly/build.py maths-sm.json /tmp/poly-cache` (needs the tools listed in §3). It writes `poly/…pdf`, `data/polys.json` and `data/solutions.json`.
- **Deploy:** GitHub Pages serves the site; there is no workflow in the repo. The live site shows what is on `main`. _Pages settings themselves: not yet figured out (no access)._
- **Required env vars:** none.

## 3. Tech Stack
- **Website:** plain HTML, CSS and browser JavaScript. No framework, no package manager. One library, copied into the repo: PDF.js 6.5 in `lib/pdfjs/`, used only by the reader page.
- **Poly builder:** Python 3 with `pypdf`, `Pillow`, `qrcode`, `latex2mathml`; Poppler (`pdftoppm`, `pdftocairo`); Ghostscript (lighter files); Node with Playwright (Chromium) to print HTML; the fonts Inter, Noto Sans Arabic and TeX Gyre Termes Math (Debian: `fonts-texgyre-math`); `jbig2dec` for some scans. No version is pinned. Last built with Python 3.13, Node 22, pypdf 6.21.
- **What kind of project:** static website plus an offline PDF generator.
- **External services:** Internet Archive (hosts the zip `supports-lycee-maroc-2023`; the site links to files inside it). Teachers' corrigés are linked on BacGuide (free, complete for Physique-Chimie), AlloSchool and MonBac (only partly free; the books say so).

## 4. Code Map (The Important Files Only)
- `index.html` — **open this first.** Empty shell; it loads the three scripts below in order.
- `config.js` — the content: which files, zips and notes belong to each section. Most content changes happen only here.
- `organize.js` — decides where each file goes (kind, subject, title, year, session) from its **name**. Order in `KNOWN` is the order on the page.
- `app.js` — pages and cards. The address picks the page: `#`, `#2bac-sm`, `#2bac-sm/maths`, `#examens` (the PDFs of all exams, grouped by year; `#polys` still leads there), `#cadres`, `#sources`.
- `style.css` — one stylesheet, light and dark, with rules for phones and laptops at the end.
- `qr.svg` — QR code of the site, on the home page. Make a new one if the site's address (`SITE` in `app.js`) changes.
- `cadre.html` — stable addresses for printed QR codes, such as `cadre.html?maths-sm`.
- `lire.html`, `lire.js`, `lire.css` — our PDF reader, `lire.html?poly/…pdf#page=12`. It exists so that a link in a PDF opens in a new tab and the PDF stays open.
- `corrige.html` — the same as `cadre.html`, for teachers' solutions, such as `corrige.html?maths-sm-2019N`. It reads `data/solutions.json`.
- `data/supports-lycee-maroc-2023.json` — index of the archive.org zip, made by `tools/build_catalog.py`.
- `data/sources.json` — **read this before searching for a file.** The Sources page; the `agent` notes say which site allows robots, how its addresses are built and what is wrong there.
- `data/polys.json`, `data/solutions.json` — the poly cards and the solution links. Written by the builder; don't edit by hand.
- `files/2bac/Cadres de référence 2025/`, `files/1bac/Cadres de référence 2025/`, `files/cadres/` — official 2025 programmes: SM and SP, 1bac sciences, and all other streams. 2025 is the newest edition; the 1bac ones have the content of 2022.
- `files/1bac/Examens régionaux Marrakech-Safi/` — regional exams of the first year, 2014 to 2025.
- `tools/poly/texts.py` — the words the builder prints, in French, English and Arabic (right to left).
- `tools/poly/corrections/<slug>/<session>.html` — our own corrigés, for papers without an official key. Simple HTML, formulas in LaTeX between `$`. `paginate.js` cuts them into pages.
- `tools/poly/<slug>.json` (`maths-sm`, `pc-sm`, `svt-sm`, `maths-sx`, `pc-sp`, `svt-sp`, `si-smb`, `pc-svt`, `svt-svt`, `anglais`, `philo`, `francais-1bac`, `arabe-1bac`, `hg-1bac`, `islam-1bac`) — everything specific to one subject: guide text, sessions, sources, page of each exercise, page of each solution.
- `tools/poly/build.py`, `poly.css`, `render.js` — turn that JSON into two PDFs.

## 5. Rules For Editing This Code
- Keep the website build-free. Don't add libraries; PDF.js is the one exception. Don't edit files in `lib/`.
- **Each exam guide is written in the language of its exam:** French for Maths, Physique-Chimie, SVT and Français; Arabic for Philosophie, Arabe, Histoire-Géographie and Éducation islamique; English for Anglais. Set `lang` in the JSON. `sections` lists the streams that share an exam (Anglais, Philosophie).
- Other text shown to students is in French. File names, code and docs are in English, except official titles.
- Name files by the existing patterns, or `organize.js` will misplace them: `(PC) 2022 N c.pdf`, `Cadre 2025 - Maths - SM - BIOF.pdf`, `Régional 2025 N - Français - sujet.pdf`.
- A new file in the repo also needs its line in `config.js`, with its real size.
- **Open every document before publishing it.** Check stream, year, session, page order and readable symbols. Web titles are often wrong. **Check that a key answers the questions of its paper:** several sites mix up sessions, streams and regions.
- Respect sites that refuse robots: moutamadris.ma, scola.ma. Don't pretend to be a browser to get in. akiracours.com, tawjih.pro and Kresco allow it.
- Include documents of the ministry (papers, official keys), wherever they are hosted: the header decides, not the site. Link to corrigés written by teachers; don't copy them into our PDFs without their permission. With no official key, write our own from the paper, in our own words.
- **Our own corrigés:** solve the paper first, then compare with other solutions. Check maths and physics results by computer. The builder marks them "non officiel"; it stops if an official key exists. Never write one for Philosophie.
- In a poly JSON, the points of a session must add up to 20 (23.5 in 2020, where one exercise is a choice).
- Wait 10 seconds between AlloSchool requests (its robots.txt); `build.py` already does.

## 6. Fragile Bits & Landmines
- **Printed QR codes point to `cadre.html?<key>` and `corrige.html?<key>`.** Never rename these pages or their keys. If a file moves, change where the key leads.
- **The poly has fixed page numbers.** Page counts are computed before rendering, and `render.js` stops the build if a page overflows. Fix the content or the CSS; don't remove the check.
- **Symbols misprinted at the source:** several official files show `Î` for ∈ or `□` for ℝ. It is in the documents, not in our code. A `legend` on the session explains it. The wrong symbols differ from copy to copy, so look before reusing a legend.
- **Look at every page of a new book, not only the first ones.** Two answer keys (2019) came out as fragments because their file stores a page in pieces; `dpi` with `L`/`R` cuts from the drawn page instead.
- **Page lists such as `[[1,null],[3,"L"]…]`** in a session repair scans that hold two pages per sheet or are out of order (rattrapage 2026).
- **vmaths.fr's "SMratt 2025" is really the normale.** Don't use it.
- **Archive `Maths nationnal 2008-2021.pdf` is not official:** a teacher retyped and reworded the papers, and it stops at 2020.
- **Links in a PDF open in the same tab in browsers' own readers**, and no PDF setting changes that. This is why "Ouvrir" goes to `lire.html`. A downloaded PDF still behaves as its reader decides.
- **`lib/pdfjs/*.js` were renamed from `.mjs`**, so that any simple server sends them with the right type.
- **Look closely at printed formulas:** check brackets, matrices and primes on the page itself. `latex2mathml` leaves unknown commands as text (`\arg`), and `* { padding: 0 }` in `poly.css` also hits matrices.
- **Scans can be rotated by a mark in the file:** the builder handles it. Pages can also be out of order (Français 2020: 1, 2, 3, 6, 4, 5, 7).
- **`pypdf` cannot read every PDF:** `rewrite` on a session repairs the file first (2012 normale of Physique-Chimie). `dpi` turns heavy scans into light grey images.
- **GitHub refuses files over 100 MB**, and a Pages site should stay under 1 GB. The site is around 912 MB (1 MB = 10⁶ bytes): check the size before adding more books. Each rebuild also adds the whole PDF to the git history, so finish all the corrigés of a book before rebuilding it, and keep the old "Sujets" file when its content did not change.
- **`.nojekyll`** is empty on purpose; keep it.
- **`skip` in `config.js`** hides zip files that are already stored in the repo.

## 7. Current State
- **Last shipped (PR #22, live):** Sciences de l'ingénieur (SM B), and the SVT stream. All 15 books have a corrigé for every paper.
- **Stable version:** the state of `main` on 2026-12-31. The owner publishes the release `stable-2026-12-31` by hand, because cloud sessions of Claude may not create releases; GitHub adds the zip of the site. `archive-release.yml` then copies it to the Internet Archive, once the two IA secrets exist.
- **Order of work:** the owner finds the site mostly complete. Next ideas: a high-yield guide (Français 1bac first), a teacher's review of our corrigés, detailed Physique-Chimie corrigés.
- **Still missing:** Marrakech-Safi 2023 and 2026 (all subjects) and 2019 (Français, Histoire-Géographie); national Philosophie 2026; several 2025 and 2026 rattrapages; official keys of Physique-Chimie SP 2008 to 2013.
- **Next up:** see `TRAJECTORY.md`.
- **Other open work:** PR #8 (calculator link) edits `config.js` too and overlaps with a note already on `main`.

## 8. Update Protocol (Verbatim)
> **For the AI Assistant:** When asked to "Update CONTEXT.md":
> 1. Re-run Phase 0 — check for new or changed `CLAUDE.md` / `AGENTS.md` / `GEMINI.md` / `.github/` files, merge what's new, and re-run Phase 3 so each of them still points to `CONTEXT.md`.
> 2. Re-scan the tree, manifests, and `.github/workflows/` for drift.
> 3. Read our recent conversation for new decisions, fragile bits discovered, or shifted goals.
> 4. Refresh the `_Last synced_` line with today's date and current commit SHA.
> 5. Rewrite — do not append. One clean source of truth. Preserve still-true content, revise the rest.
> 6. Keep §1 and §2 in plain English. Keep the file under ~200 lines.
